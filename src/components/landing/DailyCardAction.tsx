"use client";
import { useEffect, useState } from "react";
import { PLAYED_TODAY } from "@/games/daily";
import { useT } from "@/i18n/client";

/** The play sign of a daily game's card; "Results" once today's game is played (this browser). */
export function DailyCardAction({ slug }: { slug: string }) {
  const t = useT();
  const [played, setPlayed] = useState(false);
  useEffect(() => setPlayed(PLAYED_TODAY[slug]?.() ?? false), [slug]);
  return played ? (
    <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-bold transition duration-300 group-hover:bg-white group-hover:text-black">
      {t.round.results}
    </span>
  ) : (
    <PlaySign />
  );
}

export function PlaySign() {
  return (
    <span
      aria-hidden
      className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm transition duration-300 group-hover:bg-white group-hover:text-black"
    >
      ▶
    </span>
  );
}
