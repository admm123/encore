import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DatabaseUnavailable } from "@/components/layout/DatabaseUnavailable";
import Heist from "@/games/heist/Heist";
import { getDay, today } from "@/games/heist/server/day";
import { GAMES } from "@/games/registry";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return { title: "The Heist", description: games.heist.description };
}

export const dynamic = "force-dynamic";

export default async function HeistPage() {
  if (GAMES.find((g) => g.slug === "heist")?.status !== "live") notFound();
  const day = today();
  let vault: number;
  try {
    vault = (await getDay(day)).vault;
  } catch (error) {
    console.error("The Heist: no vault for today", error);
    return <DatabaseUnavailable />;
  }
  return <Heist day={day} vault={vault} />;
}
