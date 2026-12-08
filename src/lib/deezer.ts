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

export function fetchTrackMeta(trackId: number): Promise<TrackMeta> {
  if (!cache.has(trackId)) {
    cache.set(
      trackId,
      fetch(`/api/deezer/track/${trackId}`)
        .then((r) => (r.ok ? r.json() : EMPTY))
        .catch(() => EMPTY),
    );
  }
  return cache.get(trackId)!;
}
