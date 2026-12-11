import { NextResponse } from "next/server";
import { getFilms } from "@/games/heist/server/films";
import type { FilmEntry } from "@/games/heist/types";

/** Every film that can be typed (names only), for the suggestions while typing. */
export async function GET() {
  const { list } = await getFilms();
  const entries = list.map((f): FilmEntry => [
    f.id,
    f.title,
    f.titleSk ?? 0,
    f.year,
    f.aliases,
  ]);
  return NextResponse.json(entries, {
    headers: { "cache-control": "public, max-age=3600, s-maxage=3600" },
  });
}
