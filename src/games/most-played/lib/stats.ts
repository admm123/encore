import { postEvent } from "@/lib/tracking/client";
import type { StatsApi } from "@/games/shared/lib/stats";
import type { Deal } from "../types";

const BASE = "/api/games/most-played";

/** Deals a fresh game. Unlike stats calls this one must work: it throws when it can't. */
export async function deal(
  genreId: string,
  rounds: number,
  playerCount: number,
  recentlySeen: number[],
): Promise<Deal> {
  const res = await fetch(`${BASE}/deal`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ genreId, rounds, playerCount, recentlySeen }),
  });
  if (!res.ok) throw new Error(`deal failed: ${res.status}`);
  return (await res.json()) as Deal;
}

/** Anonymous stats of Most Played (round key = round number). */
export const mostPlayedStats: StatsApi = {
  round: (sessionId, round, picks) =>
    postEvent(`${BASE}/sessions/${sessionId}/rounds`, { round, picks }),
  finish: (sessionId) => postEvent(`${BASE}/sessions/${sessionId}/finish`, {}),
};
