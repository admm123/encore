import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Hranice from "@/games/hranice/Hranice";
import { GAMES } from "@/games/registry";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return { title: "Hranice", description: games.hranice.description };
}

export default function HranicePage() {
  if (GAMES.find((g) => g.slug === "hranice")?.status !== "live") notFound();
  return <Hranice />;
}
