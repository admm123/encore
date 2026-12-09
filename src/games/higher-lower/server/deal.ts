import "server-only";
import { and, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db/client";
import { mostPlayedTracks } from "@/db/schema";
import { shuffle } from "@/lib/random";
import type { ChainSong } from "../types";

/** Long enough for any streak; a player who gets this far is a legend (the game then ends). */
export const CHAIN_LENGTH = 150;

/** Songs with fewer plays are too obscure to guess (and their counts too noisy). */
const MIN_PLAYS = 100;

// The songs of a genre that have play counts (Most Played's pool), cached for a few minutes.
const POOL_TTL_MS = 5 * 60_000;
const pools = new Map<string, { at: number; songs: ChainSong[] }>();

async function pool(genreId: string): Promise<ChainSong[]> {
  const hit = pools.get(genreId);
  if (hit && Date.now() - hit.at < POOL_TTL_MS) return hit.songs;
  const rows = await db
    .select({
      id: mostPlayedTracks.trackId,
      artist: mostPlayedTracks.artist,
      title: mostPlayedTracks.title,
      plays: mostPlayedTracks.listens,
    })
    .from(mostPlayedTracks)
    .where(
      and(
        eq(mostPlayedTracks.genreId, genreId),
        isNotNull(mostPlayedTracks.listens),
      ),
    );
  const songs = rows.filter((r): r is ChainSong => (r.plays ?? 0) >= MIN_PLAYS);
  pools.set(genreId, { at: Date.now(), songs });
  return songs;
}

/**
 * How different two neighbours' play counts must be: clearly different at first, closer as the
 * streak grows (ratio of the bigger to the smaller count).
 */
const minRatio = (step: number) =>
  step < 5 ? 2 : step < 15 ? 1.5 : step < 30 ? 1.25 : 1.1;
const MAX_RATIO = 25;
const mainArtist = (s: ChainSong) => s.artist.split(" & ")[0].toLowerCase();

/**
 * A fresh random chain: every song is compared with the one before it. Neighbours never tie,
 * never share the main artist, and differ by at least `minRatio`; songs the browser saw
 * recently are used only when the pool runs short.
 */
export async function dealChain(
  genreId: string,
  recentlySeen: number[],
): Promise<ChainSong[]> {
  const all = await pool(genreId);
  const seen = new Set(recentlySeen);
  const fresh = shuffle(all.filter((s) => !seen.has(s.id)));
  const stale = shuffle(all.filter((s) => seen.has(s.id)));
  const candidates = [...fresh, ...stale]; // fresh songs are tried first
  const used = new Set<number>();
  const chain: ChainSong[] = [];

  const fits = (prev: ChainSong | undefined, s: ChainSong, step: number) => {
    if (used.has(s.id)) return false;
    if (!prev) return true;
    if (mainArtist(prev) === mainArtist(s)) return false;
    const ratio = Math.max(prev.plays, s.plays) / Math.min(prev.plays, s.plays);
    return ratio >= minRatio(step) && ratio <= MAX_RATIO;
  };

  while (chain.length < CHAIN_LENGTH) {
    const prev = chain.at(-1);
    const next =
      candidates.find((s) => fits(prev, s, chain.length)) ??
      // nothing fits the ratio: settle for any untied song by another artist
      candidates.find(
        (s) =>
          !used.has(s.id) &&
          (!prev ||
            (s.plays !== prev.plays && mainArtist(s) !== mainArtist(prev))),
      );
    if (!next) break;
    used.add(next.id);
    chain.push(next);
  }
  return chain;
}
