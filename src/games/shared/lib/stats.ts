import type { Pick, Player } from "../types";

/** How a game reports itself to the anonymous stats (each game has its own endpoints). */
export type StatsApi = {
  /** a round was played: players are sent as seat numbers, never names */
  round(
    sessionId: string,
    key: number,
    picks: { seat: number; songId: number; turn: number }[],
  ): Promise<unknown>;
  finish(sessionId: string): Promise<unknown>;
};

/** Picks of a round in the form the stats endpoints expect. */
export function picksForStats(players: Player[], picks: Pick[]) {
  return picks.map((p, turn) => ({
    seat: players.findIndex((pl) => pl.id === p.playerId),
    songId: p.songId,
    turn,
  }));
}
