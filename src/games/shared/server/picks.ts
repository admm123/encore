import "server-only";
import { POINTS } from "../config";

export type PickInput = { seat: number; songId: number; turn: number };

/** Points of a pick, worked out on the server from the round's top and runner-up. */
export const pointsFor = (topId: number, secondId: number, songId: number) =>
  songId === topId
    ? POINTS.top
    : songId === secondId
      ? POINTS.second
      : POINTS.miss;

/** One pick per player, valid seats and turns, and only songs that were in the round. */
export function validPicks(
  picks: PickInput[],
  playerCount: number,
  songIds: Set<number>,
): boolean {
  const seats = new Set(picks.map((p) => p.seat));
  return (
    picks.length === playerCount &&
    seats.size === picks.length &&
    picks.every(
      (p) =>
        Number.isInteger(p.seat) &&
        p.seat >= 0 &&
        p.seat < playerCount &&
        Number.isInteger(p.turn) &&
        p.turn >= 0 &&
        p.turn < playerCount &&
        songIds.has(p.songId),
    )
  );
}

/** Reads `{ picks: [{seat, songId, turn}] }` from a request body. */
export function parsePicks(raw: unknown): PickInput[] {
  return Array.isArray(raw)
    ? (raw as Record<string, unknown>[]).map((p) => ({
        seat: Number(p?.seat),
        songId: Number(p?.songId),
        turn: Number(p?.turn),
      }))
    : [];
}

/** Final points per seat (highest first) from summed picks. */
export function finalScores(
  playerCount: number,
  totals: { seat: number; points: number }[],
): number[] {
  return Array.from(
    { length: playerCount },
    (_, seat) => totals.find((t) => t.seat === seat)?.points ?? 0,
  ).sort((a, b) => b - a);
}
