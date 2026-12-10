import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import { DEFAULT_EDITION } from "@/games/hit-of-the-year/editions";
import HitOfTheYear from "@/games/hit-of-the-year/HitOfTheYear";
import { getEditions, getRounds } from "@/games/hit-of-the-year/server/rounds";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return {
    title: "Hit of the Year",
    description: games["hit-of-the-year"].description,
  };
}

// rounds come from the database on every request (they change when the seed runs)
export const dynamic = "force-dynamic";

/** ?edition=<id> picks the song set; unknown or not-yet-available editions fall back to the default. */
export default async function HitOfTheYearPage({
  searchParams,
}: {
  searchParams: Promise<{ edition?: string }>;
}) {
  const { edition: requested } = await searchParams;
  try {
    const editions = await getEditions();
    const live = editions.filter((e) => e.status === "live");
    const editionId =
      live.find((e) => e.id === requested)?.id ?? DEFAULT_EDITION;
    const rounds = await getRounds(editionId);
    if (rounds.length === 0)
      return <DatabaseUnavailable reason="The database has no songs yet." />;
    return (
      <HitOfTheYear editions={editions} editionId={editionId} rounds={rounds} />
    );
  } catch (error) {
    console.error("Hit of the Year: could not load rounds", error);
    return <DatabaseUnavailable />;
  }
}
