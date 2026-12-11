import type { Question } from "./lib/catalog";

export type HeistFilmInfo = {
  id: number;
  title: string;
  titleSk: string | null;
  year: number;
  poster: string | null;
  revenue: number;
};

/** What the browser knows of a heist. Later questions and earnings come only when their time has come. */
export type HeistState = {
  id: string;
  /** "2026-12-11"; null: practice */
  day: string | null;
  vault: number;
  total: number;
  questionCount: number;
  /** question: the clock runs · decision: go on or run · the last two: over */
  phase: "question" | "decision" | "escaped" | "caught";
  /** the open question (phase "question") */
  question: Question | null;
  secondsLeft: number;
  /** film null: time ran out */
  answers: {
    question: Question;
    film: HeistFilmInfo | null;
    /** where the film's earnings stand among all films that fit the question (1 = the most) */
    rank: { place: number; of: number } | null;
  }[];
  /** when it's over: all questions, also those not reached */
  reveal: { question: Question }[] | null;
};

/**
 * Why a film wasn't taken; the clock keeps running and another one can be tried.
 * choose: several films of that name fit, the player picks one (HeistReply.choices).
 */
export type Rejection = "wrong" | "used" | "no-earnings" | "choose";
export type HeistAction =
  /** filmIds: the films of the typed name (usually one), the first that fits counts */
  | { action: "answer"; number: number; filmIds: number[] }
  | { action: "timeout"; number: number }
  | { action: "next" }
  | { action: "escape" };
export type HeistReply = {
  state: HeistState;
  rejected?: Rejection;
  choices?: number[];
};

/** A film that can be typed: [id, title, Slovak title or 0, year, other names]. */
export type FilmEntry = [
  id: number,
  title: string,
  titleSk: string | 0,
  year: number,
  aliases: string[],
];

/** How a finished daily heist compares with everybody else's of that day (no names, only results). */
export type HeistRanking = {
  /** finished heists of the day, this one included */
  players: number;
  /** 1 = the best; equal results share a place */
  place: number;
  /** share of the other players with a smaller result, whole percent; null when alone */
  beaten: number | null;
  /** this heist's share of the vault; 0 when caught */
  mine: number;
  /** players per step of 10 %: 0–9, 10–19, …, 90–100 (caught count as 0) */
  counts: number[];
};
