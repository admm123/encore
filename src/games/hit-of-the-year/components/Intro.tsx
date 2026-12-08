"use client";
import { motion } from "motion/react";
import { Vinyl } from "@/components/ui/Vinyl";
import { FIRST_YEAR, LAST_YEAR, ROUNDS } from "../rounds";
import type { SavedGame } from "../lib/saved-game";

export function Intro({ saved, onStart }: { saved: SavedGame | null; onStart: (resume: boolean) => void }) {
  const canResume = saved && saved.index > 0 && saved.index < ROUNDS.length;
  const appear = (delay: number) => ({
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { delay },
  });

  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-3xl flex-col items-center justify-center px-6 py-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
    >
      <Vinyl size={180} spinning />
      <motion.p
        className="mt-10 text-sm font-semibold uppercase tracking-[0.3em] text-amber-300"
        {...appear(0.2)}
      >
        🇸🇰 Slovak &amp; Czech hits 🇨🇿
      </motion.p>
      <motion.h1
        className="font-display mt-3 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl"
        {...appear(0.3)}
      >
        Hit of the Year
        <br />
        <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
          {FIRST_YEAR}–{LAST_YEAR}
        </span>
      </motion.h1>
      <motion.p className="mt-6 max-w-xl text-lg text-white/70" {...appear(0.45)}>
        Travel through time, year by year. Each year plays 10 songs — guess which one was the
        biggest hit.
      </motion.p>
      <motion.div className="mt-10 flex flex-col gap-3 sm:flex-row" {...appear(0.6)}>
        {canResume && (
          <button onClick={() => onStart(true)} className="btn-primary px-8">
            Continue from {ROUNDS[saved!.index].year}
          </button>
        )}
        <button onClick={() => onStart(false)} className={canResume ? "btn-ghost px-8" : "btn-primary px-10"}>
          {canResume ? "Start over" : `Start — ${FIRST_YEAR}`}
        </button>
      </motion.div>
      <p className="mt-8 text-xs text-white/40">
        Song previews: Deezer · Popularity: Deezer plays · Release years: MusicBrainz
      </p>
    </motion.main>
  );
}
