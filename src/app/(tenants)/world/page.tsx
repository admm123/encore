import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { GameCard, MoreToComeCard } from "@/components/landing/GameCard";
import { Globe } from "@/components/ui/Globe";
import { TENANTS, tenantGames } from "@/config/tenants";
import { getPlaysByGame } from "@/lib/stats/public-stats";

export async function generateMetadata(): Promise<Metadata> {
  const t = (await getT()).tenants.world;
  return { title: t.name, description: t.description };
}

/** Home page of the world tenant (knowledge games): the globe and the games below it. */
export default async function WorldHome() {
  if (!TENANTS.some((tenant) => tenant.id === "world")) notFound();
  const [t, plays] = await Promise.all([getT(), getPlaysByGame()]);
  const games = tenantGames("world").filter((g) => g.status === "live");
  return (
    <HomeShell
      image="/images/landing-world.webp"
      credits={
        <>
          {t.tenants.world.credits} · {t.footer.photo}:{" "}
          <PhotoCredit photo="earth" />
        </>
      }
    >
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 short:py-4 text-center">
        <div className="short:-my-[24px] short:scale-[0.7]">
          <Globe size={160} spinning />
        </div>
        <h1 className="font-display mt-8 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-5 short:sm:text-7xl">
          {t.tenants.world.name}
          <span className="bg-gradient-to-r from-sky-300 to-emerald-400 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.15em] sm:text-sm sm:tracking-[0.3em] text-white/50">
          {t.tenants.world.slogan}
        </p>
        <ul
          aria-label={t.nav.games}
          className="mt-10 grid w-full max-w-2xl grid-cols-2 gap-3 text-left short:mt-7"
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
