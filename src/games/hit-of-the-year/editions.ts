/**
 * Song sets of Hit of the Year: one per country/language, plus the whole world.
 * Synced into the database by `npm run db:seed`; a live edition needs a rounds file
 * from the pipeline (pipeline/hit-of-the-year/output/rounds-<id>.json).
 */
export type EditionInfo = {
  id: string;
  name: string;
  flag: string;
  countries: string[];
  status: "live" | "coming-soon";
};

export const DEFAULT_EDITION = "cz-sk";

export const EDITIONS: EditionInfo[] = [
  {
    id: "cz-sk",
    name: "Czech & Slovak",
    flag: "🇨🇿🇸🇰",
    countries: ["CZ", "SK"],
    status: "live",
  },
  // the biggest songs worldwide: each year's Billboard Year-End Hot 100, ranked by today's popularity
  { id: "world", name: "World", flag: "🌍", countries: [], status: "live" },
];
