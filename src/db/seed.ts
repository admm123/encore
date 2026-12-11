/**
 * Fills the database from code and pipeline output. Safe to run again:
 * everything is upserted, and each round's song list is replaced.
 *
 *   npm run db:seed
 */
import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { EDITIONS } from "../games/hit-of-the-year/editions";
import { GENRES } from "../games/most-played/genres";
import { GAMES } from "../games/registry";
import { editions, games, heistFilms, heistPeople, mostPlayedGenres, mostPlayedTracks, movies, roundSongs, rounds, songs } from "./schema";

type RoundFile = {
  year: number;
  hitId: number;
  runnerUpId: number;
  songs: { id: number; artist: string; title: string; country?: string | null }[];
}[];

const ROUNDS_DIR = path.join(process.cwd(), "pipeline/hit-of-the-year/output");
const MOST_PLAYED_DIR = path.join(process.cwd(), "pipeline/most-played");

type MovieFile = {
  id: number;
  title: string;
  titleSk: string | null;
  year: number;
  director: string;
  cast: string[];
  tmdbId: number;
  poster: string | null;
  revenue: number;
  ratings: number;
}[];

type TrackFile = {
  id: number;
  artist: string;
  title: string;
  deezerRank: number;
  listens: number | null;
  listeners: number | null;
}[];

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

async function main() {
  await db.transaction(async (tx) => {
    for (const g of GAMES) {
      await tx
        .insert(games)
        .values({ slug: g.slug, title: g.title, status: g.status })
        .onConflictDoUpdate({ target: games.slug, set: { title: g.title, status: g.status } });
    }

    for (const [sortOrder, e] of EDITIONS.entries()) {
      const values = { ...e, gameSlug: "hit-of-the-year", sortOrder };
      await tx.insert(editions).values(values).onConflictDoUpdate({ target: editions.id, set: values });
    }
    // editions taken out of editions.ts (only possible while nothing was played in them)
    const keep = EDITIONS.map((e) => e.id);
    const removed = await tx
      .delete(editions)
      .where(sql`${editions.gameSlug} = 'hit-of-the-year' and ${editions.id} <> all(${sql.raw(`array['${keep.join("','")}']`)})`)
      .returning({ id: editions.id });
    if (removed.length) console.log(`removed editions: ${removed.map((e) => e.id).join(", ")}`);

    for (const edition of EDITIONS) {
      const file = path.join(ROUNDS_DIR, `rounds-${edition.id}.json`);
      if (!fs.existsSync(file)) {
        if (edition.status === "live") throw new Error(`live edition ${edition.id} has no ${file}`);
        continue;
      }
      const data: RoundFile = JSON.parse(fs.readFileSync(file, "utf8"));

      const allSongs = new Map(data.flatMap((r) => r.songs).map((s) => [s.id, s]));
      await tx
        .insert(songs)
        .values([...allSongs.values()].map((s) => ({ ...s, country: s.country ?? null })))
        .onConflictDoUpdate({
          target: songs.id,
          set: { artist: sql`excluded.artist`, title: sql`excluded.title`, country: sql`excluded.country` },
        });

      for (const r of data) {
        const round = { editionId: edition.id, year: r.year, hitSongId: r.hitId, runnerUpSongId: r.runnerUpId };
        const [{ id }] = await tx
          .insert(rounds)
          .values(round)
          .onConflictDoUpdate({ target: [rounds.editionId, rounds.year], set: round })
          .returning({ id: rounds.id });
        await tx.delete(roundSongs).where(sql`${roundSongs.roundId} = ${id}`);
        await tx.insert(roundSongs).values(r.songs.map((s, position) => ({ roundId: id, songId: s.id, position })));
      }
      console.log(`${edition.id}: ${data.length} rounds, ${allSongs.size} songs`);
    }

    // Most Played: genres and their song pools (the pool is replaced as a whole)
    for (const [sortOrder, g] of GENRES.entries()) {
      const values = { ...g, sortOrder };
      await tx.insert(mostPlayedGenres).values(values).onConflictDoUpdate({ target: mostPlayedGenres.id, set: values });
    }
    for (const genre of GENRES) {
      const file = path.join(MOST_PLAYED_DIR, genre.id, "output", `tracks-${genre.id}.json`);
      if (!fs.existsSync(file)) {
        if (genre.status === "live") throw new Error(`live genre ${genre.id} has no ${file}`);
        continue;
      }
      const tracks: TrackFile = JSON.parse(fs.readFileSync(file, "utf8"));
      await tx.delete(mostPlayedTracks).where(sql`${mostPlayedTracks.genreId} = ${genre.id}`);
      for (let i = 0; i < tracks.length; i += 1000) {
        await tx.insert(mostPlayedTracks).values(
          tracks.slice(i, i + 1000).map((t) => ({
            genreId: genre.id,
            trackId: t.id,
            artist: t.artist,
            title: t.title,
            deezerRank: t.deezerRank,
            listens: t.listens,
            listeners: t.listeners,
          })),
        );
      }
      console.log(`${genre.id}: ${tracks.length} songs, ${tracks.filter((t) => t.listens).length} with ListenBrainz listens`);
    }

    // Box Office: the film pool (replaced as a whole)
    const films: MovieFile = JSON.parse(
      fs.readFileSync(path.join(process.cwd(), "pipeline/box-office/output/movies.json"), "utf8"),
    );
    await tx.delete(movies);
    await tx.insert(movies).values(films);
    console.log(`box office: ${films.length} films, ${films.filter((m) => m.poster).length} posters`);

    // The Heist: all films that can be typed and the people asked for (replaced as a whole)
    const heist = <T>(file: string): T =>
      JSON.parse(fs.readFileSync(path.join(process.cwd(), "pipeline/heist/output", file), "utf8"));
    const heistPool = heist<(typeof heistFilms.$inferInsert)[]>("films.json");
    await tx.delete(heistFilms);
    for (let i = 0; i < heistPool.length; i += 1000) await tx.insert(heistFilms).values(heistPool.slice(i, i + 1000));
    await tx.delete(heistPeople);
    await tx.insert(heistPeople).values(heist<(typeof heistPeople.$inferInsert)[]>("people.json"));
    console.log(`the heist: ${heistPool.length} films, ${heistPool.filter((f) => f.revenue).length} with earnings`);
  });
  console.log(`games: ${GAMES.length}, editions: ${EDITIONS.length}, genres: ${GENRES.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
