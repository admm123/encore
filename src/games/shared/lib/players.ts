import { MAX_NAME_LENGTH, PLAYER_COLORS } from "../config";
import type { Player } from "../types";

/** Nicknames are shared by all games of the hub. */
const NAMES_KEY = "encore:player-names";

export const newPlayerId = () => Math.random().toString(36).slice(2, 10);

export function makePlayer(seat: number, name = ""): Player {
  return {
    id: newPlayerId(),
    name,
    color: PLAYER_COLORS[seat % PLAYER_COLORS.length],
  };
}

export const cleanName = (name: string) =>
  name.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_LENGTH);

/** Empty names become "Player 1", "Player 2", … */
export function finalizePlayers(players: Player[]): Player[] {
  return players.map((p, i) => ({
    ...p,
    name: cleanName(p.name) || `Player ${i + 1}`,
  }));
}

export function hasDuplicateNames(players: Player[]): boolean {
  const names = finalizePlayers(players).map((p) => p.name.toLowerCase());
  return new Set(names).size !== names.length;
}

/** Nicknames are remembered only in this browser, never sent anywhere. */
export function loadRememberedNames(): string[] {
  try {
    const names = JSON.parse(localStorage.getItem(NAMES_KEY) ?? "[]");
    return Array.isArray(names)
      ? names.filter((n) => typeof n === "string")
      : [];
  } catch {
    return [];
  }
}

export function rememberNames(players: Player[]) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify(players.map((p) => p.name)));
  } catch {}
}
