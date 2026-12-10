import { MAX_NAME_LENGTH, PLAYER_COLORS } from "../config";
import { MESSAGES } from "@/i18n";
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

/** "Player 1", "Hráč 1", …: names we gave, not the players (see players.name in the messages) */
const GIVEN_NAME = new RegExp(
  `^(${Object.values(MESSAGES)
    .map((t) => t.players.name(1).replace("1", "\\d"))
    .join("|")})$`,
);

/** The players for the setup screen: names we gave become empty again, so they follow the language. */
export const ownNames = (players: Player[]): Player[] =>
  players.map((p) => ({ ...p, name: GIVEN_NAME.test(p.name) ? "" : p.name }));

/** Empty names become "Player 1", "Player 2", … (`nameOf`: players.name of the language) */
export function finalizePlayers(
  players: Player[],
  nameOf: (n: number) => string,
): Player[] {
  return players.map((p, i) => ({
    ...p,
    name: cleanName(p.name) || nameOf(i + 1),
  }));
}

export function hasDuplicateNames(
  players: Player[],
  nameOf: (n: number) => string,
): boolean {
  const names = finalizePlayers(players, nameOf).map((p) =>
    p.name.toLowerCase(),
  );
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
    localStorage.setItem(
      NAMES_KEY,
      JSON.stringify(ownNames(players).map((p) => p.name)),
    );
  } catch {}
}
