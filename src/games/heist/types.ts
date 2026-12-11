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
  answers: { question: Question; film: HeistFilmInfo | null }[];
  /** when it's over: for every question some well-known films that would have counted */
  reveal: { question: Question; films: HeistFilmInfo[] }[] | null;
};

/** Why a film wasn't taken; the clock keeps running and another one can be tried. */
export type Rejection = "wrong" | "used" | "no-earnings";
export type HeistAction =
  | { action: "answer"; number: number; filmId: number }
  | { action: "timeout"; number: number }
  | { action: "next" }
  | { action: "escape" };
export type HeistReply = { state: HeistState; rejected?: Rejection };

/** A film that can be typed: [id, title, Slovak title or 0, year, other names]. */
export type FilmEntry = [
  id: number,
  title: string,
  titleSk: string | 0,
  year: number,
  aliases: string[],
];
