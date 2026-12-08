import type { Measure } from "../types";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** "4.1M plays" for Last.fm, "Deezer score 612K" for Deezer popularity. */
export function formatValue(measure: Measure, value: number): string {
  return measure === "lastfm" ? `${compact.format(value)} plays` : `Deezer score ${compact.format(value)}`;
}
