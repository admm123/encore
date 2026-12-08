import Link from "next/link";
import { SITE } from "@/config/site";
import { GAMES, gameHref } from "@/games/registry";

/** Landing page. Phase 6 adds live stats (visitors, plays per game) from the database. */
export default function Home() {
  return (
    <main className="relative mx-auto max-w-6xl px-4 pt-20 pb-24 sm:px-6">
      <div className="pointer-events-none absolute inset-x-0 -top-20 -z-10 mx-auto h-[28rem] max-w-3xl rounded-full bg-gradient-to-r from-amber-500/25 via-pink-500/25 to-cyan-500/25 blur-[120px]" />

      <section className="text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-amber-300">Music minigames</p>
        <h1 className="font-display mt-4 text-6xl font-extrabold leading-none tracking-tight sm:text-8xl">
          {SITE.name}
          <span className="bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-white/70">{SITE.description}</p>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-2xl font-bold">Games</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {GAMES.map((game) => (
            <Link
              key={game.slug}
              href={gameHref(game)}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.04] p-6 transition hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.07]"
            >
              <div
                className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${game.gradient} opacity-30 blur-2xl transition group-hover:opacity-50`}
              />
              <span className="relative text-5xl">{game.emoji}</span>
              <h3 className="font-display relative mt-4 text-2xl font-bold">{game.title}</h3>
              <p className="relative mt-2 text-white/60">{game.description}</p>
              <span className="relative mt-6 inline-block rounded-full bg-white px-5 py-2 text-sm font-bold text-black transition group-hover:scale-105">
                Play →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
