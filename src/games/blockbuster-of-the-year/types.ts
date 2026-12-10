import type { GuessRound, Song } from "@/games/shared/types";

/** What a year's amounts measure: old charts only know the US cinemas. */
export type MoneyScope = "us-rentals" | "us" | "worldwide";

/** A film. It fits the shared engine's "thing to pick": `artist` is the director. */
export type Movie = Song & {
  cast: string[];
  /** TMDB poster path, or null: the card draws its own poster */
  poster: string | null;
  /** US dollars */
  gross: number;
};

/** One year: `key` is the year, `topId` the film that made the most, `secondId` the #2. */
export type MovieRound = Omit<GuessRound, "songs"> & {
  songs: Movie[];
  scope: MoneyScope;
};
