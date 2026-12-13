import type { GameState } from "../types";

/** The game in progress, kept only in this browser so a refresh doesn't lose it. */
const KEY = "encore:hranice:v1";

export function loadGame(): GameState | null {
  try {
    const s = JSON.parse(
      localStorage.getItem(KEY) ?? "null",
    ) as GameState | null;
    return s && Array.isArray(s.players) && s.owner && s.phase ? s : null;
  } catch {
    return null;
  }
}

export function storeGame(s: GameState | null) {
  try {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  } catch {}
}
