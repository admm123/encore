"use client";
import { motion } from "motion/react";
import { FilmReel } from "@/components/ui/FilmReel";
import { Spinner } from "@/components/ui/Spinner";
import { LengthPicker } from "@/games/shared/components/LengthPicker";
import { PlayerSetup } from "@/games/shared/components/PlayerSetup";
import { POINTS } from "@/games/shared/config";
import { hasDuplicateNames } from "@/games/shared/lib/players";
import type { SavedGame } from "@/games/shared/lib/saved-game";
import type { Player } from "@/games/shared/types";
import type { MovieRound } from "../types";

export function Intro({
  filmCount,
  saved,
  players,
  onPlayersChange,
  roundCount,
  onRoundCountChange,
  dealing,
  error,
  onStart,
  onResume,
}: {
  filmCount: number;
  saved: SavedGame<MovieRound> | null;
  players: Player[];
  onPlayersChange: (players: Player[]) => void;
  roundCount: number;
  onRoundCountChange: (rounds: number) => void;
  /** the server is dealing the films */
  dealing: boolean;
  error: string | null;
  onStart: () => void;
  onResume: () => void;
}) {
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
        Box{" "}
        <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-red-500 bg-clip-text text-transparent">
          Office
        </span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-xl text-lg text-white/70"
        {...appear(0.35)}
      >
        10 well-known films, one question: which one made the most money? Every
        game deals new films from {filmCount}.
      </motion.p>

      <motion.div
        className="mt-8 flex w-full flex-col items-center gap-6"
        {...appear(0.45)}
      >
        <LengthPicker value={roundCount} onChange={onRoundCountChange} />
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
            <button
              onClick={onResume}
              disabled={dealing}
              className="btn-primary px-8"
            >
              Continue — round {saved.rounds[saved.index].key} of{" "}
              {saved.rounds.length}
            </button>
          )}
          <button
            onClick={onStart}
            disabled={duplicate || dealing}
            className={`${canResume ? "btn-ghost px-8" : "btn-primary px-10"} inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`}
          >
            {dealing && <Spinner />}
            {dealing
              ? "Dealing films…"
              : canResume
                ? "New game"
                : `Start — ${roundCount} rounds`}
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
        {error && <p className="text-sm text-red-300">{error}</p>}
      </motion.div>

      <div className="mt-8 max-w-xl space-y-1 text-xs text-white/40">
        <p>
          The money is what cinemas took worldwide, all releases together, not
          adjusted for inflation.
        </p>
        <p>Box office: Wikipedia · Film details: Wikipedia, Wikidata</p>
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
      </div>
    </motion.main>
  );
}
