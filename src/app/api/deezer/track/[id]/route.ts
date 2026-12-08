import { NextResponse } from "next/server";

/** Track info for the music games (preview url, cover, artist photo). */

// Deezer preview URLs are signed and expire, so we resolve them fresh (cached for 10 min).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  const res = await fetch(`https://api.deezer.com/track/${id}`, { next: { revalidate: 600 } });
  const t = await res.json();
  if (!res.ok || t.error) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json({
    preview: t.preview || null,
    cover: t.album?.cover_medium || null,
    coverBig: t.album?.cover_xl || t.album?.cover_big || null,
    // artist photo (always present on Deezer, unlike covers of old compilations)
    artistPic: t.artist?.picture_medium || null,
    link: t.link,
  });
}
