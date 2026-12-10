import { getT } from "@/i18n/server";
import type { Metadata } from "next";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import BoxOffice from "@/games/box-office/BoxOffice";
import { getFilms } from "@/games/box-office/server/deal";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return { title: "Box Office", description: games["box-office"].description };
}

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
