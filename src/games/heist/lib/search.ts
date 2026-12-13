import type { FilmEntry } from "../types";

/**
 * Finds the film a player typed: in English, Slovak and Czech, without accents, with typing errors.
 * It only follows the letters, it never says whether a film fits the question.
 */
export type Suggestion = {
  id: number;
  title: string;
  titleSk: string | null;
  year: number;
  /** found despite a typing error */ fuzzy: boolean;
  /** one of the film's names, exactly as typed (apart from accents, case and "The") */
  exact: boolean;
};
type Name = { text: string; words: string[]; compact: string };
type Indexed = { film: FilmEntry; names: Name[] };

/** Words written in different ways. */
const SAME: Record<string, string> = {
  se7en: "seven",
  ii: "2",
  iii: "3",
  iv: "4",
  vi: "6",
  vii: "7",
  viii: "8",
  ix: "9",
};
const FILLER = new Set(["the", "a", "an", "of", "and"]);

export const split = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’.·]/g, "") // "E.T." → et, "Ocean's" → oceans
    .replace(/&/g, " and ")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => SAME[w] ?? w);
const toName = (words: string[]): Name => ({
  text: words.join(" "),
  words,
  compact: words.join(""),
});

export function indexFilms(films: FilmEntry[]): Indexed[] {
  return films.map((film) => {
    const names = [film[1], film[2] || "", ...film[4]]
      .map(split)
      .filter((w) => w.length);
    // "The Matrix" is also found as "matrix"
    const short = names
      .filter((w) => w.length > 1 && FILLER.has(w[0]))
      .map((w) => w.slice(1));
    return { film, names: [...names, ...short].map(toName) };
  });
}

/** Typing errors allowed for a text of this length. */
export const errorsFor = (length: number) =>
  length < 4 ? 0 : length < 7 ? 1 : length < 12 ? 2 : 3;

/**
 * The fewest errors (missing, extra, wrong or swapped letters) between `typed` and the start of `name`;
 * Infinity when more than `max`. With `whole`, the name must end there too.
 */
export function errors(
  typed: string,
  name: string,
  max: number,
  whole = false,
): number {
  const n = Math.min(name.length, typed.length + max);
  if (n < typed.length - max || (whole && name.length > n)) return Infinity;
  let before: number[] = [];
  let row = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= typed.length; i++) {
    const next = [i];
    let best = i;
    for (let j = 1; j <= n; j++) {
      const same = typed[i - 1] === name[j - 1];
      let cost = Math.min(
        row[j] + 1,
        next[j - 1] + 1,
        row[j - 1] + (same ? 0 : 1),
      );
      if (
        i > 1 &&
        j > 1 &&
        typed[i - 1] === name[j - 2] &&
        typed[i - 2] === name[j - 1]
      )
        cost = Math.min(cost, before[j - 2] + 1);
      next.push(cost);
      if (cost < best) best = cost;
    }
    if (best > max) return Infinity;
    [before, row] = [row, next];
  }
  const result = whole ? row[n] : Math.min(...row);
  return result <= max ? result : Infinity;
}

/** How well a name matches, 0 = exactly; Infinity = not at all. Below 10: without typing errors. */
function distance(q: Name, name: Name, tolerant: boolean): number {
  if (name.text === q.text || name.compact === q.compact) return 0;
  if (name.text.startsWith(q.text)) return 1;
  if (name.compact.startsWith(q.compact)) return 2;
  // all typed words begin words of the title: "lord rings king"
  if (q.words.every((w) => name.words.some((x) => x.startsWith(w))))
    return q.words[0] === name.words[0] ? 3 : 4;
  if (!tolerant) return Infinity;

  const max = errorsFor(q.compact.length);
  const whole = errors(q.compact, name.compact, max, true);
  if (whole < Infinity) return 10 + whole;
  const start = errors(q.compact, name.compact, max);
  if (start < Infinity) return 12 + start;
  // word by word, each with its own errors: "gardians galxy"
  if (q.words.length > 1) {
    let sum = 0;
    for (const w of q.words) {
      const best = Math.min(
        ...name.words.map((x) =>
          x.startsWith(w) ? 0 : errors(w, x, errorsFor(w.length)),
        ),
      );
      if (best === Infinity) return Infinity;
      sum += best;
    }
    return 16 + sum;
  }
  // a single word from the middle of the title, if it's long enough to be sure
  if (
    q.compact.length >= 5 &&
    name.words.some((x) => errors(q.compact, x, 1) < Infinity)
  )
    return 20;
  return Infinity;
}

export const MIN_LETTERS = 2;

/** The best matches, the better known film first among equals (`index` is sorted by that). */
export function searchFilms(
  index: Indexed[],
  typed: string,
  limit = 6,
): Suggestion[] {
  const q = toName(split(typed));
  if (q.compact.length < MIN_LETTERS && !/\d/.test(q.compact)) return [];
  const find = (tolerant: boolean) => {
    const found: { film: FilmEntry; rank: number }[] = [];
    for (const { film, names } of index) {
      const rank = Math.min(...names.map((n) => distance(q, n, tolerant)));
      if (rank < Infinity) found.push({ film, rank });
    }
    return found;
  };
  let found = find(false);
  // typing errors only matter while there are few clean matches
  if (found.length < limit) {
    const clean = new Set(found.map((f) => f.film[0]));
    found = [...found, ...find(true).filter((f) => !clean.has(f.film[0]))];
  }
  return found
    .sort((a, b) => a.rank - b.rank) // stable: keeps the order by popularity
    .slice(0, limit)
    .map(({ film: [id, title, titleSk, year], rank }) => ({
      id,
      title,
      titleSk: titleSk || null,
      year,
      fuzzy: rank >= 10,
      exact: rank === 0,
    }));
}

/**
 * What Enter does with the typed text:
 * - exact: these films carry exactly that name (several: same name, different years); they are sent
 * - guess: the film the player most likely meant; asked first ("Did you mean …?")
 * - none: nothing comes close
 * A year at the end picks among films of the same name: "the lion king 2019".
 */
export type Match =
  | { kind: "exact"; films: Suggestion[] }
  | { kind: "guess"; film: Suggestion }
  | { kind: "none" };
/** at most this many films of the same name are sent */
export const MAX_SAME_NAME = 5;
const YEAR_AT_END = /[\s(]+((?:19|20)\d\d)\)?\s*$/;

export function matchTyped(index: Indexed[], typed: string): Match {
  const tries: { text: string; year: number | null }[] = [
    { text: typed, year: null },
  ];
  const year = typed.match(YEAR_AT_END);
  if (year?.index)
    tries.push({ text: typed.slice(0, year.index), year: Number(year[1]) });
  const found = tries.map(({ text, year }) =>
    searchFilms(index, text, 40).filter(
      (f) => year === null || Math.abs(f.year - year) <= 1,
    ),
  );
  // "2012" and "Blade Runner 2049" are names: the whole text comes first
  for (const [i, films] of found.entries()) {
    const exact = films.filter(
      (f) => f.exact && (tries[i].year === null || f.year === tries[i].year),
    );
    if (exact.length)
      return { kind: "exact", films: exact.slice(0, MAX_SAME_NAME) };
  }
  for (const films of found)
    if (films.length) return { kind: "guess", film: films[0] };
  return { kind: "none" };
}
