import "server-only";
import { desc, eq, isNotNull, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { heistDays, heistFilms, heistPeople } from "@/db/schema";
import { allQuestions, buildDay, MEMORY_DAYS, type HeistDay } from "../lib/daily";

/** Today's date in Slovakia ("2026-12-11"): a new vault opens at midnight there. */
export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bratislava" }).format(now);

async function stored(day: string): Promise<HeistDay | null> {
  const [row] = await db
    .select({ questions: heistDays.questions, vault: heistDays.vault })
    .from(heistDays)
    .where(eq(heistDays.day, day));
  return row ?? null;
}

/** The vault of a day. The first visitor of the day triggers building it; from then on it never changes. */
export async function getDay(day = today()): Promise<HeistDay> {
  const existing = await stored(day);
  if (existing) return existing;

  const [films, people, past] = await Promise.all([
    db
      .select({ id: heistFilms.id, tags: heistFilms.tags, revenue: heistFilms.revenue, ratings: heistFilms.ratings })
      .from(heistFilms)
      .where(isNotNull(heistFilms.revenue)),
    db.select().from(heistPeople),
    db
      .select({ questions: heistDays.questions })
      .from(heistDays)
      .where(lt(heistDays.day, day))
      .orderBy(desc(heistDays.day))
      .limit(MEMORY_DAYS * 2),
  ]);
  const built = buildDay(
    allQuestions(films.map((f) => ({ ...f, revenue: f.revenue! })), people),
    past.map((p) => p.questions),
  );
  // two visitors at midnight: the first one wins, both get the same vault
  await db.insert(heistDays).values({ day, ...built }).onConflictDoNothing();
  return (await stored(day))!;
}
