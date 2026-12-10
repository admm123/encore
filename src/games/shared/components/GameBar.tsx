"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import { pointsOf, topStreak } from "../lib/scoring";
import type { Player, RoundResult } from "../types";

/**
 * Top bar during a game. Alone: streak and points.
 * With friends: every player's points, the one whose turn it is highlighted.
 */
export function GameBar({
  title,
  accent,
  players,
  results,
  currentPlayerId,
  onHome,
}: {
  title: string;
  accent: string;
  players: Player[];
  results: RoundResult[];
  currentPlayerId: string | null;
  onHome: () => void;
}) {
  const t = useT();
  const solo = players.length === 1;
  const streak = solo ? topStreak(players[0].id, results) : 0;

  return (
    <header className="relative z-20 mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 pt-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onHome}
          className="font-display text-lg font-extrabold tracking-tight opacity-90 hover:opacity-100"
        >
          {title}
          <span style={{ color: accent }}>.</span>
        </button>
        <FullscreenButton />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2 text-sm">
        {solo && streak >= 2 && (
          <motion.span
            key={streak}
            initial={{ scale: 1.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="rounded-full bg-white/10 px-3 py-1 font-semibold"
          >
            🔥 {t.round.inARow(streak)}
          </motion.span>
        )}
        {players.map((p) => {
          const active = p.id === currentPlayerId;
          return (
            <motion.span
              key={p.id}
              animate={{ scale: active ? 1.08 : 1 }}
              className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 font-semibold"
              style={{ boxShadow: active ? `0 0 0 2px ${p.color}` : undefined }}
            >
              {!solo && (
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: p.color }}
                />
              )}
              {!solo && <span className="max-w-[7rem] truncate">{p.name}</span>}
              <span className="tabular-nums">{pointsOf(p.id, results)}</span>
              {solo && (
                <span className="text-white/50">
                  {t.pts(pointsOf(p.id, results))}
                </span>
              )}
            </motion.span>
          );
        })}
      </div>
    </header>
  );
}
