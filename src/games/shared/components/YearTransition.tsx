"use client";
import { useT } from "@/i18n/client";
import { motion } from "motion/react";
import { useEffect } from "react";
import { themeFor } from "../lib/decade-theme";
import type { Standing } from "../lib/scoring";
import { PlayerTag } from "./PlayerTag";

/** Full-screen "flip" from one year to the next; the decade name shows when a decade starts. */
export function YearTransition({
  from,
  to,
  standings,
  question,
  disc,
  onDone,
}: {
  from: number | null;
  to: number;
  /** current standings, shown between years in multiplayer */
  standings?: Standing[];
  /** the line under the year, e.g. "Which song ruled this year?" */
  question: string;
  /** what spins behind the year: a record or a film reel (about 520 px) */
  disc: React.ReactNode;
  onDone: () => void;
}) {
  const t = useT();
  const theme = themeFor(to);
  const newDecade =
    from === null || Math.floor(from / 10) !== Math.floor(to / 10);
  useEffect(() => {
    const showsStandings = !!standings?.length;
    const timer = setTimeout(
      onDone,
      (newDecade ? 2100 : 1500) + (showsStandings ? 800 : 0),
    );
    return () => clearTimeout(timer);
  }, [onDone, newDecade, standings]);

  const digits = String(to).split("");
  const fromDigits = from ? String(from).split("") : digits.map(() => "");

  return (
    <motion.div
      className="fixed inset-0 z-30 flex flex-col items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.15, filter: "blur(12px)" }}
      transition={{ duration: 0.45 }}
    >
      <motion.div
        className="absolute"
        initial={{ scale: 0.4, opacity: 0, rotate: -90 }}
        animate={{ scale: 1, opacity: 0.25, rotate: 360 }}
        transition={{ duration: 1.6, ease: "easeOut" }}
      >
        {disc}
      </motion.div>

      {newDecade && (
        <motion.p
          className="font-display relative mb-2 text-xl font-bold uppercase tracking-[0.4em]"
          style={{ color: theme.accent }}
          initial={{ opacity: 0, letterSpacing: "1em" }}
          animate={{ opacity: 1, letterSpacing: "0.4em" }}
          transition={{ duration: 0.8 }}
        >
          {t.decade(Math.floor(to / 10) * 10)}
        </motion.p>
      )}

      <div className="font-display relative flex text-[28vw] leading-none font-extrabold tracking-tighter sm:text-[13rem]">
        {digits.map((d, i) => {
          const changed = fromDigits[i] !== d;
          return (
            <span
              key={i}
              className="relative inline-block overflow-hidden"
              style={{ height: "1em" }}
            >
              {changed ? (
                <>
                  {fromDigits[i] && (
                    <motion.span
                      className="absolute inset-0 text-white/40"
                      initial={{ y: "0%" }}
                      animate={{ y: "-110%" }}
                      transition={{
                        delay: 0.15 + i * 0.08,
                        duration: 0.55,
                        ease: [0.7, 0, 0.3, 1],
                      }}
                    >
                      {fromDigits[i]}
                    </motion.span>
                  )}
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%" }}
                    animate={{ y: "0%" }}
                    transition={{
                      delay: 0.15 + i * 0.08,
                      duration: 0.55,
                      ease: [0.7, 0, 0.3, 1],
                    }}
                  >
                    {d}
                  </motion.span>
                </>
              ) : (
                <span className="inline-block">{d}</span>
              )}
            </span>
          );
        })}
      </div>
      <motion.p
        className="relative mt-4 text-white/60"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
      >
        {question}
      </motion.p>
      {standings && standings.length > 0 && (
        <motion.ol
          className="relative mt-6 flex max-w-3xl flex-wrap justify-center gap-2 px-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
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
