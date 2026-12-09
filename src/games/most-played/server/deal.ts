import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { mostPlayedTracks } from "@/db/schema";
import { shuffle } from "@/lib/random";
import { SONGS_PER_ROUND } from "../config";
import type { Measure, MostPlayedRound } from "../types";

type PoolTrack = {
  id: number;
  artist: string;
  title: string;
  deezerRank: number;
  listens: number | null;
};

// The pool of a genre changes only when the seed runs: keep it in memory for a few minutes.
const POOL_TTL_MS = 5 * 60_000;
const pools = new Map<string, { at: number; tracks: PoolTrack[] }>();

async function pool(genreId: string): Promise<PoolTrack[]> {
  const hit = pools.get(genreId);
  if (hit && Date.now() - hit.at < POOL_TTL_MS) return hit.tracks;
  const rows = await db
    .select({
      id: mostPlayedTracks.trackId,
      artist: mostPlayedTracks.artist,
      title: mostPlayedTracks.title,
      deezerRank: mostPlayedTracks.deezerRank,
      listens: mostPlayedTracks.listens,
    })
    .from(mostPlayedTracks)
    .where(eq(mostPlayedTracks.genreId, genreId));
  const tracks = rows.sort((a, b) => b.deezerRank - a.deezerRank); // most popular first
  pools.set(genreId, { at: Date.now(), tracks });
  return tracks;
}

/**
 * Each round mixes well-known and lesser-known songs, so it's neither all obscure nor all
 * bangers: this many songs come from each slice of the pool (sorted by popularity).
 */
const TIERS = [
  { upTo: 0.2, take: 3 },
  { upTo: 0.5, take: 4 },
  { upTo: 1, take: 3 },
];

const mainArtist = (t: PoolTrack) => t.artist.split(" & ")[0].toLowerCase();

/**
 * Deals a fresh, random game: `count` rounds of 10 songs, no song twice in a game, no artist
 * twice in a round, and (while the pool allows) none of the songs the browser saw recently.
 * A round is ranked by ListenBrainz listens when all 10 songs have them, otherwise by Deezer popularity,
 * and only rounds with a clear #1 and #2 (no ties) are used.
 */
export async function dealRounds(
  genreId: string,
  count: number,
  recentlySeen: number[],
): Promise<MostPlayedRound[]> {
  const all = await pool(genreId);
  const needed = count * SONGS_PER_ROUND;
  if (all.length < needed * 2)
    throw new Error(`genre ${genreId} has too few songs`);

  // Real play counts beat popularity scores: when enough songs have ListenBrainz listens, deal
  // only those, so every round can be ranked by listens (a round needs them for all 10 songs).
  const withListens = all.filter((t) => t.listens);
  const candidates = withListens.length >= needed * 4 ? withListens : all;

  const seen = new Set(recentlySeen);
  // forget the oldest "seen" songs if too few fresh ones are left
  const fresh = candidates.filter((t) => !seen.has(t.id));
  const usable = fresh.length >= needed * 3 ? fresh : candidates;

  const tiers = TIERS.map((tier, i) => {
    const from = Math.floor((i === 0 ? 0 : TIERS[i - 1].upTo) * usable.length);
    return {
      take: tier.take,
      tracks: shuffle(
        usable.slice(from, Math.floor(tier.upTo * usable.length)),
      ),
    };
  });
  const used = new Set<number>();

  const rounds: MostPlayedRound[] = [];
  for (
    let attempt = 0;
    rounds.length < count && attempt < count * 20;
    attempt++
  ) {
    const artists = new Set<string>();
    const songs: PoolTrack[] = [];
    for (const tier of tiers) {
      let taken = 0;
      for (const t of tier.tracks) {
        if (taken === tier.take) break;
        if (used.has(t.id) || songs.includes(t) || artists.has(mainArtist(t)))
          continue;
        songs.push(t);
        artists.add(mainArtist(t));
        taken++;
      }
    }
    if (songs.length < SONGS_PER_ROUND) break;

    const measure: Measure = songs.every((s) => s.listens)
      ? "listenbrainz"
      : "deezer";
    const value = (s: PoolTrack) =>
      measure === "listenbrainz" ? s.listens! : s.deezerRank;
    const ranked = [...songs].sort((a, b) => value(b) - value(a));
    if (
      value(ranked[0]) === value(ranked[1]) ||
      value(ranked[1]) === value(ranked[2])
    ) {
      // a tie: put the songs back in a different order and try again
      for (const tier of tiers) tier.tracks = shuffle(tier.tracks);
      continue;
    }
    for (const s of songs) used.add(s.id);
    rounds.push({
      key: rounds.length + 1,
      songs: shuffle(songs).map((s) => ({
        id: s.id,
        artist: s.artist,
        title: s.title,
      })),
      topId: ranked[0].id,
      secondId: ranked[1].id,
      measure,
      values: Object.fromEntries(songs.map((s) => [s.id, value(s)])),
    });
  }
  if (rounds.length < count)
    throw new Error(`could only deal ${rounds.length}/${count} rounds`);
  return rounds;
}
