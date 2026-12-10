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
  const res = await fetch(`https://image.tmdb.org/t/p/w342/${file}`, {
    cache: "no-store",
  }).catch(() => null);
  if (!res?.ok) return new Response(null, { status: 404 });
  return new Response(res.body, {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=2592000, s-maxage=2592000",
    },
  });
}
