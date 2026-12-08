"use client";
import { motion } from "motion/react";
import { CountUp } from "@/components/ui/CountUp";
import { Vinyl } from "@/components/ui/Vinyl";
import { DECADES, themeFor } from "../lib/decade-theme";
import { countCorrect, verdictFor } from "../lib/scoring";
import { FIRST_YEAR, ROUNDS } from "../rounds";
import type { Answer } from "../types";

/** End of the game: total score, a verdict and a breakdown per decade. */
export function Results({ answers, onRestart }: { answers: Answer[]; onRestart: () => void }) {
  const score = countCorrect(answers);
  const total = ROUNDS.length;

  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      <Vinyl size={140} spinning />
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-white/60">End of the journey</p>
      <h2 className="font-display mt-2 text-8xl font-extrabold tracking-tighter">
        <CountUp to={score} />
        <span className="text-white/30">/{total}</span>
      </h2>
      <p className="mt-4 text-xl">{verdictFor(score / total)}</p>

      <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
        {DECADES.map((decade) => {
          const inDecade = answers.filter((a) => Math.floor(a.year / 10) * 10 === decade);
          const theme = themeFor(decade);
          return (
            <div key={decade} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
              <p className="text-sm font-semibold" style={{ color: theme.accent }}>
                {theme.label}
              </p>
              <p className="text-2xl font-bold tabular-nums">
                {countCorrect(inDecade)}
                <span className="text-white/40">/{inDecade.length}</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-1">
                {inDecade.map((a) => (
                  <span
                    key={a.year}
                    title={String(a.year)}
                    className={`h-2 w-2 rounded-full ${a.correct ? "bg-green-400" : "bg-red-400"}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <button onClick={onRestart} className="btn-primary mt-10 px-10">
        Play again from {FIRST_YEAR}
      </button>
    </motion.main>
  );
}
