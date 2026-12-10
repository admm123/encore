import type { Messages } from "@/i18n";
import type { Measure } from "../types";

/** "4.1K plays" for ListenBrainz listens, "Deezer score 612K" for Deezer popularity. */
export const formatValue = (t: Messages, measure: Measure, value: number) =>
  measure === "listenbrainz"
    ? t.mostPlayed.plays(value)
    : t.mostPlayed.score(value);
