"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { SiteStats } from "@/lib/stats/public-stats";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/**
 * The site's numbers in the header. On computers they sit in the middle; on smaller screens they
 * are a second line, on the home pages only (globals.css), so games keep their space.
 */
export function NavStats() {
  const pathname = usePathname();
  const [stats, setStats] = useState<SiteStats | null>(null);
  useEffect(() => {
    fetch("/api/stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((next: SiteStats | null) => next && setStats(next))
      .catch(() => {}); // no numbers, no problem
  }, [pathname]);

  const items = stats && [
    { value: stats.visitors, label: "visitors" },
    { value: stats.gamesPlayed, label: "games", more: "played" },
    { value: stats.gamesToday, label: "today" },
    { value: stats.rightGuesses, label: "right", more: "guesses" },
  ];
  return (
    <ul
      aria-label="Encore in numbers"
      className="nav-stats order-last h-6 w-full items-start justify-center gap-x-4 whitespace-nowrap text-[11px] text-white/50 lg:order-none lg:h-auto lg:w-auto lg:gap-x-5 lg:text-xs"
    >
      {items?.map(({ value, label, more }) => (
        <li key={label}>
          <span className="font-bold tabular-nums text-white/90">
            {compact.format(value)}
          </span>{" "}
          {label}
          {more && <span className="hidden sm:inline"> {more}</span>}
        </li>
      ))}
    </ul>
  );
}
