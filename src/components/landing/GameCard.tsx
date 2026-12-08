import Link from "next/link";
import { gameHref, type GameInfo } from "@/games/registry";

const plural = (n: number, word: string) => `${n.toLocaleString("en")} ${word}${n === 1 ? "" : "s"}`;

/** A game on the landing page, with how often it has been played. */
export function GameCard({ game, plays, mostPlayed }: { game: GameInfo; plays: number | null; mostPlayed: boolean }) {
  return (
    <Link
      href={gameHref(game)}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 short:p-5 transition hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.07]"
    >
      <div
        className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${game.gradient} opacity-30 blur-2xl transition group-hover:opacity-50`}
      />
      <div className="relative flex items-start justify-between">
        <span className="text-5xl short:text-4xl">{game.emoji}</span>
        {mostPlayed && (
          <span className="rounded-full bg-amber-300 px-3 py-1 text-xs font-bold text-black">⭐ Fan favourite</span>
        )}
      </div>
      <h3 className="font-display relative mt-4 text-2xl font-bold short:mt-3">{game.title}</h3>
      <p className="relative mt-2 flex-1 text-white/60">{game.description}</p>
      <div className="relative mt-6 flex items-center justify-between gap-3 short:mt-4">
        <span className="rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition group-hover:scale-105">
          Play →
        </span>
        {plays !== null && <span className="text-sm text-white/50">▶ {plural(plays, "play")}</span>}
      </div>
    </Link>
  );
}

/** Placeholder card that tells people more games are on the way. */
export function ComingSoonCard() {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/15 p-6 text-center">
      <span className="text-4xl opacity-60">🎶</span>
      <p className="font-display mt-3 text-lg font-bold text-white/70">More games coming</p>
      <p className="mt-1 text-sm text-white/40">New music games are on the way. Encore!</p>
    </div>
  );
}
