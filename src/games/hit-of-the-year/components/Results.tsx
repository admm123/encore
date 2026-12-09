"use client";
import { POINTS } from "@/games/shared/config";
import { PlayerTag } from "@/games/shared/components/PlayerTag";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import type { Player, RoundResult } from "@/games/shared/types";
import { DECADES, themeFor } from "../lib/decade-theme";
import type { YearRound } from "../types";

const inDecade = (year: number, decade: number) =>
  Math.floor(year / 10) * 10 === decade;

export function verdictFor(share: number): string {
  if (share >= 0.8) return "You're a walking hit parade! 🏆";
  if (share >= 0.55) return "Excellent! Any radio station would hire you. 📻";
  if (share >= 0.3) return "Solid, but put a few more records on. 🎧";
  return "Time for a hits marathon! 💿";
}

/** End of Hit of the Year: the shared podium/summary plus points per decade. */
export function Results({
  players,
  rounds,
  results,
  onPlayAgain,
  onNewPlayers,
}: {
  players: Player[];
  rounds: YearRound[];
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
        tops: "hits",
        seconds: "second-biggest songs",
        topsShort: "Hits",
        overline: "End of the journey",
      }}
      onPlayAgain={onPlayAgain}
      onNewPlayers={onNewPlayers}
    >
      <DecadeTable players={players} rounds={rounds} results={results} />
    </ResultsScreen>
  );
}

/** Points per decade: one card per decade, one line per player. */
function DecadeTable({
  players,
  rounds,
  results,
}: {
  players: Player[];
  rounds: YearRound[];
  results: RoundResult[];
}) {
  const solo = players.length === 1;
  return (
    <div className="mt-10 grid w-full grid-cols-2 gap-3 sm:grid-cols-3">
      {DECADES.map((decade) => {
        const theme = themeFor(decade);
        const decadeResults = results.filter((r) => inDecade(r.key, decade));
        const max =
          rounds.filter((r) => inDecade(r.key, decade)).length * POINTS.top;
        return (
          <div
            key={decade}
            className="rounded-2xl border border-white/10 bg-white/5 p-4 text-left"
          >
            <p
              className="text-sm font-semibold"
              style={{ color: theme.accent }}
            >
              {theme.label}
            </p>
            {players.map((p) => {
              const picks = decadeResults.map((r) =>
                r.picks.find((x) => x.playerId === p.id),
              );
              const points = picks.reduce(
                (sum, x) => sum + (x?.points ?? 0),
                0,
              );
              return (
                <div key={p.id} className="mt-1">
                  <p
                    className={`flex items-baseline justify-between gap-2 ${solo ? "text-2xl font-bold" : "text-sm"}`}
                  >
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
                          key={r.key}
                          title={String(r.key)}
                          className={`h-2 w-2 rounded-full ${
                            picks[i]?.points === POINTS.top
                              ? "bg-green-400"
                              : picks[i]?.points === POINTS.second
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
