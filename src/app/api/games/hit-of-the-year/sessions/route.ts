import { NextResponse } from "next/server";
import { createSession } from "@/games/hit-of-the-year/server/sessions";
import { badRequest, guardTracking, readJson } from "@/lib/tracking/guard";

/** A new game starts. Returns the session id the browser uses for the following events. */
export async function POST(req: Request) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const body = await readJson<{ editionId?: unknown; playerCount?: unknown }>(
    req,
  );
  const id = await createSession(
    String(body?.editionId ?? ""),
    Number(body?.playerCount),
  );
  return id
    ? NextResponse.json({ id }, { status: 201 })
    : badRequest("bad session");
}
