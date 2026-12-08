/**
 * Fills the database from code and pipeline output. Safe to run again:
 * everything is upserted, and each round's song list is replaced.
 *
 *   npm run db:seed
 */
import fs from "node:fs";
import path from "node:path";
import { sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { EDITIONS } from "../games/hit-of-the-year/editions";
import { GAMES } from "../games/registry";
import { editions, games, roundSongs, rounds, songs } from "./schema";

type RoundFile = {
  year: number;
  hitId: number;
  runnerUpId: number;
  songs: { id: number; artist: string; title: string; country: string }[];
}[];

const ROUNDS_DIR = path.join(process.cwd(), "pipeline/hit-of-the-year/output");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

async function main() {
  await db.transaction(async (tx) => {
    for (const g of GAMES) {
      await tx
        .insert(games)
        .values({ slug: g.slug, title: g.title, status: g.status })
        .onConflictDoUpdate({ target: games.slug, set: { title: g.title, status: g.status } });
    }

    for (const [sortOrder, e] of EDITIONS.entries()) {
      const values = { ...e, gameSlug: "hit-of-the-year", sortOrder };
      await tx.insert(editions).values(values).onConflictDoUpdate({ target: editions.id, set: values });
    }

    for (const edition of EDITIONS) {
      const file = path.join(ROUNDS_DIR, `rounds-${edition.id}.json`);
      if (!fs.existsSync(file)) {
        if (edition.status === "live") throw new Error(`live edition ${edition.id} has no ${file}`);
        continue;
      }
      const data: RoundFile = JSON.parse(fs.readFileSync(file, "utf8"));

      const allSongs = new Map(data.flatMap((r) => r.songs).map((s) => [s.id, s]));
      await tx
        .insert(songs)
        .values([...allSongs.values()])
        .onConflictDoUpdate({
          target: songs.id,
          set: { artist: sql`excluded.artist`, title: sql`excluded.title`, country: sql`excluded.country` },
        });

      for (const r of data) {
        const round = { editionId: edition.id, year: r.year, hitSongId: r.hitId, runnerUpSongId: r.runnerUpId };
        const [{ id }] = await tx
          .insert(rounds)
          .values(round)
          .onConflictDoUpdate({ target: [rounds.editionId, rounds.year], set: round })
          .returning({ id: rounds.id });
        await tx.delete(roundSongs).where(sql`${roundSongs.roundId} = ${id}`);
        await tx.insert(roundSongs).values(r.songs.map((s, position) => ({ roundId: id, songId: s.id, position })));
      }
      console.log(`${edition.id}: ${data.length} rounds, ${allSongs.size} songs`);
    }
  });
  console.log(`games: ${GAMES.length}, editions: ${EDITIONS.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
