import { postEvent } from "@/lib/tracking/client";
import type { StatsApi } from "@/games/shared/lib/stats";

/** Anonymous stats endpoints of Blockbuster of the Year (round key = year). */
const BASE = "/api/games/blockbuster-of-the-year/sessions";

export async function startSession(
  playerCount: number,
): Promise<string | null> {
  const res = await postEvent<{ id: string }>(BASE, { playerCount });
  return res?.id ?? null;
}

export const blockbusterStats: StatsApi = {
  round: (sessionId, year, picks) =>
    postEvent(`${BASE}/${sessionId}/rounds`, { year, picks }),
  finish: (sessionId) => postEvent(`${BASE}/${sessionId}/finish`, {}),
};
