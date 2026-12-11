"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GameIcon } from "@/components/ui/GameIcon";
import { PLAYED_TODAY } from "@/games/daily";
import { gameHref, type GameInfo } from "@/games/registry";
import { useT } from "@/i18n/client";
import { clock, secondsToNextDay } from "@/lib/daily-clock";

/**
 * The daily games, one bar each, on top of the home pages: glowing while today's one is still
 * waiting, quiet with a countdown once it is played. Whether it was played is read from this
 * browser only.
 */
export function DailyBanner({
  games,
  className = "",
}: {
  games: GameInfo[];
  className?: string;
}) {
  const t = useT();
  // known only in the browser: until then the bar shows without them
  const [played, setPlayed] = useState<Record<string, boolean> | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      setLeft(secondsToNextDay());
      setPlayed(
        Object.fromEntries(
          games.map((g) => [g.slug, PLAYED_TODAY[g.slug]?.() ?? false]),
        ),
      );
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [games]);

  if (games.length === 0) return null;
  return (
    <ul
      aria-label={t.daily.label}
      className={`flex flex-col gap-2 ${className}`}
    >
      {games.map((game) => {
        const done = played?.[game.slug] ?? false;
        const time = left === null ? "" : clock(left);
        return (
          <li key={game.slug}>
            <Link
              href={gameHref(game)}
              className={`group relative block rounded-2xl p-px outline-none transition duration-300 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white ${done ? "bg-white/10" : `bg-gradient-to-r ${game.gradient} shadow-[0_0_40px_-8px] shadow-emerald-400/50`}`}
            >
              <span className="flex items-center gap-3 rounded-[calc(1rem-1px)] bg-[#0b0c14]/90 px-3 py-2.5 backdrop-blur-md sm:gap-4 sm:px-4">
                <GameIcon
                  game={game}
                  className="h-10 w-10 shrink-0 sm:h-11 sm:w-11"
                />
                <span className="min-w-0 flex-1 text-left">
                  <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] text-white/60">
                    {done ? (
                      <span aria-hidden className="text-emerald-300">
                        ✓
                      </span>
                    ) : (
                      <span aria-hidden className="relative flex h-2 w-2">
                        <span className="absolute inset-0 animate-ping rounded-full bg-amber-300 opacity-75 motion-reduce:hidden" />
                        <span className="relative h-2 w-2 rounded-full bg-amber-300" />
                      </span>
                    )}
                    {t.daily.label} · {game.title}
                  </span>
                  <span className="font-display block truncate text-base font-bold leading-tight sm:text-lg">
                    {done ? t.daily.done : t.daily.waiting}
                  </span>
                  <span className="block truncate text-xs tabular-nums text-white/50">
                    {done
                      ? time && t.daily.next(time)
                      : `${time ? `${t.daily.left(time)} · ` : ""}${t.games[game.slug].tagline}`}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold transition ${done ? "bg-white/10 text-white/80 group-hover:bg-white/20" : "bg-white text-black group-hover:scale-105"}`}
                >
                  {done ? t.daily.see : `${t.daily.play} ▶`}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
