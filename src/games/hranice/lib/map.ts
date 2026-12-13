import MAP from "../data/map.json";

/** One playable territory: a country, drawn in a 1000 × ~890 map. */
export type Territory = {
  code: string;
  name: { en: string; sk: string };
  /** SVG path */
  d: string;
  /** where its capital marker and name go */
  label: [number, number];
  /** too small to click: the map draws a dot for it */
  small?: true;
  neighbours: string[];
};

export const MAP_SIZE = { width: MAP.width, height: MAP.height };
/** the land around that isn't played (Turkey, North Africa, …) */
export const OTHER_LAND = MAP.land;
export const TERRITORIES = MAP.territories as Territory[];
export const TERRITORY = new Map(TERRITORIES.map((t) => [t.code, t]));
export const CODES = TERRITORIES.map((t) => t.code);
