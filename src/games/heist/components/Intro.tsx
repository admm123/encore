"use client";
import { motion } from "motion/react";
import { Spinner } from "@/components/ui/Spinner";
import { useT } from "@/i18n/client";
import { QUESTION_SECONDS } from "../config";
import type { HeistState } from "../types";
import { Credits } from "./Credits";
import { VaultDoor } from "./VaultDoor";

export function Intro({
  day,
  vault,
  daily,
  busy,
  opening,
  error,
  onDaily,
  onPractice,
  onReset,
}: {
  day: string;
  vault: number;
  /** today's heist of this browser: null = not played yet, undefined = not known yet */
  daily: HeistState | null | undefined;
  busy: boolean;
  /** the door is opening: the heist begins */
  opening: boolean;
  error: string | null;
  onDaily: () => void;
  onPractice: () => void;
  /** only on the own computer (npm run dev): delete today's heist */
  onReset?: () => void;
}) {
  const t = useT();
  const over = daily?.phase === "escaped" || daily?.phase === "caught";
  return (
    <motion.main
      className="relative z-10 mx-auto flex min-h-[calc(100dvh-var(--nav-h))] max-w-2xl flex-col items-center justify-center px-6 py-8 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      // after flying into the vault the screen is black: gone at once
      transition={{ duration: opening ? 0 : 0.3 }}
    >
      {/* in front of everything: when it opens, the view flies in through it */}
      <VaultDoor opening={opening} className="z-20 mb-6 size-28 sm:size-40" />
      {/* the rest steps back while the door opens */}
      <motion.div
        className="flex w-full flex-col items-center"
        animate={{ opacity: opening ? 0 : 1 }}
        transition={{ duration: 0.5, delay: opening ? 0.9 : 0 }}
      >
        <h1 className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">
          The{" "}
          <span className="bg-gradient-to-r from-lime-300 to-emerald-500 bg-clip-text text-transparent">
            Heist
          </span>
        </h1>
        <p className="mt-5 text-sm text-white/60">
          {t.heist.daily(t.date(new Date(`${day}T12:00:00`)))}
        </p>
        <p className="font-display mt-1 text-5xl font-extrabold tabular-nums text-emerald-300 sm:text-6xl">
          {t.money(vault)}
        </p>

        <ol className="mt-7 w-full space-y-3 rounded-2xl border border-white/10 bg-black/45 p-5 text-left text-white/80 backdrop-blur-sm">
          {t.heist.rules(QUESTION_SECONDS).map((rule, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-display font-bold text-emerald-300">
                {i + 1}
              </span>
              {rule}
            </li>
          ))}
        </ol>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            onClick={onDaily}
            disabled={busy || daily === undefined}
            className="btn-primary inline-flex items-center justify-center gap-2 px-10 disabled:opacity-40"
          >
            {busy && !opening && <Spinner />}
            {busy
              ? t.heist.loading
              : over
                ? t.round.results
                : daily
                  ? t.heist.resume
                  : t.heist.start}
          </button>
          <button
            onClick={onPractice}
            disabled={busy}
            className="btn-ghost px-8 disabled:opacity-40"
          >
            {t.heist.startPractice}
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}
        <p className="mt-6 text-xs text-white/50">
          {over ? t.heist.tomorrow : t.heist.once}
        </p>
        {onReset && (
          <button
            onClick={onReset}
            disabled={busy}
            className="mt-3 rounded-full border border-dashed border-amber-300/50 px-4 py-1.5 text-xs text-amber-200 hover:bg-amber-300/10"
          >
            New questions for today (only on your computer)
          </button>
        )}
        <div className="mt-8">
          <Credits />
        </div>
      </motion.div>
    </motion.main>
  );
}
