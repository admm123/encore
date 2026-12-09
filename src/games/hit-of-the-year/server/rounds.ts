import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { editions, roundSongs, rounds, songs } from "@/db/schema";
import type { EditionOption, YearRound } from "../types";

/** All rounds of an edition, oldest year first, each with its songs in stored order. */
export async function getRounds(editionId: string): Promise<YearRound[]> {
  const roundRows = await db
    .select()
    .from(rounds)
    .where(eq(rounds.editionId, editionId))
    .orderBy(asc(rounds.year));
  if (roundRows.length === 0) return [];

  const songRows = await db
    .select({
      roundId: roundSongs.roundId,
      id: songs.id,
      artist: songs.artist,
      title: songs.title,
      country: songs.country,
    })
    .from(roundSongs)
    .innerJoin(songs, eq(songs.id, roundSongs.songId))
    .where(
      inArray(
        roundSongs.roundId,
        roundRows.map((r) => r.id),
      ),
    )
    .orderBy(asc(roundSongs.roundId), asc(roundSongs.position));

  return roundRows.map((r) => ({
    key: r.year,
    topId: r.hitSongId,
    secondId: r.runnerUpSongId,
    songs: songRows
      .filter((s) => s.roundId === r.id)
      .map(({ id, artist, title, country }) => ({
        id,
        artist,
        title,
        ...(country ? { country } : {}),
      })),
  }));
}

/** Editions of the game, in display order (live and coming soon). */
export async function getEditions(): Promise<EditionOption[]> {
  return db
    .select({
      id: editions.id,
      name: editions.name,
      flag: editions.flag,
      status: editions.status,
    })
    .from(editions)
    .where(eq(editions.gameSlug, "hit-of-the-year"))
    .orderBy(asc(editions.sortOrder));
}
