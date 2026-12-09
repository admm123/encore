"use client";
import { motion } from "motion/react";
import { POINTS } from "../config";
import { bestPoints } from "../lib/scoring";
import type { GuessRound, RoundResult } from "../types";

const colorFor = (points: number) =>
  points >= POINTS.top
    ? "#22c55e"
    : points >= POINTS.second
      ? "#f59e0b"
      : "#ef4444";

/**
 * One bar per round: green = someone found the top song, amber = best was the #2, red = missed.
 * `marker` can label some bars (e.g. the first year of each decade).
 */
export function Timeline({
  rounds,
  index,
  results,
  accent,
  marker,
}: {
  rounds: GuessRound[];
  index: number;
  results: RoundResult[];
  accent: string;
  marker?: (round: GuessRound, i: number) => string | null;
}) {
  return (
    <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="flex h-6 items-center gap-[3px]">
        {rounds.map((r, i) => {
          const result = results.find((x) => x.key === r.key);
          const current = i === index;
          const label = marker?.(r, i);
          return (
            <div key={r.key} className="relative flex flex-1 justify-center">
              {label && (
                <span className="absolute -top-4 text-[10px] font-semibold text-white/40">
                  {label}
                </span>
              )}
              <motion.div
                layout
                className="h-2 w-full rounded-full"
                animate={{
                  backgroundColor: result
                    ? colorFor(bestPoints(result))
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
