import Link from "next/link";
import { gameHref, type GameInfo } from "@/games/registry";

const CARD =
  "relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 sm:p-5 short:p-4";

/** A game on the tenant's home page. The whole card opens the game. */
export function GameCard({
  game,
  plays,
}: {
  game: GameInfo;
  plays: number | null;
}) {
  return (
    <Link
      href={gameHref(game)}
      className={`${CARD} group border-white/10 bg-white/[0.06] outline-none backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-white/40 hover:bg-white/10 focus-visible:border-white/70`}
    >
      {/* the game's own colours glow from the corner, stronger on hover */}
      <span
        aria-hidden
        className={`absolute -right-10 -top-10 -z-10 h-32 w-32 rounded-full bg-gradient-to-br ${game.gradient} opacity-25 blur-2xl transition duration-500 group-hover:scale-150 group-hover:opacity-60`}
      />
      <span className="flex items-center justify-between">
        <span
          aria-hidden
          className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${game.gradient} text-xl transition duration-300 group-hover:rotate-12 group-hover:scale-110 short:h-9 short:w-9 short:text-lg`}
        >
          {game.emoji}
        </span>
        <span
          aria-hidden
          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm transition duration-300 group-hover:bg-white group-hover:text-black"
        >
          ▶
        </span>
      </span>
      <span className="font-display mt-3 text-lg font-bold leading-tight short:mt-2">
        {game.title}
      </span>
      <span className="mt-1 text-xs leading-snug text-white/60">
        {game.tagline}
      </span>
      {plays !== null && (
        <span className="mt-auto pt-2 text-xs text-white/40">
          {plays.toLocaleString("en")} {plays === 1 ? "play" : "plays"}
        </span>
      )}
    </Link>
  );
}

/** Fills the last place in the row of games. */
export function MoreToComeCard() {
  return (
    <div
      className={`${CARD} items-center justify-center border-dashed border-white/20 bg-black/20 text-center backdrop-blur-md`}
    >
      <span aria-hidden className="text-2xl text-white/40">
        +
      </span>
      <span className="font-display mt-1 text-lg font-bold leading-tight text-white/70">
        More to come
      </span>
      <span className="mt-1 text-xs leading-snug text-white/40">
        New games are on the way
      </span>
    </div>
  );
}
