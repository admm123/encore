import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import BoxOffice from "@/games/box-office/BoxOffice";
import { getFilms } from "@/games/box-office/server/deal";

export const metadata: Metadata = {
  title: "Box Office",
  description:
    "Movie game: guess which of 10 well-known films made the most money worldwide. New films every game, alone or with friends.",
};

export const dynamic = "force-dynamic";

export default async function BoxOfficePage() {
  let filmCount: number;
  try {
    filmCount = (await getFilms()).length;
  } catch (error) {
    console.error("Box Office: could not load films", error);
    return <DatabaseUnavailable />;
  }
  if (filmCount === 0)
    return <DatabaseUnavailable reason="The database has no films yet." />;
  return <BoxOffice filmCount={filmCount} />;
}
