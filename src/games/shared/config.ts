/**
 * Rules and timing shared by the "pick one of 10 songs" games
 * (Hit of the Year, Most Played, …).
 */

/** Points per pick: the round's top song, the runner-up, anything else. */
export const POINTS = { top: 10, second: 5, miss: 0 } as const;

export const SNIPPET_MS = 10_000; // each song plays this long in the intro sequence (Hit of the Year)
export const SNIPPET_START = 0.4; // intro snippets start ~12 s into the 30 s preview
export const SAFETY_SKIP_MS = 8000; // move on if a preview never starts playing
/** After everyone picked, show the result this long, then go to the next round. */
export const AUTO_NEXT_MS = { solo: 3000, group: 6000 };
/** Song games: the winning song plays this long before the next round (alone or in a group). */
export const SONG_REVEAL_MS = 10_000;

/** Game lengths to choose from, in games that deal random rounds. */
export const ROUND_COUNTS = [5, 10, 20] as const;
export const DEFAULT_ROUND_COUNT = 10;

export const MAX_PLAYERS = 8;
export const MAX_NAME_LENGTH = 16;
/** One colour per player seat. */
export const PLAYER_COLORS = [
  "#fbbf24", // amber
  "#f472b6", // pink
  "#22d3ee", // cyan
  "#a3e635", // lime
  "#a78bfa", // violet
  "#fb923c", // orange
  "#60a5fa", // blue
  "#f87171", // red
];
