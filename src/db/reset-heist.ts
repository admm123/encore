/**
 * Starts The Heist from new, nothing else is touched:
 *   npm run db:reset-heist:prod     (the Neon database from .env.neon; asks before it deletes)
 *   npm run db:reset-heist:local    (the database from .env)
 *
 * Deleted: every daily vault (also today's) and every heist played, daily and practice, with
 * its results. The next visitor opens a new vault for today, made by the code that is live then:
 * deploy new question rules first, then reset. Players who already played today may play again.
 * Kept: the heist films and people, all other games and all other statistics.
 */
import { createInterface } from "node:readline/promises";
import { Pool } from "pg";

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
    ".env points to Neon: for the live database use db:reset-heist:prod",
  );
  process.exit(1);
}

async function main() {
  // the host only, never the password
  const host = new URL(url).host;
  const pool = new Pool({ connectionString: url, max: 1 });
  const db = await pool.connect();
  try {
    const count = async (sql: string) =>
      (await db.query(sql)).rows[0].n as number;
    const days = await count("select count(*)::int as n from heist_days");
    const games = await count(
      "select count(*)::int as n from game_sessions where game_slug = 'heist'",
    );
    console.log(
      `\nDatabase: ${host} (${target === "prod" ? "LIVE SITE" : "this computer"})`,
    );
    console.log(`  daily vaults (also today's)  ${days}`);
    console.log(`  heists played                ${games}`);

    if (!process.argv.includes("--yes")) {
      const rl = createInterface({
        input: process.stdin,
        output: process.stdout,
      });
      const answer = await rl.question(
        `\nType "reset heist ${target}" to delete them: `,
      );
      rl.close();
      if (answer.trim() !== `reset heist ${target}`) {
        console.log("Nothing deleted.");
        return;
      }
    }

    await db.query("begin");
    // the sessions take their heist results with them (heist_games: on delete cascade)
    await db.query("delete from game_sessions where game_slug = 'heist'");
    await db.query("delete from heist_days");
    await db.query("commit");
    console.log(
      "Done: The Heist starts from new; the next visitor opens a new vault for today.",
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
