/** Colours of each decade: the page background shifts as you travel through time. */
export type DecadeTheme = {
  a: string;
  b: string;
  accent: string;
};

const THEMES: Record<number, DecadeTheme> = {
  1970: { a: "#f59e0b", b: "#9a3412", accent: "#fbbf24" },
  1980: { a: "#ec4899", b: "#0891b2", accent: "#22d3ee" },
  1990: { a: "#8b5cf6", b: "#0d9488", accent: "#a78bfa" },
  2000: { a: "#3b82f6", b: "#475569", accent: "#60a5fa" },
  2010: { a: "#10b981", b: "#4d7c0f", accent: "#34d399" },
  2020: { a: "#f43f5e", b: "#c2410c", accent: "#fb7185" },
};

export const DECADES = Object.keys(THEMES).map(Number);

export function themeFor(year: number): DecadeTheme {
  return THEMES[Math.floor(year / 10) * 10] ?? THEMES[2020];
}
