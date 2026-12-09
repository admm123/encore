import { RECENTLY_SEEN_LIMIT } from "../config";

/**
 * Songs this browser was dealt lately, per genre, so the next game gets different ones.
 * Only Deezer track ids, kept in localStorage; nothing about the player.
 */
const key = (genreId: string) => `encore:most-played:seen:${genreId}`;

export function loadRecentlySeen(genreId: string): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem(key(genreId)) ?? "[]");
    return Array.isArray(ids) ? ids.filter(Number.isFinite) : [];
  } catch {
    return [];
  }
}

export function addRecentlySeen(genreId: string, ids: number[]) {
  try {
    const next = [
      ...loadRecentlySeen(genreId).filter((id) => !ids.includes(id)),
      ...ids,
    ].slice(-RECENTLY_SEEN_LIMIT);
    localStorage.setItem(key(genreId), JSON.stringify(next));
  } catch {
    // storage full or blocked: the game still deals random songs
  }
}
