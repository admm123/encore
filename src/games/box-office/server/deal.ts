import "server-only";
import { db } from "@/db/client";
import { movies } from "@/db/schema";
import { shuffle } from "@/lib/random";
import { FILMS_PER_ROUND } from "../config";
import type { Movie, MovieRound } from "../types";

// The pool changes only when the seed runs: keep it in memory for a few minutes.
const POOL_TTL_MS = 5 * 60_000;
let cache: { at: number; films: Movie[] } | null = null;

export async function getFilms(): Promise<Movie[]> {
  if (cache && Date.now() - cache.at < POOL_TTL_MS) return cache.films;
  const films = await db
    .select({
      id: movies.id,
      title: movies.title,
      titleSk: movies.titleSk,
      artist: movies.director,
      year: movies.year,
      cast: movies.cast,
      poster: movies.poster,
      revenue: movies.revenue,
    })
    .from(movies);
  if (films.length) cache = { at: Date.now(), films };
  return films;
}

/**
 * How far #1 may be ahead of #2. Too close and the answer rests on rounding;
 * too far and the biggest film ever is always the easy answer.
 */
const LEAD = { min: 1.03, max: 1.6 };

/** The films as a round, or null when they don't make a good one. */
function toRound(key: number, films: Movie[]): MovieRound | null {
  const [first, second, third] = [...films].sort(
    (a, b) => b.revenue - a.revenue,
  );
  const lead = first.revenue / second.revenue;
  // two films of the same name (a remake) would be confusing side by side
  const sameTitle = [
    films.map((f) => f.title),
    films.map((f) => f.titleSk ?? f.title),
  ].some((titles) => new Set(titles).size < films.length);
  if (
    sameTitle ||
    lead < LEAD.min ||
    lead > LEAD.max ||
    second.revenue === third.revenue
  )
    return null;
  return { key, songs: films, topId: first.id, secondId: second.id };
}

/**
 * Deals a fresh, random game: `count` rounds of 10 films, no film twice in a game, and (while
 * the pool allows) none of the films the browser saw recently.
 */
export async function dealRounds(
  count: number,
  recentlySeen: number[],
): Promise<MovieRound[]> {
  const films = await getFilms();
  const needed = count * FILMS_PER_ROUND;
  if (films.length < needed) throw new Error("too few films");

  // leave out what was seen last, but keep a few more films than needed to choose from
  const room = Math.max(0, films.length - Math.ceil(needed * 1.3));
  const skip = new Set(room ? recentlySeen.slice(-room) : []);
  let left = films.filter((f) => !skip.has(f.id));

  const rounds: MovieRound[] = [];
  for (let attempt = 0; attempt < count * 200; attempt++) {
    if (rounds.length === count) return rounds;
    const dealt = shuffle(left).slice(0, FILMS_PER_ROUND);
    const round = toRound(rounds.length + 1, dealt);
    if (!round) continue;
    rounds.push(round);
    left = left.filter((f) => !dealt.includes(f));
  }
  if (rounds.length === count) return rounds;
  throw new Error(`could only deal ${rounds.length}/${count} rounds`);
}
