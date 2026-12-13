import "server-only";
import ALL from "../data/questions.json";
import type { Question } from "../types";

const QUESTIONS = ALL as Question[];
const BY_COUNTRY = Map.groupBy(QUESTIONS, (q) => q.country ?? "EU");
const SAMPLE = 60;

/** "In which country is St. Vitus Cathedral?" while fighting for Czechia: the answer is on screen */
const answersItself = (q: Question, code: string) =>
  q.typed?.kind === "country" && q.typed.code === code;
const sample = (list: Question[], n: number) =>
  [...list].sort(() => Math.random() - 0.5).slice(0, n);

/**
 * The questions of a territory (without those whose answer is the territory itself) and a random
 * handful of others: about Europe in general, and about other countries that answer with a
 * country (null: unknown code).
 */
export function questionsFor(code: string) {
  const own = code !== "EU" ? BY_COUNTRY.get(code) : undefined;
  if (!own) return null;
  const country = own.filter((q) => !answersItself(q, q.country ?? ""));
  const elsewhere = QUESTIONS.filter(
    (q) => q.country && q.country !== code && answersItself(q, q.country),
  );
  const europe = [
    ...sample(BY_COUNTRY.get("EU") ?? [], SAMPLE),
    ...sample(elsewhere, SAMPLE),
  ];
  return { country, europe };
}
