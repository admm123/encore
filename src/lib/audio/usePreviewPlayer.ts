"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchTrackMeta } from "@/lib/deezer";
import { reportPreviewFailure } from "@/lib/tracking/client";

/** Errors that mean "the browser refused or we interrupted", not "this preview is broken". */
const NOT_A_BROKEN_PREVIEW = new Set(["NotAllowedError", "AbortError"]);

/** The player's volume (0–1) is remembered in the browser, for every game. */
const VOLUME_KEY = "encore:volume";
const DEFAULT_VOLUME = 0.8;
const FADE_STEPS = 10;
const FADE_STEP_MS = 50;

function loadVolume(): number {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return localStorage.getItem(VOLUME_KEY) !== null && v >= 0 && v <= 1 ? v : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

export type PlayOptions = {
  /** where to start, as a fraction of the 30 s clip (0 = beginning, 0.4 = middle-ish) */
  startAt?: number;
  /** play only this long (counted in playing time, so a pause doesn't use it up), then fade out */
  playFor?: number;
  /** called when the song finishes (end of the preview, or end of `playFor`) */
  onEnded?: () => void;
};

/**
 * One shared player for Deezer previews: only one preview plays at a time.
 * A song can be paused and resumed where it was (`pausedId`).
 */
export function usePreviewPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [pausedId, setPausedId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const reqToken = useRef(0);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  /** the volume the user chose (a fade-out lowers the audio element's volume only for a moment) */
  const volumeRef = useRef(DEFAULT_VOLUME);
  /** what the current song does when it ends, and where its `playFor` clip ends (seconds) */
  const current = useRef<{ onEnded: (() => void) | null; clipEnd: number | null; fading: boolean }>({
    onEnded: null,
    clipEnd: null,
    fading: false,
  });

  const setVolume = useCallback((v: number) => {
    const next = Math.min(1, Math.max(0, v));
    volumeRef.current = next;
    setVolumeState(next);
    if (audio.current) audio.current.volume = next;
    try {
      localStorage.setItem(VOLUME_KEY, String(next));
    } catch {}
  }, []);

  /** The current song is over: reset and tell whoever started it. */
  const finish = useCallback(() => {
    const done = current.current.onEnded;
    current.current = { onEnded: null, clipEnd: null, fading: false };
    setPlayingId(null);
    setPausedId(null);
    setProgress(0);
    done?.();
  }, []);

  useEffect(() => {
    const a = new Audio();
    const saved = loadVolume();
    volumeRef.current = saved;
    setVolumeState(saved);
    a.volume = saved;
    audio.current = a;
    const onTime = () => {
      setProgress(a.duration ? a.currentTime / a.duration : 0);
      const c = current.current;
      if (c.clipEnd === null || c.fading || a.currentTime < c.clipEnd) return;
      // end of the clip: fade out, then stop
      c.fading = true;
      const token = reqToken.current;
      let step = 0;
      const iv = setInterval(() => {
        if (token !== reqToken.current) {
          // something else started meanwhile
          clearInterval(iv);
          a.volume = volumeRef.current;
          return;
        }
        step++;
        a.volume = Math.max(0, volumeRef.current * (1 - step / FADE_STEPS));
        if (step >= FADE_STEPS) {
          clearInterval(iv);
          a.pause();
          a.volume = volumeRef.current;
          finish();
        }
      }, FADE_STEP_MS);
    };
    const onEnd = () => finish();
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
    };
  }, [finish]);

  const stop = useCallback(() => {
    reqToken.current++;
    current.current = { onEnded: null, clipEnd: null, fading: false };
    const a = audio.current;
    if (a) {
      a.pause();
      a.volume = volumeRef.current;
    }
    setPlayingId(null);
    setPausedId(null);
    setLoadingId(null);
    setProgress(0);
  }, []);

  /** Pause the playing song; `resume` continues it where it was. */
  const pause = useCallback(() => {
    const a = audio.current;
    if (!a || playingId === null || current.current.fading) return;
    a.pause();
    setPausedId(playingId);
    setPlayingId(null);
  }, [playingId]);

  const resume = useCallback(async () => {
    const a = audio.current;
    if (!a || pausedId === null) return;
    const id = pausedId;
    setPausedId(null);
    try {
      await a.play();
      setPlayingId(id);
    } catch {
      setPausedId(id); // the browser refused: stay paused
    }
  }, [pausedId]);

  const markFailed = useCallback((id: number, isFailed: boolean) => {
    setFailed((f) => {
      if (f.has(id) === isFailed) return f;
      const next = new Set(f);
      if (isFailed) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  /**
   * Play a song's preview from the start (or from `startAt`).
   * Resolves to true once sound actually starts (false if it failed or was superseded).
   * A link that doesn't load (e.g. expired) is fetched fresh from Deezer and tried once more.
   */
  const play = useCallback(
    async (id: number, { startAt = 0, playFor, onEnded }: PlayOptions = {}): Promise<boolean> => {
      const a = audio.current;
      if (!a) return false;
      const token = ++reqToken.current;
      a.pause();
      a.volume = volumeRef.current;
      current.current = { onEnded: null, clipEnd: null, fading: false };
      setPlayingId(null);
      setPausedId(null);
      setProgress(0);
      setLoadingId(id);

      let lastError: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        const meta = await fetchTrackMeta(id, { fresh: attempt > 0 });
        if (token !== reqToken.current) return false;
        if (!meta.preview) continue; // no link (or Deezer was busy): ask again with a fresh request
        a.src = meta.preview;
        try {
          // need the duration to start in the middle of the clip or to know where the clip ends
          if ((startAt > 0 || playFor) && a.readyState < 1) {
            await new Promise<void>((res, rej) => {
              a.addEventListener("loadedmetadata", () => res(), { once: true });
              a.addEventListener("error", () => rej(new Error("load failed")), { once: true });
            });
          }
          if (token !== reqToken.current) return false;
          const from = startAt > 0 && isFinite(a.duration) ? a.duration * startAt : 0;
          if (from) a.currentTime = from;
          current.current = { onEnded: onEnded ?? null, clipEnd: playFor ? from + playFor / 1000 : null, fading: false };
          await a.play();
          if (token !== reqToken.current) return false;
          setLoadingId(null);
          setPlayingId(id);
          markFailed(id, false);
          return true;
        } catch (error) {
          if (token !== reqToken.current) return false;
          current.current = { onEnded: null, clipEnd: null, fading: false };
          // the browser blocked autoplay, or another song interrupted this one: not a broken preview
          if (NOT_A_BROKEN_PREVIEW.has((error as Error)?.name)) {
            setLoadingId(null);
            return false;
          }
          lastError = error;
        }
      }

      // no working preview, even with a fresh link
      if (token !== reqToken.current) return false;
      reportPreviewFailure(id);
      setLoadingId(null);
      markFailed(id, true);
      if (!lastError) onEnded?.(); // no link at all: let an auto-play sequence move on
      return false;
    },
    [markFailed],
  );

  return { play, pause, resume, stop, playingId, pausedId, loadingId, progress, failed, volume, setVolume };
}

export type PreviewPlayer = ReturnType<typeof usePreviewPlayer>;
