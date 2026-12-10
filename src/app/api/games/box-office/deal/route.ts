import { NextResponse } from "next/server";
import { MAX_PLAYERS, ROUND_COUNTS } from "@/games/shared/config";
import { dealRounds } from "@/games/box-office/server/deal";
import { createSession } from "@/games/box-office/server/sessions";
import type { Deal } from "@/games/box-office/types";
import { allow } from "@/lib/tracking/rate-limit";
import { isBot } from "@/lib/tracking/request";
import { visitorHash } from "@/lib/tracking/visitor";
import { badRequest, readJson } from "@/lib/tracking/guard";

const DEALS_PER_MINUTE = 20;

/**
 * A new game: deals fresh random rounds and (for real visitors) opens an anonymous stats session.
 * Body: { rounds: 5|10|20, playerCount, recentlySeen: number[] }.
 */
export async function POST(req: Request) {
  const body = await readJson<{
    rounds?: unknown;
    playerCount?: unknown;
    recentlySeen?: unknown;
  }>(req);
  const count = Number(body?.rounds);
  const playerCount = Number(body?.playerCount);
  const recentlySeen = Array.isArray(body?.recentlySeen)
    ? body.recentlySeen.slice(-2000).map(Number).filter(Number.isFinite)
    : [];
  if (!(ROUND_COUNTS as readonly number[]).includes(count))
    return badRequest("bad round count");
  if (
    !Number.isInteger(playerCount) ||
    playerCount < 1 ||
    playerCount > MAX_PLAYERS
  )
    return badRequest("bad player count");

  const bot = isBot(req);
  if (!bot && !allow(`deal:${await visitorHash(req)}`, DEALS_PER_MINUTE)) {
    return new NextResponse(null, { status: 429 });
  }
  const rounds = await dealRounds(count, recentlySeen);
  let sessionId: string | null = null;
  if (!bot) {
    try {
      sessionId = await createSession(playerCount, rounds);
    } catch (error) {
      console.error("Box Office: could not store session", error); // the game still works
    }
  }
  return NextResponse.json({ sessionId, rounds } satisfies Deal);
}
