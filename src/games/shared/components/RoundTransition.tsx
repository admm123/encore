"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import { useEffect } from "react";
import { PlayerTag } from "./PlayerTag";
import type { Standing } from "../lib/scoring";
import type { RoundTheme } from "../types";

/** Full-screen "Round 3 / 10" between rounds, with the standings in multiplayer. */
export function RoundTransition({
  round,
  total,
  theme,
  question,
  standings,
  onDone,
}: {
  round: number;
  total: number;
  theme: RoundTheme;
  question: string;
  standings?: Standing[];
  onDone: () => void;
}) {
  const { round: t } = useT();
  useEffect(() => {
    const timer = setTimeout(onDone, 1500 + (standings?.length ? 800 : 0));
    return () => clearTimeout(timer);
  }, [onDone, standings]);

  return (
    <motion.div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.15, filter: "blur(12px)" }}
      transition={{ duration: 0.45 }}
    >
      <motion.p
        className="font-display text-xl font-bold uppercase tracking-[0.4em]"
        style={{ color: theme.accent }}
        initial={{ opacity: 0, letterSpacing: "1em" }}
        animate={{ opacity: 1, letterSpacing: "0.4em" }}
        transition={{ duration: 0.7 }}
      >
        {round === total ? t.last : t.round}
      </motion.p>
      <motion.div
        className="font-display flex items-baseline text-[28vw] leading-none font-extrabold tracking-tighter sm:text-[13rem]"
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", damping: 14, stiffness: 160, delay: 0.1 }}
      >
        <span style={{ textShadow: `0 0 60px ${theme.accent}` }}>{round}</span>
        <span className="ml-5 text-[8vw] tracking-normal text-white/30 sm:text-6xl">
          / {total}
        </span>
      </motion.div>
      <motion.p
        className="mt-4 text-white/60"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        {question}
      </motion.p>
      {standings && standings.length > 0 && (
        <motion.ol
          className="mt-6 flex max-w-3xl flex-wrap justify-center gap-2 px-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {standings.map((s) => (
            <li
              key={s.player.id}
              className="flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1 text-sm font-semibold backdrop-blur"
            >
              <span className="text-white/40">{s.rank}.</span>
              <PlayerTag player={s.player} className="max-w-[8rem]" />
              <span className="tabular-nums">{s.points}</span>
            </li>
          ))}
        </motion.ol>
      )}
    </motion.div>
  );
}
