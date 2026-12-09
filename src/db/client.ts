import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

/** One connection pool per server process (kept across hot reloads in dev). */
const globalForDb = globalThis as unknown as { encorePool?: Pool };

function pool() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not set — copy .env.example to .env");
  if (!globalForDb.encorePool) {
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      // on Vercel every function instance has its own pool: keep it small (Neon's pooler does the rest)
      max: process.env.VERCEL ? 3 : 10,
    });
    // an idle connection dropped by the database (restart, network) must not crash the server;
    // the pool replaces it on the next query
    pool.on("error", (error) =>
      console.error("database: idle connection lost:", error.message),
    );
    globalForDb.encorePool = pool;
  }
  return globalForDb.encorePool;
}

export const db = drizzle({ client: pool(), schema });
