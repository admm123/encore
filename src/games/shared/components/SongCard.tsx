"use client";
import { useT } from "@/i18n/client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Equalizer } from "@/components/ui/Equalizer";
import { Spinner } from "@/components/ui/Spinner";
import type { PreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import { flagOf } from "@/lib/flags";
import { fetchTrackMeta } from "@/lib/deezer";
import type { Player, Song } from "../types";

export function useArtistImage(trackId: number) {
  const [img, setImg] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    fetchTrackMeta(trackId).then(
      (m) => live && setImg(m.artistPic || m.cover || null),
    );
    return () => {
      live = false;
    };
  }, [trackId]);
  return img;
}

export function SongCard({
  number,
  song,
  player,
  accent,
  revealed,
  canPick,
  pickLabel,
  pickColor,
  isHit,
  isRunnerUp,
  pickedBy,
  solo,
  isCurrent,
  topBadge,
  secondBadge,
  note,
  onPlay,
  onPick,
}: {
  number: number;
  song: Song;
  player: PreviewPlayer;
  accent: string;
  revealed: boolean;
  canPick: boolean;
  pickLabel: string;
  /** colour of the pick button: the colour of the player whose turn it is */
  pickColor: string;
  isHit: boolean;
  isRunnerUp: boolean;
  /** players who picked this song */
  pickedBy: Player[];
  solo: boolean;
  isCurrent: boolean;
  topBadge: string;
  secondBadge: string;
  /** extra line shown after the reveal, e.g. the play count */
  note?: React.ReactNode;
  onPlay: () => void;
  onPick: () => void;
}) {
  const t = useT();
  const img = useArtistImage(song.id);
  const playing = player.playingId === song.id;
  const paused = player.pausedId === song.id;
  const loading = player.loadingId === song.id;
  const failed = player.failed.has(song.id);
  const picked = pickedBy.length > 0;
  const wrongPick = revealed && picked && !isHit && !isRunnerUp;
  const runnerUpShown = revealed && isRunnerUp;

  return (
    <motion.div
      data-song-card
      layout
      initial={{ opacity: 0, y: 40, scale: 0.9, rotateX: -35 }}
      animate={
        revealed
          ? isHit
            ? { opacity: 1, y: 0, scale: [1, 1.04, 1.02], rotateX: 0 }
            : wrongPick
              ? {
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  rotateX: 0,
                  x: [0, -10, 10, -6, 6, 0],
                }
              : runnerUpShown
                ? { opacity: 1, y: 0, scale: 1, rotateX: 0 }
                : { opacity: 0.35, y: 0, scale: 0.98, rotateX: 0 }
          : { opacity: 1, y: 0, scale: isCurrent ? 1.02 : 1, rotateX: 0 }
      }
      // springs can't run through several keyframes (the shake and the pop): those get a timed animation
      transition={{
        type: "spring",
        damping: 20,
        stiffness: 200,
        x: { type: "tween", duration: 0.45, ease: "easeInOut" },
        scale: { type: "tween", duration: 0.35, ease: "easeOut" },
      }}
      style={{
        transformPerspective: 800,
        boxShadow: playing && !revealed ? `0 0 36px ${accent}55` : undefined,
        borderColor: playing && !revealed ? accent : undefined,
      }}
      className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl border p-3 backdrop-blur-md transition-colors ${
        revealed && isHit
          ? "border-green-400/80 bg-green-500/15 shadow-[0_0_40px_rgba(34,197,94,0.35)]"
          : wrongPick
            ? "border-red-400/80 bg-red-500/15"
            : runnerUpShown
              ? "border-amber-400/70 bg-amber-500/10"
              : playing
                ? "bg-white/12"
                : "border-white/10 bg-white/[0.06] hover:border-white/25 hover:bg-white/10"
      }`}
    >
      {(playing || paused) && (
        <div
          className="absolute bottom-0 left-0 h-[3px]"
          style={{
            width: `${player.progress * 100}%`,
            backgroundColor: accent,
          }}
        />
      )}

      <button
        onClick={onPlay}
        className="relative h-[68px] w-[68px] shrink-0 overflow-hidden rounded-full bg-white/10 ring-2 ring-white/10"
        aria-label={
          playing ? t.player.pause : paused ? t.player.resume : t.player.preview
        }
      >
        {img && (
          <motion.img
            src={img}
            alt={song.artist}
            className="h-full w-full object-cover"
            initial={{ opacity: 0, scale: 1.2 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          />
        )}
        <span
          className={`absolute inset-0 flex items-center justify-center bg-black/40 text-2xl transition-opacity ${
            playing || paused || loading
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100"
          }`}
        >
          {loading ? (
            <Spinner />
          ) : playing ? (
            <Equalizer />
          ) : paused ? (
            "▶"
          ) : failed ? (
            "🔇"
          ) : (
            "▶"
          )}
        </span>
      </button>

      <button onClick={onPlay} className="relative min-w-0 flex-1 text-left">
        <div className="flex items-center gap-2 text-xs font-semibold text-white/50">
          <span className="tabular-nums">#{number}</span>
          {song.country && (
            <span title={song.country}>{flagOf(song.country)}</span>
          )}
          {revealed && isHit && (
            <span className="text-green-300">{topBadge}</span>
          )}
          {runnerUpShown && (
            <span className="text-amber-300">{secondBadge}</span>
          )}
          {solo && wrongPick && (
            <span className="text-red-300">{t.round.yourPick}</span>
          )}
          {failed && (
            <span className="text-white/40">{t.player.unavailable}</span>
          )}
        </div>
        <div className="truncate text-base font-bold leading-tight sm:text-lg">
          {song.title}
        </div>
        <div className="truncate text-sm text-white/60">{song.artist}</div>
        {revealed && note && (
          <div className="mt-0.5 text-xs font-semibold text-white/80">
            {note}
          </div>
        )}
        {/* who picked this song (multiplayer: picks are visible to everyone) */}
        {!solo && picked && (
          <div className="mt-1 flex flex-wrap gap-1">
            {pickedBy.map((p) => (
              <motion.span
                key={p.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="rounded-full px-2 py-0.5 text-[11px] font-bold text-black"
                style={{ backgroundColor: p.color }}
              >
                {p.name}
              </motion.span>
            ))}
          </div>
        )}
      </button>

      {revealed && (
        <a
          href={`https://www.deezer.com/track/${song.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full border border-white/15 px-3 py-1.5 text-xs font-semibold text-white/70 transition hover:border-white/40 hover:text-white"
        >
          {t.player.listen}
        </a>
      )}

      <AnimatePresence>
        {!revealed && canPick && (
          <motion.button
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6 }}
            onClick={onPick}
            className="relative shrink-0 rounded-full px-4 py-2 text-sm font-bold text-black transition hover:scale-105"
            style={{ backgroundColor: pickColor }}
          >
            {pickLabel}
          </motion.button>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
