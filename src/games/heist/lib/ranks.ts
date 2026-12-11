/**
 * How big a haul a film was for its question: its place by earnings among all films that fit.
 * 0 = the smallest … 6 = the film that earned the most of all ("Heist of the Century").
 * The names are in the texts (t.heist.ranks).
 */
export const RANK_COUNT = 7;

export function rankLevel(place: number, of: number): number {
  if (place === 1) return RANK_COUNT - 1;
  // 0 = right behind the top, 1 = the very last
  const down = of > 1 ? (place - 1) / (of - 1) : 0;
  const levels = [0.1, 0.25, 0.45, 0.65, 0.85]; // Mastermind, Bank Robber, …
  const i = levels.findIndex((l) => down <= l);
  return i === -1 ? 0 : RANK_COUNT - 2 - i;
}
