import { getT } from "@/i18n/server";
import { DailyBanner, GameGrid, LiveStrip } from "@/components/arcade/Arcade";
import { HomeMusic } from "@/components/HomeMusic";
import { TENANTS, type TenantId } from "@/config/tenants";
import { GAMES, dailyGames } from "@/games/registry";
import { getArcadeStats } from "@/lib/stats/public-stats";

/**
 * The arcade: today's challenge on top, what people are playing right now, then every game.
 * ?w=songs (movies, world) starts with that kind of game picked.
 */
export default async function ArcadePage({
  searchParams,
}: {
  searchParams: Promise<{ w?: string }>;
}) {
  const [t, stats, { w }] = await Promise.all([
    getT(),
    getArcadeStats(),
    searchParams,
  ]);
  const games = GAMES.filter((g) => g.status === "live");
  const kinds = TENANTS.map((k) => k.id).filter((k) =>
    games.some((g) => g.tenant === k),
  );
  const initial = kinds.find((k) => k === w) ?? null;
  const daily = dailyGames()[0];
  return (
    <main className="relative isolate overflow-hidden">
      {/* soft coloured lights slowly drifting behind everything */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="arc-glow absolute -left-40 -top-40 h-[36rem] w-[36rem] rounded-full bg-fuchsia-600/20 blur-3xl" />
        <div
          className="arc-glow absolute -right-40 top-40 h-[32rem] w-[32rem] rounded-full bg-amber-500/15 blur-3xl"
          style={{ animationDelay: "-6s" }}
        />
        <div
          className="arc-glow absolute bottom-0 left-1/3 h-[30rem] w-[30rem] rounded-full bg-sky-500/15 blur-3xl"
          style={{ animationDelay: "-12s" }}
        />
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <h1 className="sr-only">{t.start.title}</h1>
        {daily && (
          <DailyBanner
            game={daily}
            today={daily.slug === "heist" ? (stats?.heistToday ?? null) : null}
          />
        )}
        <LiveStrip games={games} stats={stats} />
        <GameGrid
          games={games}
          kinds={kinds as TenantId[]}
          stats={stats}
          initial={initial}
        />
      </div>
      <HomeMusic />
    </main>
  );
}
