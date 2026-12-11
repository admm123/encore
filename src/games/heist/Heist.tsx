"use client";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { useT } from "@/i18n/client";
import { Intro } from "./components/Intro";
import { PlayScreen } from "./components/PlayScreen";
import { ResultScreen } from "./components/ResultScreen";
import {
  HeistError,
  loadFilms,
  playHeist,
  readHeist,
  startHeist,
} from "./lib/api";
import { loadSaved, store } from "./lib/saved";
import type { HeistAction, HeistState, Rejection } from "./types";

const isOver = (s: HeistState | null) =>
  s?.phase === "escaped" || s?.phase === "caught";

/**
 * The Heist: five questions, each answered with a film. Its earnings go into the bag; the closer
 * to the vault's amount the better, but above it the alarm rings. One vault a day, plus practice.
 */
export default function Heist({ day, vault }: { day: string; vault: number }) {
  const t = useT();
  const [state, setState] = useState<HeistState | null>(null);
  const [screen, setScreen] = useState<"intro" | "play" | "result">("intro");
  /** today's heist of this browser; undefined: still looking */
  const [daily, setDaily] = useState<HeistState | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const sending = useRef(false);

  useEffect(() => {
    loadFilms().catch(() => {});
    const saved = loadSaved().daily;
    let gone = false;
    const look = async () => {
      if (saved?.day !== day) return null;
      try {
        return await readHeist(saved.id);
      } catch (e) {
        if (e instanceof HeistError && e.status === 404) return null;
        setError(true);
        return null;
      }
    };
    look().then((s) => !gone && setDaily(s));
    return () => {
      gone = true;
    };
  }, [day]);

  const update = useCallback((next: HeistState) => {
    setState(next);
    if (next.day) setDaily(next);
  }, []);

  // every screen and every question begins at the top, also on phones
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, state?.phase, state?.answers.length]);

  const start = async (practice: boolean) => {
    if (busy) return;
    setBusy(true);
    setError(false);
    try {
      await loadFilms(); // the clock starts with the heist: the suggestions must be there
      const next = await startHeist(practice);
      if (next.day) store({ daily: { day: next.day, id: next.id } });
      update(next);
      setScreen("play");
    } catch {
      setError(true);
      setScreen("intro");
    } finally {
      setBusy(false);
    }
  };

  const openDaily = () => {
    if (!daily) return;
    // the clock went on meanwhile: ask for the newest state
    setBusy(true);
    Promise.all([readHeist(daily.id), loadFilms()])
      .then(([s]) => {
        update(s);
        setScreen(isOver(s) ? "result" : "play");
      })
      .catch(() => setError(true))
      .finally(() => setBusy(false));
  };

  /** Sends a move; returns why a film was refused. */
  const play = useCallback(
    async (move: HeistAction): Promise<Rejection | undefined> => {
      if (!state || sending.current) return;
      sending.current = true;
      setError(false);
      try {
        const reply = await playHeist(state.id, move);
        if (reply.rejected) return reply.rejected;
        update(reply.state);
        if (move.action === "escape") setScreen("result");
      } catch {
        setError(true);
      } finally {
        sending.current = false;
      }
    },
    [state, update],
  );

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <GlowBackdrop
        a="#065f46"
        b={
          state?.phase === "caught" && screen === "result"
            ? "#b91c1c"
            : "#134e4a"
        }
      />
      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            day={day}
            vault={vault}
            daily={daily}
            busy={busy}
            error={error ? t.heist.error : null}
            onDaily={() => (daily ? openDaily() : start(false))}
            onPractice={() => start(true)}
          />
        )}
        {screen === "play" && state && (
          <PlayScreen
            key={`play-${state.id}`}
            state={state}
            error={error ? t.heist.error : null}
            onMove={play}
            onResult={() => setScreen("result")}
            onHome={() => setScreen("intro")}
          />
        )}
        {screen === "result" && state && (
          <ResultScreen
            key={`result-${state.id}`}
            state={state}
            busy={busy}
            onPractice={() => start(true)}
            onHome={() => setScreen("intro")}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
