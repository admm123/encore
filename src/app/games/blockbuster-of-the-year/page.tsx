import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import BlockbusterOfTheYear from "@/games/blockbuster-of-the-year/BlockbusterOfTheYear";
import { getMovieRounds } from "@/games/blockbuster-of-the-year/server/rounds";
import type { MovieRound } from "@/games/blockbuster-of-the-year/types";

export const metadata: Metadata = {
  title: "Blockbuster of the Year",
  description:
    "Movie game: guess which film made the most money in every year since 1970. Play alone or with friends.",
};

// rounds come from the database on every request (they change when the seed runs)
export const dynamic = "force-dynamic";

export default async function BlockbusterPage() {
  let rounds: MovieRound[];
  try {
    rounds = await getMovieRounds();
  } catch (error) {
    console.error("Blockbuster of the Year: could not load rounds", error);
    return <DatabaseUnavailable />;
  }
  if (rounds.length === 0)
    return <DatabaseUnavailable reason="The database has no films yet." />;
  return <BlockbusterOfTheYear rounds={rounds} />;
}
