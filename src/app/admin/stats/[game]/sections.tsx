import {
  confusedSongs,
  hardestYears,
  heistDays,
  heistOutcomes,
  heistTopFilms,
  missedTopFilms,
  missedTops,
  mostPlayedByMeasure,
  mostPlayedGames,
  overratedMovies,
  overratedSongs,
  streaks,
} from "../queries";
import { Card, Table } from "../ui";

const money = new Intl.NumberFormat("en", {
  notation: "compact",
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="font-display mt-12 text-2xl font-bold">{children}</h2>;
}

/** What only this game has. */
export async function GameSections({ slug }: { slug: string }) {
  switch (slug) {
    case "hit-of-the-year":
      return <HitOfTheYear />;
    case "most-played":
      return <MostPlayed />;
    case "box-office":
      return <BoxOffice />;
    case "higher-lower":
      return <HigherLower />;
    case "heist":
      return <Heist />;
    default:
      return null;
  }
}

async function HitOfTheYear() {
  const [hard, confused] = await Promise.all([hardestYears(), confusedSongs()]);
  return (
    <>
      <Heading>Data health</Heading>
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
    </>
  );
}

async function MostPlayed() {
  const [games, measure, overrated, missed] = await Promise.all([
    mostPlayedGames(),
    mostPlayedByMeasure(),
    overratedSongs(),
    missedTops(),
  ]);
  return (
    <>
      <Heading>Rounds and songs</Heading>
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
            rows={games.map((g) => [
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
            rows={measure.map((m) => [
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
    </>
  );
}

async function BoxOffice() {
  const [missed, wrong] = await Promise.all([
    missedTopFilms(),
    overratedMovies(),
  ]);
  return (
    <>
      <Heading>Films</Heading>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Top films nobody guesses">
          <Table
            head={["Film", "Year", "Picks", "Found it"]}
            rows={missed.map((m) => [
              m.title,
              m.year,
              m.picks,
              `${m.topRate}%`,
            ])}
            empty="No picks yet."
          />
        </Card>
        <Card title="Wrong films picked most">
          <Table
            head={["Film", "Year", "×"]}
            rows={wrong.map((m) => [m.title, m.year, m.wrongPicks])}
            empty="No wrong picks yet."
          />
        </Card>
      </div>
    </>
  );
}

async function HigherLower() {
  const rows = await streaks();
  return (
    <>
      <Heading>Streaks</Heading>
      <Card title="How long the streaks get (finished games)">
        <Table
          head={["Streak", "Games"]}
          rows={rows.map((r) => [r.streak ?? "–", r.games])}
          empty="No finished games yet."
        />
      </Card>
    </>
  );
}

async function Heist() {
  const [days, o, films] = await Promise.all([
    heistDays(),
    heistOutcomes(),
    heistTopFilms(),
  ]);
  const ended = o.escaped + o.caught;
  return (
    <>
      <Heading>Vaults</Heading>
      <p className="mt-1 text-sm text-white/50">
        Daily: {o.daily} · practice: {o.practice} · got away: {o.escaped}
        {ended ? ` (${Math.round((100 * o.escaped) / ended)}%)` : ""} · caught:{" "}
        {o.caught} · still going: {o.playing} · time ran out on {o.timeouts} of{" "}
        {o.answers} questions
      </p>
      <Card title="Daily vaults, newest first (days in Slovak time)">
        <Table
          head={[
            "Day",
            "Vault",
            "Players",
            "Got away",
            "Caught",
            "Avg loot",
            "Best",
          ]}
          rows={days.map((d) => [
            d.day,
            money.format(d.vault),
            d.players,
            d.escaped,
            d.caught,
            d.avgShare === null ? "–" : `${d.avgShare}%`,
            d.best === null ? "–" : `${d.best}%`,
          ])}
          empty="No vault opened yet."
        />
        <p className="mt-3 text-xs text-white/40">
          Loot = share of the vault, for players who got away. If nearly
          everyone is caught, the vault is too small for its questions.
        </p>
      </Card>
      <Card title="Films typed most">
        <Table
          head={["Film", "Year", "×"]}
          rows={films.map((f) => [f.title, f.year, f.picks])}
          empty="No answers yet."
        />
      </Card>
    </>
  );
}
