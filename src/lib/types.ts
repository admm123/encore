export type Song = {
  id: number; // Deezer track id
  artist: string;
  title: string;
  country: "SK" | "CZ";
};

export type YearRound = {
  year: number;
  hitId: number; // the most popular song of that year
  songs: Song[]; // 10 songs, hit included
};

export type Answer = { year: number; pickedId: number; correct: boolean };
