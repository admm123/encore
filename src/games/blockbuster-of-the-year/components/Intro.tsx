"use client";
import { motion } from "motion/react";
import { FilmReel } from "@/components/ui/FilmReel";
import { PlayerSetup } from "@/games/shared/components/PlayerSetup";
import { POINTS } from "@/games/shared/config";
import { hasDuplicateNames } from "@/games/shared/lib/players";
import type { SavedGame } from "@/games/shared/lib/saved-game";
import type { Player } from "@/games/shared/types";
import type { MovieRound } from "../types";

export function Intro({
  rounds,
  saved,
  players,
  onPlayersChange,
  onStart,
  onResume,
}: {
  rounds: MovieRound[];
  saved: SavedGame<MovieRound> | null;
  players: Player[];
  onPlayersChange: (players: Player[]) => void;
  onStart: () => void;
  onResume: () => void;
}) {
  const firstYear = rounds[0].key;
  const lastYear = rounds[rounds.length - 1].key;
  const firstWorldwide = rounds.find((r) => r.scope === "worldwide")?.key;
  const hasPosters = rounds.some((r) => r.songs.some((m) => m.poster));
  const canResume = saved && saved.index > 0;
  const duplicate = hasDuplicateNames(players);
  const appear = (delay: number) => ({
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { delay },
  });

  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-4xl flex-col items-center justify-center px-6 py-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
    >
      <FilmReel size={110} spinning />
      <motion.h1
        className="font-display mt-7 text-5xl font-extrabold leading-none tracking-tight sm:text-7xl"
        {...appear(0.2)}
      >
        Blockbuster of the Year
        <span className="block whitespace-nowrap bg-gradient-to-r from-amber-300 via-orange-400 to-red-500 bg-clip-text text-transparent">
          {firstYear}–{lastYear}
        </span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-xl text-lg text-white/70"
        {...appear(0.35)}
      >
        Travel through time, year by year. Each year shows its 10 biggest films.
        Guess which one made the most money.
      </motion.p>

      <motion.div className="mt-8 flex w-full justify-center" {...appear(0.45)}>
        <PlayerSetup
          players={players}
          onChange={onPlayersChange}
          item="film"
          rules={`The film that made the most = ${POINTS.top} points, the #2 = ${POINTS.second}.`}
        />
      </motion.div>

      <motion.div
        className="mt-6 flex flex-col items-center gap-3"
        {...appear(0.55)}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {canResume && (
            <button onClick={onResume} className="btn-primary px-8">
              Continue from {saved.rounds[saved.index].key}
            </button>
          )}
          <button
            onClick={onStart}
            disabled={duplicate}
            className={`${canResume ? "btn-ghost px-8" : "btn-primary px-10"} disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`}
          >
            {canResume ? "New game" : `Start — ${firstYear}`}
          </button>
        </div>
        {canResume && (
          <p className="text-xs text-white/40">
            Saved game: {saved.players.map((p) => p.name).join(", ")}
          </p>
        )}
        {duplicate && (
          <p className="text-sm text-red-300">
            Two players have the same name.
          </p>
        )}
      </motion.div>

      <div className="mt-8 max-w-xl space-y-1 text-xs text-white/40">
        <p>
          The money is what cinemas took in the US
          {firstWorldwide
            ? ` until ${firstWorldwide - 1}, and worldwide from ${firstWorldwide}`
            : ""}
          , not adjusted for inflation (1970–76: the studios&apos; share).
        </p>
        <p>Box office: Wikipedia · Film details: Wikipedia, Wikidata</p>
        {hasPosters && (
          <p className="flex flex-col items-center gap-2 pt-3">
            <a
              href="https://www.themoviedb.org"
              aria-label="Posters from TMDB"
              className="opacity-80 transition hover:opacity-100"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/tmdb.svg" alt="TMDB" className="h-3" />
            </a>
            <span>
              Posters from TMDB. This product uses the TMDB API but is not
              endorsed or certified by TMDB.
            </span>
          </p>
        )}
      </div>
    </motion.main>
  );
}
