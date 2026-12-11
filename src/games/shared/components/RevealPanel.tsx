"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { fetchTrackMeta } from "@/lib/deezer";
import { AUTO_NEXT_MS, POINTS } from "../config";
import type { RoundTexts } from "../texts";
import type { GuessRound, Pick, Player } from "../types";
import { PlayerTag } from "./PlayerTag";

const STYLES = {
  hit: {
    panel: "border-green-400/40 bg-green-950/80",
    bar: "bg-green-400",
    text: "text-green-300",
  },
  runnerUp: {
    panel: "border-amber-400/40 bg-amber-950/80",
    bar: "bg-amber-400",
    text: "text-amber-300",
  },
  miss: {
    panel: "border-red-400/40 bg-red-950/80",
    bar: "bg-red-400",
    text: "text-red-300",
  },
  group: {
    panel: "border-white/15 bg-[#121220]/90",
    bar: "bg-white/60",
    text: "text-white",
  },
};

/** Slides up once everyone picked: the round's top song, who scored what, then moves on by itself. */
export function RevealPanel({
  round,
  texts,
  players,
  picks,
  onNext,
  art,
  soloWaitMs = AUTO_NEXT_MS.solo,
  waitMs: fixedWaitMs,
}: {
  round: GuessRound;
  texts: RoundTexts;
  players: Player[];
  picks: Pick[];
  onNext: () => void;
  /** picture of the winner; default: the song's cover as a spinning record */
  art?: React.ReactNode;
  soloWaitMs?: number;
  /** the same wait alone and in a group (song games: time to hear the winner) */
  waitMs?: number;
}) {
  const { round: t } = useT();
  const solo = players.length === 1;
  const hit = round.songs.find((s) => s.id === round.topId)!;
  const runnerUp = round.songs.find((s) => s.id === round.secondId);
  const soloPoints = solo ? (picks[0]?.points ?? 0) : 0;
  const style = !solo
    ? STYLES.group
    : soloPoints === POINTS.top
      ? STYLES.hit
      : soloPoints === POINTS.second
        ? STYLES.runnerUp
        : STYLES.miss;
  const waitMs = fixedWaitMs ?? (solo ? soloWaitMs : AUTO_NEXT_MS.group);

  const [cover, setCover] = useState<string | null>(null);
  const ownArt = !!art;
  useEffect(() => {
    if (ownArt) return;
    fetchTrackMeta(hit.id).then((m) =>
      setCover(m.coverBig || m.cover || m.artistPic || null),
    );
  }, [hit.id, ownArt]);

  // move on to the next round automatically; unmounting cancels the timer
  const onNextRef = useRef(onNext);
  useEffect(() => {
    onNextRef.current = onNext;
  });
  useEffect(() => {
    const timer = setTimeout(() => onNextRef.current(), waitMs);
    return () => clearTimeout(timer);
  }, [waitMs]);

  const headline = !solo
    ? texts.revealTitle
    : soloPoints === POINTS.top
      ? t.correct(POINTS.top)
      : soloPoints === POINTS.second
        ? `${texts.closeCall ?? t.closeSong} +${POINTS.second}`
        : t.miss;
  const hitNote = texts.songNote?.(hit);
  const runnerUpNote = runnerUp ? texts.songNote?.(runnerUp) : null;

  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6"
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      exit={{ y: "110%" }}
      transition={{ type: "spring", damping: 24, stiffness: 220, delay: 0.25 }}
    >
      <div
        className={`relative mx-auto max-w-3xl overflow-hidden rounded-3xl border p-4 shadow-2xl backdrop-blur-xl ${style.panel}`}
      >
        <motion.div
          className={`absolute bottom-0 left-0 h-1 ${style.bar}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: waitMs / 1000, ease: "linear" }}
        />
        <div className="flex items-center gap-4">
          {art ?? (
            <motion.div
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full sm:h-24 sm:w-24"
              animate={{ rotate: 360 }}
              transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
            >
              {cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={cover}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
              <span className="absolute inset-0 m-auto h-4 w-4 rounded-full bg-black ring-4 ring-white/30" />
            </motion.div>
          )}
          <div className="min-w-0 flex-1">
            <p className={`text-lg font-extrabold ${style.text}`}>{headline}</p>
            {solo && (
              <p className="text-sm text-white/60">{texts.revealTitle}:</p>
            )}
            <p className="truncate text-lg font-bold">
              👑 {hit.title}{" "}
              <span className="font-normal text-white/60">— {hit.artist}</span>
              {hitNote && (
                <span className="ml-2 text-sm font-semibold text-white/80">
                  {hitNote}
                </span>
              )}
            </p>
            {runnerUp && (
              <p className="truncate text-sm text-white/60">
                🥈 #2: {runnerUp.title} — {runnerUp.artist}
                {runnerUpNote && (
                  <span className="ml-2 font-semibold text-white/70">
                    {runnerUpNote}
                  </span>
                )}
              </p>
            )}
          </div>
          <button
            onClick={onNext}
            autoFocus
            className="shrink-0 rounded-full bg-white px-5 py-3 font-bold text-black transition hover:scale-105"
          >
            {texts.next}
          </button>
        </div>

        {/* points of this round, per player */}
        {!solo && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-white/10 pt-3">
            {players.map((p, i) => {
              const points =
                picks.find((x) => x.playerId === p.id)?.points ?? 0;
              return (
                <motion.span
                  key={p.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.08 }}
                  className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm font-semibold"
                >
                  <PlayerTag player={p} className="max-w-[8rem]" />
                  <span
                    className={
                      points === POINTS.top
                        ? "text-green-300"
                        : points === POINTS.second
                          ? "text-amber-300"
                          : "text-white/40"
                    }
                  >
                    +{points}
                  </span>
                </motion.span>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
