import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db/client";

/** Raw SQL helper: rows typed by the caller. Dates come back as YYYY-MM-DD text. */
async function rows<T>(query: ReturnType<typeof sql>): Promise<T[]> {
  return (await db.execute(query)).rows as T[];
}

export type DayRow = {
  day: string;
  visitors: number;
  views: number;
  games: number;
};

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
      (select count(*)::int from hit_of_the_year_picks)
        + (select count(*)::int from most_played_picks)
        + (select count(*)::int from box_office_picks) as "picks"`)
  )[0];

export const topPages = () =>
  rows<{ path: string; views: number }>(sql`
    select path, sum(views)::int as views from daily_page_views
    where day > current_date - 30 group by path order by views desc limit 15`);

export const gamesSummary = () =>
  rows<{
    slug: string;
    game: string;
    started: number;
    finished: number;
    avgPlayers: number;
    avgRounds: number;
    bestScore: number | null;
  }>(sql`
    select g.slug, g.title as game,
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
  rows<{
    edition: string;
    year: number;
    picks: number;
    avgPoints: number;
    hitRate: number;
  }>(sql`
    select r.edition_id as edition, r.year, count(*)::int as picks,
      round(avg(p.points), 1)::float as "avgPoints",
      round(100.0 * count(*) filter (where p.points = 10) / count(*))::int as "hitRate"
    from hit_of_the_year_picks p join rounds r on r.id = p.round_id
    group by r.id order by avg(p.points) asc, count(*) desc limit 10`);

/** Wrong songs picked most often: maybe they really were the bigger hit. */
export const confusedSongs = () =>
  rows<{
    year: number;
    artist: string;
    title: string;
    wrongPicks: number;
    hit: string;
  }>(sql`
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
    with p as (
      select session_id, turn_position, points from hit_of_the_year_picks
      union all select session_id, turn_position, points from most_played_picks
      union all select session_id, turn_position, points from box_office_picks
    )
    select turn_position + 1 as turn, count(*)::int as picks, round(avg(points), 2)::float as "avgPoints"
    from p join game_sessions s on s.id = p.session_id
    where s.player_count > 1 group by turn_position order by turn_position`);

export const brokenPreviews = () =>
  rows<{
    trackId: number;
    artist: string | null;
    title: string | null;
    failures: number;
    lastDay: string;
  }>(sql`
    with names as (
      select id as track_id, artist, title from songs
      union select distinct on (track_id) track_id, artist, title from most_played_tracks
    )
    select f.track_id::float as "trackId", n.artist, n.title, sum(f.failures)::int as failures,
      to_char(max(f.day), 'YYYY-MM-DD') as "lastDay"
    from preview_failures f left join names n on n.track_id = f.track_id
    where f.day > current_date - 30
    group by f.track_id, n.artist, n.title order by failures desc limit 20`);

/* ------------------------------------------------------------- Box Office */

/** Films that were the top film of a round, and how rarely they were found. */
export const missedTopFilms = () =>
  rows<{ title: string; year: number; picks: number; topRate: number }>(sql`
    select m.title, m.year, count(*)::int as picks,
      round(100.0 * count(*) filter (where p.points = 10) / count(*))::int as "topRate"
    from box_office_picks p
    join box_office_rounds r on r.session_id = p.session_id and r.round_number = p.round_number
    join movies m on m.id = r.top_id
    group by m.id order by avg(p.points) asc, count(*) desc limit 10`);

/** Films players think made more money than they did. */
export const overratedMovies = () =>
  rows<{ title: string; year: number; wrongPicks: number }>(sql`
    select m.title, m.year, count(*)::int as "wrongPicks"
    from box_office_picks p join movies m on m.id = p.movie_id
    where p.points = 0
    group by m.id order by "wrongPicks" desc, m.title limit 10`);

/* ------------------------------------------------------------ Most Played */

/** Games per genre and length. */
export const mostPlayedGames = () =>
  rows<{
    genre: string;
    rounds: number;
    started: number;
    finished: number;
    avgShare: number | null;
  }>(sql`
    select g.name as genre, s.rounds_total::int as rounds, count(*)::int as started,
      count(*) filter (where s.status = 'finished')::int as finished,
      round(100.0 * avg(s.scores[1]::float / (s.rounds_total * 10)) filter (where s.status = 'finished'))::int as "avgShare"
    from game_sessions s join most_played_genres g on g.id = s.variant
    where s.game_slug = 'most-played'
    group by g.name, s.rounds_total order by g.name, s.rounds_total`);

/** How often players find the #1, by what decided the round: tells if Deezer-ranked rounds are fair. */
export const mostPlayedByMeasure = () =>
  rows<{
    measure: string;
    rounds: number;
    picks: number;
    topRate: number;
    avgPoints: number;
  }>(sql`
    select r.measure, count(distinct (r.session_id, r.round_number))::int as rounds, count(p.id)::int as picks,
      coalesce(round(100.0 * count(*) filter (where p.points = 10) / nullif(count(p.id), 0)), 0)::int as "topRate",
      coalesce(round(avg(p.points), 1), 0)::float as "avgPoints"
    from most_played_rounds r left join most_played_picks p on p.session_id = r.session_id and p.round_number = r.round_number
    group by r.measure order by r.measure`);

/** Songs players think are bigger than they are: picked often, but weren't the #1. */
export const overratedSongs = () =>
  rows<{ artist: string; title: string; wrongPicks: number }>(sql`
    select t.artist, t.title, count(*)::int as "wrongPicks"
    from most_played_picks p
    join game_sessions s on s.id = p.session_id
    join most_played_tracks t on t.track_id = p.track_id and t.genre_id = s.variant
    where p.points = 0
    group by t.artist, t.title order by "wrongPicks" desc limit 10`);

/** Real #1s that players missed most: big songs nobody recognises (or wrong data). */
export const missedTops = () =>
  rows<{ artist: string; title: string; dealt: number; found: number }>(sql`
    select t.artist, t.title, count(distinct (r.session_id, r.round_number))::int as dealt,
      count(p.id) filter (where p.points = 10)::int as found
    from most_played_rounds r
    join game_sessions s on s.id = r.session_id
    join most_played_tracks t on t.track_id = r.top_id and t.genre_id = s.variant
    left join most_played_picks p on p.session_id = r.session_id and p.round_number = r.round_number
    group by t.artist, t.title
    having count(p.id) > 0
    order by count(p.id) filter (where p.points = 10)::float / count(p.id), count(p.id) desc limit 10`);

/* ------------------------------------------------------------- One game */

export type GameDay = { day: string; started: number; finished: number };

/** Games of one kind per day, the last `days` days (UTC), days without games included. */
export const gameByDay = (slug: string, days = 30) =>
  rows<GameDay>(sql`
    with d as (select generate_series(current_date - ${days - 1}::int, current_date, '1 day')::date as day)
    select to_char(d.day, 'YYYY-MM-DD') as day,
      count(s.id)::int as started,
      count(s.id) filter (where s.status = 'finished')::int as finished
    from d left join game_sessions s on s.game_slug = ${slug} and s.started_at::date = d.day
    group by d.day order by d.day`);

export const gameTotals = async (slug: string) =>
  (
    await rows<{
      started: number;
      finished: number;
      today: number;
      week: number;
      solo: number;
      avgRounds: number;
      last: string | null;
    }>(sql`
    select count(*)::int as started,
      count(*) filter (where status = 'finished')::int as finished,
      count(*) filter (where started_at::date = current_date)::int as today,
      count(*) filter (where started_at > now() - interval '7 days')::int as week,
      count(*) filter (where player_count = 1)::int as solo,
      coalesce(round(avg(rounds_played), 1), 0)::float as "avgRounds",
      to_char(max(started_at), 'YYYY-MM-DD HH24:MI') as last
    from game_sessions where game_slug = ${slug}`)
  )[0];

/** What was played most: edition, genre, daily or practice, … */
export const gameVariants = (slug: string) =>
  rows<{ variant: string; started: number; finished: number }>(sql`
    select coalesce(variant, '–') as variant, count(*)::int as started,
      count(*) filter (where status = 'finished')::int as finished
    from game_sessions where game_slug = ${slug}
    group by variant order by started desc limit 15`);

/* ------------------------------------------------------- Higher or Lower */

/** How long the streaks get (finished games). */
export const streaks = () =>
  rows<{ streak: number; games: number }>(sql`
    select scores[1] as streak, count(*)::int as games from game_sessions
    where game_slug = 'higher-lower' and status = 'finished'
    group by scores[1] order by scores[1]`);

/* -------------------------------------------------------------- The Heist */

/** Each daily vault: how many played, and how it went. */
export const heistDays = () =>
  rows<{
    day: string;
    vault: number;
    players: number;
    escaped: number;
    caught: number;
    avgShare: number | null;
    best: number | null;
  }>(sql`
    select to_char(d.day, 'YYYY-MM-DD') as day, d.vault::float as vault,
      count(g.session_id)::int as players,
      count(*) filter (where g.status = 'escaped')::int as escaped,
      count(*) filter (where g.status = 'caught')::int as caught,
      floor(avg(100.0 * g.total / d.vault) filter (where g.status = 'escaped'))::int as "avgShare",
      floor(max(100.0 * g.total / d.vault) filter (where g.status = 'escaped'))::int as best
    from heist_days d left join heist_games g on g.day = d.day
    group by d.day, d.vault order by d.day desc limit 30`);

/** Daily and practice heists together. */
export const heistOutcomes = async () =>
  (
    await rows<{
      daily: number;
      practice: number;
      escaped: number;
      caught: number;
      playing: number;
      timeouts: number;
      answers: number;
    }>(sql`
    select count(*) filter (where day is not null)::int as daily,
      count(*) filter (where day is null)::int as practice,
      count(*) filter (where status = 'escaped')::int as escaped,
      count(*) filter (where status = 'caught')::int as caught,
      count(*) filter (where status = 'playing')::int as playing,
      coalesce(sum((select count(*) from jsonb_array_elements(film_ids) e where e = 'null'::jsonb)), 0)::int as timeouts,
      coalesce(sum(jsonb_array_length(film_ids)), 0)::int as answers
    from heist_games`)
  )[0];

/** Films players type most. */
export const heistTopFilms = () =>
  rows<{ title: string; year: number; picks: number }>(sql`
    select f.title, f.year, count(*)::int as picks
    from heist_games g, jsonb_array_elements(g.film_ids) e
    join heist_films f on f.id = (e #>> '{}')::int
    where e <> 'null'::jsonb
    group by f.id order by picks desc, f.title limit 15`);
