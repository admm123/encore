"use client";
import { motion } from "motion/react";
import { ROUNDS } from "../rounds";
import type { Answer } from "../types";

/** One bar per year: green = right, red = wrong, accent = current. */
export function Timeline({ index, answers, accent }: { index: number; answers: Answer[]; accent: string }) {
  return (
    <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="flex h-6 items-center gap-[3px]">
        {ROUNDS.map((r, i) => {
          const answer = answers.find((a) => a.year === r.year);
          const current = i === index;
          return (
            <div key={r.year} className="relative flex flex-1 justify-center">
              {r.year % 10 === 0 && (
                <span className="absolute -top-4 text-[10px] font-semibold text-white/40">{r.year}</span>
              )}
              <motion.div
                layout
                className="h-2 w-full rounded-full"
                animate={{
                  backgroundColor: answer
                    ? answer.correct
                      ? "#22c55e"
                      : "#ef4444"
                    : current
                      ? accent
                      : "rgba(255,255,255,0.12)",
                  scaleY: current ? 2 : 1,
                }}
                transition={{ duration: 0.4 }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
