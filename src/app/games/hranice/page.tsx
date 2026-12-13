import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GAMES } from "@/games/registry";
import { getT } from "@/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const { games } = await getT();
  return { title: "Hranice", description: games.hranice.description };
}

/** Hranice: being built. For now only the name and what it will be. */
export default async function HranicePage() {
  if (GAMES.find((g) => g.slug === "hranice")?.status !== "live") notFound();
  const { games } = await getT();
  return (
    <main className="flex min-h-[calc(100dvh-var(--nav-h))] flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="font-display text-5xl font-extrabold tracking-tight">
        Hranice
      </h1>
      <p className="max-w-md text-white/70">{games.hranice.description}</p>
    </main>
  );
}
