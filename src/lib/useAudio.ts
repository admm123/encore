"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Meta = {
  preview: string | null;
  cover: string | null;
  coverBig: string | null;
  artistPic?: string | null;
  link?: string;
};
const metaCache = new Map<number, Promise<Meta>>();

export function fetchMeta(id: number): Promise<Meta> {
  if (!metaCache.has(id)) {
    metaCache.set(
      id,
      fetch(`/api/track/${id}`)
        .then((r) => (r.ok ? r.json() : { preview: null, cover: null, coverBig: null }))
        .catch(() => ({ preview: null, cover: null, coverBig: null })),
    );
  }
  return metaCache.get(id)!;
}

/** One shared audio player: only one preview plays at a time. */
export function useAudio() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const endedCb = useRef<(() => void) | null>(null);
  const reqToken = useRef(0);

  useEffect(() => {
    const a = new Audio();
    a.volume = 0.8;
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
      const meta = await fetchMeta(id);
      if (token !== reqToken.current) return false;
      if (!meta.preview) {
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
      } catch {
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
      const start = a.volume;
      let step = 0;
      const iv = setInterval(() => {
        if (token !== reqToken.current) {
          // user started something else mid-fade: restore volume and bail out
          clearInterval(iv);
          a.volume = start;
          return;
        }
        step++;
        a.volume = Math.max(0, start * (1 - step / 10));
        if (step >= 10) {
          clearInterval(iv);
          a.pause();
          a.volume = start;
          if (token === reqToken.current) then();
        }
      }, 50);
    }, ms);
    return () => clearTimeout(t);
  }, []);

  return { play, stop, playingId, loadingId, progress, failed, fadeOutAfter };
}
