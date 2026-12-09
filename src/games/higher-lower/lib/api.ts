import { postEvent } from "@/lib/tracking/client";
import type { Chain } from "../types";

const BASE = "/api/games/higher-lower";

/** Deals a fresh game. Unlike stats calls this one must work: it throws when it can't. */
export async function dealChain(
  genreId: string,
  recentlySeen: number[],
): Promise<Chain> {
  const res = await fetch(`${BASE}/deal`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ genreId, recentlySeen }),
  });
  if (!res.ok) throw new Error(`deal failed: ${res.status}`);
  return (await res.json()) as Chain;
}

/** Anonymous stats: the final streak. */
export const finishGame = (sessionId: string, streak: number) =>
  postEvent(`${BASE}/sessions/${sessionId}/finish`, { streak });

/** Best streak per genre, kept in this browser only. */
const bestKey = (genreId: string) => `encore:higher-lower:best:${genreId}`;
export function loadBest(genreId: string): number {
  try {
    return Number(localStorage.getItem(bestKey(genreId))) || 0;
  } catch {
    return 0;
  }
}
export function saveBest(genreId: string, streak: number) {
  try {
    if (streak > loadBest(genreId))
      localStorage.setItem(bestKey(genreId), String(streak));
  } catch {}
}
