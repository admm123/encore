"use client";
import { motion } from "motion/react";
import { CountUp } from "@/components/ui/CountUp";
import { Vinyl } from "@/components/ui/Vinyl";
import { POINTS } from "../config";
import { DECADES, themeFor } from "../lib/decade-theme";
import { useRounds } from "../lib/rounds-context";
import { standings, verdictFor, type Standing } from "../lib/scoring";
import type { Player, RoundResult } from "../types";
import { PlayerTag } from "./PlayerTag";

const inDecade = (year: number, decade: number) => Math.floor(year / 10) * 10 === decade;

/** End of the game. Alone: score, verdict, decades. With friends: podium and table. */
export function Results({
  players,
  results,
  onPlayAgain,
  onNewPlayers,
}: {
  players: Player[];
  results: RoundResult[];
  onPlayAgain: () => void;
  onNewPlayers: () => void;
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
      {solo ? <SoloSummary standing={table[0]} /> : <Podium table={table} />}

      <DecadeTable players={table.map((s) => s.player)} results={results} />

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

function SoloSummary({ standing }: { standing: Standing }) {
  const { maxPoints } = useRounds();
  return (
    <>
      <Vinyl size={140} spinning />
      <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-white/60">End of the journey</p>
      <h2 className="font-display mt-2 text-8xl font-extrabold tracking-tighter">
        <CountUp to={standing.points} />
        <span className="text-4xl text-white/30"> / {maxPoints} pts</span>
      </h2>
      <p className="mt-3 text-white/60">
        👑 {standing.hits} hits · 🥈 {standing.runnerUps} second-biggest songs
      </p>
      <p className="mt-4 text-xl">{verdictFor(standing.points / maxPoints)}</p>
    </>
  );
}

function Podium({ table }: { table: Standing[] }) {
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
        End of the journey
      </motion.p>
      <motion.h2
        className="font-display mt-2 text-5xl font-extrabold tracking-tight sm:text-7xl"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", delay: 0.2 }}
      >
        {winners.length > 1 ? "It's a tie! 🤝" : `🏆 ${winners[0].player.name} wins!`}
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
            <th className="text-right font-semibold">👑 Hits</th>
            <th className="text-right font-semibold">🥈 #2s</th>
            <th className="text-right font-semibold">Points</th>
          </tr>
        </thead>
        <tbody>
          {table.map((s) => (
            <tr key={s.player.id} className="border-t border-white/10">
              <td className="py-2 text-white/50">{s.rank}.</td>
              <td>
                <PlayerTag player={s.player} className="max-w-[10rem] font-semibold" />
              </td>
              <td className="text-right tabular-nums">{s.hits}</td>
              <td className="text-right tabular-nums">{s.runnerUps}</td>
              <td className="text-right font-bold tabular-nums">{s.points}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/** Points per decade: one card per decade, one line per player. */
function DecadeTable({ players, results }: { players: Player[]; results: RoundResult[] }) {
  const solo = players.length === 1;
  const { rounds } = useRounds();
  return (
    <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
      {DECADES.map((decade) => {
        const theme = themeFor(decade);
        const decadeResults = results.filter((r) => inDecade(r.year, decade));
        const max = rounds.filter((r) => inDecade(r.year, decade)).length * POINTS.hit;
        return (
          <div key={decade} className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left">
            <p className="text-sm font-semibold" style={{ color: theme.accent }}>
              {theme.label}
            </p>
            {players.map((p) => {
              const picks = decadeResults.map((r) => r.picks.find((x) => x.playerId === p.id));
              const points = picks.reduce((sum, x) => sum + (x?.points ?? 0), 0);
              return (
                <div key={p.id} className="mt-1">
                  <p className={`flex items-baseline justify-between gap-2 ${solo ? "text-2xl font-bold" : "text-sm"}`}>
                    {!solo && <PlayerTag player={p} className="min-w-0" />}
                    <span className="tabular-nums">
                      {points}
                      <span className="text-white/40">/{max}</span>
                    </span>
                  </p>
                  {solo && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {decadeResults.map((r, i) => (
                        <span
                          key={r.year}
                          title={String(r.year)}
                          className={`h-2 w-2 rounded-full ${
                            picks[i]?.points === POINTS.hit
                              ? "bg-green-400"
                              : picks[i]?.points === POINTS.runnerUp
                                ? "bg-amber-400"
                                : "bg-red-400"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
