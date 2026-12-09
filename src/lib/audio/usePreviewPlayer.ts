"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { hasDeezerConsent } from "@/lib/consent";
import { reportPreviewFailure } from "@/lib/tracking/client";

/**
 * One shared player for Deezer's 30 s previews, played through the official Deezer Widget
 * (Deezer's terms only allow sound through their widget). The widget is shown by
 * <DeezerDock player={…} />; this hook drives it:
 * - a new song = a new widget with autoplay (allowed once the visitor clicked something on the page)
 * - pause / resume = the widget's own postMessage commands ({action: "play" | "pause"})
 * - the widget reports {action: "play"} / {action: "pause"}; a pause near the end of the 30 s means
 *   the preview finished. The widget can't seek or change volume, so every song starts at its
 *   beginning, and playing time is counted here.
 */
export const WIDGET_ORIGIN = "https://widget.deezer.com";
const PREVIEW_MS = 30_000;
/** a pause reported this close to the end of the preview = the song finished */
const END_MARGIN_MS = 5_000;
/**
 * The widget reports "play" before its sound starts: it only then fetches the preview. That gap
 * grows with the connection, like the time the widget took to load, so the playing clock starts
 * this long after the report: a share of the load time, within limits (better a little late than
 * cutting the snippet short). On phones the song is started by a tap, so a fixed guess is used.
 */
const SOUND_DELAY_SHARE = 0.8;
const SOUND_DELAY_MIN_MS = 1_000;
const SOUND_DELAY_MAX_MS = 6_000;
const SOUND_DELAY_AFTER_TAP_MS = 1_500;
/** a widget that hasn't started playing by then won't (no preview, or the browser blocked it) */
const START_TIMEOUT_MS = 8_000;

export type PlayOptions = {
  /** kept for callers; the widget can't start in the middle, so songs always start at the beginning */
  startAt?: number;
  /** play only this long (playing time: a pause doesn't use it up), then stop */
  playFor?: number;
  /** called when the song finishes (end of the preview, or end of `playFor`) */
  onEnded?: () => void;
};

type Current = {
  id: number;
  onEnded: (() => void) | null;
  playFor: number | null;
  /** ms played before the last (re)start */
  playedBefore: number;
  /** when the widget for this song was created (Date.now()) */
  createdAt: number;
  /** when it last started playing (Date.now()), null while not playing */
  startedAt: number | null;
  /** resolves play()'s promise once sound starts (or with false if it doesn't) */
  onStart: ((started: boolean) => void) | null;
  /** when we last paused it (Date.now()): a "play" report right after is the widget's late start */
  pausedByUsAt: number | null;
};

export function usePreviewPlayer() {
  const frame = useRef<HTMLIFrameElement | null>(null);
  /** the song in the widget; `nonce` makes a fresh widget even for the same song */
  const [widget, setWidget] = useState<{
    trackId: number;
    nonce: number;
    autoplay: boolean;
  } | null>(null);
  const [playingId, setPlayingId] = useState<number | null>(null);
  const [pausedId, setPausedId] = useState<number | null>(null);
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(new Set());
  const current = useRef<Current | null>(null);
  const nonce = useRef(0);
  const startTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  /**
   * Phones and tablets don't let an embedded player start sound by itself, and the widget still
   * reports "play" when that fails. So on touch screens the widget never autoplays: the game waits
   * until the visitor taps ▶ in the widget (which phones allow), and `waitingForTap` says so.
   */
  const [tapToPlay, setTapToPlay] = useState(false);
  useEffect(
    () =>
      setTapToPlay(
        window.matchMedia("(hover: none) and (pointer: coarse)").matches,
      ),
    [],
  );
  const [waitingForTap, setWaitingForTap] = useState<number | null>(null);

  const send = useCallback(
    (action: "play" | "pause") =>
      frame.current?.contentWindow?.postMessage({ action }, WIDGET_ORIGIN),
    [],
  );
  /**
   * Pause the widget, and again shortly after: the widget reports "play" a moment before its sound
   * really starts, and a pause in that moment is overridden when it does. `stillWanted` says
   * whether we still want silence by then.
   */
  const silence = useCallback(
    (stillWanted: () => boolean) => {
      send("pause");
      for (const ms of [400, 1200])
        setTimeout(() => stillWanted() && send("pause"), ms);
    },
    [send],
  );
  const played = (c: Current) =>
    c.playedBefore +
    (c.startedAt === null ? 0 : Math.max(0, Date.now() - c.startedAt));

  const markFailed = useCallback((id: number, isFailed: boolean) => {
    setFailed((f) => {
      if (f.has(id) === isFailed) return f;
      const next = new Set(f);
      if (isFailed) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  /** Forget the current song (without calling its onEnded); the widget stays, paused. */
  const reset = useCallback(() => {
    if (startTimer.current) clearTimeout(startTimer.current);
    current.current?.onStart?.(false);
    current.current = null;
    setPlayingId(null);
    setPausedId(null);
    setLoadingId(null);
    setWaitingForTap(null);
    setProgress(0);
  }, []);

  /** The current song is over: reset and tell whoever started it. */
  const finish = useCallback(() => {
    const done = current.current?.onEnded;
    const after = nonce.current;
    silence(() => current.current === null && nonce.current === after);
    reset();
    done?.();
  }, [reset, silence]);

  // messages from the widget
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (
        e.origin !== WIDGET_ORIGIN ||
        e.source !== frame.current?.contentWindow
      )
        return;
      const c = current.current;
      if (!c) return;
      const action = (e.data as { action?: string } | null)?.action;
      if (action === "play" && c.startedAt === null) {
        if (c.pausedByUsAt !== null && Date.now() - c.pausedByUsAt < 2_000) {
          // paused while it was still loading: its sound only starts now — keep it paused
          send("pause");
          return;
        }
        if (startTimer.current) clearTimeout(startTimer.current);
        // the sound itself starts a little later (see SOUND_DELAY_*)
        const delay = tapToPlay
          ? SOUND_DELAY_AFTER_TAP_MS
          : Math.min(
              SOUND_DELAY_MAX_MS,
              Math.max(
                SOUND_DELAY_MIN_MS,
                SOUND_DELAY_SHARE * (Date.now() - c.createdAt),
              ),
            );
        c.startedAt = c.playedBefore > 0 ? Date.now() : Date.now() + delay;
        c.onStart?.(true);
        c.onStart = null;
        setWaitingForTap(null);
        setLoadingId(null);
        setPausedId(null);
        setPlayingId(c.id);
        markFailed(c.id, false);
      } else if (action === "pause" && c.startedAt !== null) {
        const ms = played(c);
        c.playedBefore = ms;
        c.startedAt = null;
        if (ms >= PREVIEW_MS - END_MARGIN_MS) return finish();
        // paused with the widget's own button
        setPlayingId(null);
        setPausedId(c.id);
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [finish, markFailed, send, tapToPlay]);

  // progress, and the end of a `playFor` clip (counted in playing time)
  useEffect(() => {
    if (playingId === null) return;
    const iv = setInterval(() => {
      const c = current.current;
      if (!c || c.startedAt === null) return;
      const ms = played(c);
      setProgress(Math.min(1, ms / (c.playFor ?? PREVIEW_MS)));
      if (c.playFor !== null && ms >= c.playFor) finish();
    }, 200);
    return () => clearInterval(iv);
  }, [playingId, finish]);

  const stop = useCallback(() => {
    const after = nonce.current;
    silence(() => current.current === null && nonce.current === after);
    reset();
  }, [reset, silence]);

  /** Pause the playing song; `resume` continues it where it was. */
  const pause = useCallback(() => {
    const c = current.current;
    if (!c || c.startedAt === null) return;
    c.playedBefore = played(c);
    c.pausedByUsAt = Date.now();
    c.startedAt = null;
    silence(() => current.current === c && c.startedAt === null);
    setPlayingId(null);
    setPausedId(c.id);
  }, [silence]);

  const resume = useCallback(async () => {
    const c = current.current;
    if (!c || pausedId === null) return;
    // the widget doesn't confirm commands from the page (only clicks on its own buttons)
    send("play");
    c.startedAt = Date.now();
    setPausedId(null);
    setPlayingId(c.id);
  }, [pausedId, send]);

  /**
   * Play a song's preview from its beginning in a fresh widget.
   * Resolves to true once sound actually starts (false if it didn't or was superseded).
   */
  const play = useCallback(
    (id: number, { playFor, onEnded }: PlayOptions = {}): Promise<boolean> => {
      reset();
      if (!hasDeezerConsent()) return Promise.resolve(false); // the Deezer player may only load with consent
      return new Promise<boolean>((resolve) => {
        const c: Current = {
          id,
          onEnded: onEnded ?? null,
          playFor: playFor ?? null,
          playedBefore: 0,
          createdAt: Date.now(),
          pausedByUsAt: null,
          startedAt: null,
          onStart: resolve,
        };
        current.current = c;
        setLoadingId(id);
        setWidget({
          trackId: id,
          nonce: ++nonce.current,
          autoplay: !tapToPlay,
        });
        if (tapToPlay) {
          // wait for the visitor's tap on ▶ in the widget (no timeout: they may take their time)
          setWaitingForTap(id);
          return;
        }
        startTimer.current = setTimeout(() => {
          if (current.current !== c || c.startedAt !== null) return;
          // never started: no preview for this song (or the browser blocked sound before any click)
          c.onStart = null;
          resolve(false);
          setLoadingId(null);
          if (navigator.userActivation?.hasBeenActive ?? true) {
            reportPreviewFailure(id);
            markFailed(id, true);
          }
          current.current = null;
        }, START_TIMEOUT_MS);
      });
    },
    [reset, markFailed, tapToPlay],
  );

  return {
    play,
    pause,
    resume,
    stop,
    playingId,
    pausedId,
    loadingId,
    progress,
    failed,
    widget,
    frame,
    tapToPlay,
    waitingForTap,
  };
}

export type PreviewPlayer = ReturnType<typeof usePreviewPlayer>;
