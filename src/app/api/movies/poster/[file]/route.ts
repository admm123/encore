/** TMDB poster file names, e.g. "kqjL17yufvn9OVLyXYpvtyrFfak.jpg": nothing else is fetched. */
const FILE = /^[A-Za-z0-9]{10,60}\.jpg$/;

/**
 * Film posters come through our server, so visitors' browsers never contact TMDB.
 * Cached for 30 days (TMDB allows keeping images up to 6 months).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  if (!FILE.test(file)) return new Response(null, { status: 404 });
  // one retry: single requests to TMDB fail now and then
  const res = (await load(file)) ?? (await load(file));
  if (!res) return new Response(null, { status: 502 });
  return new Response(res.body, {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=2592000, s-maxage=2592000",
    },
  });
}

async function load(file: string): Promise<Response | null> {
  try {
    const res = await fetch(`https://image.tmdb.org/t/p/w342/${file}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    return res.ok ? res : null;
  } catch {
    return null;
  }
}
