"use client";
import { POINTS } from "@/games/shared/config";
import { DecadeTable } from "@/games/shared/components/DecadeTable";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import type { Player, RoundResult } from "@/games/shared/types";
import type { YearRound } from "../types";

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
