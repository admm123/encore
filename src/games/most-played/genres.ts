/**
 * Genres of Most Played. Synced into the database by `npm run db:seed`; a live genre needs a
 * song pool from the pipeline (pipeline/most-played/<id>/output/tracks-<id>.json).
 */
export type GenreInfo = {
  id: string;
  name: string;
  emoji: string;
  status: "live" | "coming-soon";
};

export const DEFAULT_GENRE = "hardstyle-uptempo";

export const GENRES: GenreInfo[] = [
  {
    id: "hardstyle-uptempo",
    name: "Hardstyle / Uptempo",
    emoji: "🔥",
    status: "live",
  },
  {
    id: "techno-house",
    name: "Techno / House",
    emoji: "🎛️",
    status: "coming-soon",
  },
  { id: "pop-rock", name: "Pop / Rock", emoji: "🎸", status: "coming-soon" },
];
