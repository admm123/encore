import Link from "next/link";
import { gameHref, type GameInfo } from "@/games/registry";

/**
 * A strip under the navbar where the available games run from right to left (pauses on hover).
 * The list is drawn twice side by side, so the loop has no gap.
 */
export function GamesTicker({ games }: { games: GameInfo[] }) {
  // repeat short lists so one half is always wider than the screen
  const items = Array.from({ length: Math.max(2, Math.ceil(8 / games.length)) }, () => games).flat();
  const half = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map((game, i) => (
        <li key={`${game.slug}-${i}`} className="flex items-center">
          <Link
            href={gameHref(game)}
            tabIndex={hidden ? -1 : undefined}
            className="flex items-center gap-2 whitespace-nowrap px-6 py-2.5 text-sm text-white/60 transition hover:text-white"
          >
            <span className="text-base">{game.emoji}</span>
            <span className="font-semibold text-white/90">{game.title}</span>
            <span>{game.tagline}</span>
          </Link>
          <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">✦</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div
      className="marquee relative overflow-hidden border-b border-white/10 bg-white/[0.02] [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
      aria-label="Available games"
    >
      <div className="marquee-track flex w-max">
        {half(false)}
        {half(true)}
      </div>
    </div>
  );
}
