import { postEvent } from "@/lib/tracking/client";
import type { Pick, Player } from "../types";

/**
 * Anonymous game stats: number of players, picks and points. Nicknames never leave the browser;
 * players are sent as seat numbers (0 = first on the setup screen).
 */
const BASE = "/api/games/hit-of-the-year/sessions";

export async function startSession(editionId: string, playerCount: number): Promise<string | null> {
  const res = await postEvent<{ id: string }>(BASE, { editionId, playerCount });
  return res?.id ?? null;
}

export function recordRound(sessionId: string, year: number, players: Player[], picks: Pick[]) {
  return postEvent(`${BASE}/${sessionId}/rounds`, {
    year,
    picks: picks.map((p, turn) => ({ seat: players.findIndex((pl) => pl.id === p.playerId), songId: p.songId, turn })),
  });
}

export function finishSession(sessionId: string) {
  return postEvent(`${BASE}/${sessionId}/finish`, {});
}
