import "server-only";
import ALL from "../data/questions.json";
import type { Question } from "../types";

const QUESTIONS = ALL as Question[];
const BY_COUNTRY = Map.groupBy(QUESTIONS, (q) => q.country ?? "EU");
const EUROPE_SAMPLE = 60;

/** All questions of a territory and a random handful about Europe in general (null: unknown code). */
export function questionsFor(code: string) {
  const country = code !== "EU" ? BY_COUNTRY.get(code) : undefined;
  if (!country) return null;
  const europe = [...(BY_COUNTRY.get("EU") ?? [])]
    .sort(() => Math.random() - 0.5)
    .slice(0, EUROPE_SAMPLE);
  return { country, europe };
}
