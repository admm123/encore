import roundsCzSk from "./data/rounds-cz-sk.json";
import type { YearRound } from "./types";

/** All rounds, oldest year first. Built by pipeline/hit-of-the-year. */
export const ROUNDS = roundsCzSk as YearRound[];
export const FIRST_YEAR = ROUNDS[0].year;
export const LAST_YEAR = ROUNDS[ROUNDS.length - 1].year;
