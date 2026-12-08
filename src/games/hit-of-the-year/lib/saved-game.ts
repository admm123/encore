import type { Answer } from "../types";

/** A game in progress, kept in the browser so a refresh doesn't lose it. */
export type SavedGame = { index: number; answers: Answer[] };

const STORAGE_KEY = "encore:hit-of-the-year:v1";

export function loadSavedGame(): SavedGame | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SavedGame;
    return typeof s.index === "number" && Array.isArray(s.answers) ? s : null;
  } catch {
    return null;
  }
}

export function storeSavedGame(s: SavedGame | null) {
  try {
    if (s) localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {}
}
