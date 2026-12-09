import type { RoundTheme } from "@/games/shared/types";

/** Colours per genre (glows + accent); unknown genres get the first one. */
const THEMES: Record<string, RoundTheme> = {
  "hardstyle-uptempo": { a: "#ef4444", b: "#a21caf", accent: "#f87171" },
  "techno-house": { a: "#06b6d4", b: "#4f46e5", accent: "#22d3ee" },
  "pop-rock": { a: "#f59e0b", b: "#db2777", accent: "#fbbf24" },
};

export const themeForGenre = (genreId: string): RoundTheme =>
  THEMES[genreId] ?? THEMES["hardstyle-uptempo"];
