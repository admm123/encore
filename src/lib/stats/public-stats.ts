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

// ---------- the arcade (home page): what is going on, real numbers only, no names ----------
/** midnight in Slovakia, when the daily games turn over */
const TODAY = sql`(date_trunc('day', now() at time zone 'Europe/Bratislava') at time zone 'Europe/Bratislava')`;

export type GameActivity = {
  today: number;
  total: number;
  last: string | null;
};
/** a game that just ended: enough to say what happened, nothing about who */
export type RecentGame = {
  slug: string;
  players: number;
  /** final points, highest first (Higher or Lower: the streak) */
  scores: number[] | null;
  at: string;
  /** The Heist: escaped or caught, and how much of the vault */
  heist: { escaped: boolean; share: number } | null;
};
export type ArcadeStats = {
  games: Record<string, GameActivity>;
  playedToday: number;
  recent: RecentGame[];
  /** today's heist: who finished it, how many got away, the biggest haul (percent of the vault) */
  heistToday: { players: number; escaped: number; best: number | null };
};

/** Everything the home page shows about activity; null without a database. */
export const getArcadeStats = unstable_cache(
  async (): Promise<ArcadeStats | null> => {
    const [games, recent, heist] = await Promise.all([
      query<{
        slug: string;
        today: number;
        total: number;
        last: Date | string | null;
      }>(
        sql`select game_slug as slug, count(*) filter (where started_at >= ${TODAY})::int as today,
              count(*)::int as total, max(started_at) as last
            from game_sessions group by game_slug`,
      ),
      query<{
        slug: string;
        players: number;
        scores: number[] | null;
        at: Date | string;
        status: string | null;
        total: number | null;
        vault: number | null;
      }>(
        sql`select s.game_slug as slug, s.player_count as players, s.scores, s.finished_at as at,
              h.status, h.total, h.vault
            from game_sessions s left join heist_games h on h.session_id = s.id
            where s.status = 'finished' and s.finished_at > now() - interval '3 days'
            order by s.finished_at desc limit 12`,
      ),
      query<{ players: number; escaped: number; best: number | null }>(
        sql`select count(*)::int as players, count(*) filter (where status = 'escaped')::int as escaped,
              max(case when status = 'escaped' then floor(total * 100.0 / vault) end)::int as best
            from heist_games
            where day = (now() at time zone 'Europe/Bratislava')::date and status <> 'playing'`,
      ),
    ]);
    if (!games || !recent || !heist) return null;
    const iso = (d: Date | string) => new Date(d).toISOString();
    return {
      games: Object.fromEntries(
        games.map((g) => [
          g.slug,
          { today: g.today, total: g.total, last: g.last && iso(g.last) },
        ]),
      ),
      playedToday: games.reduce((sum, g) => sum + g.today, 0),
      recent: recent.map((r) => ({
        slug: r.slug,
        players: r.players,
        scores: r.scores,
        at: iso(r.at),
        heist:
          r.status === "escaped" || r.status === "caught"
            ? {
                escaped: r.status === "escaped",
                share: r.vault
                  ? Math.floor(((r.total ?? 0) * 100) / r.vault)
                  : 0,
              }
            : null,
      })),
      heistToday: heist[0] ?? { players: 0, escaped: 0, best: null },
    };
  },
  ["arcade-stats"],
  { revalidate: 60 },
);
