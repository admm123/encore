import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { DailyBanner } from "@/components/landing/DailyBanner";
import { GameCard, MoreToComeCard } from "@/components/landing/GameCard";
import { FilmReel } from "@/components/ui/FilmReel";
import { tenantGames } from "@/config/tenants";
import { getPlaysByGame } from "@/lib/stats/public-stats";
import { dailyGames } from "@/games/registry";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getT()).tenants.movies;
  return { title: t.name, description: t.description };
}

/** Home page of the movies tenant: the film reel and the movie games below it. */
export default async function MoviesHome() {
  const [t, plays] = await Promise.all([getT(), getPlaysByGame()]);
  const games = tenantGames("movies").filter((g) => g.status === "live");
  return (
    <HomeShell
      image="/images/landing-cinema.webp"
      credits={
        <>
          {t.tenants.movies.credits} · {t.footer.photo}:{" "}
          <PhotoCredit photo="cinema" />
        </>
      }
    >
      <div aria-hidden className="projector-beam absolute inset-0 -z-10" />
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 short:py-4 text-center">
        <div className="short:-my-[24px] short:scale-[0.7]">
          <FilmReel size={160} spinning />
        </div>
        <h1 className="font-display mt-8 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-5 short:sm:text-7xl">
          {t.tenants.movies.name}
          <span className="bg-gradient-to-r from-amber-300 to-red-500 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.15em] sm:text-sm sm:tracking-[0.3em] text-white/50">
          {t.tenants.movies.slogan}
        </p>
        <DailyBanner
          games={dailyGames("movies")}
          className="mt-10 w-full max-w-2xl short:mt-7"
        />
        <ul
          aria-label={t.nav.games}
          className="mt-4 grid w-full max-w-2xl grid-cols-2 gap-3 text-left short:mt-3"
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
