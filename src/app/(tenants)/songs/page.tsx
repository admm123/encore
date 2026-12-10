import type { Metadata } from "next";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { GameCard, MoreToComeCard } from "@/components/landing/GameCard";
import { Vinyl } from "@/components/ui/Vinyl";
import { SITE } from "@/config/site";
import { tenantCredits, tenantGames } from "@/config/tenants";
import { getPlaysByGame } from "@/lib/stats/public-stats";

// play counts are refreshed at most once a minute
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Songs",
  description:
    "Quick music minigames. Guess the hits, beat your friends, play one more round.",
};

/**
 * Home page of the songs tenant. One screen on computers, no scrolling: the Encore disk
 * and the games below it.
 */
export default async function SongsHome() {
  const plays = await getPlaysByGame();
  const games = tenantGames("songs").filter((g) => g.status === "live");

  return (
    <HomeShell
      image="/images/landing-stage.webp"
      credits={
        <>
          {tenantCredits("songs")} · Photo: <PhotoCredit photo="concert" />
        </>
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center gap-7 px-4 py-4 sm:gap-9 sm:px-6 sm:py-8 short:gap-5 short:py-3">
        <section className="flex flex-col items-center text-center">
          {/* a scaled disk keeps its layout size: the negative margin gives the space back */}
          <div className="short:-my-[24px] short:scale-[0.7]">
            <Vinyl size={160} spinning />
          </div>
          <h1 className="font-display mt-6 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-3 short:sm:text-6xl">
            {SITE.name}
            <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
              .
            </span>
          </h1>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.15em] sm:text-sm sm:tracking-[0.3em] short:mt-2 short:text-xs text-white/50">
            Music minigames. One more round.
          </p>
        </section>

        <ul
          aria-label="Games"
          className="w-full max-w-5xl grid grid-cols-2 gap-3 md:grid-cols-4"
        >
          {games.map((game) => (
            <li key={game.slug}>
              <GameCard game={game} plays={plays && (plays[game.slug] ?? 0)} />
            </li>
          ))}
          <li>
            <MoreToComeCard />
          </li>
        </ul>
      </div>
    </HomeShell>
  );
}
