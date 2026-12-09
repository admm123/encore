import "server-only";

/**
 * Simple in-memory limit per key (fixed one-minute window). Enough for one server;
 * with several servers each one limits on its own.
 */
const WINDOW_MS = 60_000;
const hits = new Map<string, { windowStart: number; count: number }>();

export function allow(key: string, perMinute: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    hits.set(key, { windowStart: now, count: 1 });
    if (hits.size > 10_000) {
      // drop expired entries so the map can't grow forever
      for (const [k, v] of hits)
        if (now - v.windowStart >= WINDOW_MS) hits.delete(k);
    }
    return true;
  }
  entry.count++;
  return entry.count <= perMinute;
}
