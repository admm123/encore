import Link from "next/link";
import { gameHref, type GameInfo } from "@/games/registry";

const plural = (n: number, word: string) =>
  `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;

/**
 * The games, running from right to left in a strip under the navbar (pauses on hover).
 * Each one is a pill that opens the game. The list is drawn twice side by side, so the loop
 * has no gap.
 */
export function GamesTicker({
  games,
  plays,
}: {
  games: GameInfo[];
  plays: (slug: string) => number | null;
}) {
  // repeat short lists so one half is always wider than the screen
  const items = Array.from(
    { length: Math.max(2, Math.ceil(6 / games.length)) },
    () => games,
  ).flat();
  const half = (hidden: boolean) => (
    <ul
      className="flex shrink-0 items-center gap-4 pr-4"
      aria-hidden={hidden || undefined}
    >
      {items.map((game, i) => {
        const count = plays(game.slug);
        return (
          <li key={`${game.slug}-${i}`}>
            <Link
              href={gameHref(game)}
              tabIndex={hidden ? -1 : undefined}
              className="group relative flex items-center gap-3 overflow-hidden whitespace-nowrap rounded-full border border-white/10 bg-white/[0.04] py-2 pl-2 pr-5 transition hover:border-white/30 hover:bg-white/[0.08]"
            >
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${game.gradient} text-xl`}
              >
                {game.emoji}
              </span>
              <span className="font-display text-base font-bold text-white">
                {game.title}
              </span>
              <span className="text-sm text-white/55">{game.tagline}</span>
              {count !== null && (
                <span className="text-xs text-white/40">
                  ▶ {plural(count, "play")}
                </span>
              )}
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black transition group-hover:scale-105">
                Play →
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div
      className="marquee relative overflow-hidden border-b border-white/10 py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      aria-label="Games"
    >
      <div className="marquee-track flex w-max">
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}
