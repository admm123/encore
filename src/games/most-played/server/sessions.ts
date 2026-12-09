import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { gameSessions, mostPlayedPicks, mostPlayedRounds } from "@/db/schema";
import {
  finalScores,
  pointsFor,
  validPicks,
  type PickInput,
} from "@/games/shared/server/picks";
import type { MostPlayedRound } from "../types";

const GAME = "most-played";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Stores a new game with the rounds it was dealt, so picks can be checked later. */
export async function createSession(
  genreId: string,
  playerCount: number,
  rounds: MostPlayedRound[],
): Promise<string> {
  return db.transaction(async (tx) => {
    const [session] = await tx
      .insert(gameSessions)
      .values({
        gameSlug: GAME,
        variant: genreId,
        playerCount,
        roundsTotal: rounds.length,
      })
      .returning({ id: gameSessions.id });
    await tx.insert(mostPlayedRounds).values(
      rounds.map((r) => ({
        sessionId: session.id,
        roundNumber: r.key,
        trackIds: r.songs.map((s) => s.id),
        topId: r.topId,
        secondId: r.secondId,
        measure: r.measure,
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
    .from(mostPlayedRounds)
    .where(
      and(
        eq(mostPlayedRounds.sessionId, sessionId),
        eq(mostPlayedRounds.roundNumber, roundNumber),
      ),
    );
  if (
    !round ||
    !validPicks(picks, session.playerCount, new Set(round.trackIds))
  )
    return "invalid";

  await db.transaction(async (tx) => {
    await tx
      .insert(mostPlayedPicks)
      .values(
        picks.map((p) => ({
          sessionId,
          roundNumber,
          trackId: p.songId,
          points: pointsFor(round.topId, round.secondId, p.songId),
          playerSeat: p.seat,
          turnPosition: p.turn,
        })),
      )
      .onConflictDoNothing();
    await tx
      .update(gameSessions)
      .set({
        roundsPlayed: sql`(select count(distinct ${mostPlayedPicks.roundNumber}) from ${mostPlayedPicks} where ${mostPlayedPicks.sessionId} = ${sessionId})`,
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
      seat: mostPlayedPicks.playerSeat,
      points: sql<number>`sum(${mostPlayedPicks.points})::int`,
    })
    .from(mostPlayedPicks)
    .where(eq(mostPlayedPicks.sessionId, sessionId))
    .groupBy(mostPlayedPicks.playerSeat);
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
