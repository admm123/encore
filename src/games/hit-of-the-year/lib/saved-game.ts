import { DEFAULT_EDITION } from "../editions";
import type { Player, RoundResult } from "../types";

/** A game in progress, kept in the browser so a refresh doesn't lose it. */
export type SavedGame = {
  editionId: string;
  /** id of the anonymous stats session (null if tracking was unavailable) */
  sessionId: string | null;
  index: number;
  players: Player[];
  results: RoundResult[];
};

const STORAGE_KEY = "encore:hit-of-the-year:v2";

/** The saved game of this edition, if any. */
export function loadSavedGame(editionId: string): SavedGame | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as SavedGame;
    const valid = typeof s.index === "number" && Array.isArray(s.players) && s.players.length > 0 && Array.isArray(s.results);
    return valid && (s.editionId ?? DEFAULT_EDITION) === editionId ? { ...s, editionId, sessionId: s.sessionId ?? null } : null;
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

export function clearOldSaves() {
  try {
    localStorage.removeItem("encore:hit-of-the-year:v1");
  } catch {}
}
