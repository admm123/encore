import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import {
  gameSessions,
  moviePicks,
  movieRoundEntries,
  movieRounds,
} from "@/db/schema";
import { MAX_PLAYERS } from "@/games/shared/config";
import {
  finalScores,
  pointsFor,
  validPicks,
  type PickInput,
} from "@/games/shared/server/picks";

const GAME = "blockbuster-of-the-year";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function createSession(
  playerCount: number,
): Promise<string | null> {
  if (
    !Number.isInteger(playerCount) ||
    playerCount < 1 ||
    playerCount > MAX_PLAYERS
  )
    return null;
  const [{ total }] = await db
    .select({ total: sql<number>`count(*)::int` })
    .from(movieRounds);
  const [session] = await db
    .insert(gameSessions)
    .values({ gameSlug: GAME, playerCount, roundsTotal: total })
    .returning({ id: gameSessions.id });
  return session.id;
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

/** Stores the picks of one year; the points are worked out here. Sending a year twice changes nothing. */
export async function recordRound(
  sessionId: string,
  year: number,
  picks: PickInput[],
): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session || !Number.isInteger(year)) return "invalid";
  const [round] = await db
    .select()
    .from(movieRounds)
    .where(eq(movieRounds.year, year));
  if (!round) return "invalid";
  const entries = await db
    .select({ id: movieRoundEntries.movieId })
    .from(movieRoundEntries)
    .where(eq(movieRoundEntries.year, year));
  if (
    !validPicks(picks, session.playerCount, new Set(entries.map((e) => e.id)))
  )
    return "invalid";

  await db.transaction(async (tx) => {
    await tx
      .insert(moviePicks)
      .values(
        picks.map((p) => ({
          sessionId,
          year,
          movieId: p.songId,
          points: pointsFor(round.topMovieId, round.secondMovieId, p.songId),
          playerSeat: p.seat,
          turnPosition: p.turn,
        })),
      )
      .onConflictDoNothing();
    await tx
      .update(gameSessions)
      .set({
        roundsPlayed: sql`(select count(distinct ${moviePicks.year}) from ${moviePicks} where ${moviePicks.sessionId} = ${sessionId})`,
        lastActivityAt: new Date(),
      })
      .where(eq(gameSessions.id, sessionId));
  });
  return "ok";
}

/** Marks a game finished and stores the final scores (no names), from the stored picks. */
export async function finishSession(
  sessionId: string,
): Promise<"ok" | "invalid"> {
  const session = await playingSession(sessionId);
  if (!session) return "invalid";
  const totals = await db
    .select({
      seat: moviePicks.playerSeat,
      points: sql<number>`sum(${moviePicks.points})::int`,
    })
    .from(moviePicks)
    .where(eq(moviePicks.sessionId, sessionId))
    .groupBy(moviePicks.playerSeat);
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
