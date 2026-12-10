import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db/client";

/** The whole site's numbers, shown in the header (all anonymous totals). */
export type SiteStats = {
  visitors: number; // sum of daily unique visitors, all time
  gamesPlayed: number;
  gamesToday: number;
  rightGuesses: number; // picks that found the right song / film (10 points)
};

/** null when the database can't be reached: pages then show without numbers. */
async function query<T>(statement: SQL): Promise<T[] | null> {
  try {
    return (await db.execute(statement)).rows as T[];
  } catch (error) {
    console.error("public stats unavailable:", (error as Error).message);
    return null;
  }
}

export async function getSiteStats(): Promise<SiteStats | null> {
  const rows = await query<SiteStats>(sql`
    select
      (select count(*)::int from daily_visitors) as visitors,
      (select count(*)::int from game_sessions) as "gamesPlayed",
      (select count(*)::int from game_sessions where started_at::date = current_date) as "gamesToday",
      (select count(*)::int from hit_of_the_year_picks where points = 10)
        + (select count(*)::int from most_played_picks where points = 10)
        + (select count(*)::int from box_office_picks where points = 10) as "rightGuesses"`);
  return rows?.[0] ?? null;
}

/** Games started per game slug, for the cards on the home pages. */
export async function getPlaysByGame(): Promise<Record<string, number> | null> {
  const rows = await cachedPlays();
  return rows && Object.fromEntries(rows.map((r) => [r.slug, r.plays]));
}

/** Counted at most once a minute, so visitors don't hit the database on every view. */
const cachedPlays = unstable_cache(
  () =>
    query<{ slug: string; plays: number }>(
      sql`select game_slug as slug, count(*)::int as plays from game_sessions group by game_slug`,
    ),
  ["plays-by-game"],
  { revalidate: 60 },
);
