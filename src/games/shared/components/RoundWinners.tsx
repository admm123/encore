"use client";
import { useT } from "@/i18n/client";
import { POINTS } from "../config";
import type { GuessRound, Player, RoundResult } from "../types";

/** On the results page: the top song or film of every round, and how many found it. */
export function RoundWinners<R extends GuessRound>({
  title,
  players,
  rounds,
  results,
  subtitleOf,
  valueOf,
}: {
  title: string;
  players: Player[];
  rounds: R[];
  results: RoundResult[];
  subtitleOf: (top: R["songs"][number]) => string;
  valueOf: (round: R) => string;
}) {
  const t = useT();
  return (
    <div className="mt-10 w-full text-left">
      <h3 className="font-display text-lg font-bold">{title}</h3>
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
                  {top && subtitleOf(top)}
                </p>
              </div>
              <div className="text-right text-xs">
                <p className="font-semibold text-white/80">{valueOf(r)}</p>
                {players.length > 1 && (
                  <p className="text-white/40">
                    {t.results.gotIt(gotIt, players.length)}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
