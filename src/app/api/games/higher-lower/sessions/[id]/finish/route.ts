import { CHAIN_LENGTH } from "@/games/higher-lower/server/deal";
import { finishSession } from "@/games/higher-lower/server/sessions";
import {
  badRequest,
  guardTracking,
  noContent,
  readJson,
} from "@/lib/tracking/guard";

/** The game is over. Body: { streak } (right guesses in a row). */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;
  const { id } = await params;
  const streak = Number((await readJson<{ streak?: unknown }>(req))?.streak);
  if (!Number.isInteger(streak) || streak < 0 || streak >= CHAIN_LENGTH)
    return badRequest("bad streak");
  return (await finishSession(id, streak))
    ? noContent()
    : badRequest("bad session");
}
