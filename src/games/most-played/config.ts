/** Game lengths the player can choose. */
export const ROUND_COUNTS = [5, 10, 20] as const;
export const DEFAULT_ROUND_COUNT = 10;
export const SONGS_PER_ROUND = 10;
/** Songs remembered per genre in the browser, so the next games deal different ones. */
export const RECENTLY_SEEN_LIMIT = 800;
