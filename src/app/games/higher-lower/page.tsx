import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import HigherLower from "@/games/higher-lower/HigherLower";
import { DEFAULT_GENRE } from "@/games/most-played/genres";
import { getGenres } from "@/games/most-played/server/genres";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return {
    title: "Higher or Lower",
    description: games["higher-lower"].description,
  };
}

export const dynamic = "force-dynamic";

/** ?genre=<id> picks the genre (the same song pools as Most Played). */
export default async function HigherLowerPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string }>;
}) {
  const { genre: requested } = await searchParams;
  try {
    const genres = await getGenres();
    const live = genres.filter((g) => g.status === "live" && g.songCount > 0);
    const genreId =
      live.find((g) => g.id === requested)?.id ??
      live.find((g) => g.id === DEFAULT_GENRE)?.id ??
      live[0]?.id;
    if (!genreId)
      return <DatabaseUnavailable reason="The database has no songs yet." />;
    return <HigherLower genres={genres} genreId={genreId} />;
  } catch (error) {
    console.error("Higher or Lower: could not load genres", error);
    return <DatabaseUnavailable />;
  }
}
