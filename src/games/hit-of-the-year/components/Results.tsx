"use client";
import { useT } from "@/i18n/client";
import { POINTS } from "@/games/shared/config";
import { DecadeTable } from "@/games/shared/components/DecadeTable";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import type { Player, RoundResult } from "@/games/shared/types";
import type { YearRound } from "../types";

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
  const { hitOfTheYear: t } = useT();
  return (
    <ResultsScreen
      players={players}
      results={results}
      maxPoints={rounds.length * POINTS.top}
      verdicts={t.verdicts}
      labels={{
        tops: t.tops,
        seconds: t.seconds,
        topsShort: t.topsShort,
        overline: t.over,
      }}
      onPlayAgain={onPlayAgain}
      onNewPlayers={onNewPlayers}
    >
      <DecadeTable players={players} rounds={rounds} results={results} />
    </ResultsScreen>
  );
}
