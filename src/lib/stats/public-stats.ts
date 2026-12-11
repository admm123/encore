import "server-only";
import { sql, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { db } from "@/db/client";

/** null when the database can't be reached: pages then show without numbers. */
async function query<T>(statement: SQL): Promise<T[] | null> {
  try {
    return (await db.execute(statement)).rows as T[];
  } catch (error) {
    console.error("public stats unavailable:", (error as Error).message);
    return null;
  }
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
