/** Client-side access to Deezer track info, resolved through our /api/deezer/track route. */
export type TrackMeta = {
  preview: string | null;
  cover: string | null;
  coverBig: string | null;
  artistPic?: string | null;
  link?: string;
};

const EMPTY: TrackMeta = { preview: null, cover: null, coverBig: null };
const cache = new Map<number, Promise<TrackMeta>>();

/** Deezer preview links are signed and expire ~15 min after they were handed out ("exp=<unix time>"). */
function expiresSoon(meta: TrackMeta): boolean {
  const exp = meta.preview?.match(/exp=(\d+)/)?.[1];
  return !!exp && Number(exp) * 1000 - Date.now() < 2 * 60_000;
}

/**
 * Track info, cached for the page's lifetime, except: a link that is about to expire is fetched
 * again, failed requests are not remembered (the next call retries), and `fresh` skips the cache.
 */
export async function fetchTrackMeta(
  trackId: number,
  { fresh = false } = {},
): Promise<TrackMeta> {
  const cached = cache.get(trackId);
  if (cached && !fresh) {
    const meta = await cached;
    if (!expiresSoon(meta)) return meta;
  }
  const request = fetch(
    `/api/deezer/track/${trackId}`,
    fresh ? { cache: "no-store" } : undefined,
  )
    .then((r) =>
      r.ok
        ? (r.json() as Promise<TrackMeta>)
        : Promise.reject(new Error(String(r.status))),
    )
    .catch(() => {
      cache.delete(trackId);
      return EMPTY;
    });
  cache.set(trackId, request);
  return request;
}
