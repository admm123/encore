export type Song = {
  id: number; // Deezer track id
  artist: string;
  title: string;
  /** ISO country code, if the game shows flags */
  country?: string;
};

/** One round: 10 songs, one of them worth full points, one worth half. */
export type GuessRound = {
  /** what identifies the round in results and stats: the year, or the round number */
  key: number;
  songs: Song[];
  topId: number;
  secondId: number;
};

export type Player = {
  id: string;
  name: string;
  color: string;
};

/** One player's pick in one round. */
export type Pick = { playerId: string; songId: number; points: number };

/** Everything that happened in one finished round. */
export type RoundResult = { key: number; picks: Pick[] };

/** Colours of the current round: two background glows and an accent. */
export type RoundTheme = { a: string; b: string; accent: string };
