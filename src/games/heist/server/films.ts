import "server-only";
import { desc } from "drizzle-orm";
import { db } from "@/db/client";
import { heistFilms } from "@/db/schema";

type Film = typeof heistFilms.$inferSelect;
type Films = { list: Film[]; byId: Map<number, Film> };

// The films change only when the seed runs: keep them in memory for a while.
const TTL_MS = 30 * 60_000;
let cache: { at: number; films: Promise<Films> } | null = null;

/** All films that can be typed, the best known first. */
export function getFilms(): Promise<Films> {
  if (!cache || Date.now() - cache.at > TTL_MS) {
    const films = db
      .select()
      .from(heistFilms)
      .orderBy(desc(heistFilms.ratings))
      .then((list) => ({ list, byId: new Map(list.map((f) => [f.id, f])) }));
    const entry = { at: Date.now(), films };
    cache = entry;
    // an error or an empty table isn't remembered
    films.then(
      (f) => !f.list.length && cache === entry && (cache = null),
      () => cache === entry && (cache = null),
    );
  }
  return cache.films;
}
