import { LOCALES } from "@/i18n/config";
import {
  ALSO,
  DECADES,
  ERAS,
  EXTRAS,
  LETTERS,
  NOUNS,
  questionKey as key,
  STARS,
  tagIn,
  TOPICS,
  type Question,
} from "./catalog";

/**
 * Builds the vault of a day: five questions of five different kinds (slots) and the amount in the vault.
 * Pure code (no database), so a whole year can be tried out: pipeline/heist/04-try-a-year.ts.
 */

export type HeistFilm = {
  id: number;
  tags: string[];
  revenue: number;
  ratings: number;
};
export type HeistPerson = { tag: string; name: string };
export type HeistDay = { questions: Question[]; vault: number };

export const QUESTIONS_PER_DAY = 5;
/** Rated this often on TMDB: a film that most film fans know. */
export const WELL_KNOWN = 2000;
/** A question needs this many well-known right answers: then nearly everyone can think of one. */
const ENOUGH = 15;
/** A star question needs this many well-known films in our list (STARS says who is a star). */
const STAR_FILMS = 12;
/**
 * Labels never asked: players should find an answer easily, the hard part is the amount.
 * Who directed a film, small studios, running time and language are too hard to know.
 */
const TOO_HARD =
  /^(director:|length:|language:|studio:(a24|blumhouse|ghibli)$|title:long$)/;
/** for title questions, in each language */
const ENOUGH_TITLES = 12;
/** How many past days a new day looks at; questions never come back within it. */
export const MEMORY_DAYS = 90;
/** Days until a single topic, person, … may appear again in another combination. */
const REST_DAYS: Record<string, number> = {
  actor: 90,
  director: 90,
  topic: 18,
  title: 20,
  letter: 45,
  length: 20,
  studio: 30,
  language: 30,
  genre: 2,
  decade: 1,
  era: 4,
  year: 25,
  also: 7,
  kind: 10,
};

type Candidate = Question & { slot: number; known: HeistFilm[]; small: number };

const kindOf = (tag: string) => tag.split(":")[0];

/** All questions the films allow, checked once: enough well-known answers, from flops to blockbusters. */
export function allQuestions(
  films: HeistFilm[],
  people: HeistPerson[],
): Candidate[] {
  const byTag = new Map<string, Set<HeistFilm>>();
  for (const f of films)
    for (const t of f.tags)
      (byTag.get(t) ?? byTag.set(t, new Set()).get(t)!).add(f);
  const genres = Object.keys(NOUNS).filter((t) => t !== "film");
  const decades = Object.keys(DECADES);
  const topics = Object.keys(TOPICS);
  const times = [...decades, ...Object.keys(ERAS)];
  const extras = [...Object.keys(EXTRAS), ...LETTERS];

  const result = new Map<string, Candidate>();
  const add = (slot: number, tags: string[], person?: string) => {
    if (tags.some((t) => TOO_HARD.test(t))) return;
    const sets = tags.map((t) => byTag.get(t) ?? new Set<HeistFilm>());
    const having = (wanted: Set<HeistFilm>[]) =>
      [...wanted[0]].filter((f) => wanted.every((set) => set.has(f)));
    const answers = having(sets);
    const known = answers.filter((f) => f.ratings >= WELL_KNOWN);
    const small = known.filter((f) => f.revenue < 100e6).length;
    if (
      known.length < (person ? STAR_FILMS : ENOUGH) ||
      small < 2 ||
      !known.some((f) => f.revenue > 150e6)
    )
      return;
    // title questions: enough films for players of each language
    if (
      LOCALES.some(
        (l) =>
          known.filter((f) =>
            tags.every((t) => f.tags.includes(tagIn(t, l.id))),
          ).length < ENOUGH_TITLES,
      )
    )
      return;
    // every tag must say something: "an animated film by Pixar" is just "a film by Pixar"
    if (
      sets.length > 1 &&
      sets.some(
        (set) =>
          answers.length > 0.8 * having(sets.filter((x) => x !== set)).length,
      )
    )
      return;
    const q = { tags, person, slot, known, small };
    result.set(key(q), q);
  };

  // stars alone: "a film starring Tom Hanks", nothing narrower
  for (const { tag, name } of people)
    if (kindOf(tag) === "actor" && STARS.has(name)) add(0, [tag], name);
  // the easiest of all: "a film from the 90s", "a comedy"
  for (const d of times) add(1, [d]);
  for (const g of genres) {
    add(3, [g]);
    for (const d of times) add(1, [g, d]);
    for (const a of Object.keys(ALSO))
      // "a comedy that is also a love story", but not the same pair the other way round
      if (
        !result.has(
          key({ tags: [`genre:${a.slice(5)}`, `also:${g.slice(6)}`] }),
        ) &&
        a.slice(5) !== g.slice(6)
      )
        add(3, [g, a]);
  }
  for (const t of topics) {
    // "a film with dinosaurs", "an animated film with dragons"; not with a time, that is too narrow
    add(2, [t]);
    for (const g of genres) add(2, [g, t]);
  }
  // titles: alone ("a film starting with S") or with a time; studios alone ("a film by Pixar")
  for (const e of extras) {
    const title = /^(title|letter)/.test(e);
    add(title ? 4 : 3, [e]);
    if (title) for (const d of times) add(4, [d, e]);
    // "a comedy starting with S"
    if (kindOf(e) === "letter") for (const g of genres) add(4, [g, e]);
  }
  return [...result.values()];
}

/**
 * `past`: the questions of earlier days, yesterday first. `random`: 0–1, like Math.random.
 * `avoid`: questions this player saw lately (practice, by questionKey): drawn only when nothing
 * else is left.
 */
export function buildDay(
  candidates: Candidate[],
  past: Question[][],
  random: () => number = Math.random,
  avoid: ReadonlySet<string> = new Set(),
): HeistDay {
  const lastSeen = new Map<string, number>(); // tag, or a whole question → days ago
  past.forEach((questions, i) => {
    for (const t of questions.flatMap((q) => [...q.tags, key(q)]))
      if (!lastSeen.has(t)) lastSeen.set(t, i + 1);
  });
  const rested = (q: Question, patience: number) =>
    q.tags.every(
      (t) =>
        (lastSeen.get(t) ?? Infinity) > (REST_DAYS[kindOf(t)] ?? 0) * patience,
    );

  const chosen: Candidate[] = [];
  for (let slot = 0; slot < QUESTIONS_PER_DAY; slot++) {
    const taken = new Set(chosen.flatMap((q) => q.tags));
    const open = candidates.filter((q) => !q.tags.some((t) => taken.has(t)));
    const unused = open.filter(
      (q) => (lastSeen.get(key(q)) ?? Infinity) > MEMORY_DAYS,
    );
    const ofKind = unused.filter((q) => q.slot === slot);
    // a kind that runs low: its labels may come back a little sooner, in another combination …
    const options = [1, 0.5, 0.2, 0]
      .map((p) => ofKind.filter((q) => rested(q, p)))
      .find((list) => list.length) ??
      // … then another kind helps out, and only if everything was asked, the question from longest ago
      [1, 0]
        .map((p) => unused.filter((q) => rested(q, p)))
        .find((list) => list.length) ?? [
        open.reduce((a, b) =>
          lastSeen.get(key(b))! > lastSeen.get(key(a))! ? b : a,
        ),
      ];
    // every question of the kind has the same chance; ones the player saw lately only if nothing else is left
    const fresh = options.filter((q) => !avoid.has(key(q)));
    const pool = fresh.length ? fresh : options;
    chosen.push(pool[Math.floor(random() * pool.length)]);
  }

  // the question with the most small films comes last: the end is about filling the last gap
  const last = chosen.reduce((a, b) =>
    b.small / b.known.length > a.small / a.known.length ? b : a,
  );
  const rest = chosen.filter((q) => q !== last);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  const order = [...rest, last];
  return {
    questions: order.map(({ tags, person }) =>
      person ? { tags, person } : { tags },
    ),
    vault: vaultAmount(order, random),
  };
}

/**
 * The amount: what five well-known answers earn together in the middle case. Whoever just names
 * the first film that comes to mind is caught about every second time, so steering pays off.
 */
function vaultAmount(questions: Candidate[], random: () => number): number {
  const sums = Array.from({ length: 2000 }, () =>
    questions.reduce((sum, q) => sum + pickByFame(q.known, random).revenue, 0),
  ).sort((a, b) => a - b);
  const amount = sums[Math.floor(sums.length * (0.42 + random() * 0.16))];
  return Math.max(500e6, Math.round(amount / 50e6) * 50e6);
}

/** A film as people would name it: the better known, the likelier. */
export function pickByFame(
  films: HeistFilm[],
  random: () => number,
): HeistFilm {
  let at = random() * films.reduce((sum, f) => sum + f.ratings, 0);
  return films.find((f) => (at -= f.ratings) <= 0) ?? films[0];
}

export const fits = (film: Pick<HeistFilm, "tags">, q: Question) =>
  q.tags.every((t) => film.tags.includes(t));
