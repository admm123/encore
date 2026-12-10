"use client";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import { RoundWinners } from "@/games/shared/components/RoundWinners";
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
      <RoundWinners
        title="The most played song of each round"
        players={players}
        rounds={rounds}
        results={results}
        subtitleOf={(song) => song.artist}
        valueOf={(r) => formatValue(r.measure, r.values[r.topId])}
      />
    </ResultsScreen>
  );
}
