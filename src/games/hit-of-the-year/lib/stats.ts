import { postEvent } from "@/lib/tracking/client";
import type { StatsApi } from "@/games/shared/lib/stats";

/** Anonymous stats endpoints of Hit of the Year (round key = year). */
const BASE = "/api/games/hit-of-the-year/sessions";

export async function startSession(
  editionId: string,
  playerCount: number,
): Promise<string | null> {
  const res = await postEvent<{ id: string }>(BASE, { editionId, playerCount });
  return res?.id ?? null;
}

export const hitOfTheYearStats: StatsApi = {
  round: (sessionId, year, picks) =>
    postEvent(`${BASE}/${sessionId}/rounds`, { year, picks }),
  finish: (sessionId) => postEvent(`${BASE}/${sessionId}/finish`, {}),
};
