import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { editions, gameSessions, hitOfTheYearPicks, roundSongs, rounds } from "@/db/schema";
import { MAX_PLAYERS, POINTS } from "@/games/shared/config";

const GAME = "hit-of-the-year";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createSession(editionId: string, playerCount: number): Promise<string | null> {
  if (!Number.isInteger(playerCount) || playerCount < 1 || playerCount > MAX_PLAYERS) return null;
  const [edition] = await db
    .select({ id: editions.id })
    .from(editions)
    .where(and(eq(editions.id, editionId), eq(editions.gameSlug, GAME), eq(editions.status, "live")));
  if (!edition) return null;
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(rounds)
    .where(eq(rounds.editionId, editionId));
  const [session] = await db
    .insert(gameSessions)
    .values({ gameSlug: GAME, editionId, playerCount, roundsTotal: total })
    .returning({ id: gameSessions.id });
  return session.id;
}

async function playingSession(sessionId: string) {
  if (!UUID.test(sessionId)) return null;
  const [session] = await db
    .select()
    .from(gameSessions)
    .where(and(eq(gameSessions.id, sessionId), eq(gameSessions.gameSlug, GAME), eq(gameSessions.status, "playing")));
  return session ?? null;
}

export type PickInput = { seat: number; songId: number; turn: number };

/**
 * Stores the picks of one year. Points are worked out here from the database, not taken
 * from the browser. Sending the same year twice changes nothing.
 */
export async function recordRound(sessionId: string, year: number, picks: PickInput[]): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session?.editionId || !Number.isInteger(year)) return "invalid";
  const [round] = await db
    .select()
    .from(rounds)
    .where(and(eq(rounds.editionId, session.editionId), eq(rounds.year, year)));
  if (!round) return "invalid";

  const songIds = new Set(
    (await db.select({ id: roundSongs.songId }).from(roundSongs).where(eq(roundSongs.roundId, round.id))).map((r) => r.id),
  );
  const seats = new Set(picks.map((p) => p.seat));
  const valid =
    picks.length === session.playerCount &&
    seats.size === picks.length &&
    picks.every(
      (p) =>
        Number.isInteger(p.seat) && p.seat >= 0 && p.seat < session.playerCount &&
        Number.isInteger(p.turn) && p.turn >= 0 && p.turn < session.playerCount &&
        songIds.has(p.songId),
    );
  if (!valid) return "invalid";

  const pointsFor = (songId: number) =>
    songId === round.hitSongId ? POINTS.top : songId === round.runnerUpSongId ? POINTS.second : POINTS.miss;

  await db.transaction(async (tx) => {
    await tx
      .insert(hitOfTheYearPicks)
      .values(
        picks.map((p) => ({
          sessionId,
          roundId: round.id,
          songId: p.songId,
          points: pointsFor(p.songId),
          playerSeat: p.seat,
          turnPosition: p.turn,
        })),
      )
      .onConflictDoNothing();
    await tx
      .update(gameSessions)
      .set({
        roundsPlayed: sql`(select count(distinct ${hitOfTheYearPicks.roundId}) from ${hitOfTheYearPicks} where ${hitOfTheYearPicks.sessionId} = ${sessionId})`,
        lastActivityAt: new Date(),
      })
      .where(eq(gameSessions.id, sessionId));
  });
  return "ok";
}

/** Marks a game finished and stores the final scores (no names), worked out from the stored picks. */
export async function finishSession(sessionId: string): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session) return "invalid";
  const totals = await db
    .select({ seat: hitOfTheYearPicks.playerSeat, points: sql<number>`sum(${hitOfTheYearPicks.points})::int` })
    .from(hitOfTheYearPicks)
    .where(eq(hitOfTheYearPicks.sessionId, sessionId))
    .groupBy(hitOfTheYearPicks.playerSeat);
  const scores = Array.from({ length: session.playerCount }, (_, seat) => totals.find((t) => t.seat === seat)?.points ?? 0);
  await db
    .update(gameSessions)
    .set({ status: "finished", scores: scores.sort((a, b) => b - a), finishedAt: new Date(), lastActivityAt: new Date() })
    .where(eq(gameSessions.id, sessionId));
  return "ok";
}
