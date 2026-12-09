import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { mostPlayedGenres, mostPlayedTracks } from "@/db/schema";
import type { GenreOption } from "../types";

export async function getGenres(): Promise<GenreOption[]> {
  return db
    .select({
      id: mostPlayedGenres.id,
      name: mostPlayedGenres.name,
      emoji: mostPlayedGenres.emoji,
      status: mostPlayedGenres.status,
      songCount: sql<number>`(select count(*)::int from ${mostPlayedTracks} where ${mostPlayedTracks.genreId} = ${mostPlayedGenres.id})`,
    })
    .from(mostPlayedGenres)
    .orderBy(asc(mostPlayedGenres.sortOrder));
}

export async function isLiveGenre(id: string): Promise<boolean> {
  const [g] = await db
    .select({ status: mostPlayedGenres.status })
    .from(mostPlayedGenres)
    .where(eq(mostPlayedGenres.id, id));
  return g?.status === "live";
}
