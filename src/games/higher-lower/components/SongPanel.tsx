"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import { Equalizer } from "@/components/ui/Equalizer";
import { Spinner } from "@/components/ui/Spinner";
import { useArtistImage } from "@/games/shared/components/SongCard";
import type { PreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import type { ChainSong } from "../types";
import { PlaysCounter } from "./PlaysCounter";

/**
 * One of the two songs: picture (click = play / pause), title, artist and its play count, or a "?"
 * until it is revealed. `result` colours the count after a guess.
 */
export function SongPanel({
  song,
  player,
  hidden,
  revealing,
  result,
  label,
  children,
}: {
  song: ChainSong;
  player: PreviewPlayer;
  /** play count not shown yet */
  hidden: boolean;
  /** the count is being revealed right now (counts up) */
  revealing: boolean;
  result: "right" | "wrong" | null;
  label: string;
  children?: React.ReactNode;
}) {
  const t = useT();
  const img = useArtistImage(song.id);
  const playing = player.playingId === song.id;
  const paused = player.pausedId === song.id;
  const loading = player.loadingId === song.id;
  const toggle = () => {
    if (playing) return player.pause();
    if (paused) return void player.resume();
    void player.play(song.id);
  };
  const countColor =
    result === "right"
      ? "text-emerald-300"
      : result === "wrong"
        ? "text-red-400"
        : "text-white";

  return (
    <div className="flex w-full flex-col items-center rounded-3xl border border-white/10 bg-black/35 p-5 text-center backdrop-blur-md sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/40">
        {label}
      </p>
      <button
        onClick={toggle}
        className="group relative mt-3 h-28 w-28 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/15 sm:h-36 sm:w-36"
        aria-label={
          playing ? t.player.pause : paused ? t.player.resume : t.player.preview
        }
      >
        {img && (
          <motion.img
            src={img}
            alt={song.artist}
            className="h-full w-full object-cover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          />
        )}
        <span
          className={`absolute inset-0 flex items-center justify-center bg-black/40 text-3xl transition-opacity ${
            playing || paused || loading
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {loading ? <Spinner /> : playing ? <Equalizer /> : "▶"}
        </span>
      </button>
      <h3 className="mt-4 line-clamp-2 text-xl font-bold leading-tight sm:text-2xl">
        {song.title}
      </h3>
      <p className="mt-1 truncate text-white/60">{song.artist}</p>
      <div className="mt-4 flex h-16 flex-col items-center justify-center">
        {hidden ? (
          <span className="font-display text-5xl font-extrabold text-white/30">
            ?
          </span>
        ) : (
          <motion.div
            initial={revealing ? { scale: 0.8 } : false}
            animate={{ scale: 1 }}
            className={`font-display text-4xl font-extrabold sm:text-5xl ${countColor}`}
          >
            <PlaysCounter value={song.plays} animate={revealing} />
          </motion.div>
        )}
        <span className="text-xs uppercase tracking-widest text-white/40">
          {t.higherLower.plays(song.plays)}
        </span>
      </div>
      {children}
    </div>
  );
}
