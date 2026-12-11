import { NextResponse } from "next/server";
import { deleteHeist, playHeist, readHeist } from "@/games/heist/server/game";
import { MAX_SAME_NAME } from "@/games/heist/lib/search";
import type { HeistAction } from "@/games/heist/types";
import { badRequest, readJson } from "@/lib/tracking/guard";
import { allow } from "@/lib/tracking/rate-limit";

type Context = { params: Promise<{ id: string }> };
const MOVES_PER_MINUTE = 90;

const noGame = () =>
  NextResponse.json({ error: "no such game" }, { status: 404 });

/** The game as it is now, e.g. after a reload. */
export async function GET(_req: Request, { params }: Context) {
  const state = await readHeist((await params).id);
  return state
    ? NextResponse.json(state, { headers: { "cache-control": "no-store" } })
    : noGame();
}

/** Only on the own computer (npm run dev): deletes a heist, to play today's vault again. */
export async function DELETE(_req: Request, { params }: Context) {
  if (process.env.NODE_ENV !== "development") return noGame();
  return (await deleteHeist((await params).id))
    ? new NextResponse(null, { status: 204 })
    : noGame();
}

/** One move, see HeistAction. */
export async function POST(req: Request, { params }: Context) {
  const { id } = await params;
  const move = parseMove(await readJson<Record<string, unknown>>(req));
  if (!move) return badRequest("bad move");
  if (!allow(`heist-move:${id}`, MOVES_PER_MINUTE))
    return new NextResponse(null, { status: 429 });
  const reply = await playHeist(id, move);
  return reply ? NextResponse.json(reply) : noGame();
}

function parseMove(body: Record<string, unknown> | null): HeistAction | null {
  const { action, number, filmIds } = body ?? {};
  if (action === "next" || action === "escape") return { action };
  if (!Number.isInteger(number)) return null;
  if (action === "timeout") return { action, number: number as number };
  if (
    action === "answer" &&
    Array.isArray(filmIds) &&
    filmIds.length >= 1 &&
    filmIds.length <= MAX_SAME_NAME &&
    filmIds.every((id) => Number.isInteger(id))
  )
    return {
      action,
      number: number as number,
      filmIds: [...new Set(filmIds as number[])],
    };
  return null;
}
