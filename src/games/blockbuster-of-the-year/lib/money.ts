import type { MoneyScope } from "../types";

/** 2743577587 → "$2.74B", 103290500 → "$103.3M" */
export function money(dollars: number): string {
  return dollars >= 1e9
    ? `$${(dollars / 1e9).toFixed(2)}B`
    : `$${(dollars / 1e6).toFixed(1)}M`;
}

/** Where the money of a year was counted. */
export const SCOPE_TEXT: Record<MoneyScope, string> = {
  "us-rentals": "in US cinemas",
  us: "in US cinemas",
  worldwide: "worldwide",
};
