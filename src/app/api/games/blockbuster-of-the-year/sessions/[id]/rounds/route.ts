import { recordRound } from "@/games/blockbuster-of-the-year/server/sessions";
import { parsePicks } from "@/games/shared/server/picks";
import {
  badRequest,
  guardTracking,
  noContent,
  readJson,
} from "@/lib/tracking/guard";

/** All players picked in one year. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const { id } = await params;
  const body = await readJson<{ year?: unknown; picks?: unknown }>(req);
  const result = await recordRound(
    id,
    Number(body?.year),
    parsePicks(body?.picks),
  );
  return result === "ok" ? noContent() : badRequest("bad round");
}
