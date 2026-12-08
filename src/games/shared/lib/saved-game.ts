import type { GuessRound, Player, RoundResult } from "../types";

/**
 * A game in progress, kept in the browser so a refresh doesn't lose it.
 * The rounds are saved too, because some games draw random songs.
 */
export type SavedGame<R extends GuessRound = GuessRound> = {
  /** the edition / genre the game was started with */
  variantId: string;
  /** id of the anonymous stats session (null if tracking was unavailable) */
  sessionId: string | null;
  rounds: R[];
  index: number;
  players: Player[];
  results: RoundResult[];
};

export function savedGameStore<R extends GuessRound>(storageKey: string) {
  return {
    /** The saved game of this variant, if any. */
    load(variantId: string): SavedGame<R> | null {
      try {
        const raw = localStorage.getItem(storageKey);
        if (!raw) return null;
        const s = JSON.parse(raw) as SavedGame<R>;
        const valid =
          s.variantId === variantId &&
          typeof s.index === "number" &&
          Array.isArray(s.rounds) &&
          s.index < s.rounds.length &&
          Array.isArray(s.players) &&
          s.players.length > 0 &&
          Array.isArray(s.results);
        return valid ? s : null;
      } catch {
        return null;
      }
    },
    store(s: SavedGame<R> | null) {
      try {
        if (s) localStorage.setItem(storageKey, JSON.stringify(s));
        else localStorage.removeItem(storageKey);
      } catch {}
    },
  };
}
