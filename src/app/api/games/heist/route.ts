import { NextResponse } from "next/server";
import { startHeist } from "@/games/heist/server/game";
import { readJson } from "@/lib/tracking/guard";
import { allow } from "@/lib/tracking/rate-limit";
import { visitorHash } from "@/lib/tracking/visitor";

const STARTS_PER_MINUTE = 10;

/** Starts a heist. Body: { practice: boolean }. */
export async function POST(req: Request) {
  if (!allow(`heist:${await visitorHash(req)}`, STARTS_PER_MINUTE))
    return new NextResponse(null, { status: 429 });
  const body = await readJson<{ practice?: unknown }>(req);
  return NextResponse.json(await startHeist(body?.practice === true));
}
