import { NextResponse } from "next/server";
import { startHeist } from "@/games/heist/server/game";
import { readJson } from "@/lib/tracking/guard";
import { allow } from "@/lib/tracking/rate-limit";
import { visitorHash } from "@/lib/tracking/visitor";

const STARTS_PER_MINUTE = 10;

const SEEN_MAX = 400;
/** A question's key: labels like "decade:1990+genre:comedy", nothing else is accepted. */
const KEY = /^[a-z0-9:+\/-]{3,120}$/i;

/** Starts a heist. Body: { practice: boolean, seen?: question keys the player saw lately }. */
export async function POST(req: Request) {
  if (!allow(`heist:${await visitorHash(req)}`, STARTS_PER_MINUTE))
    return new NextResponse(null, { status: 429 });
  const body = await readJson<{ practice?: unknown; seen?: unknown }>(req);
  const seen = Array.isArray(body?.seen)
    ? body.seen
        .slice(-SEEN_MAX)
        .filter((k): k is string => typeof k === "string" && KEY.test(k))
    : [];
  return NextResponse.json(
    await startHeist(body?.practice === true, new Set(seen)),
  );
}
