"use client";
import { motion } from "motion/react";
import { POINTS } from "../config";
import { bestPoints } from "../lib/scoring";
import { useRounds } from "../lib/rounds-context";
import type { RoundResult } from "../types";

const colorFor = (points: number) =>
  points >= POINTS.hit ? "#22c55e" : points >= POINTS.runnerUp ? "#f59e0b" : "#ef4444";

/** One bar per year: green = someone found the hit, amber = best was the #2 song, red = missed. */
export function Timeline({ index, results, accent }: { index: number; results: RoundResult[]; accent: string }) {
  const { rounds } = useRounds();
  return (
    <div className="relative z-20 mx-auto mt-4 max-w-6xl px-4 sm:px-6">
      <div className="flex h-6 items-center gap-[3px]">
        {rounds.map((r, i) => {
          const result = results.find((x) => x.year === r.year);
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
