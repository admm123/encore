import type { ReactNode } from "react";
import type { GameInfo } from "@/games/registry";

/** One drawn symbol per game, all in the same style: white on the game's own colours. */
const SYMBOLS: Record<string, ReactNode> = {
  // a record with a star: the hit of the year
  "hit-of-the-year": (
    <>
      <circle cx="12" cy="12" r="9.2" fill="none" />
      <path
        d="M12 6.9l1.55 3.2 3.5.48-2.55 2.45.63 3.48L12 14.83l-3.13 1.68.63-3.48-2.55-2.45 3.5-.48z"
        fill="currentColor"
        strokeWidth="1"
      />
    </>
  ),
  // level bars, one clearly ahead: the most played
  "most-played": (
    <>
      <path d="M4.5 19.5v-5M9.5 19.5v-8M19.5 19.5v-6" strokeOpacity="0.65" />
      <path d="M14.5 19.5v-15" strokeWidth="3" />
    </>
  ),
  // one arrow up, one down
  "higher-lower": (
    <path d="M8 19.5v-15M3.8 8.7L8 4.5l4.2 4.2M16 4.5v15M11.8 15.3l4.2 4.2 4.2-4.2" />
  ),
  // a cinema ticket with a star
  "box-office": (
    <>
      <path d="M3 7.5h18v2.6a2 2 0 0 0 0 3.8v2.6H3v-2.6a2 2 0 0 0 0-3.8z" />
      <path
        d="M12 8.9l1 2 2.2.3-1.6 1.55.4 2.2-2-1.05-2 1.05.4-2.2-1.6-1.55 2.2-.3z"
        fill="currentColor"
        strokeWidth="0.6"
      />
    </>
  ),
  // a vault door with its wheel
  heist: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <circle cx="12" cy="12" r="3.4" />
      <path d="M12 5.8v2.8M12 15.4v2.8M5.8 12h2.8M15.4 12h2.8" />
    </>
  ),
};

export function GameIcon({
  game,
  className = "h-11 w-11",
}: {
  game: GameInfo;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${game.gradient} text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[62%] w-[62%] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {SYMBOLS[game.slug] ?? <path d="M8 5l11 7-11 7z" fill="currentColor" />}
      </svg>
    </span>
  );
}
