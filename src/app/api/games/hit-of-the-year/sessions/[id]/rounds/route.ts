import { recordRound, type PickInput } from "@/games/hit-of-the-year/server/sessions";
import { badRequest, guardTracking, noContent, readJson } from "@/lib/tracking/guard";

/** All players picked in one year. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const { id } = await params;
  const body = await readJson<{ year?: unknown; picks?: unknown }>(req);
  const picks = Array.isArray(body?.picks)
    ? (body.picks as Record<string, unknown>[]).map(
        (p): PickInput => ({ seat: Number(p?.seat), songId: Number(p?.songId), turn: Number(p?.turn) }),
      )
    : [];
  const result = await recordRound(id, Number(body?.year), picks);
  return result === "ok" ? noContent() : badRequest("bad round");
}
