import { NextResponse } from "next/server";
import { rankingOf } from "@/games/heist/server/ranking";

type Context = { params: Promise<{ id: string }> };

/** Today's ranking of a finished daily heist: always fresh, others finish all day long. */
export async function GET(_req: Request, { params }: Context) {
  const ranking = await rankingOf((await params).id);
  return ranking
    ? NextResponse.json(ranking, { headers: { "cache-control": "no-store" } })
    : NextResponse.json({ error: "no ranking" }, { status: 404 });
}
