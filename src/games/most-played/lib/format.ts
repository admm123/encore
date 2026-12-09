import type { Measure } from "../types";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** "4.1K plays" for ListenBrainz listens, "Deezer score 612K" for Deezer popularity. */
export function formatValue(measure: Measure, value: number): string {
  return measure === "listenbrainz"
    ? `${compact.format(value)} plays`
    : `Deezer score ${compact.format(value)}`;
}
