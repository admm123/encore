import Link from "next/link";
import { ComingSoonCard, GameCard } from "@/components/landing/GameCard";
import { StatTile } from "@/components/landing/StatTile";
import { Vinyl } from "@/components/ui/Vinyl";
import { SITE } from "@/config/site";
import { GAMES, gameHref, liveGames } from "@/games/registry";
import { getPublicStats } from "@/lib/stats/public-stats";

// stats are refreshed at most once a minute, so visitors don't hit the database on every view
export const revalidate = 60;

const STEPS = [
  { emoji: "🎧", title: "Pick a game", text: "Every game is a few minutes of music and guessing." },
  { emoji: "👯", title: "Play alone or together", text: "Add your friends' nicknames and take turns on one screen." },
  { emoji: "🏆", title: "One more round", text: "Beat your score, beat your friends. That's an encore." },
];

export default async function Home() {
  const stats = await getPublicStats();
  const featured = liveGames()[0];
  const plays = (slug: string) => (stats ? (stats.playsByGame[slug] ?? 0) : null);
  // a "most played" badge only makes sense with more than one game that has been played
  const played = GAMES.filter((g) => (plays(g.slug) ?? 0) > 0);
  const mostPlayed = played.length > 1 ? played.reduce((a, b) => ((plays(a.slug) ?? 0) >= (plays(b.slug) ?? 0) ? a : b)) : null;

  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 -top-32 -z-10 mx-auto h-[34rem] max-w-4xl rounded-full bg-gradient-to-r from-amber-500/25 via-pink-500/25 to-cyan-500/25 blur-[120px]" />

      {/* hero */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 pt-16 text-center sm:px-6 sm:pt-24">
        <Vinyl size={120} spinning />
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-amber-300">Music minigames</p>
        <h1 className="font-display mt-3 text-7xl font-extrabold leading-none tracking-tight sm:text-9xl">
          {SITE.name}
          <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-white/70">{SITE.description}</p>
        {featured && (
          <Link href={gameHref(featured)} className="btn-primary mt-10 px-10">
            Play {featured.title} →
          </Link>
        )}
      </section>

      {/* live numbers */}
      {stats && (
        <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6" aria-label="Encore in numbers">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <StatTile label="Visitors" value={stats.visitors} note="unique per day, all time" />
            <StatTile label="Games played" value={stats.gamesPlayed} note="all time" delay={0.08} />
            <StatTile label="Played today" value={stats.gamesToday} delay={0.16} />
            <StatTile label="Right guesses" value={stats.hitsFound} note="songs picked right, all games" delay={0.24} />
          </div>
        </section>
      )}

      {/* games */}
      <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-bold">Games</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((game) => (
            <GameCard key={game.slug} game={game} plays={plays(game.slug)} mostPlayed={mostPlayed?.slug === game.slug} />
          ))}
          <ComingSoonCard />
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto mt-20 mb-24 max-w-6xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-bold">How it works</h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <p className="text-3xl">{step.emoji}</p>
              <p className="mt-3 font-semibold">
                <span className="text-white/40">{i + 1}.</span> {step.title}
              </p>
              <p className="mt-1 text-sm text-white/60">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
