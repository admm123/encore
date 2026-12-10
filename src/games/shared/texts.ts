import type { ReactNode } from "react";
import type { Song } from "./types";

/** The words a game uses on its round screen and reveal (computed by the game for each round). */
export type RoundTexts = {
  /** small line above the heading, e.g. "The '70s" or "Hardstyle / Uptempo" */
  overline: string;
  /** big heading, e.g. "1970" or "Round 3" */
  heading: string;
  /** badge on the top song after the reveal, e.g. "👑 Hit of the year" */
  topBadge: string;
  /** badge on the runner-up, e.g. "🥈 #2" */
  secondBadge: string;
  /** pick button when playing alone, e.g. "This is the hit!" */
  soloPick: string;
  /** reveal panel title, e.g. "The biggest hit of 1970" */
  revealTitle: string;
  /** label of the next button, e.g. "1971 →" (the last round says "Results") */
  next: string;
  /** solo, the runner-up was picked; default: "So close — that's the #2 song!" */
  closeCall?: string;
  /** optional extra line per song after the reveal, e.g. "4.1M plays" */
  songNote?: (song: Song) => ReactNode;
};
