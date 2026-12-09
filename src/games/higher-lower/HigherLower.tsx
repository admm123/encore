"use client";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { FullscreenButton } from "@/components/ui/FullscreenButton";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { Vinyl } from "@/components/ui/Vinyl";
import { GenrePicker } from "@/games/most-played/components/GenrePicker";
import {
  addRecentlySeen,
  loadRecentlySeen,
} from "@/games/most-played/lib/recently-seen";
import type { GenreOption } from "@/games/most-played/types";
import { CoverBackdrop } from "@/games/shared/components/CoverBackdrop";
import { useDeezerConsent } from "@/games/shared/components/DeezerConsent";
import { DeezerDock } from "@/games/shared/components/DeezerDock";
import { usePreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import { SongPanel } from "./components/SongPanel";
import { dealChain, finishGame, loadBest, saveBest } from "./lib/api";
import type { ChainSong } from "./types";

type Screen = "intro" | "loading" | "playing" | "over";
type Guess = "higher" | "lower";

/** How long the revealed count stays before the next song (right) or the game over (wrong). */
const REVEAL_MS = 1800;

/**
 * Higher or Lower: the known song shows its play count; guess whether the next one has more
 * plays or fewer. Right → the next song becomes the known one; wrong → game over.
 */
export default function HigherLower({
  genres,
  genreId,
}: {
  genres: GenreOption[];
  genreId: string;
}) {
  const player = usePreviewPlayer();
  const consent = useDeezerConsent();
  const [screen, setScreen] = useState<Screen>("intro");
  const [chain, setChain] = useState<ChainSong[]>([]);
  const [index, setIndex] = useState(0); // chain[index] is known, chain[index + 1] is guessed
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [guess, setGuess] = useState<Guess | null>(null);
  const [error, setError] = useState<string | null>(null);
  const session = useRef<string | null>(null);
  const genre = genres.find((g) => g.id === genreId);

  useEffect(() => setBest(loadBest(genreId)), [genreId]);

  const known = chain[index];
  const next = chain[index + 1];
  const right =
    guess && known && next
      ? guess === "higher"
        ? next.plays > known.plays
        : next.plays < known.plays
      : null;

  const start = () =>
    consent.ask(async () => {
      setScreen("loading");
      setError(null);
      try {
        const dealt = await dealChain(genreId, loadRecentlySeen(genreId));
        session.current = dealt.sessionId;
        setChain(dealt.songs);
        setIndex(0);
        setStreak(0);
        setGuess(null);
        setScreen("playing");
      } catch {
        setError("Couldn't load songs. Please try again.");
        setScreen("intro");
      }
    });

  // each new challenger plays (from the start, the whole preview); both songs count as seen
  useEffect(() => {
    if (screen !== "playing" || !next) return;
    addRecentlySeen(genreId, [known.id, next.id]);
    void player.play(next.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [screen, index]);

  const end = useCallback(
    (finalStreak: number) => {
      if (session.current) finishGame(session.current, finalStreak);
      session.current = null;
      saveBest(genreId, finalStreak);
      setBest((b) => Math.max(b, finalStreak));
      setScreen("over");
    },
    [genreId],
  );

  const choose = useCallback(
    (g: Guess) => {
      if (screen !== "playing" || guess || !next) return;
      setGuess(g);
    },
    [screen, guess, next],
  );

  // after the reveal: on to the next song, or game over
  useEffect(() => {
    if (!guess || right === null) return;
    const t = setTimeout(() => {
      if (!right) return end(streak);
      const s = streak + 1;
      setStreak(s);
      setGuess(null);
      if (index + 2 >= chain.length) return end(s); // the whole chain: unbeatable
      setIndex(index + 1);
    }, REVEAL_MS);
    return () => clearTimeout(t);
  }, [guess, right, streak, index, chain.length, end]);

  // keyboard: ↑ higher, ↓ lower
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") choose("higher");
      else if (e.key === "ArrowDown") choose("lower");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose]);

  const backToIntro = () => {
    player.stop();
    if (screen === "playing" && session.current) end(streak);
    setScreen("intro");
  };

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <GlowBackdrop a="#10b981" b="#0ea5e9" />
      {consent.dialog}

      {screen === "intro" || screen === "loading" ? (
        <main className="relative z-10 mx-auto flex max-w-2xl flex-col items-center px-6 py-12 text-center">
          <Vinyl size={110} />
          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.3em] text-emerald-300">
            {genre ? `${genre.emoji} ${genre.name}` : "Songs"}
          </p>
          <h1 className="font-display mt-2 text-6xl font-extrabold tracking-tight sm:text-7xl">
            Higher <span className="text-white/40">or</span> Lower
          </h1>
          <p className="mt-4 max-w-md text-lg text-white/60">
            You see how often one song was played. Does the next one have{" "}
            <strong className="text-white">more</strong> plays or{" "}
            <strong className="text-white">fewer</strong>? One wrong guess ends
            your streak.
          </p>
          <div className="mt-8">
            <GenrePicker genres={genres} selectedId={genreId} />
          </div>
          {best > 0 && (
            <p className="mt-6 text-white/60">
              Your best streak: <strong className="text-white">{best}</strong>
            </p>
          )}
          {error && <p className="mt-4 text-red-300">{error}</p>}
          <button
            onClick={start}
            disabled={screen === "loading"}
            className="mt-8 rounded-full bg-white px-8 py-4 text-lg font-bold text-black shadow-lg shadow-emerald-500/20 transition hover:scale-105 disabled:opacity-60"
          >
            {screen === "loading" ? "Loading songs…" : "Start ▶"}
          </button>
          <p className="mt-4 text-xs text-white/40">
            Play counts: ListenBrainz listens, all versions of a song added up.
          </p>
        </main>
      ) : (
        <>
          <CoverBackdrop trackId={player.playingId ?? player.pausedId} />
          <main className="relative z-10 mx-auto max-w-5xl px-4 pt-5 pb-16 sm:px-6">
            {/* bar: title, streak, best */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={backToIntro}
                  className="font-display text-lg font-bold hover:text-white/70"
                >
                  Higher or Lower<span className="text-emerald-400">.</span>
                </button>
                <FullscreenButton />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className="rounded-full border border-white/10 bg-black/40 px-3 py-1">
                  Best <strong>{Math.max(best, streak)}</strong>
                </span>
                <motion.span
                  key={streak}
                  initial={{ scale: 1.4 }}
                  animate={{ scale: 1 }}
                  className="rounded-full border border-emerald-400/60 bg-emerald-400/10 px-3 py-1 font-bold text-emerald-200"
                >
                  Streak {streak}
                </motion.span>
              </div>
            </div>

            <div className="mt-5 flex justify-center">
              <DeezerDock player={player} />
            </div>

            {screen === "over" && known && next && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mx-auto mt-6 flex max-w-xl flex-col items-center rounded-3xl border border-red-400/30 bg-red-500/10 p-5 text-center"
              >
                <p className="font-display text-3xl font-extrabold">
                  {index + 2 >= chain.length && right
                    ? "You beat them all! 🏆"
                    : "Game over"}
                </p>
                <p className="mt-1 text-white/70">
                  Streak: <strong className="text-white">{streak}</strong> ·
                  Best:{" "}
                  <strong className="text-white">
                    {Math.max(best, streak)}
                  </strong>
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-3">
                  <button
                    onClick={start}
                    className="rounded-full bg-white px-6 py-3 font-bold text-black transition hover:scale-105"
                  >
                    Play again
                  </button>
                  <button onClick={backToIntro} className="btn-glass">
                    Change genre
                  </button>
                </div>
              </motion.div>
            )}

            <div className="relative mt-6 grid items-stretch gap-4 md:grid-cols-2 md:gap-8">
              <AnimatePresence mode="popLayout" initial={false}>
                {known && (
                  <motion.div
                    key={known.id}
                    layout
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -60 }}
                    transition={{ duration: 0.4 }}
                    className="flex"
                  >
                    <SongPanel
                      song={known}
                      player={player}
                      hidden={false}
                      revealing={false}
                      result={null}
                      label="This song has"
                    />
                  </motion.div>
                )}
                {next && (
                  <motion.div
                    key={next.id}
                    layout
                    initial={{ opacity: 0, x: 60 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -60 }}
                    transition={{ duration: 0.4 }}
                    className="flex"
                  >
                    <SongPanel
                      song={next}
                      player={player}
                      hidden={!guess}
                      revealing={!!guess}
                      result={guess ? (right ? "right" : "wrong") : null}
                      label="And this one?"
                    >
                      {!guess && screen === "playing" && (
                        <div className="mt-4 flex w-full flex-col gap-3 sm:flex-row">
                          <button
                            onClick={() => choose("higher")}
                            className="flex-1 rounded-2xl bg-emerald-400 px-5 py-3 text-lg font-bold text-black transition hover:scale-[1.03]"
                          >
                            ▲ Higher
                          </button>
                          <button
                            onClick={() => choose("lower")}
                            className="flex-1 rounded-2xl bg-rose-400 px-5 py-3 text-lg font-bold text-black transition hover:scale-[1.03]"
                          >
                            ▼ Lower
                          </button>
                        </div>
                      )}
                      {guess && (
                        <p
                          className={`mt-3 font-bold ${right ? "text-emerald-300" : "text-red-300"}`}
                        >
                          {right
                            ? "Right! +1"
                            : `Wrong — it has ${next.plays > known.plays ? "more" : "fewer"} plays`}
                        </p>
                      )}
                    </SongPanel>
                  </motion.div>
                )}
              </AnimatePresence>
              {/* VS badge between the two songs */}
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0b0b12] font-display text-lg font-extrabold md:flex">
                VS
              </div>
            </div>

            {screen === "playing" && !guess && (
              <p className="mt-4 hidden text-center text-sm text-white/40 md:block">
                Keyboard: ↑ higher · ↓ lower
              </p>
            )}
            {screen === "over" && known && next && (
              <div className="mt-4 flex justify-center gap-4 text-sm text-white/60">
                {[known, next].map((s) => (
                  <a
                    key={s.id}
                    href={`https://www.deezer.com/track/${s.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline-offset-4 hover:underline"
                  >
                    {s.title} on Deezer ↗
                  </a>
                ))}
              </div>
            )}
          </main>
        </>
      )}
    </div>
  );
}
