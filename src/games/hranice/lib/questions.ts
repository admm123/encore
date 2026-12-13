import { EUROPE_SHARE } from "../config";
import type { Question } from "../types";

/** Questions of one territory and a handful about Europe, as the server sends them. */
export type Pool = { country: Question[]; europe: Question[] };

const random = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** How hard: a free territory is mostly easy; a battle gets harder round by round. */
export function claimLevel(): Question["level"] {
  return Math.random() < 0.7 ? 1 : 2;
}
export function battleLevel(round: number): Question["level"] {
  if (round === 0) return 1;
  if (round === 1) return Math.random() < 0.5 ? 1 : 2;
  const r = Math.random();
  return r < 0.4 ? 1 : r < 0.7 ? 2 : r < 0.9 ? 3 : 4;
}

/**
 * One question of a level: one not asked in this game and not about a thing in `avoid`
 * (the other questions of the battle). Sometimes about Europe in general. If the level has none
 * left, the nearest level helps out; only then may a question come again.
 */
export function pickQuestion(
  pool: Pool,
  level: Question["level"],
  asked: Set<string>,
  avoid: Set<string>,
): Question {
  const fresh = (q: Question) => !asked.has(q.id) && !avoid.has(q.item);
  const europe = pool.europe.filter(
    (q) => fresh(q) && q.level <= Math.max(2, level),
  );
  if (europe.length && Math.random() < EUROPE_SHARE) return random(europe);
  for (const distance of [0, 1, 2, 3]) {
    const options = pool.country.filter(
      (q) => fresh(q) && Math.abs(q.level - level) === distance,
    );
    if (options.length) return random(options);
  }
  const unused = [...pool.country, ...pool.europe].filter(
    (q) => !avoid.has(q.item),
  );
  return random(unused.length ? unused : pool.country);
}

/** The choices in a random order; `right`: where the right one went. */
export function shuffled(q: Question): { order: number[]; right: number } {
  const order = q.en.choices.map((_, i) => i).sort(() => Math.random() - 0.5);
  return { order, right: order.indexOf(0) };
}
