import type { Metadata } from "next";
import { HomeMusic } from "@/components/HomeMusic";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { GameCard, MoreToComeCard } from "@/components/landing/GameCard";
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
 * Home page of the songs tenant. One screen on computers, no scrolling: the Encore disk,
 * the live numbers, and the games below them.
 */
export default async function SongsHome() {
  const stats = await getPublicStats("songs");
  const games = tenantGames("songs").filter((g) => g.status === "live");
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

      <div className="flex flex-1 flex-col items-center justify-center gap-9 px-4 py-8 sm:px-6 short:gap-5 short:py-3">
        <section className="flex flex-col items-center text-center">
          {/* a scaled disk keeps its layout size: the negative margin gives the space back */}
          <div className="short:-my-[24px] short:scale-[0.7]">
            <Vinyl size={160} spinning />
          </div>
          <h1 className="font-display mt-6 text-7xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-3 short:sm:text-6xl">
            {SITE.name}
            <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
              .
            </span>
          </h1>
          <p className="mt-4 text-sm font-semibold short:mt-2 short:text-xs uppercase tracking-[0.3em] text-white/50">
            Music minigames. One more round.
          </p>
        </section>

        <div className="flex w-full max-w-5xl flex-col gap-3">
          {stats && (
            <section
              aria-label="Encore in numbers"
              className="grid grid-cols-2 gap-3 md:grid-cols-4"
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
          <section aria-label="Games">
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {games.map((game) => (
                <li key={game.slug}>
                  <GameCard game={game} plays={plays(game.slug)} />
                </li>
              ))}
              <li>
                <MoreToComeCard />
              </li>
            </ul>
          </section>
        </div>
      </div>
    </HomeShell>
  );
}
