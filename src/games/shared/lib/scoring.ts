import { POINTS } from "../config";
import type { GuessRound, Player, RoundResult } from "../types";

export function pointsFor(round: GuessRound, songId: number): number {
  if (songId === round.topId) return POINTS.top;
  if (songId === round.secondId) return POINTS.second;
  return POINTS.miss;
}

/** `tops` = picks that found the round's top song, `seconds` = picks of the runner-up. */
export type Standing = {
  player: Player;
  points: number;
  tops: number;
  seconds: number;
  rank: number;
};

/** Players sorted by points (then by top picks); equal points and tops share a rank. */
export function standings(
  players: Player[],
  results: RoundResult[],
): Standing[] {
  const rows = players.map((player) => {
    const picks = results.flatMap((r) =>
      r.picks.filter((p) => p.playerId === player.id),
    );
    return {
      player,
      points: picks.reduce((sum, p) => sum + p.points, 0),
      tops: picks.filter((p) => p.points === POINTS.top).length,
      seconds: picks.filter((p) => p.points === POINTS.second).length,
      rank: 0,
    };
  });
  rows.sort((a, b) => b.points - a.points || b.tops - a.tops);
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    row.rank =
      prev && prev.points === row.points && prev.tops === row.tops
        ? prev.rank
        : i + 1;
  });
  return rows;
}

export function pointsOf(playerId: string, results: RoundResult[]): number {
  return results.reduce(
    (sum, r) =>
      sum + (r.picks.find((p) => p.playerId === playerId)?.points ?? 0),
    0,
  );
}

/** Best result anyone got in a round: used to colour the timeline. */
export function bestPoints(result: RoundResult): number {
  return Math.max(0, ...result.picks.map((p) => p.points));
}

/** How many top picks in a row for one player, counting back from the latest round. */
export function topStreak(playerId: string, results: RoundResult[]): number {
  let streak = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    if (
      results[i].picks.find((p) => p.playerId === playerId)?.points !==
      POINTS.top
    )
      break;
    streak++;
  }
  return streak;
}

/**
 * Turn order in a round: the starting player moves one seat each round,
 * so nobody always picks first (or always gets to see everyone's picks).
 */
export function turnOrder(players: Player[], roundIndex: number): Player[] {
  const shift = roundIndex % players.length;
  return [...players.slice(shift), ...players.slice(0, shift)];
}
