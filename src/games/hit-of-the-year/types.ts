import type { GuessRound } from "@/games/shared/types";

/** A year of Hit of the Year: `key` is the year, `topId` the year's hit, `secondId` the #2. */
export type YearRound = GuessRound;

/** A song set the players can choose (from the database). */
export type EditionOption = {
  id: string;
  name: string;
  flag: string;
  status: "live" | "coming-soon";
};
