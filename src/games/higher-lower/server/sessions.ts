import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { gameSessions } from "@/db/schema";

const GAME = "higher-lower";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A new anonymous game session (solo; "rounds" = songs in the chain). */
export async function createSession(
  genreId: string,
  chainLength: number,
): Promise<string> {
  const [session] = await db
    .insert(gameSessions)
    .values({
      gameSlug: GAME,
      variant: genreId,
      playerCount: 1,
      roundsTotal: chainLength,
    })
    .returning({ id: gameSessions.id });
  return session.id;
}

/** The game is over: store the final streak (once). */
export async function finishSession(
  sessionId: string,
  streak: number,
): Promise<boolean> {
  if (!UUID.test(sessionId)) return false;
  const rows = await db
    .update(gameSessions)
    .set({
      status: "finished",
      roundsPlayed: streak + 1,
      scores: [streak],
      finishedAt: new Date(),
      lastActivityAt: new Date(),
    })
    .where(
      and(
        eq(gameSessions.id, sessionId),
        eq(gameSessions.gameSlug, GAME),
        eq(gameSessions.status, "playing"),
      ),
    )
    .returning({ id: gameSessions.id });
  return rows.length > 0;
}
