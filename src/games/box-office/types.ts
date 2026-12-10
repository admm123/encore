import type { GuessRound, Song } from "@/games/shared/types";

/** A film. It fits the shared engine's "thing to pick": `artist` is the director. */
export type Movie = Song & {
  /** null: the film is known by its English title */
  titleSk: string | null;
  year: number;
  cast: string[];
  /** TMDB poster path, or null: the card draws its own poster */
  poster: string | null;
  /** worldwide, in US dollars */
  revenue: number;
};

/** One dealt round: `key` is its number (1-based), `topId` the film that made the most. */
export type MovieRound = Omit<GuessRound, "songs"> & { songs: Movie[] };

/** What the deal endpoint returns. sessionId is null when stats are off (bots, database trouble). */
export type Deal = { sessionId: string | null; rounds: MovieRound[] };
