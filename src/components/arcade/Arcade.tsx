"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { GamePreview } from "./GamePreview";
import { Countdown, useAgo } from "./time";
import { PLAYED_TODAY } from "@/games/daily";
import { gameHref, titleOf, type GameInfo } from "@/games/registry";
import { useLocale, useT } from "@/i18n/client";
import type { TenantId } from "@/config/tenants";
import type { ArcadeStats, RecentGame } from "@/lib/stats/public-stats";

/** the colour of each kind of game: its filter, its label on the cards */
const KIND: Record<TenantId, { dot: string; chip: string }> = {
  songs: { dot: "bg-fuchsia-400", chip: "bg-fuchsia-400/15 text-fuchsia-200" },
  movies: { dot: "bg-amber-400", chip: "bg-amber-400/15 text-amber-200" },
  world: { dot: "bg-sky-400", chip: "bg-sky-400/15 text-sky-200" },
};

// ---------------------------------------------------------------- today's challenge

/** The big banner of the daily game: what it is, how today's went for everyone, time left. */
export function DailyBanner({
  game,
  today,
}: {
  game: GameInfo;
  today: ArcadeStats["heistToday"] | null;
}) {
  const t = useT();
  const a = t.arcade;
  const locale = useLocale();
  const [played, setPlayed] = useState(false);
  useEffect(() => setPlayed(PLAYED_TODAY[game.slug]?.() ?? false), [game.slug]);
  const facts = !today
    ? []
    : today.players === 0
      ? [a.beFirst]
      : [
          a.playersToday(today.players),
          a.escaped(Math.round((today.escaped * 100) / today.players)),
          ...(today.best !== null ? [a.bestHaul(today.best)] : []),
        ];
  return (
    <Link
      href={gameHref(game)}
      className="group relative isolate flex flex-col overflow-hidden rounded-3xl border border-white/15 bg-white/[0.05] outline-none transition duration-300 hover:border-white/40 focus-visible:border-white/70 md:flex-row"
    >
      <span
        aria-hidden
        className={`absolute inset-0 -z-10 bg-gradient-to-br ${game.gradient} opacity-25 transition duration-500 group-hover:opacity-40`}
      />
      <div className="flex flex-1 flex-col gap-3 p-6 sm:p-8">
        <span className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.2em]">
          <span className="rounded-full bg-amber-300 px-2.5 py-1 text-black">
            {a.todaysChallenge}
          </span>
          <span className="text-white/60">
            {a.newIn} <Countdown />
          </span>
        </span>
        <span className="font-display text-4xl font-extrabold leading-none tracking-tight sm:text-6xl">
          {titleOf(game, locale)}
        </span>
        <span className="max-w-md text-white/75 sm:text-lg">
          {t.games[game.slug].tagline}
        </span>
        {facts.length > 0 && (
          <span className="flex flex-wrap gap-2 text-sm">
            {facts.map((f) => (
              <span
                key={f}
                className="rounded-full bg-black/30 px-3 py-1 text-white/85"
              >
                {f}
              </span>
            ))}
          </span>
        )}
        <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black shadow-[0_6px_0_rgba(0,0,0,0.35)] transition group-hover:-translate-y-0.5">
          {played ? t.round.results : a.play} <span aria-hidden>▶</span>
        </span>
      </div>
      <div
        className={`relative flex h-36 items-center justify-center sm:h-44 bg-gradient-to-br ${game.gradient} md:h-auto md:w-[42%]`}
      >
        <div className="h-full max-h-64 w-full p-6">
          <GamePreview slug={game.slug} />
        </div>
      </div>
    </Link>
  );
}

// ---------------------------------------------------------------- what is happening

function useRecentLine() {
  const { arcade: a } = useT();
  return (r: RecentGame) => {
    if (r.heist)
      return r.heist.escaped ? a.escapedWith(r.heist.share) : a.caught;
    const top = r.scores?.[0];
    if (top === undefined) return a.finished;
    if (r.slug === "higher-lower") return a.streak(top);
    if (r.players > 1) return a.multi(r.players, top);
    return a.scored(top);
  };
}

/** "● Live · 23 games played today", then the games that just ended, scrolling by. */
export function LiveStrip({
  games,
  stats,
}: {
  games: GameInfo[];
  stats: ArcadeStats | null;
}) {
  const { arcade: a } = useT();
  const locale = useLocale();
  const ago = useAgo();
  const line = useRecentLine();
  if (!stats) return null;
  const known = new Map<string, GameInfo>(games.map((g) => [g.slug, g]));
  const recent = stats.recent.filter((r) => known.has(r.slug));
  const loop = recent.length >= 3;
  const item = (r: RecentGame, i: number) => {
    const g = known.get(r.slug)!;
    return (
      <li
        key={i}
        className="flex shrink-0 items-center gap-2 whitespace-nowrap pr-8"
      >
        <span
          className={`h-2 w-2 rounded-full bg-gradient-to-br ${g.gradient}`}
        />
        <span className="font-semibold text-white/90">
          {titleOf(g, locale)}
        </span>
        <span className="text-white/60">{line(r)}</span>
        <span className="text-white/35">· {ago(r.at)}</span>
      </li>
    );
  };
  return (
    <div className="flex items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm">
      <span className="flex shrink-0 items-center gap-2 font-bold">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:hidden" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
        </span>
        <span className="uppercase tracking-wider text-emerald-300">
          {a.live}
        </span>
        <span className="hidden text-white/80 sm:inline">
          · {stats.playedToday > 0 ? a.playedToday(stats.playedToday) : a.quiet}
        </span>
      </span>
      {recent.length > 0 && (
        <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_4%,black_96%,transparent)]">
          {/* the list twice in a row, moved by half its width: it loops without a jump.
              With only a few, they simply stand there. */}
          <ul
            className={`flex w-max ${loop ? "arc-ticker" : ""}`}
            style={{
              ["--ticker-s" as string]: `${Math.max(20, recent.length * 7)}s`,
            }}
          >
            {recent.map(item)}
            {loop && recent.map((r, i) => item(r, i + recent.length))}
          </ul>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- all the games

/** The filters (All, Songs, Movies, …) and every game as a card with its little scene. */
export function GameGrid({
  games,
  kinds,
  stats,
  initial,
}: {
  games: GameInfo[];
  kinds: TenantId[];
  stats: ArcadeStats | null;
  initial: TenantId | null;
}) {
  const t = useT();
  const [kind, setKind] = useState<TenantId | null>(initial);
  const choose = (k: TenantId | null) => {
    setKind(k);
    // keeps the choice in the address, so it can be shared and survives going back
    const url = new URL(window.location.href);
    if (k) url.searchParams.set("w", k);
    else url.searchParams.delete("w");
    window.history.replaceState(null, "", url);
  };
  const shown = games.filter((g) => !kind || g.tenant === kind);
  const chip = (k: TenantId | null, label: string) => (
    <button
      key={k ?? "all"}
      onClick={() => choose(k)}
      aria-pressed={kind === k}
      className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${kind === k ? "bg-white text-black" : "bg-white/[0.06] text-white/70 hover:bg-white/15 hover:text-white"}`}
    >
      {k && <span className={`h-2 w-2 rounded-full ${KIND[k].dot}`} />}
      {label}
      <span className={kind === k ? "text-black/50" : "text-white/35"}>
        {k ? games.filter((g) => g.tenant === k).length : games.length}
      </span>
    </button>
  );
  return (
    <section aria-label={t.nav.games} className="flex flex-col gap-5">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
        {chip(null, t.arcade.all)}
        {kinds.map((k) => chip(k, t.tenants[k].name))}
      </div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((g) => (
          <li key={g.slug}>
            <ArcadeCard
              game={g}
              activity={stats?.games[g.slug] ?? null}
              hasStats={!!stats}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

function ArcadeCard({
  game,
  activity,
  hasStats,
}: {
  game: GameInfo;
  activity: ArcadeStats["games"][string] | null;
  hasStats: boolean;
}) {
  const t = useT();
  const a = t.arcade;
  const locale = useLocale();
  const ago = useAgo();
  return (
    <Link
      href={gameHref(game)}
      className="group flex h-full overflow-hidden rounded-2xl sm:flex-col border border-white/10 bg-white/[0.05] outline-none transition duration-300 hover:-translate-y-1 hover:border-white/40 hover:shadow-[0_12px_40px_-12px_rgba(255,255,255,0.25)] focus-visible:border-white/70"
    >
      <span
        className={`relative block w-32 shrink-0 bg-gradient-to-br sm:h-36 sm:w-auto ${game.gradient}`}
      >
        <span className="absolute inset-0 p-2 transition sm:p-4 duration-500 group-hover:scale-105">
          <GamePreview slug={game.slug} />
        </span>
        <span className="absolute left-2 top-2 flex gap-1.5 sm:left-3 sm:top-3">
          {game.daily && (
            <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-black">
              {t.daily.label}
            </span>
          )}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1 p-3 sm:p-4">
        <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <span className="font-display text-lg font-bold leading-tight">
            {titleOf(game, locale)}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${KIND[game.tenant].chip}`}
          >
            {t.tenants[game.tenant].name}
          </span>
        </span>
        <span className="text-sm leading-snug text-white/60">
          {t.games[game.slug].tagline}
        </span>
        {hasStats && activity && activity.total > 0 && (
          <span className="mt-auto flex flex-wrap gap-x-3 pt-3 text-xs text-white/45">
            <span>{t.cards.plays(activity.total)}</span>
            {activity.today > 0 && (
              <span className="text-emerald-300/90">
                {a.today(activity.today)}
              </span>
            )}
            {activity.last && <span>{a.lastPlayed(ago(activity.last))}</span>}
          </span>
        )}
      </span>
    </Link>
  );
}
