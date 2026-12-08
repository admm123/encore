/**
 * Song sets of Hit of the Year, one per country/language.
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
  { id: "cz-sk", name: "Czech & Slovak", flag: "🇨🇿🇸🇰", countries: ["CZ", "SK"], status: "live" },
  { id: "pl", name: "Poland", flag: "🇵🇱", countries: ["PL"], status: "coming-soon" },
  { id: "hu", name: "Hungary", flag: "🇭🇺", countries: ["HU"], status: "coming-soon" },
  { id: "de", name: "Germany", flag: "🇩🇪", countries: ["DE"], status: "coming-soon" },
  { id: "gb", name: "United Kingdom", flag: "🇬🇧", countries: ["GB"], status: "coming-soon" },
  { id: "us", name: "United States", flag: "🇺🇸", countries: ["US"], status: "coming-soon" },
];
