/**
 * Browser side of the anonymous stats. Every call is fire-and-forget:
 * if tracking fails, the game must not notice.
 */
export async function postEvent<T = void>(
  url: string,
  body: unknown,
): Promise<T | null> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    });
    if (!res.ok || res.status === 204) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function trackPageView(path: string) {
  void postEvent("/api/track/pageview", { path });
}

const reportedFailures = new Set<number>();

/** Report a Deezer preview that didn't play (once per track per page load). */
export function reportPreviewFailure(trackId: number) {
  if (reportedFailures.has(trackId)) return;
  reportedFailures.add(trackId);
  void postEvent("/api/track/preview-failure", { trackId });
}
