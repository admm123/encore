import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { dailySalts } from "@/db/schema";
import { clientIp, today } from "./request";

let cached: { day: string; salt: string } | null = null;

/**
 * The random salt of today. Created on the first visit of the day; older salts are deleted,
 * which makes yesterday's hashes impossible to recompute or link to today's.
 */
async function dailySalt(): Promise<string> {
  const day = today();
  if (cached?.day === day) return cached.salt;
  await db
    .insert(dailySalts)
    .values({ day, salt: randomBytes(32).toString("hex") })
    .onConflictDoNothing();
  const [row] = await db
    .select()
    .from(dailySalts)
    .where(eq(dailySalts.day, day));
  await db.delete(dailySalts).where(lt(dailySalts.day, day));
  cached = { day, salt: row.salt };
  return row.salt;
}

/** Anonymous id of a visitor for today only: hash(salt + IP + browser). Nothing else is kept. */
export async function visitorHash(req: Request): Promise<string> {
  const salt = await dailySalt();
  const ua = req.headers.get("user-agent") ?? "";
  return createHash("sha256")
    .update(`${salt}|${clientIp(req)}|${ua}`)
    .digest("hex")
    .slice(0, 32);
}
