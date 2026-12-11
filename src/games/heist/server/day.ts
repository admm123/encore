import "server-only";
import { desc, eq, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { heistDays, heistPeople } from "@/db/schema";
import {
  allQuestions,
  buildDay,
  MEMORY_DAYS,
  type HeistDay,
} from "../lib/daily";
import { getFilms } from "./films";

/** Today's date in Slovakia ("2026-12-11"): a new vault opens at midnight there. */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bratislava" }).format(
    now,
  );

// finding all possible questions takes a second: keep them while the films are kept
let cache: {
  films: unknown;
  candidates: ReturnType<typeof allQuestions>;
} | null = null;
async function getCandidates() {
  const films = await getFilms();
  if (cache?.films !== films) {
    const withEarnings = films.list.flatMap((f) =>
      f.revenue === null ? [] : [{ ...f, revenue: f.revenue }],
    );
    cache = {
      films,
      candidates: allQuestions(
        withEarnings,
        await db.select().from(heistPeople),
      ),
    };
  }
  return cache.candidates;
}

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

  const past = await db
    .select({ questions: heistDays.questions })
    .from(heistDays)
    .where(lt(heistDays.day, day))
    .orderBy(desc(heistDays.day))
    .limit(MEMORY_DAYS * 2);
  const built = buildDay(
    await getCandidates(),
    past.map((p) => p.questions),
  );
  // two visitors at midnight: the first one wins, both get the same vault
  await db
    .insert(heistDays)
    .values({ day, ...built })
    .onConflictDoNothing();
  return (await stored(day))!;
}

/** A vault for practice, without the questions of today. */
export async function getPracticeVault(): Promise<HeistDay> {
  return buildDay(await getCandidates(), [(await getDay()).questions]);
}
