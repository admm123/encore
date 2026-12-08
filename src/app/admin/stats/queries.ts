import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";

/** Raw SQL helper: rows typed by the caller. Dates come back as YYYY-MM-DD text. */
async function rows<T>(query: ReturnType<typeof sql>): Promise<T[]> {
  return (await db.execute(query)).rows as T[];
}

export type DayRow = { day: string; visitors: number; views: number; games: number };

/** The last `days` days, including days with no traffic. */
export const trafficByDay = (days = 30) =>
  rows<DayRow>(sql`
    with d as (select generate_series(current_date - ${days - 1}::int, current_date, '1 day')::date as day)
    select to_char(d.day, 'YYYY-MM-DD') as day,
      (select count(*)::int from daily_visitors v where v.day = d.day) as visitors,
      (select coalesce(sum(views), 0)::int from daily_page_views p where p.day = d.day) as views,
      (select count(*)::int from game_sessions s where s.started_at::date = d.day) as games
    from d order by d.day`);

export const totals = async () =>
  (
    await rows<{
      visitorsToday: number;
      visitors7: number;
      visitors30: number;
      views30: number;
      gamesStarted: number;
      gamesFinished: number;
      gamesToday: number;
      picks: number;
    }>(sql`
    select
      (select count(*)::int from daily_visitors where day = current_date) as "visitorsToday",
      (select count(*)::int from daily_visitors where day > current_date - 7) as "visitors7",
      (select count(*)::int from daily_visitors where day > current_date - 30) as "visitors30",
      (select coalesce(sum(views), 0)::int from daily_page_views where day > current_date - 30) as "views30",
      (select count(*)::int from game_sessions) as "gamesStarted",
      (select count(*)::int from game_sessions where status = 'finished') as "gamesFinished",
      (select count(*)::int from game_sessions where started_at::date = current_date) as "gamesToday",
      (select count(*)::int from hit_of_the_year_picks) as "picks"`)
  )[0];

export const topPages = () =>
  rows<{ path: string; views: number }>(sql`
    select path, sum(views)::int as views from daily_page_views
    where day > current_date - 30 group by path order by views desc limit 15`);

export const gamesSummary = () =>
  rows<{ game: string; started: number; finished: number; avgPlayers: number; avgRounds: number; bestScore: number | null }>(sql`
    select g.title as game,
      count(s.id)::int as started,
      count(s.id) filter (where s.status = 'finished')::int as finished,
      coalesce(round(avg(s.player_count), 1), 0)::float as "avgPlayers",
      coalesce(round(avg(s.rounds_played), 1), 0)::float as "avgRounds",
      max(s.scores[1]) as "bestScore"
    from games g left join game_sessions s on s.game_slug = g.slug
    group by g.slug, g.title order by started desc`);

export const playerCounts = () =>
  rows<{ players: number; games: number }>(sql`
    select player_count::int as players, count(*)::int as games from game_sessions
    group by player_count order by player_count`);

/** Years where players score least: candidates for wrong data or just very hard years. */
export const hardestYears = () =>
  rows<{ edition: string; year: number; picks: number; avgPoints: number; hitRate: number }>(sql`
    select r.edition_id as edition, r.year, count(*)::int as picks,
      round(avg(p.points), 1)::float as "avgPoints",
      round(100.0 * count(*) filter (where p.points = 10) / count(*))::int as "hitRate"
    from hit_of_the_year_picks p join rounds r on r.id = p.round_id
    group by r.id order by avg(p.points) asc, count(*) desc limit 10`);

/** Wrong songs picked most often: maybe they really were the bigger hit. */
export const confusedSongs = () =>
  rows<{ year: number; artist: string; title: string; wrongPicks: number; hit: string }>(sql`
    select r.year, s.artist, s.title, count(*)::int as "wrongPicks", h.artist || ' – ' || h.title as hit
    from hit_of_the_year_picks p
    join rounds r on r.id = p.round_id
    join songs s on s.id = p.song_id
    join songs h on h.id = r.hit_song_id
    where p.points = 0
    group by r.year, s.id, h.id order by "wrongPicks" desc, r.year limit 10`);

/** Does picking later (seeing the others' picks) help? */
export const pointsByTurn = () =>
  rows<{ turn: number; picks: number; avgPoints: number }>(sql`
    select turn_position + 1 as turn, count(*)::int as picks, round(avg(points), 2)::float as "avgPoints"
    from hit_of_the_year_picks p join game_sessions s on s.id = p.session_id
    where s.player_count > 1 group by turn_position order by turn_position`);

export const brokenPreviews = () =>
  rows<{ trackId: number; artist: string | null; title: string | null; failures: number; lastDay: string }>(sql`
    select f.track_id::float as "trackId", s.artist, s.title, sum(f.failures)::int as failures,
      to_char(max(f.day), 'YYYY-MM-DD') as "lastDay"
    from preview_failures f left join songs s on s.id = f.track_id
    where f.day > current_date - 30
    group by f.track_id, s.artist, s.title order by failures desc limit 20`);
