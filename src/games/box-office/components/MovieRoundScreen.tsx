"use client";
import { useT } from "@/i18n/client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { RevealPanel } from "@/games/shared/components/RevealPanel";
import type { RoundTexts } from "@/games/shared/texts";
import type { Pick, Player, RoundTheme, Song } from "@/games/shared/types";
import { shuffle } from "@/lib/random";
import type { MovieRound } from "../types";
import { MovieCard } from "./MovieCard";
import { Poster } from "./Poster";

/** Time between two films being dealt. */
const DEAL_MS = 650;
/** Solo: the amounts are worth a look, so a little longer than in the music games. */
const REVEAL_MS = 5000;

/** One round: the 10 posters are dealt one by one, the players pick, the amounts are revealed. */
export function MovieRoundScreen({
  round,
  theme,
  texts,
  players,
  picks,
  currentPlayer,
  revealed,
  onPick,
  onNext,
}: {
  round: MovieRound;
  theme: RoundTheme;
  texts: RoundTexts;
  players: Player[];
  picks: Pick[];
  currentPlayer: Player | null;
  revealed: boolean;
  onPick: (movie: Song) => void;
  onNext: () => void;
}) {
  const t = useT();
  const solo = players.length === 1;
  // the order is drawn once, so a language switch (new titles) doesn't move the posters
  const [order] = useState(() => shuffle(round.songs.map((m) => m.id)));
  const movies = order.map((id) => round.songs.find((m) => m.id === id)!);
  const ranks = useMemo(
    () =>
      new Map(
        [...round.songs]
          .sort((a, b) => b.revenue - a.revenue)
          .map((m, i) => [m.id, i + 1]),
      ),
    [round],
  );
  const winner = round.songs.find((m) => m.id === round.topId)!;

  const [shown, setShown] = useState(1);
  const dealt = shown >= movies.length;
  useEffect(() => {
    if (dealt) return;
    const timer = setTimeout(() => setShown((n) => n + 1), DEAL_MS);
    return () => clearTimeout(timer);
  }, [shown, dealt]);

  return (
    <motion.main
      className="relative z-10 min-h-[calc(100dvh-var(--nav-h)-5rem)] px-4 pb-40 pt-4 sm:px-6"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
      transition={{ duration: 0.45 }}
    >
      {/* sized so that two rows of posters fit the screen on computers */}
      <div className="mx-auto max-w-[clamp(54rem,calc((100dvh-16.5rem)*1.62),84rem)]">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <div className="flex items-end gap-4">
            <h2 className="font-display whitespace-nowrap text-[2.6rem] font-extrabold leading-[0.85] tracking-tighter sm:text-6xl">
              {texts.heading}
            </h2>
            <div>
              <p
                className="text-xs font-semibold uppercase tracking-[0.25em]"
                style={{ color: theme.accent }}
              >
                {texts.overline}
              </p>
              <p className="text-sm text-white/70 sm:text-base">
                {t.boxOffice.worldwide}
              </p>
            </div>
          </div>

          <div className="flex min-h-11 items-center">
            {!dealt && !revealed && (
              <button
                onClick={() => setShown(movies.length)}
                className="btn-glass"
              >
                {t.round.showAll}
              </button>
            )}
            {dealt && solo && !revealed && (
              <p className="text-sm text-white/50">{t.boxOffice.hint}</p>
            )}
            <AnimatePresence mode="wait">
              {dealt && !solo && !revealed && currentPlayer && (
                <motion.div
                  key={currentPlayer.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="inline-flex items-center gap-3 rounded-2xl border px-4 py-2"
                  style={{
                    borderColor: currentPlayer.color,
                    backgroundColor: `${currentPlayer.color}1a`,
                  }}
                >
                  <span
                    className="h-3 w-3 animate-pulse rounded-full"
                    style={{ backgroundColor: currentPlayer.color }}
                  />
                  <span className="text-lg font-bold">
                    {t.round.turnOf(currentPlayer.name)}
                  </span>
                  <span className="text-sm text-white/50">
                    {t.round.pickOf(picks.length + 1, players.length)}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-5 sm:gap-4">
          {movies.map((m, i) =>
            i < shown ? (
              <MovieCard
                key={m.id}
                movie={m}
                look={round.songs.indexOf(m)}
                rank={ranks.get(m.id)!}
                revealed={revealed}
                canPick={dealt && !revealed && !!currentPlayer}
                pickLabel={solo ? texts.soloPick : t.round.pick}
                pickColor={currentPlayer?.color ?? theme.accent}
                topBadge={texts.topBadge}
                pickedBy={picks
                  .filter((p) => p.songId === m.id)
                  .map((p) => players.find((x) => x.id === p.playerId)!)}
                solo={solo}
                onPick={() => onPick(m)}
              />
            ) : (
              <div
                key={m.id}
                className="aspect-[2/3] rounded-xl border-2 border-dashed border-white/10"
              />
            ),
          )}
        </div>
      </div>

      <AnimatePresence>
        {revealed && (
          <RevealPanel
            round={round}
            texts={texts}
            players={players}
            picks={picks}
            onNext={onNext}
            soloWaitMs={REVEAL_MS}
            art={
              <div className="relative hidden aspect-[2/3] h-24 shrink-0 sm:block overflow-hidden rounded-lg">
                <Poster movie={winner} look={round.songs.indexOf(winner)} />
              </div>
            }
          />
        )}
      </AnimatePresence>
    </motion.main>
  );
}
