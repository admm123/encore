import { NextResponse } from "next/server";
import { shuffleToday } from "@/games/heist/server/day";
import { deleteHeist } from "@/games/heist/server/game";
import { readJson } from "@/lib/tracking/guard";

/**
 * Only on the own computer (npm run dev), never online: deletes this browser's daily heist
 * (body: { id }) and draws new questions and a new amount for today, to try the game again.
 */
export async function POST(req: Request) {
  if (process.env.NODE_ENV !== "development")
    return NextResponse.json({ error: "not here" }, { status: 404 });
  const { id } = (await readJson<{ id?: unknown }>(req)) ?? {};
  if (typeof id === "string") await deleteHeist(id);
  await shuffleToday();
  return new NextResponse(null, { status: 204 });
}
