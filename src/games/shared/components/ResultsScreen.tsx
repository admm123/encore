"use client";
import { motion } from "motion/react";
import { CountUp } from "@/components/ui/CountUp";
import { Vinyl } from "@/components/ui/Vinyl";
import { standings, type Standing } from "../lib/scoring";
import type { Player, RoundResult } from "../types";
import { PlayerTag } from "./PlayerTag";

/** How a game names the top and runner-up picks in its results. */
export type ResultLabels = {
  /** e.g. "hits" ("👑 12 hits") */
  tops: string;
  /** e.g. "second-biggest songs" */
  seconds: string;
  /** table column, e.g. "Hits" */
  topsShort: string;
  /** small line above the score, e.g. "End of the journey" */
  overline: string;
};

/**
 * End of a game. Alone: score and a verdict. With friends: podium and table.
 * `children` adds a game-specific breakdown (e.g. points per decade).
 */
export function ResultsScreen({
  players,
  results,
  maxPoints,
  verdictFor,
  labels,
  disc = <Vinyl size={140} spinning />,
  onPlayAgain,
  onNewPlayers,
  children,
}: {
  players: Player[];
  results: RoundResult[];
  maxPoints: number;
  /** verdict line for a solo player, from the share of points (0–1) */
  verdictFor: (share: number) => string;
  labels: ResultLabels;
  /** picture above a solo score */
  disc?: React.ReactNode;
  onPlayAgain: () => void;
  onNewPlayers: () => void;
  children?: React.ReactNode;
}) {
  const table = standings(players, results);
  const solo = players.length === 1;

  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-4xl flex-col items-center justify-center px-6 py-16 text-center"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
    >
      {solo ? (
        <SoloSummary
          standing={table[0]}
          maxPoints={maxPoints}
          verdict={verdictFor(maxPoints ? table[0].points / maxPoints : 0)}
          labels={labels}
          disc={disc}
        />
      ) : (
        <Podium table={table} labels={labels} />
      )}

      {children}

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <button onClick={onPlayAgain} className="btn-primary px-10">
          Play again
        </button>
        <button onClick={onNewPlayers} className="btn-ghost px-8">
          {solo ? "Add players" : "Change players"}
        </button>
      </div>
    </motion.main>
  );
}

function SoloSummary({
  standing,
  maxPoints,
  verdict,
  labels,
  disc,
}: {
  standing: Standing;
  maxPoints: number;
  verdict: string;
  labels: ResultLabels;
  disc: React.ReactNode;
}) {
  return (
    <>
      {disc}
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-white/60">
        {labels.overline}
      </p>
      <h2 className="font-display mt-2 text-8xl font-extrabold tracking-tighter">
        <CountUp to={standing.points} />
        <span className="ml-2 text-4xl tracking-normal text-white/30">
          / {maxPoints} pts
        </span>
      </h2>
      <p className="mt-3 text-white/60">
        👑 {standing.tops} {labels.tops} · 🥈 {standing.seconds}{" "}
        {labels.seconds}
      </p>
      <p className="mt-4 text-xl">{verdict}</p>
    </>
  );
}

function Podium({
  table,
  labels,
}: {
  table: Standing[];
  labels: ResultLabels;
}) {
  const winners = table.filter((s) => s.rank === 1);
  // podium order on screen: 2nd, 1st, 3rd
  const top = [table[1], table[0], table[2]].filter(Boolean);
  const heights: Record<number, string> = { 1: "h-36", 2: "h-24", 3: "h-16" };

  return (
    <>
      <motion.p
        className="text-sm font-semibold uppercase tracking-[0.3em] text-white/60"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {labels.overline}
      </motion.p>
      <motion.h2
        className="font-display mt-2 text-5xl font-extrabold tracking-tight sm:text-7xl"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
      >
        {winners.length > 1
          ? "It's a tie! 🤝"
          : `🏆 ${winners[0].player.name} wins!`}
      </motion.h2>

      <div className="mt-10 flex items-end justify-center gap-3">
        {top.map((s, i) => (
          <motion.div
            key={s.player.id}
            className="flex w-28 flex-col items-center sm:w-36"
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.15 }}
          >
            <PlayerTag player={s.player} className="max-w-full font-bold" />
            <span className="mt-1 text-2xl font-extrabold tabular-nums">
              <CountUp to={s.points} />
            </span>
            <div
              className={`mt-2 flex w-full items-start justify-center rounded-t-2xl pt-2 text-2xl font-extrabold text-black ${heights[s.rank] ?? "h-12"}`}
              style={{ backgroundColor: s.player.color }}
            >
              {s.rank}
            </div>
          </motion.div>
        ))}
      </div>

      <table className="mt-8 w-full max-w-lg text-left text-sm">
        <thead className="text-white/40">
          <tr>
            <th className="py-2 font-semibold">#</th>
            <th className="font-semibold">Player</th>
            <th className="text-right font-semibold">👑 {labels.topsShort}</th>
            <th className="text-right font-semibold">🥈 #2s</th>
            <th className="text-right font-semibold">Points</th>
          </tr>
        </thead>
        <tbody>
          {table.map((s) => (
            <tr key={s.player.id} className="border-t border-white/10">
              <td className="py-2 text-white/50">{s.rank}.</td>
              <td>
                <PlayerTag
                  player={s.player}
                  className="max-w-[10rem] font-semibold"
                />
              </td>
              <td className="text-right tabular-nums">{s.tops}</td>
              <td className="text-right tabular-nums">{s.seconds}</td>
              <td className="text-right font-bold tabular-nums">{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
