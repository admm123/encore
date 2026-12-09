"use client";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import { POINTS } from "@/games/shared/config";
import type { Player, RoundResult } from "@/games/shared/types";
import { formatValue } from "../lib/format";
import type { MostPlayedRound } from "../types";

export function verdictFor(share: number): string {
  if (share >= 0.8) return "You know the scene inside out! 🏆";
  if (share >= 0.55) return "Strong! Mainstage material. 🔥";
  if (share >= 0.3)
    return "Not bad — a few more festivals and you're there. 🎧";
  return "Time to crank up the playlists! 🔊";
}

/** End of Most Played: the shared podium plus the most played song of every round. */
export function Results({
  players,
  rounds,
  results,
  onPlayAgain,
  onNewPlayers,
}: {
  players: Player[];
  rounds: MostPlayedRound[];
  results: RoundResult[];
  onPlayAgain: () => void;
  onNewPlayers: () => void;
}) {
  return (
    <ResultsScreen
      players={players}
      results={results}
      maxPoints={rounds.length * POINTS.top}
      verdictFor={verdictFor}
      labels={{
        tops: "most played songs",
        seconds: "runners-up",
        topsShort: "#1s",
        overline: "Game over",
      }}
      onPlayAgain={onPlayAgain}
      onNewPlayers={onNewPlayers}
    >
      <div className="mt-10 w-full text-left">
        <h3 className="font-display text-lg font-bold">
          The most played song of each round
        </h3>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2">
          {rounds.map((r) => {
            const top = r.songs.find((s) => s.id === r.topId);
            const result = results.find((x) => x.key === r.key);
            const gotIt =
              result?.picks.filter((p) => p.points === POINTS.top).length ?? 0;
            return (
              <li
                key={r.key}
                className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <span className="w-6 text-sm font-bold text-white/40 tabular-nums">
                  {r.key}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{top?.title}</p>
                  <p className="truncate text-sm text-white/60">
                    {top?.artist}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-semibold text-white/80">
                    {formatValue(r.measure, r.values[r.topId])}
                  </p>
                  {players.length > 1 && (
                    <p className="text-white/40">
                      {gotIt}/{players.length} got it
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </ResultsScreen>
  );
}
