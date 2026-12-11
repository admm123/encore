import type { Metadata } from "next";
import Link from "next/link";
import { GAMES } from "@/games/registry";
import { DayChart } from "./DayChart";
import {
  brokenPreviews,
  gamesSummary,
  playerCounts,
  pointsByTurn,
  topPages,
  totals,
  trafficByDay,
} from "./queries";
import { Card, compact, StatsNav, Table, Tile } from "./ui";

export const metadata: Metadata = { title: "Stats", robots: { index: false } };
export const dynamic = "force-dynamic";

/** Maintenance dashboard: traffic and all games. Each game has its own page. Behind ADMIN_PASSWORD. */
export default async function StatsPage() {
  const [t, days, pages, games, sizes, turns, broken] = await Promise.all([
    totals(),
    trafficByDay(30),
    topPages(),
    gamesSummary(),
    playerCounts(),
    pointsByTurn(),
    brokenPreviews(),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">Stats</h1>
      <p className="mt-1 text-sm text-white/50">
        Anonymous: visitors are counted per day without cookies or IP addresses.
        Days are UTC.
      </p>
      <StatsNav />

      <section className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Tile label="Visitors today" value={t.visitorsToday} />
        <Tile
          label="Visitors, last 7 days"
          value={t.visitors7}
          note="sum of daily unique visitors"
        />
        <Tile
          label="Games started"
          value={t.gamesStarted}
          note={`${t.gamesToday} today`}
        />
        <Tile
          label="Games finished"
          value={t.gamesFinished}
          note={
            t.gamesStarted
              ? `${Math.round((100 * t.gamesFinished) / t.gamesStarted)}% of started`
              : undefined
          }
        />
      </section>

      <Card title="Unique visitors per day, last 30 days">
        <DayChart
          unit="visitors"
          days={days.map((d) => ({
            day: d.day,
            value: d.visitors,
            more: [
              { label: "page views", value: d.views },
              { label: "games", value: d.games },
            ],
          }))}
        />
      </Card>

      <Card title="Games">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-white/40">
              <tr>
                {[
                  "Game",
                  "Started",
                  "Finished",
                  "Avg players",
                  "Avg rounds played",
                  "Best score",
                ].map((h, i) => (
                  <th
                    key={h}
                    className={`pb-2 font-medium ${i > 0 ? "text-right" : ""}`}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {games.map((g) => (
                <tr key={g.slug} className="border-t border-white/5">
                  <td className="py-1.5">
                    {/* games no longer on the site have no page of their own */}
                    {GAMES.some((x) => x.slug === g.slug) ? (
                      <Link
                        href={`/admin/stats/${g.slug}`}
                        className="underline decoration-white/30 underline-offset-4 hover:decoration-white"
                      >
                        {g.game}
                      </Link>
                    ) : (
                      <span className="text-white/50">{g.game}</span>
                    )}
                  </td>
                  <td className="text-right">{g.started}</td>
                  <td className="text-right">{g.finished}</td>
                  <td className="text-right">{g.avgPlayers}</td>
                  <td className="text-right">{g.avgRounds}</td>
                  <td className="text-right">{g.bestScore ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm text-white/50">
          Players per game:{" "}
          {sizes.length
            ? sizes.map((s) => `${s.players} → ${s.games}×`).join(" · ")
            : "no games yet"}
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Top pages, last 30 days">
          <Table
            head={["Page", "Views"]}
            rows={pages.map((p) => [p.path, p.views])}
            empty="No page views yet."
          />
        </Card>
        <div>
          <Card title="Broken previews, last 30 days">
            <Table
              head={["Song", "Failures", "Last seen"]}
              rows={broken.map((b) => [
                b.artist
                  ? `${b.artist} – ${b.title}`
                  : `Deezer track ${b.trackId}`,
                b.failures,
                b.lastDay,
              ])}
              empty="No broken previews reported. 🎉"
            />
          </Card>
          <Card title="Points by turn (multiplayer)">
            <Table
              head={["Turn", "Picks", "Avg points"]}
              rows={turns.map((r) => [`${r.turn}.`, r.picks, r.avgPoints])}
              empty="No multiplayer games yet."
            />
            <p className="mt-3 text-xs text-white/40">
              If later turns score much more, seeing others&apos; picks helps
              too much.
            </p>
          </Card>
        </div>
      </div>
      <p className="mt-10 text-xs text-white/30">
        Total picks stored: {compact.format(t.picks)} · page views (30 days):{" "}
        {compact.format(t.views30)}
      </p>
    </main>
  );
}
