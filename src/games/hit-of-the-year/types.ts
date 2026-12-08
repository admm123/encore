export type Country = "SK" | "CZ";

export type Song = {
  id: number; // Deezer track id
  artist: string;
  title: string;
  country: Country;
};

export type YearRound = {
  year: number;
  hitId: number; // the most popular song of that year: full points
  runnerUpId: number; // the second most popular: half points
  songs: Song[]; // 10 songs, both of the above included
};

export type Player = {
  id: string;
  name: string;
  color: string;
};

/** One player's pick in one year. */
export type Pick = { playerId: string; songId: number; points: number };

/** Everything that happened in one finished year. */
export type RoundResult = { year: number; picks: Pick[] };
