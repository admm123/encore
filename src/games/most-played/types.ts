import type { GuessRound } from "@/games/shared/types";

/** Which number decided a round: ListenBrainz listens, or Deezer popularity when listens are missing. */
export type Measure = "listenbrainz" | "deezer";

/** One dealt round: key = round number (1-based); `values` holds each song's number for the reveal. */
export type MostPlayedRound = GuessRound & {
  measure: Measure;
  values: Record<number, number>;
};

export type GenreOption = {
  id: string;
  name: string;
  emoji: string;
  status: "live" | "coming-soon";
  songCount: number;
};

/** What the deal endpoint returns. sessionId is null when stats are off (bots, database trouble). */
export type Deal = { sessionId: string | null; rounds: MostPlayedRound[] };
