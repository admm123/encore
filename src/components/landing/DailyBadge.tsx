"use client";
import { useEffect, useState } from "react";
import { PLAYED_TODAY } from "@/games/daily";
import type { GameInfo } from "@/games/registry";
import { useT } from "@/i18n/client";

/**
 * Inside a world's card on the start page: how many of its daily games this browser has not
 * played today. Nothing when all are played (or there are none). Read from this browser only.
 */
export function DailyBadge({ games }: { games: GameInfo[] }) {
  const t = useT();
  const [unplayed, setUnplayed] = useState(0);
  useEffect(() => {
    const count = () =>
      setUnplayed(games.filter((g) => !PLAYED_TODAY[g.slug]?.()).length);
    count();
    // a new day starts while the page is open
    const timer = setInterval(count, 60_000);
    return () => clearInterval(timer);
  }, [games]);

  if (unplayed === 0) return null;
  return (
    <span className="mt-4 flex w-fit items-center gap-2 rounded-full border border-amber-300/60 bg-amber-300/15 px-3 py-1.5 text-xs font-bold text-amber-200 shadow-[0_0_24px_-4px] shadow-amber-300/60 backdrop-blur-md sm:text-sm">
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-amber-300 opacity-75 motion-reduce:hidden" />
        <span className="relative h-2 w-2 rounded-full bg-amber-300" />
      </span>
      {t.daily.unplayed(unplayed)}
    </span>
  );
}
