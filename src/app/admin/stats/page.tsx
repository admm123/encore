import type { Metadata } from "next";
import {
  brokenPreviews,
  confusedSongs,
  gamesSummary,
  hardestMovieYears,
  hardestYears,
  missedTops,
  mostPlayedByMeasure,
  mostPlayedGames,
  overratedMovies,
  overratedSongs,
  playerCounts,
  pointsByTurn,
  topPages,
  totals,
  trafficByDay,
} from "./queries";
import { VisitorsChart } from "./VisitorsChart";

export const metadata: Metadata = { title: "Stats", robots: { index: false } };
export const dynamic = "force-dynamic";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Maintenance dashboard: traffic, games, and data problems to fix. Behind ADMIN_PASSWORD. */
export default async function StatsPage() {
  const [
    t,
    days,
    pages,
    games,
    sizes,
    hard,
    confused,
    turns,
    broken,
    mpGames,
    mpMeasure,
    overrated,
    missed,
    hardMovies,
    wrongMovies,
  ] = await Promise.all([
    totals(),
    trafficByDay(30),
    topPages(),
    gamesSummary(),
    playerCounts(),
    hardestYears(),
    confusedSongs(),
    pointsByTurn(),
    brokenPreviews(),
    mostPlayedGames(),
    mostPlayedByMeasure(),
    overratedSongs(),
    missedTops(),
    hardestMovieYears(),
    overratedMovies(),
  ]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold">Stats</h1>
      <p className="mt-1 text-sm text-white/50">
        Anonymous: visitors are counted per day without cookies or IP addresses.
        Days are UTC.
      </p>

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
        <VisitorsChart days={days} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Games">
          <Table
            head={[
              "Game",
              "Started",
              "Finished",
              "Avg players",
              "Avg rounds played",
              "Best score",
            ]}
            rows={games.map((g) => [
              g.game,
              g.started,
              g.finished,
              g.avgPlayers,
              g.avgRounds,
              g.bestScore ?? "–",
            ])}
          />
          <p className="mt-4 text-sm text-white/50">
            Players per game:{" "}
            {sizes.length
              ? sizes.map((s) => `${s.players} → ${s.games}×`).join(" · ")
              : "no games yet"}
          </p>
        </Card>

        <Card title="Top pages, last 30 days">
          <Table
            head={["Page", "Views"]}
            rows={pages.map((p) => [p.path, p.views])}
            empty="No page views yet."
          />
        </Card>
      </div>

      <h2 className="font-display mt-12 text-2xl font-bold">
        Hit of the Year: data health
      </h2>
      <p className="mt-1 text-sm text-white/50">
        Low scores and often-picked wrong songs point to years where the hit may
        be wrong. Fix them in pipeline/hit-of-the-year, then run{" "}
        <code>npm run db:seed</code>.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Hardest years">
          <Table
            head={["Year", "Picks", "Avg points", "Found the hit"]}
            rows={hard.map((h) => [
              h.year,
              h.picks,
              h.avgPoints,
              `${h.hitRate}%`,
            ])}
            empty="No picks yet."
          />
        </Card>
        <Card title="Wrong songs picked most">
          <Table
            head={["Year", "Picked", "×", "Actual hit"]}
            rows={confused.map((c) => [
              c.year,
              `${c.artist} – ${c.title}`,
              c.wrongPicks,
              c.hit,
            ])}
            empty="No wrong picks yet."
          />
        </Card>
      </div>

      <h2 className="font-display mt-12 text-2xl font-bold">Most Played</h2>
      <p className="mt-1 text-sm text-white/50">
        Rounds are dealt at random. A round is ranked by ListenBrainz listens
        when all its songs have them, otherwise by Deezer popularity. To refresh
        the numbers: <code>npm run pipeline:most-played</code> +{" "}
        <code>npm run db:seed</code>.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Games by genre and length">
          <Table
            head={["Genre", "Rounds", "Started", "Finished", "Winner's score"]}
            rows={mpGames.map((g) => [
              g.genre,
              g.rounds,
              g.started,
              g.finished,
              g.avgShare === null ? "–" : `${g.avgShare}%`,
            ])}
            empty="No games yet."
          />
        </Card>
        <Card title="Found the #1, by what decided the round">
          <Table
            head={["Ranked by", "Rounds", "Picks", "Found #1", "Avg points"]}
            rows={mpMeasure.map((m) => [
              m.measure === "listenbrainz"
                ? "ListenBrainz listens"
                : "Deezer popularity",
              m.rounds,
              m.picks,
              `${m.topRate}%`,
              m.avgPoints,
            ])}
            empty="No rounds yet."
          />
        </Card>
        <Card title="Overrated: picked most, but not the #1">
          <Table
            head={["Song", "Wrong picks"]}
            rows={overrated.map((o) => [
              `${o.artist} – ${o.title}`,
              o.wrongPicks,
            ])}
            empty="No wrong picks yet."
          />
        </Card>
        <Card title="Underrated: real #1s players missed">
          <Table
            head={["Song", "As #1", "Found"]}
            rows={missed.map((m) => [
              `${m.artist} – ${m.title}`,
              m.dealt,
              m.found,
            ])}
            empty="No rounds played yet."
          />
        </Card>
      </div>

      <h2 className="font-display mt-12 text-2xl font-bold">
        Blockbuster of the Year
      </h2>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Hardest years">
          <Table
            head={["Year", "Top film", "Picks", "Found it"]}
            rows={hardMovies.map((h) => [
              h.year,
              h.top,
              h.picks,
              `${h.topRate}%`,
            ])}
            empty="No picks yet."
          />
        </Card>
        <Card title="Wrong films picked most">
          <Table
            head={["Year", "Picked", "×", "Top film"]}
            rows={wrongMovies.map((m) => [
              m.year,
              m.title,
              m.wrongPicks,
              m.top,
            ])}
            empty="No wrong picks yet."
          />
        </Card>
      </div>

      <h2 className="font-display mt-12 text-2xl font-bold">All games</h2>
      <div className="grid gap-6 lg:grid-cols-2">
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
            If later turns score much more, seeing others&apos; picks helps too
            much.
          </p>
        </Card>
      </div>
      <p className="mt-10 text-xs text-white/30">
        Total picks stored: {compact.format(t.picks)} · page views (30 days):{" "}
        {compact.format(t.views30)}
      </p>
    </main>
  );
}

function Tile({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-white/60">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">
        {compact.format(value)}
      </p>
      {note && <p className="mt-1 text-xs text-white/40">{note}</p>}
    </div>
  );
}

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-[#101018] p-5">
      <h2 className="mb-6 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Table({
  head,
  rows,
  empty = "Nothing yet.",
}: {
  head: string[];
  rows: (string | number)[][];
  empty?: string;
}) {
  if (rows.length === 0)
    return <p className="text-sm text-white/40">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/40">
          <tr>
            {head.map((h, i) => (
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
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-white/5">
              {r.map((cell, j) => (
                <td
                  key={j}
                  className={`py-1.5 ${j > 0 ? "text-right" : ""} ${j === 1 && head.length === 4 && typeof cell === "string" ? "max-w-[14rem] truncate" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
