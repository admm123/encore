import "server-only";
import { sql } from "drizzle-orm";
import { tenantGames, type TenantId } from "@/config/tenants";
import { db } from "@/db/client";

/** Numbers shown publicly on a tenant's home page (all anonymous totals). */
export type PublicStats = {
  visitors: number; // sum of daily unique visitors of the whole site, all time
  gamesPlayed: number;
  gamesToday: number;
  hitsFound: number; // picks that found the right song / film (10 points)
  playsByGame: Record<string, number>;
};

/** null when the database can't be reached: the page then shows without numbers. */
export async function getPublicStats(
  tenant: TenantId,
): Promise<PublicStats | null> {
  const slugs = tenantGames(tenant).map((g) => g.slug);
  const ours = sql`game_slug in (${sql.join(
    slugs.map((s) => sql`${s}`),
    sql`, `,
  )})`;
  const found =
    tenant === "movies"
      ? sql`(select count(*)::int from box_office_picks where points = 10)`
      : sql`(select count(*)::int from hit_of_the_year_picks where points = 10)
            + (select count(*)::int from most_played_picks where points = 10)`;
  try {
    const [totals] = (
      await db.execute(sql`
        select
          (select count(*)::int from daily_visitors) as visitors,
          (select count(*)::int from game_sessions where ${ours}) as "gamesPlayed",
          (select count(*)::int from game_sessions where ${ours} and started_at::date = current_date) as "gamesToday",
          ${found} as "hitsFound"`)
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
