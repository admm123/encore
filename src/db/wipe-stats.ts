/**
 * Wipes all statistics, keeps all game content. For a fresh start of the numbers on the live site:
 *   npm run db:wipe-stats:prod      (the Neon database from .env.neon; asks before it deletes)
 *   npm run db:wipe-stats:local     (the database from .env)
 *
 * Wiped: every game played (with its picks, rounds and heist results), visitors, page views,
 * the daily visitor salts and broken-preview reports.
 * Kept: songs, films, editions, rounds, genres, heist films and people, and the heist daily
 * vaults (today's questions stay the same for everyone; old questions still don't come back).
 */
import { createInterface } from "node:readline/promises";
import { Pool } from "pg";

/** statistics only; game_sessions takes the picks, rounds and heist results with it (CASCADE) */
const TABLES = [
  "game_sessions",
  "daily_visitors",
  "daily_page_views",
  "daily_salts",
  "preview_failures",
];

const target = process.argv[2];
const url = process.env.DATABASE_URL ?? "";
if (target !== "prod" && target !== "local") {
  console.error("Say which database: prod or local (use the npm scripts).");
  process.exit(1);
}
if (target === "prod" && !/neon\.tech/.test(url)) {
  console.error(".env.neon has no Neon DATABASE_URL (is the file saved?)");
  process.exit(1);
}
if (target === "local" && /neon\.tech/.test(url)) {
  console.error(
    ".env points to Neon: for the live database use db:wipe-stats:prod",
  );
  process.exit(1);
}

async function main() {
  // the host only, never the password
  const host = new URL(url).host;
  const pool = new Pool({ connectionString: url, max: 1 });
  const db = await pool.connect();
  try {
    // one after another: a connection runs one query at a time
    const counts: [string, number][] = [];
    for (const table of [
      ...TABLES,
      "hit_of_the_year_picks",
      "most_played_picks",
      "box_office_picks",
      "heist_games",
    ]) {
      const { rows } = await db.query(
        `select count(*)::int as n from ${table}`,
      );
      counts.push([table, rows[0].n]);
    }
    console.log(
      `\nDatabase: ${host} (${target === "prod" ? "LIVE SITE" : "this computer"})`,
    );
    console.log("These rows will be deleted:");
    for (const [table, n] of counts) console.log(`  ${table.padEnd(24)} ${n}`);

    if (!process.argv.includes("--yes")) {
      const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      const answer = await rl.question(
        `\nType "wipe ${target}" to delete them: `,
      );
      rl.close();
      if (answer.trim() !== `wipe ${target}`) {
        console.log("Nothing deleted.");
        process.exit(0);
      }
    }

    await db.query("begin");
    await db.query(`truncate ${TABLES.join(", ")} restart identity cascade`);
    await db.query("commit");
    console.log(
      "Done: all statistics are gone, the games and their content are untouched.",
    );
  } catch (error) {
    await db.query("rollback").catch(() => {});
    console.error("Nothing deleted:", (error as Error).message);
    process.exitCode = 1;
  } finally {
    db.release();
    await pool.end();
  }
}

main();
