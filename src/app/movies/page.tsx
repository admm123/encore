import type { Metadata } from "next";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { GameCard, MoreToComeCard } from "@/components/landing/GameCard";
import { FilmReel } from "@/components/ui/FilmReel";
import { SITE } from "@/config/site";
import { tenantGames } from "@/config/tenants";
import { getPublicStats } from "@/lib/stats/public-stats";

// play counts are refreshed at most once a minute
export const revalidate = 60;

export const metadata: Metadata = {
  title: "Movies",
  description:
    "Quick movie minigames. Guess the blockbusters, beat your friends, play one more round.",
};

/** Home page of the movies tenant: the film reel and the movie games below it. */
export default async function MoviesHome() {
  const stats = await getPublicStats("movies");
  const games = tenantGames("movies").filter((g) => g.status === "live");
  return (
    <HomeShell
      image="/images/landing-cinema.webp"
      credits={
        <>
          {SITE.movieCredits} · Photo: <PhotoCredit photo="cinema" />
        </>
      }
    >
      <div aria-hidden className="projector-beam absolute inset-0 -z-10" />
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 short:py-4 text-center">
        <div className="short:-my-[24px] short:scale-[0.7]">
          <FilmReel size={160} spinning />
        </div>
        <h1 className="font-display mt-8 text-7xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-5 short:sm:text-7xl">
          Movies
          <span className="bg-gradient-to-r from-amber-300 to-red-500 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-white/50">
          Movie minigames. One more round.
        </p>
        <ul
          aria-label="Games"
          className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-3 text-left short:mt-7"
        >
          {games.map((game) => (
            <li key={game.slug}>
              <GameCard
                game={game}
                plays={stats ? (stats.playsByGame[game.slug] ?? 0) : null}
              />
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
