"use client";
import { motion } from "motion/react";
import { Vinyl } from "@/components/ui/Vinyl";
import { PlayerSetup } from "@/games/shared/components/PlayerSetup";
import { POINTS } from "@/games/shared/config";
import { hasDuplicateNames } from "@/games/shared/lib/players";
import type { SavedGame } from "@/games/shared/lib/saved-game";
import type { Player } from "@/games/shared/types";
import { useRounds } from "../lib/rounds-context";
import type { EditionOption, YearRound } from "../types";
import { EditionPicker } from "./EditionPicker";

export function Intro({
  editions,
  saved,
  players,
  onPlayersChange,
  onStart,
  onResume,
}: {
  editions: EditionOption[];
  saved: SavedGame<YearRound> | null;
  players: Player[];
  onPlayersChange: (players: Player[]) => void;
  onStart: () => void;
  onResume: () => void;
}) {
  const { editionId, firstYear, lastYear } = useRounds();
  const edition = editions.find((e) => e.id === editionId);
  const canResume = saved && saved.index > 0;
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
      <Vinyl size={110} spinning />
      <motion.p
        className="mt-8 text-sm font-semibold uppercase tracking-[0.3em] text-amber-300"
        {...appear(0.2)}
      >
        {edition ? `${edition.flag} ${edition.name} hits` : "Hits"}
      </motion.p>
      <motion.h1
        className="font-display mt-3 text-5xl font-extrabold leading-none tracking-tight sm:text-7xl"
        {...appear(0.3)}
      >
        Hit of the Year
        <span className="block whitespace-nowrap bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent">
          {firstYear}–{lastYear}
        </span>
      </motion.h1>
      <motion.p
        className="mt-5 max-w-xl text-lg text-white/70"
        {...appear(0.45)}
      >
        Travel through time, year by year. Each year plays 10 songs — guess
        which one was the biggest hit.
      </motion.p>

      <motion.div
        className="mt-8 flex w-full flex-col items-center gap-6"
        {...appear(0.55)}
      >
        <EditionPicker editions={editions} selectedId={editionId} />
        <PlayerSetup
          players={players}
          onChange={onPlayersChange}
          rules={`The year's hit = ${POINTS.top} points, the second-biggest song = ${POINTS.second}.`}
        />
      </motion.div>

      <motion.div
        className="mt-6 flex flex-col items-center gap-3"
        {...appear(0.65)}
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          {canResume && (
            <button onClick={onResume} className="btn-primary px-8">
              Continue from {saved!.rounds[saved!.index].key}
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
            Saved game: {saved!.players.map((p) => p.name).join(", ")}
          </p>
        )}
        {duplicate && (
          <p className="text-sm text-red-300">
            Two players have the same name.
          </p>
        )}
      </motion.div>

      <p className="mt-8 text-xs text-white/40">
        Song previews: Deezer · Popularity: Deezer plays · Release years:
        MusicBrainz
      </p>
    </motion.main>
  );
}
