import { GamesTicker } from "@/components/landing/GamesTicker";
import { ComingSoonCard, GameCard } from "@/components/landing/GameCard";
import { Vinyl } from "@/components/ui/Vinyl";
import { SITE } from "@/config/site";
import { GAMES, liveGames } from "@/games/registry";
import { getPublicStats } from "@/lib/stats/public-stats";

// play counts are refreshed at most once a minute, so visitors don't hit the database on every view
export const revalidate = 60;

/**
 * One screen, no scrolling (on larger screens): the games ticker on top, the Encore disk in the
 * middle, the game cards below it.
 */
export default async function Home() {
  const stats = await getPublicStats();
  const plays = (slug: string) => (stats ? (stats.playsByGame[slug] ?? 0) : null);
  // a "fan favourite" badge only makes sense with more than one game that has been played
  const played = GAMES.filter((g) => (plays(g.slug) ?? 0) > 0);
  const favourite = played.length > 1 ? played.reduce((a, b) => ((plays(a.slug) ?? 0) >= (plays(b.slug) ?? 0) ? a : b)) : null;

  return (
    // at least one screen tall; content is sized to fit, so it only scrolls on very small screens
    <main className="relative flex min-h-[calc(100dvh-var(--nav-h))] flex-col overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 mx-auto h-[34rem] max-w-4xl rounded-full bg-gradient-to-r from-amber-500/25 via-pink-500/25 to-cyan-500/25 blur-[120px]" />

      <GamesTicker games={liveGames()} />

      <div className="flex flex-1 flex-col items-center justify-center gap-10 px-4 py-10 sm:px-6 lg:py-6 short:gap-5 short:lg:py-3">
        <section className="flex flex-col items-center text-center">
          {/* a scaled disk keeps its layout size: the negative margin gives the space back */}
          <div className="short:-my-[26px] short:scale-[0.66]">
            <Vinyl size={150} spinning />
          </div>
          <h1 className="font-display mt-6 text-6xl font-extrabold leading-none tracking-tight sm:text-7xl short:mt-4 short:sm:text-6xl">
            {SITE.name}
            <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">.</span>
          </h1>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.3em] text-white/50">{SITE.tagline}</p>
        </section>

        <section aria-label="Games" className="grid w-full max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((game) => (
            <GameCard key={game.slug} game={game} plays={plays(game.slug)} mostPlayed={favourite?.slug === game.slug} />
          ))}
          <ComingSoonCard />
        </section>
      </div>

      <p className="pb-4 text-center text-[11px] text-white/30 short:pb-2">{SITE.credits}</p>
    </main>
  );
}
