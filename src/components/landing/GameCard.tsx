import { getLocale, getT } from "@/i18n/server";
import Link from "next/link";
import { DailyCardAction, PlaySign } from "./DailyCardAction";
import { gameHref, titleOf, type GameInfo } from "@/games/registry";

const CARD =
  "relative flex h-full flex-col overflow-hidden rounded-2xl border p-4 sm:p-5 short:p-4";

/** A game on the tenant's home page. The whole card opens the game. */
export async function GameCard({
  game,
  plays,
}: {
  game: GameInfo;
  plays: number | null;
}) {
  const t = await getT();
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
      <span className="flex min-h-8 items-center justify-between gap-2">
        {game.daily ? (
          <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
            {t.daily.label}
          </span>
        ) : (
          <span />
        )}
        {game.daily ? <DailyCardAction slug={game.slug} /> : <PlaySign />}
      </span>
      <span className="font-display mt-3 text-lg font-bold leading-tight short:mt-2">
        {titleOf(game, await getLocale())}
      </span>
      <span className="mt-1 text-xs leading-snug text-white/60">
        {t.games[game.slug].tagline}
      </span>
      {plays !== null && (
        <span className="mt-auto pt-2 text-xs text-white/40">
          {t.cards.plays(plays)}
        </span>
      )}
    </Link>
  );
}

/** Fills the last place in the row of games. */
export async function MoreToComeCard() {
  const { cards: t } = await getT();
  return (
    <div
      className={`${CARD} items-center justify-center border-dashed border-white/20 bg-black/20 text-center backdrop-blur-md`}
    >
      <span aria-hidden className="text-2xl text-white/40">
        +
      </span>
      <span className="font-display mt-1 text-lg font-bold leading-tight text-white/70">
        {t.more}
      </span>
      <span className="mt-1 text-xs leading-snug text-white/40">
        {t.moreText}
      </span>
    </div>
  );
}
