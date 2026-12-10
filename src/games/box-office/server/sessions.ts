import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { gameSessions, boxOfficePicks, boxOfficeRounds } from "@/db/schema";
import {
  finalScores,
  pointsFor,
  validPicks,
  type PickInput,
} from "@/games/shared/server/picks";
import type { MovieRound } from "../types";

const GAME = "box-office";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Stores a new game with the rounds it was dealt, so picks can be checked later. */
export async function createSession(
  playerCount: number,
  rounds: MovieRound[],
): Promise<string> {
  return db.transaction(async (tx) => {
    const [session] = await tx
      .insert(gameSessions)
      .values({
        gameSlug: GAME,
        playerCount,
        roundsTotal: rounds.length,
      })
      .returning({ id: gameSessions.id });
    await tx.insert(boxOfficeRounds).values(
      rounds.map((r) => ({
        sessionId: session.id,
        roundNumber: r.key,
        movieIds: r.songs.map((s) => s.id),
        topId: r.topId,
        secondId: r.secondId,
      })),
    );
    return session.id;
  });
}

async function playingSession(sessionId: string) {
  if (!UUID.test(sessionId)) return null;
  const [session] = await db
    .select()
    .from(gameSessions)
    .where(
      and(
        eq(gameSessions.id, sessionId),
        eq(gameSessions.gameSlug, GAME),
        eq(gameSessions.status, "playing"),
      ),
    );
  return session ?? null;
}

/** Stores the picks of one round; points come from the dealt round, not from the browser. */
export async function recordRound(
  sessionId: string,
  roundNumber: number,
  picks: PickInput[],
): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session || !Number.isInteger(roundNumber)) return "invalid";
  const [round] = await db
    .select()
    .from(boxOfficeRounds)
    .where(
      and(
        eq(boxOfficeRounds.sessionId, sessionId),
        eq(boxOfficeRounds.roundNumber, roundNumber),
      ),
    );
  if (
    !round ||
    !validPicks(picks, session.playerCount, new Set(round.movieIds))
  )
    return "invalid";

  await db.transaction(async (tx) => {
    await tx
      .insert(boxOfficePicks)
      .values(
        picks.map((p) => ({
          sessionId,
          roundNumber,
          movieId: p.songId,
          points: pointsFor(round.topId, round.secondId, p.songId),
          playerSeat: p.seat,
          turnPosition: p.turn,
        })),
      )
      .onConflictDoNothing();
    await tx
      .update(gameSessions)
      .set({
        roundsPlayed: sql`(select count(distinct ${boxOfficePicks.roundNumber}) from ${boxOfficePicks} where ${boxOfficePicks.sessionId} = ${sessionId})`,
        lastActivityAt: new Date(),
      })
      .where(eq(gameSessions.id, sessionId));
  });
  return "ok";
}

export async function finishSession(
  sessionId: string,
): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session) return "invalid";
  const totals = await db
    .select({
      seat: boxOfficePicks.playerSeat,
      points: sql<number>`sum(${boxOfficePicks.points})::int`,
    })
    .from(boxOfficePicks)
    .where(eq(boxOfficePicks.sessionId, sessionId))
    .groupBy(boxOfficePicks.playerSeat);
  await db
    .update(gameSessions)
    .set({
      status: "finished",
      scores: finalScores(session.playerCount, totals),
      finishedAt: new Date(),
      lastActivityAt: new Date(),
    })
    .where(eq(gameSessions.id, sessionId));
  return "ok";
}
