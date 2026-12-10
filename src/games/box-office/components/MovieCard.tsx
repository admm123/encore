"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import type { Player } from "@/games/shared/types";
import type { Movie } from "../types";
import { Poster } from "./Poster";

/**
 * A film as a poster card. The whole card is the pick button; after the reveal it shows the
 * film's place and what it made.
 */
export function MovieCard({
  movie,
  look,
  rank,
  revealed,
  canPick,
  pickLabel,
  pickColor,
  topBadge,
  pickedBy,
  solo,
  onPick,
}: {
  movie: Movie;
  /** which drawn poster design (see Poster) */
  look: number;
  /** 1 = made the most in this round (only shown after the reveal) */
  rank: number;
  revealed: boolean;
  canPick: boolean;
  pickLabel: string;
  /** colour of the player whose turn it is */
  pickColor: string;
  topBadge: string;
  pickedBy: Player[];
  solo: boolean;
  onPick: () => void;
}) {
  const t = useT();
  const picked = pickedBy.length > 0;
  const top = revealed && rank === 1;
  const second = revealed && rank === 2;
  const wrong = revealed && picked && rank > 2;
  const border = top
    ? "border-green-400 shadow-[0_0_45px_rgba(34,197,94,0.5)]"
    : second
      ? "border-amber-400"
      : wrong
        ? "border-red-400"
        : "border-white/15";

  return (
    <motion.button
      type="button"
      onClick={onPick}
      disabled={!canPick}
      aria-label={
        revealed
          ? t.boxOffice.resultLabel(movie.title, rank, t.money(movie.revenue))
          : t.boxOffice.pickLabel(movie.title)
      }
      // dealt like a card: turns over while it lands
      initial={{ opacity: 0, rotateY: -100, y: 30 }}
      animate={{
        opacity: revealed && !top && !second && !wrong ? 0.55 : 1,
        rotateY: 0,
        y: 0,
        scale: top ? 1.04 : 1,
        x: wrong ? [0, -8, 8, -5, 5, 0] : 0,
      }}
      whileHover={canPick ? { scale: 1.04, y: -4 } : undefined}
      transition={{
        type: "spring",
        damping: 19,
        stiffness: 170,
        x: { type: "tween", duration: 0.45 },
      }}
      style={{ transformPerspective: 900 }}
      className={`group relative aspect-[2/3] overflow-hidden rounded-xl border-2 bg-[#14141c] text-left outline-none transition-[border-color,box-shadow] focus-visible:border-white ${border} ${top ? "z-10" : ""} ${canPick ? "cursor-pointer hover:border-white/70 hover:shadow-[0_18px_45px_rgba(0,0,0,0.6)]" : "cursor-default"}`}
    >
      <Poster movie={movie} look={look} />
      <span
        aria-hidden
        className="absolute inset-0 bg-gradient-to-t from-black from-12% via-black/80 via-32% to-transparent to-62%"
      />

      {revealed && (
        <motion.span
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          // from the smallest to the biggest
          transition={{ delay: 0.1 + (10 - rank) * 0.07 }}
          className="absolute inset-x-0 top-0 flex items-baseline justify-between gap-1 bg-black/80 px-2.5 py-1.5 backdrop-blur-sm sm:px-3"
        >
          <span
            className={`font-display text-lg font-extrabold tabular-nums sm:text-xl ${top ? "text-green-300" : second ? "text-amber-300" : "text-white"}`}
          >
            {t.money(movie.revenue)}
          </span>
          <span className="text-xs font-bold text-white/70">#{rank}</span>
        </motion.span>
      )}

      <span className="absolute inset-x-0 bottom-0 flex flex-col p-2.5 sm:p-3">
        {picked && !solo && (
          <span className="mb-1.5 flex flex-wrap gap-1">
            {pickedBy.map((p) => (
              <motion.span
                key={p.id}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="max-w-full truncate rounded-full px-2 py-0.5 text-[11px] font-bold text-black"
                style={{ backgroundColor: p.color }}
              >
                {p.name}
              </motion.span>
            ))}
          </span>
        )}
        {top && (
          <span className="mb-1 text-[11px] font-bold text-green-300">
            {topBadge}
          </span>
        )}
        {wrong && solo && (
          <span className="mb-1 text-[11px] font-bold text-red-300">
            {t.round.yourPick}
          </span>
        )}
        <span
          className={`font-display line-clamp-3 text-balance font-extrabold leading-[1.05] ${movie.title.length > 28 ? "text-sm sm:text-base" : "text-base sm:text-xl"}`}
        >
          {movie.title}
        </span>
        <span className="mt-1 line-clamp-2 text-[11px] leading-tight text-white/65">
          <span className="font-semibold text-white/90">{movie.year}</span> ·{" "}
          {movie.cast.length
            ? movie.cast.join(", ")
            : t.boxOffice.by(movie.artist)}
        </span>
        {canPick && (
          // always there on phones; on computers it slides open on hover
          <span className="grid transition-[grid-template-rows] duration-300 sm:grid-rows-[0fr] sm:group-hover:grid-rows-[1fr] sm:group-focus-visible:grid-rows-[1fr]">
            <span className="overflow-hidden">
              <span
                className="mt-2 block rounded-full py-1.5 text-center text-xs font-bold text-black sm:text-sm"
                style={{ backgroundColor: pickColor }}
              >
                {pickLabel}
              </span>
            </span>
          </span>
        )}
      </span>
    </motion.button>
  );
}
