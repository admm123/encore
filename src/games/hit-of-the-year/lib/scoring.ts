import { POINTS } from "../config";
import type { Player, RoundResult, YearRound } from "../types";

export function pointsFor(round: YearRound, songId: number): number {
  if (songId === round.hitId) return POINTS.hit;
  if (songId === round.runnerUpId) return POINTS.runnerUp;
  return POINTS.miss;
}

export type Standing = { player: Player; points: number; hits: number; runnerUps: number; rank: number };

/** Players sorted by points (then by hits); equal points and hits share a rank. */
export function standings(players: Player[], results: RoundResult[]): Standing[] {
  const rows = players.map((player) => {
    const picks = results.flatMap((r) => r.picks.filter((p) => p.playerId === player.id));
    return {
      player,
      points: picks.reduce((sum, p) => sum + p.points, 0),
      hits: picks.filter((p) => p.points === POINTS.hit).length,
      runnerUps: picks.filter((p) => p.points === POINTS.runnerUp).length,
      rank: 0,
    };
  });
  rows.sort((a, b) => b.points - a.points || b.hits - a.hits);
  rows.forEach((row, i) => {
    const prev = rows[i - 1];
    row.rank = prev && prev.points === row.points && prev.hits === row.hits ? prev.rank : i + 1;
  });
  return rows;
}

export function pointsOf(playerId: string, results: RoundResult[]): number {
  return results.reduce((sum, r) => sum + (r.picks.find((p) => p.playerId === playerId)?.points ?? 0), 0);
}

/** Best result anyone got in a year: used to colour the timeline. */
export function bestPoints(result: RoundResult): number {
  return Math.max(0, ...result.picks.map((p) => p.points));
}

/** How many hits in a row for one player, counting back from the latest year. */
export function hitStreak(playerId: string, results: RoundResult[]): number {
  let streak = 0;
  for (let i = results.length - 1; i >= 0; i--) {
    if (results[i].picks.find((p) => p.playerId === playerId)?.points !== POINTS.hit) break;
    streak++;
  }
  return streak;
}

/**
 * Turn order in a year: the starting player moves one seat each year,
 * so nobody always picks first (or always gets to see everyone's picks).
 */
export function turnOrder(players: Player[], roundIndex: number): Player[] {
  const shift = roundIndex % players.length;
  return [...players.slice(shift), ...players.slice(0, shift)];
}

export function verdictFor(share: number): string {
  if (share >= 0.8) return "You're a walking hit parade! 🏆";
  if (share >= 0.55) return "Excellent! Any radio station would hire you. 📻";
  if (share >= 0.3) return "Solid, but put a few more records on. 🎧";
  return "Time for a Czechoslovak hits marathon! 💿";
}
