import { recordRound } from "@/games/most-played/server/sessions";
import { parsePicks } from "@/games/shared/server/picks";
import {
  badRequest,
  guardTracking,
  noContent,
  readJson,
} from "@/lib/tracking/guard";

/** All players picked in one round. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const { id } = await params;
  const body = await readJson<{ round?: unknown; picks?: unknown }>(req);
  const result = await recordRound(
    id,
    Number(body?.round),
    parsePicks(body?.picks),
  );
  return result === "ok" ? noContent() : badRequest("bad round");
}
