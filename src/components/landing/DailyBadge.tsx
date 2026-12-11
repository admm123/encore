"use client";
import { useEffect, useState } from "react";
import { PLAYED_TODAY } from "@/games/daily";
import type { GameInfo } from "@/games/registry";
import { useT } from "@/i18n/client";
import { clock, secondsToNextDay } from "@/lib/daily-clock";

/**
 * Inside a world's card on the start page: how many of its daily games this browser has not
 * played today, or that all are played and when new ones come. Read from this browser only.
 */
export function DailyBadge({ games }: { games: GameInfo[] }) {
  const t = useT();
  const [state, setState] = useState<{ unplayed: number; left: number }>();
  useEffect(() => {
    const count = () =>
      setState({
        unplayed: games.filter((g) => !PLAYED_TODAY[g.slug]?.()).length,
        left: secondsToNextDay(),
      });
    count();
    const timer = setInterval(count, 1000);
    return () => clearInterval(timer);
  }, [games]);

  if (!state || games.length === 0) return null;
  if (state.unplayed === 0)
    return (
      <span className="mt-3 flex w-fit items-center gap-2 text-sm font-semibold tabular-nums text-emerald-200/90 sm:text-base">
        <span aria-hidden>✓</span>
        {t.daily.allPlayed(clock(state.left))}
      </span>
    );
  return (
    <span className="mt-3 flex w-fit items-center gap-2 text-sm font-semibold text-amber-200 [text-shadow:0_0_12px_rgb(252_211_77/0.5)] sm:text-base">
      <span aria-hidden className="relative flex h-2 w-2">
        <span className="absolute inset-0 animate-ping rounded-full bg-amber-300 opacity-75 motion-reduce:hidden" />
        <span className="relative h-2 w-2 rounded-full bg-amber-300" />
      </span>
      {t.daily.unplayed(state.unplayed)}
    </span>
  );
}
