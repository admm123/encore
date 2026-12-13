import { NextResponse } from "next/server";
import { questionsFor } from "@/games/hranice/server/questions";

/** The questions of one territory: GET ?country=SK. Nothing about the players is sent or kept. */
export function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("country") ?? "";
  const pool = /^[A-Z]{2}$/.test(code) ? questionsFor(code) : null;
  if (!pool) return new NextResponse(null, { status: 404 });
  return NextResponse.json(pool, { headers: { "cache-control": "no-store" } });
}
