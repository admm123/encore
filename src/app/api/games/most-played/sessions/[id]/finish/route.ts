import { finishSession } from "@/games/most-played/server/sessions";
import { badRequest, guardTracking, noContent } from "@/lib/tracking/guard";

/** The last round was played. */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const { id } = await params;
  return (await finishSession(id)) === "ok"
    ? noContent()
    : badRequest("bad session");
}
