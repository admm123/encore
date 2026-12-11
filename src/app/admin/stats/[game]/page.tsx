import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES } from "@/games/registry";
import { DayChart } from "../DayChart";
import { gameByDay, gameTotals, gameVariants } from "../queries";
import { Card, StatsNav, Table, Tile } from "../ui";
import { GameSections } from "./sections";

export const metadata: Metadata = { title: "Stats", robots: { index: false } };
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ game: string }> };

/** One game's numbers: how much it is played, and what is special to it. */
export default async function GameStatsPage({ params }: Props) {
  const { game: slug } = await params;
  const game = GAMES.find((g) => g.slug === slug);
  if (!game) notFound();
  const [t, days, variants] = await Promise.all([
    gameTotals(slug),
    gameByDay(slug, 30),
    gameVariants(slug),
  ]);
  const share = (n: number) =>
    t.started ? `${Math.round((100 * n) / t.started)}% of started` : undefined;

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">{game.title}</h1>
      <p className="mt-1 text-sm text-white/50">
        {game.status === "live" ? "Live" : "Not public yet"} · last game:{" "}
        {t.last ?? "never"} (UTC)
      </p>
      <StatsNav active={slug} />

      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Games today" value={t.today} />
        <Tile label="Games, last 7 days" value={t.week} />
        <Tile
          label="Games started"
          value={t.started}
          note={`${t.avgRounds} rounds played on average`}
        />
        <Tile
          label="Games finished"
          value={t.finished}
          note={share(t.finished)}
        />
      </section>

      <Card title="Games per day, last 30 days">
        <DayChart
          unit="games"
          days={days.map((d) => ({
            day: d.day,
            value: d.started,
            more: [{ label: "finished", value: d.finished }],
          }))}
        />
      </Card>

      <Card title="What was played">
        <Table
          head={["Version", "Started", "Finished"]}
          rows={variants.map((v) => [v.variant, v.started, v.finished])}
          empty="No games yet."
        />
        {t.started > 0 && (
          <p className="mt-3 text-sm text-white/50">
            Alone: {t.solo} · with friends: {t.started - t.solo}
          </p>
        )}
      </Card>

      <GameSections slug={slug} />
    </main>
  );
}
