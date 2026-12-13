import type { Player } from "@/games/shared/types";

/** One question; in the data the right choice comes first (the game shuffles them). */
export type Question = {
  id: string;
  /** the territory it is about; null: Europe in general */
  country: string | null;
  /** 1 easy … 4 very hard */
  level: 1 | 2 | 3 | 4;
  kind: string;
  /** the thing asked about: two questions about the same thing never come in one battle */
  item: string;
  en: { q: string; choices: string[] };
  sk: { q: string; choices: string[] };
  /** "Which is the flag of …": the choices are these countries' flags */
  flags?: string[];
  /** "Whose flag is this?": the flag to show */
  flag?: string;
  topic: "history" | "general";
  /** a little about the subject before the question, the answer blanked out as "___" */
  context?: { en: string; sk: string };
  /** the answer can also be typed: a country or a capital (by its country), or a year */
  typed?: TypedAnswer;
};

export type TypedAnswer =
  | { kind: "country" | "capital"; code: string }
  /** `tol`: how many years off still counts */
  | { kind: "year"; year: number; tol: number };

export type HranicePlayer = Player & {
  capital: string | null;
  out: boolean;
};

export type Phase = "capitals" | "play" | "over";

export type GameState = {
  players: HranicePlayer[];
  /** territory → player index, null: nobody's */
  owner: Record<string, number | null>;
  /** capital → towers left */
  towers: Record<string, number>;
  /** index of the player whose turn it is */
  turn: number;
  phase: Phase;
  winner: number | null;
  /** ids of the questions asked so far: a game doesn't ask one twice while it has others */
  asked: string[];
};

/** What an action did, for the message on the map. */
export type GameEvent =
  | { kind: "claimed"; country: string; player: number }
  | { kind: "claimFailed"; country: string; player: number }
  | { kind: "conquered"; country: string; player: number; from: number }
  | { kind: "defended"; country: string; player: number; attacker: number }
  | { kind: "towerHit"; country: string; player: number; left: number }
  | { kind: "capitalFell"; country: string; player: number; loser: number }
  | { kind: "skipped"; player: number };
