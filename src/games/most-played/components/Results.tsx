"use client";
import { useT } from "@/i18n/client";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import { RoundWinners } from "@/games/shared/components/RoundWinners";
import { POINTS } from "@/games/shared/config";
import type { Player, RoundResult } from "@/games/shared/types";
import { formatValue } from "../lib/format";
import type { MostPlayedRound } from "../types";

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
  const t = useT();
  return (
    <ResultsScreen
      players={players}
      results={results}
      maxPoints={rounds.length * POINTS.top}
      verdicts={t.mostPlayed.verdicts}
      labels={{
        tops: t.mostPlayed.tops,
        seconds: t.results.runnersUp,
        topsShort: "#1",
        overline: t.results.over,
      }}
      onPlayAgain={onPlayAgain}
      onNewPlayers={onNewPlayers}
    >
      <RoundWinners
        title={t.mostPlayed.winners}
        players={players}
        rounds={rounds}
        results={results}
        subtitleOf={(song) => song.artist}
        valueOf={(r) => formatValue(t, r.measure, r.values[r.topId])}
      />
    </ResultsScreen>
  );
}
