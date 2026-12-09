import { NextResponse } from "next/server";
import { CHAIN_LENGTH, dealChain } from "@/games/higher-lower/server/deal";
import { createSession } from "@/games/higher-lower/server/sessions";
import type { Chain } from "@/games/higher-lower/types";
import { isLiveGenre } from "@/games/most-played/server/genres";
import { badRequest, readJson } from "@/lib/tracking/guard";
import { allow } from "@/lib/tracking/rate-limit";
import { isBot } from "@/lib/tracking/request";
import { visitorHash } from "@/lib/tracking/visitor";

const DEALS_PER_MINUTE = 20;

/** A new game: a fresh random chain of songs, and (for real visitors) an anonymous stats session. */
export async function POST(req: Request) {
  const body = await readJson<{ genreId?: unknown; recentlySeen?: unknown }>(
    req,
  );
  const genreId = String(body?.genreId ?? "");
  const recentlySeen = Array.isArray(body?.recentlySeen)
    ? body.recentlySeen.slice(-2000).map(Number).filter(Number.isFinite)
    : [];
  if (!(await isLiveGenre(genreId))) return badRequest("unknown genre");

  const bot = isBot(req);
  if (!bot && !allow(`hl-deal:${await visitorHash(req)}`, DEALS_PER_MINUTE)) {
    return new NextResponse(null, { status: 429 });
  }
  const songs = await dealChain(genreId, recentlySeen);
  if (songs.length < 2) return badRequest("not enough songs");
  let sessionId: string | null = null;
  if (!bot) {
    try {
      sessionId = await createSession(
        genreId,
        Math.min(songs.length, CHAIN_LENGTH),
      );
    } catch (error) {
      console.error("Higher or Lower: could not store session", error); // the game still works
    }
  }
  return NextResponse.json({ sessionId, songs } satisfies Chain);
}
