import { errors, errorsFor, split } from "@/games/heist/lib/search";
import ANSWERS from "../data/answers.json";
import type { TypedAnswer } from "../types";

/**
 * What a player typed, for questions answered by typing. A country or a capital is looked up
 * among all of them (in English, Slovak and the usual other names), without accents and with
 * typing errors forgiven: a near miss gets "Did you mean …?" first.
 */
type Name = { code: string; name: string; compact: string };
const NAMES: Record<"country" | "capital", Name[]> = {
  country: index(ANSWERS.country),
  capital: index(ANSWERS.capital),
};
function index(lists: Record<string, string[]>): Name[] {
  return Object.entries(lists).flatMap(([code, names]) =>
    names.map((name) => ({ code, name, compact: split(name).join("") })),
  );
}

export type Typed =
  | { kind: "found"; code: string }
  | { kind: "guess"; code: string; name: string }
  | { kind: "none" }
  | { kind: "year"; year: number };

export function readTyped(answer: TypedAnswer, text: string): Typed {
  if (answer.kind === "year") {
    const m = /^\s*(\d{1,4})\s*$/.exec(text);
    return m ? { kind: "year", year: Number(m[1]) } : { kind: "none" };
  }
  const typed = split(text).join("");
  if (!typed) return { kind: "none" };
  const names = NAMES[answer.kind];
  const exact = names.find((n) => n.compact === typed);
  if (exact) return { kind: "found", code: exact.code };
  let best: { n: Name; cost: number } | null = null;
  for (const n of names) {
    const cost = errors(typed, n.compact, errorsFor(typed.length), true);
    if (cost < (best?.cost ?? Infinity)) best = { n, cost };
  }
  return best
    ? { kind: "guess", code: best.n.code, name: best.n.name }
    : { kind: "none" };
}

/** right, and for a year: exactly or only close */
export function judge(
  answer: TypedAnswer,
  read: Typed,
): { right: boolean; close: boolean } {
  if (answer.kind === "year")
    return read.kind === "year"
      ? {
          right: Math.abs(read.year - answer.year) <= answer.tol,
          close: read.year !== answer.year,
        }
      : { right: false, close: false };
  return {
    right: read.kind === "found" && read.code === answer.code,
    close: false,
  };
}
