"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { fetchTrackMeta } from "@/lib/deezer";
import { reportPreviewFailure } from "@/lib/tracking/client";

/** Errors that mean "the browser refused or we interrupted", not "this preview is broken". */
const NOT_A_BROKEN_PREVIEW = new Set(["NotAllowedError", "AbortError"]);

/** The player's volume (0–1) is remembered in the browser, for every game. */
const VOLUME_KEY = "encore:volume";
const DEFAULT_VOLUME = 0.8;

function loadVolume(): number {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return localStorage.getItem(VOLUME_KEY) !== null && v >= 0 && v <= 1 ? v : DEFAULT_VOLUME;
  } catch {
    return DEFAULT_VOLUME;
  }
}

/** One shared player for Deezer previews: only one preview plays at a time. */
export function usePreviewPlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const endedCb = useRef<(() => void) | null>(null);
  const reqToken = useRef(0);
  const [volume, setVolumeState] = useState(DEFAULT_VOLUME);
  /** the volume the user chose (a fade-out lowers the audio element's volume only for a moment) */
  const volumeRef = useRef(DEFAULT_VOLUME);

  const setVolume = useCallback((v: number) => {
    const next = Math.min(1, Math.max(0, v));
    volumeRef.current = next;
    setVolumeState(next);
    if (audio.current) audio.current.volume = next;
    try {
      localStorage.setItem(VOLUME_KEY, String(next));
    } catch {}
  }, []);

  useEffect(() => {
    const a = new Audio();
    const saved = loadVolume();
    volumeRef.current = saved;
    setVolumeState(saved);
    a.volume = saved;
    audio.current = a;
    const onTime = () => setProgress(a.duration ? a.currentTime / a.duration : 0);
    const onEnd = () => {
      setPlayingId(null);
      setProgress(0);
      endedCb.current?.();
    };
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("ended", onEnd);
    return () => {
      a.pause();
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("ended", onEnd);
    };
  }, []);

  const stop = useCallback(() => {
    reqToken.current++;
    endedCb.current = null;
    audio.current?.pause();
    setPlayingId(null);
    setLoadingId(null);
    setProgress(0);
  }, []);

  /**
   * Play a song's preview. `startAt` is a fraction of the clip (0 = beginning, 0.4 = middle-ish).
   * Resolves to true once sound actually starts (false if it failed or was superseded).
   */
  const play = useCallback(
    async (id: number, onEnded?: () => void, startAt = 0): Promise<boolean> => {
      const a = audio.current;
      if (!a) return false;
      const token = ++reqToken.current;
      a.pause();
      setPlayingId(null);
      setProgress(0);
      setLoadingId(id);
      const meta = await fetchTrackMeta(id);
      if (token !== reqToken.current) return false;
      if (!meta.preview) {
        reportPreviewFailure(id);
        setLoadingId(null);
        setFailed((f) => new Set(f).add(id));
        onEnded?.();
        return false;
      }
      endedCb.current = onEnded ?? null;
      a.src = meta.preview;
      try {
        if (startAt > 0) {
          // need the duration before we can jump into the middle of the clip
          if (a.readyState < 1) {
            await new Promise<void>((res, rej) => {
              a.addEventListener("loadedmetadata", () => res(), { once: true });
              a.addEventListener("error", () => rej(new Error("load failed")), { once: true });
            });
          }
          if (token !== reqToken.current) return false;
          if (isFinite(a.duration)) a.currentTime = a.duration * startAt;
        }
        await a.play();
        if (token !== reqToken.current) return false;
        setLoadingId(null);
        setPlayingId(id);
        return true;
      } catch (error) {
        if (!NOT_A_BROKEN_PREVIEW.has((error as Error)?.name)) reportPreviewFailure(id);
        if (token === reqToken.current) {
          setLoadingId(null);
          setFailed((f) => new Set(f).add(id));
        }
        return false;
      }
    },
    [],
  );

  /** Stop after `ms` milliseconds (used by auto-play mode) */
  const fadeOutAfter = useCallback((ms: number, then: () => void) => {
    const token = reqToken.current;
    const t = setTimeout(() => {
      if (token !== reqToken.current) return;
      const a = audio.current;
      if (!a) return;
      let step = 0;
      const iv = setInterval(() => {
        if (token !== reqToken.current) {
          // user started something else mid-fade: restore volume and bail out
          clearInterval(iv);
          a.volume = volumeRef.current;
          return;
        }
        step++;
        a.volume = Math.max(0, volumeRef.current * (1 - step / 10));
        if (step >= 10) {
          clearInterval(iv);
          a.pause();
          a.volume = volumeRef.current;
          if (token === reqToken.current) then();
        }
      }, 50);
    }, ms);
    return () => clearTimeout(t);
  }, []);

  return { play, stop, playingId, loadingId, progress, failed, fadeOutAfter, volume, setVolume };
}

export type PreviewPlayer = ReturnType<typeof usePreviewPlayer>;
