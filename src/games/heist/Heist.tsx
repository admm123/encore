"use client";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/i18n/client";
import { Intro } from "./components/Intro";
import { DIVE_AT, DIVE_FOR, OPEN_MS, OPENING_MS } from "./components/VaultDoor";
import { PlayScreen } from "./components/PlayScreen";
import { ResultScreen } from "./components/ResultScreen";
import { Scene, type Mood } from "./components/Scene";
import { SoundToggle } from "./components/SoundToggle";
import { useRouter } from "next/navigation";
import {
  devReset,
  HeistError,
  loadFilms,
  playHeist,
  readHeist,
  startHeist,
} from "./lib/api";
import { percentOf } from "./lib/percent";
import { questionKey } from "./lib/catalog";
import { loadSaved, sawQuestion, store } from "./lib/saved";
import * as sound from "./lib/sound";
import type { HeistAction, HeistReply, HeistState } from "./types";

/** today's heist in this browser, and whether it is over (the home pages show it) */
/** today's heist and whether it is over (the home pages show it); practice questions as seen */
const remember = (s: HeistState) => {
  if (s.day) store({ daily: { day: s.day, id: s.id, done: isOver(s) } });
  else if (s.question) sawQuestion(questionKey(s.question));
};

export type Refusal = {
  why: NonNullable<HeistReply["rejected"]>;
  choices?: number[];
};

const isOver = (s: HeistState | null) =>
  s?.phase === "escaped" || s?.phase === "caught";
/** how long the vault door takes to open */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The Heist: five questions, each answered with a film. Its earnings go into the bag; the closer
 * to the vault's amount the better, but above it the alarm rings. One vault a day, plus practice.
 */
export default function Heist({ day, vault }: { day: string; vault: number }) {
  const t = useT();
  const still = useReducedMotion();
  const [state, setState] = useState<HeistState | null>(null);
  const [screen, setScreen] = useState<"intro" | "play" | "result">("intro");
  /** today's heist of this browser; undefined: still looking */
  const [daily, setDaily] = useState<HeistState | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(false);
  /** money in the bag as far as the player has seen it counted (the lasers follow it) */
  const [seen, setSeen] = useState(0);
  /** the alarm went off: the last film was too much and its count has finished */
  const [alarm, setAlarm] = useState(false);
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
        if (e instanceof HeistError && e.status === 404) {
          // gone (the heist was reset): this browser hasn't played today's vault
          store({ daily: undefined });
          return null;
        }
        setError(true);
        return null;
      }
    };
    look().then((s) => {
      if (gone) return;
      setDaily(s);
      if (s?.day) remember(s);
    });
    return () => {
      gone = true;
      sound.stopMusic(0.3);
    };
  }, [day]);

  const update = useCallback((next: HeistState) => {
    setState(next);
    if (next.day) setDaily(next);
    remember(next);
  }, []);

  // every screen and every question begins at the top, also on phones
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, state?.phase, state?.answers.length]);

  const heat = screen === "play" && state ? Math.min(1, seen / state.vault) : 0;
  useEffect(() => sound.setHeat(heat), [heat]);

  // the end: sirens, or a fanfare for a great haul (the getaway car was heard on the street)
  useEffect(() => {
    if (screen !== "result" || !state) return;
    sound.stopMusic(1.2);
    if (state.phase === "caught") return sound.play("siren", { seconds: 7 });
    if (percentOf(state.total, state.vault) >= 85)
      return sound.play("win", { delay: 0.6 });
  }, [screen, state]);

  /**
   * Opens the vault door (picture and sound) while the film names load, then `load`s the heist:
   * a new heist's clock only starts once the door is open.
   */
  const enter = async (opens: boolean, load: () => Promise<HeistState>) => {
    if (busy) return;
    sound.unlock();
    setBusy(true);
    setError(false);
    if (opens) {
      setOpening(true);
      sound.play("lock");
      sound.play("door", { delay: 0.75 });
    }
    try {
      // the heist is asked for once the door is open; the screen changes after flying in
      const flown = opens && !still && wait(OPENING_MS);
      await Promise.all([loadFilms(), opens && !still && wait(OPEN_MS)]);
      const [next] = await Promise.all([load(), flown]);
      if (!isOver(next)) sound.startMusic();
      update(next);
      setSeen(next.total);
      setAlarm(false);
      setScreen(isOver(next) ? "result" : "play");
    } catch {
      setError(true);
      setScreen("intro");
    } finally {
      setBusy(false);
      setOpening(false);
    }
  };

  const start = (practice: boolean) =>
    enter(true, async () => {
      const next = await startHeist(practice, loadSaved().seen);
      return next;
    });

  /** on the own computer only: forget today's heist, to play it again */
  const router = useRouter();
  const reset = async () => {
    setBusy(true);
    try {
      await devReset(daily?.id);
      store({ daily: undefined });
      setDaily(null);
      setState(null);
      router.refresh(); // the page brings the new amount
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  };

  // the clock went on meanwhile: ask for the newest state
  const openDaily = () =>
    daily && enter(!isOver(daily), () => readHeist(daily.id));

  /** Sends a move; returns why a film was refused (and the films to choose from). */
  const play = useCallback(
    async (move: HeistAction): Promise<Refusal | undefined> => {
      if (!state || sending.current) return;
      sending.current = true;
      setError(false);
      try {
        const reply = await playHeist(state.id, move);
        if (reply.rejected) {
          sound.play("wrong");
          return { why: reply.rejected, choices: reply.choices };
        }
        update(reply.state); // running away: the street plays the getaway first
      } catch {
        setError(true);
      } finally {
        sending.current = false;
      }
    },
    [state, update],
  );

  /** the money of the last film has been counted in front of the player */
  const counted = useCallback((s: HeistState) => {
    setSeen(s.total);
    if (s.phase === "caught") {
      setAlarm(true);
      sound.stopMusic(0.2);
      sound.play("alarm", { seconds: 3.5 });
    } else sound.play("cash");
  }, []);

  const mood: Mood =
    state?.phase === "caught" && (alarm || screen === "result")
      ? "caught"
      : screen === "result" && state?.phase === "escaped" && state.total > 0
        ? "escaped"
        : "vault";

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <Scene mood={mood} heat={screen === "intro" ? 0.15 : heat} />
      {screen !== "play" && (
        <SoundToggle className="absolute top-3 right-3 z-20 sm:top-5 sm:right-5" />
      )}
      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            day={day}
            vault={vault}
            daily={daily}
            busy={busy}
            opening={opening}
            error={error ? t.heist.error : null}
            onDaily={() => (daily ? openDaily() : start(false))}
            onPractice={() => start(true)}
            onReset={process.env.NODE_ENV === "development" ? reset : undefined}
          />
        )}
        {screen === "play" && state && (
          <PlayScreen
            key={`play-${state.id}`}
            state={state}
            alarm={alarm}
            error={error ? t.heist.error : null}
            onMove={play}
            onCounted={counted}
            onResult={() => setScreen("result")}
            onHome={() => {
              sound.stopMusic(0.5);
              setScreen("intro");
            }}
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
      {/* flying into the vault the screen goes black; the game then comes out of the dark */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-30 bg-black"
        initial={false}
        animate={{ opacity: opening && !still ? 1 : 0 }}
        transition={
          opening
            ? { delay: DIVE_AT, duration: DIVE_FOR, ease: [0.4, 0, 0.8, 0.6] }
            : { duration: 1, ease: "easeOut" }
        }
      />
    </div>
  );
}
