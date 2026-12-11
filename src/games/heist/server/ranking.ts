import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { heistGames } from "@/db/schema";
import { percentOf } from "../lib/percent";
import type { HeistRanking } from "../types";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const RANKING_STEPS = 10;

/**
 * Where a finished daily heist stands among all finished heists of the same day.
 * Only results are read: no names, nothing about the players. null: not a finished daily heist.
 */
export async function rankingOf(id: string): Promise<HeistRanking | null> {
  if (!UUID.test(id)) return null;
  const [game] = await db
    .select()
    .from(heistGames)
    .where(eq(heistGames.sessionId, id));
  if (!game?.day || game.status === "playing") return null;

  // players per whole percent; the same rounding down as everywhere (percentOf)
  const share = sql<number>`case when ${heistGames.status} = 'caught' then 0
    else floor(${heistGames.total}::numeric * 100 / ${heistGames.vault}) end`;
  const rows = await db
    .select({ percent: share, players: sql<number>`count(*)` })
    .from(heistGames)
    .where(
      and(
        eq(heistGames.day, game.day),
        inArray(heistGames.status, ["escaped", "caught"]),
      ),
    )
    .groupBy(share);

  const mine = game.status === "caught" ? 0 : percentOf(game.total, game.vault);
  let players = 0;
  let above = 0;
  let below = 0;
  const counts = Array<number>(RANKING_STEPS).fill(0);
  for (const row of rows) {
    const percent = Number(row.percent);
    const n = Number(row.players);
    players += n;
    if (percent > mine) above += n;
    if (percent < mine) below += n;
    counts[Math.min(RANKING_STEPS - 1, Math.floor(percent / 10))] += n;
  }
  return {
    players,
    place: above + 1,
    beaten: players > 1 ? Math.floor((below / (players - 1)) * 100) : null,
    mine,
    counts,
  };
}
