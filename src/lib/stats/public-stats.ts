import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";

/** Numbers shown publicly on the landing page (all anonymous totals). */
export type PublicStats = {
  visitors: number; // sum of daily unique visitors, all time
  gamesPlayed: number;
  gamesToday: number;
  hitsFound: number; // picks that found the right song (10 points), in every game
  playsByGame: Record<string, number>;
};

/** null when the database can't be reached: the page then shows without numbers. */
export async function getPublicStats(): Promise<PublicStats | null> {
  try {
    const [totals] = (
      await db.execute(sql`
        select
          (select count(*)::int from daily_visitors) as visitors,
          (select count(*)::int from game_sessions) as "gamesPlayed",
          (select count(*)::int from game_sessions where started_at::date = current_date) as "gamesToday",
          (select count(*)::int from hit_of_the_year_picks where points = 10)
            + (select count(*)::int from most_played_picks where points = 10) as "hitsFound"`)
    ).rows as Omit<PublicStats, "playsByGame">[];
    const plays = (
      await db.execute(
        sql`select game_slug as slug, count(*)::int as plays from game_sessions group by game_slug`,
      )
    ).rows as { slug: string; plays: number }[];
    return {
      ...totals,
      playsByGame: Object.fromEntries(plays.map((p) => [p.slug, p.plays])),
    };
  } catch (error) {
    console.error("landing stats unavailable:", (error as Error).message);
    return null;
  }
}
