"use client";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { fetchTrackMeta } from "@/lib/deezer";
import { AUTO_NEXT_MS } from "../config";
import type { Song } from "../types";

/** Slides up after a pick: right or wrong, the year's hit, then moves on by itself. */
export function RevealPanel({
  hit,
  correct,
  onNext,
  isLast,
  year,
}: {
  hit: Song;
  correct: boolean;
  onNext: () => void;
  isLast: boolean;
  year: number;
}) {
  const [cover, setCover] = useState<string | null>(null);
  useEffect(() => {
    fetchTrackMeta(hit.id).then((m) => setCover(m.coverBig || m.cover || m.artistPic || null));
  }, [hit.id]);

  // move on to the next year automatically; unmounting cancels the timer
  const onNextRef = useRef(onNext);
  useEffect(() => {
    onNextRef.current = onNext;
  });
  useEffect(() => {
    const t = setTimeout(() => onNextRef.current(), AUTO_NEXT_MS);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      className="fixed inset-x-0 bottom-0 z-30 px-4 pb-4 sm:px-6"
      initial={{ y: "110%" }}
      animate={{ y: 0 }}
      exit={{ y: "110%" }}
      transition={{ type: "spring", damping: 24, stiffness: 220, delay: 0.25 }}
    >
      <div
        className={`relative mx-auto flex max-w-3xl items-center gap-4 overflow-hidden rounded-3xl border p-4 shadow-2xl backdrop-blur-xl ${
          correct ? "border-green-400/40 bg-green-950/80" : "border-red-400/40 bg-red-950/80"
        }`}
      >
        <motion.div
          className={`absolute bottom-0 left-0 h-1 ${correct ? "bg-green-400" : "bg-red-400"}`}
          initial={{ width: "0%" }}
          animate={{ width: "100%" }}
          transition={{ duration: AUTO_NEXT_MS / 1000, ease: "linear" }}
        />
        <motion.div
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full sm:h-24 sm:w-24"
          animate={{ rotate: 360 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        >
          {cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={cover} alt="" className="h-full w-full object-cover" />
          )}
          <span className="absolute inset-0 m-auto h-4 w-4 rounded-full bg-black ring-4 ring-white/30" />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-extrabold ${correct ? "text-green-300" : "text-red-300"}`}>
            {correct ? "Correct! 🎉" : "Not quite!"}
          </p>
          <p className="text-sm text-white/60">The biggest hit of {year}:</p>
          <p className="truncate text-lg font-bold">
            {hit.title} <span className="font-normal text-white/60">— {hit.artist}</span>
          </p>
        </div>
        <button
          onClick={onNext}
          autoFocus
          className="shrink-0 rounded-full bg-white px-5 py-3 font-bold text-black transition hover:scale-105"
        >
          {isLast ? "Results" : `${year + 1} →`}
        </button>
      </div>
    </motion.div>
  );
}
