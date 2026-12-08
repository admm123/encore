"use client";
import { motion } from "motion/react";

/** Top bar during a game: back to the start screen, streak, score. */
export function GameBar({
  accent,
  streak,
  score,
  answered,
  onHome,
}: {
  accent: string;
  streak: number;
  score: number;
  answered: number;
  onHome: () => void;
}) {
  return (
    <header className="relative z-20 mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 pt-4 sm:px-6">
      <button
        onClick={onHome}
        className="font-display text-lg font-extrabold tracking-tight opacity-90 hover:opacity-100"
      >
        Hit of the Year<span style={{ color: accent }}>.</span>
      </button>
      <div className="flex items-center gap-2 text-sm">
        {streak >= 2 && (
          <motion.span
            key={streak}
            initial={{ scale: 1.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-full bg-white/10 px-3 py-1 font-semibold"
          >
            🔥 {streak} in a row
          </motion.span>
        )}
        <span className="rounded-full bg-white/10 px-3 py-1 font-semibold tabular-nums">
          {score} / {answered}
        </span>
      </div>
    </header>
  );
}
