import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { movieRoundEntries, movieRounds, movies } from "@/db/schema";
import type { Movie, MovieRound } from "../types";

/** All years, oldest first, each with its 10 films (by title, so the order gives nothing away). */
export async function getMovieRounds(): Promise<MovieRound[]> {
  const [rounds, entries] = await Promise.all([
    db.select().from(movieRounds).orderBy(asc(movieRounds.year)),
    db
      .select({
        year: movieRoundEntries.year,
        gross: movieRoundEntries.gross,
        id: movies.id,
        title: movies.title,
        artist: movies.director,
        cast: movies.cast,
        poster: movies.poster,
      })
      .from(movieRoundEntries)
      .innerJoin(movies, eq(movies.id, movieRoundEntries.movieId))
      .orderBy(asc(movies.title)),
  ]);
  const byYear = new Map<number, Movie[]>();
  for (const { year, ...movie } of entries)
    byYear.set(year, [...(byYear.get(year) ?? []), movie]);
  return rounds.map((r) => ({
    key: r.year,
    scope: r.scope,
    topId: r.topMovieId,
    secondId: r.secondMovieId,
    songs: byYear.get(r.year) ?? [],
  }));
}
