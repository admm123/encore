"use client";
import { useT } from "@/i18n/client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import type { PreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import { fetchTrackMeta } from "@/lib/deezer";
import { shuffle } from "@/lib/random";
import {
  POINTS,
  SAFETY_SKIP_MS,
  SNIPPET_MS,
  SNIPPET_START,
  SONG_REVEAL_MS,
} from "../config";
import type { RoundTexts } from "../texts";
import type { GuessRound, Pick, Player, RoundTheme, Song } from "../types";
import { CoverBackdrop } from "./CoverBackdrop";
import { DeezerDock } from "./DeezerDock";
import { RevealPanel } from "./RevealPanel";
import { SongCard } from "./SongCard";

/**
 * One round: the songs appear one by one, each playing a short snippet,
 * then the players take turns picking, and the answer is revealed.
 */
export function GuessRoundScreen({
  round,
  theme,
  texts,
  players,
  picks,
  currentPlayer,
  revealed,
  player,
  onPick,
  onNext,
  intro = { startAt: SNIPPET_START, playFor: SNIPPET_MS },
}: {
  round: GuessRound;
  theme: RoundTheme;
  texts: RoundTexts;
  players: Player[];
  /** picks made so far this round (all of them once revealed) */
  picks: Pick[];
  /** whose turn it is (null once everyone picked) */
  currentPlayer: Player | null;
  revealed: boolean;
  player: PreviewPlayer;
  onPick: (s: Song) => void;
  onNext: () => void;
  /**
   * How each song plays while the cards appear: from where (fraction of the 30 s preview) and
   * for how long (ms of playing time; leave out to play the whole preview).
   */
  intro?: { startAt: number; playFor?: number };
}) {
  const t = useT();
  const solo = players.length === 1;
  const byId = new Map(players.map((p) => [p.id, p]));
  const songs = useMemo(() => shuffle(round.songs), [round]);
  // how many cards are on screen; during the intro they appear one by one
  const [shown, setShown] = useState(0);
  // index of the song the intro sequence is playing (null = not running)
  const [sequenceIndex, setSequenceIndex] = useState<number | null>(0);
  const introDone = shown >= songs.length && sequenceIndex === null;
  const canPick = shown >= songs.length;

  // prefetch covers, artist photos and preview urls for this round
  useEffect(() => {
    round.songs.forEach((s) => fetchTrackMeta(s.id));
  }, [round]);

  // an earlier song is being listened to during the intro: the intro waits until it ends
  const [held, setHeld] = useState(false);

  // the intro sequence: show card i, play it for SNIPPET_MS (of playing time, so pausing it
  // doesn't skip ahead), then move on to the next one
  useEffect(() => {
    if (sequenceIndex === null || revealed || held) return;
    if (sequenceIndex >= songs.length) {
      setSequenceIndex(null);
      player.stop();
      return;
    }
    setShown((n) => Math.max(n, sequenceIndex + 1));
    let done = false;
    const next = () => {
      if (done) return;
      done = true;
      setSequenceIndex((i) => (i === null ? null : i + 1));
    };
    // safety net if the audio never starts (slow network or missing preview); not on phones,
    // where the game waits for a tap on ▶ in the Deezer player
    const safety = player.tapToPlay
      ? undefined
      : setTimeout(next, SAFETY_SKIP_MS);
    // small pause so the card can animate in before the music starts
    const startTimer = setTimeout(() => {
      player
        .play(songs[sequenceIndex].id, {
          ...intro,
          onEnded: next,
        })
        .then((started) => {
          if (started) clearTimeout(safety);
        });
    }, 350);
    return () => {
      done = true;
      clearTimeout(startTimer);
      clearTimeout(safety);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sequenceIndex, revealed, held]);

  const skipIntro = () => {
    setHeld(false);
    setSequenceIndex(null);
    setShown(songs.length);
    player.stop();
  };
  const replayAll = () => {
    player.stop();
    setHeld(false);
    setSequenceIndex(0);
  };

  /** During the intro: end the current song now and bring the next one. */
  const nextSong = () => {
    if (sequenceIndex === null || revealed) return;
    setHeld(false);
    player.stop();
    setSequenceIndex((i) => (i === null ? null : i + 1));
  };
  /** During the intro, a click on empty space (not a card or a button) skips to the next song. */
  const skipOnEmptyClick = (e: React.MouseEvent) => {
    if (
      held ||
      (e.target as HTMLElement).closest("button, a, input, [data-song-card]")
    )
      return;
    nextSong();
  };

  /** A click on a card: pause / resume it, or play it (during the intro the rest still arrives). */
  const toggleSong = (i: number) => {
    const id = songs[i].id;
    if (player.playingId === id) return player.pause();
    if (player.pausedId === id) return void player.resume();
    if (sequenceIndex !== null) {
      // the intro's current song isn't playing (e.g. it was held): carry on with the intro
      if (i === sequenceIndex) return setHeld(false);
      // an earlier song: play it in full, then the intro continues
      setHeld(true);
      void player.play(id, { onEnded: () => setHeld(false) });
      return;
    }
    void player.play(id);
  };

  const listening =
    sequenceIndex !== null && !introDone && shown < songs.length;
  const hint = revealed
    ? t.round.hintRevealed
    : listening
      ? t.round.hintListening
      : solo
        ? t.round.hintSolo(texts.soloPick)
        : t.round.hintGroup;

  return (
    <>
      <CoverBackdrop trackId={player.playingId ?? player.pausedId} />
      <motion.main
        // full width and height, so a click anywhere beside the cards can skip an intro song
        className="relative z-10 min-h-[calc(100dvh-var(--nav-h)-5rem)] px-4 pt-6 pb-40 sm:px-6"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -30, filter: "blur(6px)" }}
        transition={{ duration: 0.45 }}
        onClick={skipOnEmptyClick}
      >
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p
                className="text-sm font-semibold uppercase tracking-[0.25em]"
                style={{ color: theme.accent }}
              >
                {texts.overline}
              </p>
              <h2 className="font-display text-7xl font-extrabold leading-none tracking-tighter sm:text-8xl">
                {texts.heading}
              </h2>
            </div>
            <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:items-end">
              <DeezerDock player={player} />
              {!revealed && (
                <div className="flex items-center gap-3">
                  {sequenceIndex !== null ? (
                    <>
                      <span className="text-sm tabular-nums text-white/60">
                        {t.round.songOf(
                          Math.min(sequenceIndex + 1, songs.length),
                          songs.length,
                        )}
                      </span>
                      <button onClick={nextSong} className="btn-glass">
                        {t.round.nextSong}
                      </button>
                      <button onClick={skipIntro} className="btn-glass">
                        {t.round.skipAll}
                      </button>
                    </>
                  ) : (
                    <button onClick={replayAll} className="btn-glass">
                      {t.round.playAgain}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-white/60">{hint}</p>

          {/* whose turn it is (multiplayer) */}
          <AnimatePresence mode="wait">
            {!solo && !revealed && canPick && currentPlayer && (
              <motion.div
                key={currentPlayer.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="mt-4 inline-flex items-center gap-3 rounded-2xl border px-4 py-3"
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

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <AnimatePresence>
              {songs.slice(0, shown).map((s, i) => (
                <SongCard
                  key={s.id}
                  number={i + 1}
                  song={s}
                  player={player}
                  accent={theme.accent}
                  revealed={revealed}
                  canPick={canPick && !!currentPlayer}
                  pickLabel={solo ? texts.soloPick : t.round.pick}
                  pickColor={currentPlayer?.color ?? theme.accent}
                  isHit={s.id === round.topId}
                  isRunnerUp={s.id === round.secondId}
                  topBadge={`${texts.topBadge} · ${POINTS.top} ${t.pts(POINTS.top)}`}
                  secondBadge={`${texts.secondBadge} · ${POINTS.second} ${t.pts(POINTS.second)}`}
                  note={texts.songNote?.(s)}
                  pickedBy={picks
                    .filter((p) => p.songId === s.id)
                    .map((p) => byId.get(p.playerId)!)}
                  solo={solo}
                  isCurrent={sequenceIndex === i}
                  onPlay={() => toggleSong(i)}
                  onPick={() => onPick(s)}
                />
              ))}
            </AnimatePresence>
            {/* placeholders for songs still to come */}
            {!revealed &&
              songs.slice(shown).map((s) => (
                <div
                  key={`placeholder-${s.id}`}
                  className="flex h-[92px] items-center justify-center rounded-2xl border border-dashed border-white/10 text-2xl text-white/15"
                >
                  ♪
                </div>
              ))}
          </div>

          <AnimatePresence>
            {revealed && (
              <RevealPanel
                round={round}
                texts={texts}
                players={players}
                picks={picks}
                onNext={onNext}
                waitMs={SONG_REVEAL_MS}
              />
            )}
          </AnimatePresence>
        </div>
      </motion.main>
    </>
  );
}
