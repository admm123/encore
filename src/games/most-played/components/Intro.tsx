"use client";
import { motion } from "motion/react";
import { Spinner } from "@/components/ui/Spinner";
import { LengthPicker } from "@/games/shared/components/LengthPicker";
import { PlayerSetup } from "@/games/shared/components/PlayerSetup";
import { POINTS } from "@/games/shared/config";
import { hasDuplicateNames } from "@/games/shared/lib/players";
import type { SavedGame } from "@/games/shared/lib/saved-game";
import type { Player } from "@/games/shared/types";
import type { GenreOption, MostPlayedRound } from "../types";
import { GenrePicker } from "./GenrePicker";

export function Intro({
  genres,
  genre,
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
  genres: GenreOption[];
  genre: GenreOption;
  saved: SavedGame<MostPlayedRound> | null;
  players: Player[];
  onPlayersChange: (players: Player[]) => void;
  roundCount: number;
  onRoundCountChange: (rounds: number) => void;
  /** the server is dealing the songs */
  dealing: boolean;
  error: string | null;
  onStart: () => void;
  onResume: () => void;
}) {
  const canResume =
    saved && saved.index > 0 && saved.index < saved.rounds.length;
  const duplicate = hasDuplicateNames(players);
  const appear = (delay: number) => ({
    initial: { y: 20, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: { delay },
  });

  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-3xl flex-col items-center justify-center px-6 py-10 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96, filter: "blur(8px)" }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        className="text-7xl"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 12 }}
        aria-hidden
      >
        {genre.emoji}
      </motion.div>
      <motion.p
        className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-red-300"
        {...appear(0.2)}
      >
        {genre.name}
      </motion.p>
      <motion.h1
        className="font-display mt-3 text-5xl font-extrabold leading-none tracking-tight sm:text-7xl"
        {...appear(0.3)}
      >
        Most{" "}
        <span className="bg-gradient-to-r from-red-400 via-fuchsia-400 to-violet-400 bg-clip-text text-transparent">
          Played
        </span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-xl text-lg text-white/70"
        {...appear(0.45)}
      >
        10 songs, one question: which one has been played the most? Every game
        deals new songs
        {genre.songCount ? ` from ${genre.songCount.toLocaleString("en")}` : ""}
        .
      </motion.p>

      <motion.div
        className="mt-8 flex w-full flex-col items-center gap-6"
        {...appear(0.55)}
      >
        <GenrePicker genres={genres} selectedId={genre.id} />
        <LengthPicker value={roundCount} onChange={onRoundCountChange} />
        <PlayerSetup
          players={players}
          onChange={onPlayersChange}
          rules={`The most played song = ${POINTS.top} points, the second most played = ${POINTS.second}.`}
        />
      </motion.div>

      <motion.div
        className="mt-6 flex flex-col items-center gap-3"
        {...appear(0.65)}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {canResume && (
            <button
              onClick={onResume}
              disabled={dealing}
              className="btn-primary px-8"
            >
              Continue — round {saved!.rounds[saved!.index].key} of{" "}
              {saved!.rounds.length}
            </button>
          )}
          <button
            onClick={onStart}
            disabled={duplicate || dealing}
            className={`${canResume ? "btn-ghost px-8" : "btn-primary px-10"} inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100`}
          >
            {dealing && <Spinner />}
            {dealing
              ? "Dealing songs…"
              : canResume
                ? "New game"
                : `Start — ${roundCount} rounds`}
          </button>
        </div>
        {canResume && (
          <p className="text-xs text-white/40">
            Saved game: {saved!.players.map((p) => p.name).join(", ")}
          </p>
        )}
        {duplicate && (
          <p className="text-sm text-red-300">
            Two players have the same name.
          </p>
        )}
        {error && <p className="text-sm text-red-300">{error}</p>}
      </motion.div>

      <p className="mt-8 max-w-lg text-xs text-white/40">
        Song previews and popularity: Deezer · Play counts: ListenBrainz (when
        every song in a round has one, otherwise Deezer popularity decides)
      </p>
    </motion.main>
  );
}
