import { HomeMusic } from "@/components/HomeMusic";
import { LegalLinks } from "@/components/layout/LegalLinks";
import { GamesTicker } from "@/components/landing/GamesTicker";
import { StatTile } from "@/components/landing/StatTile";
import { Vinyl } from "@/components/ui/Vinyl";
import { SITE } from "@/config/site";
import { liveGames } from "@/games/registry";
import { getPublicStats } from "@/lib/stats/public-stats";

// numbers are refreshed at most once a minute, so visitors don't hit the database on every view
export const revalidate = 60;

/**
 * One screen, no scrolling: the games run in a strip on top, the Encore disk in the middle,
 * the live numbers below it.
 */
export default async function Home() {
  const stats = await getPublicStats();
  const plays = (slug: string) =>
    stats ? (stats.playsByGame[slug] ?? 0) : null;

  return (
    // at least one screen tall; content is sized to fit, so it only scrolls on very small screens
    <main
      data-home
      className="relative isolate flex min-h-[calc(100dvh-var(--nav-h))] flex-col overflow-hidden"
    >
      {/* background: a dark rave (blurred and darkened beforehand), dimmed further towards the edges */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url(/images/landing-stage.webp)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(7,7,12,0.45)_0%,rgba(7,7,12,0.8)_70%,#07070c_100%)]"
      />

      <HomeMusic />
      <GamesTicker games={liveGames()} plays={plays} />

      <div className="flex flex-1 flex-col items-center justify-center gap-12 px-4 py-10 sm:px-6 short:gap-7 short:py-4">
        <section className="flex flex-col items-center text-center">
          {/* a scaled disk keeps its layout size: the negative margin gives the space back */}
          <div className="short:-my-[30px] short:scale-[0.7]">
            <Vinyl size={200} spinning />
          </div>
          <h1 className="font-display mt-8 text-7xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-5 short:sm:text-7xl">
            {SITE.name}
            <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
              .
            </span>
          </h1>
          <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-white/50">
            {SITE.tagline}
          </p>
        </section>

        {stats && (
          <section
            aria-label="Encore in numbers"
            className="grid w-full max-w-4xl grid-cols-2 gap-3 md:grid-cols-4"
          >
            <StatTile
              label="Visitors"
              value={stats.visitors}
              note="unique per day, all time"
            />
            <StatTile
              label="Games played"
              value={stats.gamesPlayed}
              note="all time"
              delay={0.08}
            />
            <StatTile
              label="Played today"
              value={stats.gamesToday}
              delay={0.16}
            />
            <StatTile
              label="Right guesses"
              value={stats.hitsFound}
              note="songs picked right, all games"
              delay={0.24}
            />
          </section>
        )}
      </div>

      <div className="pb-4 text-center text-[11px] text-white/30 short:pb-2">
        {SITE.credits} · Photo:{" "}
        <a
          href="https://unsplash.com/photos/purple-and-red-led-lights-XH2JH5U3fe0"
          className="hover:text-white/60"
        >
          Hanny Naibaho / Unsplash
        </a>
        <LegalLinks className="mt-1" />
      </div>
    </main>
  );
}
