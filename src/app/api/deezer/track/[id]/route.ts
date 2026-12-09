import { NextResponse } from "next/server";

/** Track info for the music games (preview url, cover, artist photo). */

// Deezer preview URLs are signed and expire ~15 minutes after Deezer hands them out, so the
// answer is cached only briefly: a link we pass on is always valid for at least ~13 minutes.
const CACHE_SECONDS = 120;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^\d+$/.test(id))
    return NextResponse.json({ error: "bad id" }, { status: 400 });
  let t;
  try {
    const res = await fetch(`https://api.deezer.com/track/${id}`, {
      next: { revalidate: CACHE_SECONDS },
    });
    t = await res.json();
  } catch {
    return NextResponse.json({ error: "deezer unreachable" }, { status: 503 });
  }
  // code 4 = Deezer's request quota: a temporary problem, not a missing song
  if (t?.error?.code === 4)
    return NextResponse.json({ error: "busy" }, { status: 503 });
  if (!t || t.error)
    return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(
    {
      preview: t.preview || null,
      cover: t.album?.cover_medium || null,
      coverBig: t.album?.cover_xl || t.album?.cover_big || null,
      // artist photo (always present on Deezer, unlike covers of old compilations)
      artistPic: t.artist?.picture_medium || null,
      link: t.link,
    },
    { headers: { "cache-control": `private, max-age=${CACHE_SECONDS}` } },
  );
}
