import { sql } from "drizzle-orm";
import { db } from "@/db/client";
import { previewFailures } from "@/db/schema";
import {
  badRequest,
  guardTracking,
  noContent,
  readJson,
} from "@/lib/tracking/guard";
import { today } from "@/lib/tracking/request";

/**
 * Does Deezer still offer a playable preview of this track? A browser can fail to play a
 * perfectly good preview (no MP3 support, flaky network), so only Deezer's answer counts.
 */
async function deezerHasPreview(trackId: number): Promise<boolean> {
  try {
    const res = await fetch(`https://api.deezer.com/track/${trackId}`, {
      next: { revalidate: 600 },
    });
    const track = await res.json();
    return (
      res.ok && !track.error && track.readable !== false && !!track.preview
    );
  } catch {
    return true; // Deezer unreachable: don't blame the song
  }
}

/** A preview didn't play in a browser: counted only if the song really has no preview on Deezer. */
export async function POST(req: Request) {
  const guard = await guardTracking(req);
  if ("response" in guard) return guard.response;

  const body = await readJson<{ trackId?: unknown }>(req);
  const trackId = Number(body?.trackId);
  if (!Number.isSafeInteger(trackId) || trackId <= 0)
    return badRequest("bad trackId");
  if (await deezerHasPreview(trackId)) return noContent();

  await db
    .insert(previewFailures)
    .values({ day: today(), trackId, failures: 1 })
    .onConflictDoUpdate({
      target: [previewFailures.day, previewFailures.trackId],
      set: { failures: sql`${previewFailures.failures} + 1` },
    });
  return noContent();
}
