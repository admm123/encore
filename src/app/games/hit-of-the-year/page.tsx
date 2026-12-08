import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import { DEFAULT_EDITION } from "@/games/hit-of-the-year/editions";
import HitOfTheYear from "@/games/hit-of-the-year/HitOfTheYear";
import { getRounds } from "@/games/hit-of-the-year/server/rounds";

export const metadata: Metadata = {
  title: "Hit of the Year",
  description: "Music game: guess the biggest Slovak and Czech hit of every year since 1970.",
};

// rounds come from the database on every request (they change when the seed runs)
export const dynamic = "force-dynamic";

export default async function HitOfTheYearPage() {
  const editionId = DEFAULT_EDITION;
  let rounds;
  try {
    rounds = await getRounds(editionId);
  } catch (error) {
    console.error("Hit of the Year: could not load rounds", error);
    return <DatabaseUnavailable />;
  }
  if (rounds.length === 0) return <DatabaseUnavailable reason="The database has no songs yet." />;
  return <HitOfTheYear editionId={editionId} rounds={rounds} />;
}
