import type { Metadata } from "next";
import { HomeMusic } from "@/components/HomeMusic";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { GamesTicker } from "@/components/landing/GamesTicker";
import { StatTile } from "@/components/landing/StatTile";
import { Vinyl } from "@/components/ui/Vinyl";
import { SITE } from "@/config/site";
import { tenantGames } from "@/config/tenants";
import { getPublicStats } from "@/lib/stats/public-stats";

// numbers are refreshed at most once a minute, so visitors don't hit the database on every view
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Songs",
  description:
    "Quick music minigames. Guess the hits, beat your friends, play one more round.",
};

/**
 * Home page of the songs tenant. One screen, no scrolling: the games run in a strip on top,
 * the Encore disk in the middle, the live numbers below it.
 */
export default async function SongsHome() {
  const stats = await getPublicStats();
  const plays = (slug: string) =>
    stats ? (stats.playsByGame[slug] ?? 0) : null;

  return (
    <HomeShell
      image="/images/landing-stage.webp"
      credits={
        <>
          {SITE.credits} · Photo: <PhotoCredit photo="concert" />
        </>
      }
    >
      <HomeMusic />
      <GamesTicker
        games={tenantGames("songs").filter((g) => g.status === "live")}
        plays={plays}
      />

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
            Music minigames. One more round.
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
    </HomeShell>
  );
}
