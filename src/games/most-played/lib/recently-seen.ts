import { recentlySeen } from "@/games/shared/lib/recently-seen";
import { RECENTLY_SEEN_LIMIT } from "../config";

/** The recently dealt songs of each genre (Deezer track ids). */
const seen = (genreId: string) =>
  recentlySeen(`encore:most-played:seen:${genreId}`, RECENTLY_SEEN_LIMIT);

export const loadRecentlySeen = (genreId: string) => seen(genreId).load();
export const addRecentlySeen = (genreId: string, ids: number[]) =>
  seen(genreId).add(ids);
