import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { TENANTS } from "@/config/tenants";
import { GAMES, gameHref } from "@/games/registry";
import { dailyPageViews, dailyVisitors } from "@/db/schema";
import {
  badRequest,
  guardTracking,
  noContent,
  readJson,
} from "@/lib/tracking/guard";
import { today } from "@/lib/tracking/request";

/** Only real pages are counted, so nobody can fill the stats with made-up addresses. */
const KNOWN_PAGES = new Set([
  "/",
  ...TENANTS.map((t) => t.href),
  ...GAMES.map(gameHref),
]);

/** A page was shown: counts the view and today's anonymous visitor. */
export async function POST(req: Request) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;

  const body = await readJson<{ path?: unknown }>(req);
  const path =
    typeof body?.path === "string"
      ? body.path.split("?")[0].slice(0, 200)
      : null;
  if (!path || !KNOWN_PAGES.has(path)) return badRequest("unknown page");

  const day = today();
  await db
    .insert(dailyVisitors)
    .values({ day, visitorHash: guard.visitor })
    .onConflictDoNothing();
  await db
    .insert(dailyPageViews)
    .values({ day, path, views: 1 })
    .onConflictDoUpdate({
      target: [dailyPageViews.day, dailyPageViews.path],
      set: { views: sql`${dailyPageViews.views} + 1` },
    });
  return noContent();
}
