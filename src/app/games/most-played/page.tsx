import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import { DEFAULT_GENRE } from "@/games/most-played/genres";
import MostPlayed from "@/games/most-played/MostPlayed";
import { getGenres } from "@/games/most-played/server/genres";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return {
    title: "Most Played",
    description: games["most-played"].description,
  };
}

export const dynamic = "force-dynamic";

/** ?genre=<id> picks the genre; unknown or coming-soon genres fall back to the default. */
export default async function MostPlayedPage({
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
    return <MostPlayed genres={genres} genreId={genreId} />;
  } catch (error) {
    console.error("Most Played: could not load genres", error);
    return <DatabaseUnavailable />;
  }
}
