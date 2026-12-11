"use client";
import { motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { QUESTION_SECONDS } from "../config";
import { questionText } from "../lib/catalog";
import { percentOf } from "../lib/percent";
import { rankLevel } from "../lib/ranks";
import * as sound from "../lib/sound";
import type { Suggestion } from "../lib/search";
import type { Refusal } from "../Heist";
import type { HeistAction, HeistState, Rejection } from "../types";
import { FilmInput } from "./FilmInput";
import { FilmPoster } from "./FilmPoster";
import { SoundToggle } from "./SoundToggle";
import { Street, runSeconds } from "./street/Street";
import { VaultMeter } from "./VaultMeter";

export function PlayScreen({
  state,
  alarm,
  error,
  onMove,
  onCounted,
  onResult,
  onHome,
}: {
  state: HeistState;
  /** caught: the room shakes */
  alarm: boolean;
  error: string | null;
  onMove: (move: HeistAction) => Promise<Refusal | undefined>;
  /** the money of the last film has been counted */
  onCounted: (state: HeistState) => void;
  onResult: () => void;
  onHome: () => void;
}) {
  const still = useReducedMotion();
  const t = useT();
  const locale = useLocale();
  const { phase, question, answers, total, vault } = state;
  const open = phase === "question" && question;
  const last = answers.at(-1);
  const before = open ? total : total - (last?.film?.revenue ?? 0);
  const number = open ? answers.length + 1 : answers.length;
  const seconds = runSeconds(before, total, vault);
  /** the player ran with the money: the van comes, then the result */
  const [bailed, setBailed] = useState(false);
  const move = useCallback(
    (m: HeistAction) => {
      if (m.action === "escape") setBailed(true);
      return onMove(m);
    },
    [onMove],
  );
  const ending =
    phase === "caught" ? "caught" : phase === "escaped" ? "escaped" : null;

  return (
    <motion.main
      className="relative z-10 mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-8"
      initial={{ opacity: 0, scale: 0.96 }}
      animate={
        alarm && !still
          ? { opacity: 1, scale: 1, x: [0, -14, 12, -10, 8, -5, 3, 0] }
          : { opacity: 1, scale: 1 }
      }
      exit={{ opacity: 0 }}
      transition={
        alarm ? { x: { duration: 0.6 } } : { duration: 0.4, ease: "easeOut" }
      }
    >
      {/* phones: while typing, the keyboard needs the room; one line says the same */}
      {open && (
        <p className="flex items-center justify-between gap-2 text-sm tabular-nums text-white/70 sm:hidden">
          <span>
            {number}/{state.questionCount}
          </span>
          <span className="flex-1 text-right">
            {t.heist.inBag}: {t.money(total)} ·{" "}
            <strong className="text-emerald-300">
              {t.heist.left(t.money(vault - total))}
            </strong>
          </span>
          <SoundToggle className="size-8" />
        </p>
      )}
      <header
        className={`flex items-center justify-between ${open ? "max-sm:hidden" : ""}`}
      >
        <button
          onClick={onHome}
          className="font-display text-lg font-extrabold tracking-tight opacity-90 hover:opacity-100"
        >
          The Heist<span className="text-emerald-400">.</span>
        </button>
        <span className="flex items-center gap-3 text-sm text-white/60">
          {t.heist.question(number, state.questionCount)}
          <SoundToggle />
        </span>
      </header>

      <div className={`flex flex-col gap-3 ${open ? "max-sm:hidden" : ""}`}>
        <VaultMeter
          key={`meter-${answers.length}`}
          from={before}
          total={total}
          vault={vault}
          seconds={seconds}
        />
        <Street
          vault={vault}
          from={before}
          to={total}
          ending={ending}
          onDone={() => ending === "escaped" && onResult()}
        />
      </div>

      {open ? (
        <OpenQuestion
          key={`open-${answers.length}`}
          text={questionText(question, locale)}
          number={number}
          secondsLeft={state.secondsLeft}
          percent={percentOf(total, vault)}
          onMove={move}
        />
      ) : bailed && phase === "escaped" ? (
        <section className="flex flex-col items-center gap-5 rounded-3xl border border-white/10 bg-black/45 p-6 text-center shadow-2xl backdrop-blur-md">
          <p className="font-display text-2xl font-bold">{t.heist.getaway}</p>
          <button onClick={onResult} className="btn-primary px-10">
            {t.round.results}
          </button>
        </section>
      ) : (
        last && (
          <AfterAnswer
            key={`after-${answers.length}`}
            state={state}
            seconds={seconds}
            text={questionText(last.question, locale)}
            onMove={move}
            onCounted={onCounted}
            onResult={onResult}
          />
        )
      )}
      {error && (
        <p role="alert" className="text-center text-sm text-red-300">
          {error}
        </p>
      )}
    </motion.main>
  );
}

function OpenQuestion({
  text,
  number,
  secondsLeft,
  percent,
  onMove,
}: {
  text: string;
  number: number;
  secondsLeft: number;
  percent: number;
  onMove: (move: HeistAction) => Promise<Refusal | undefined>;
}) {
  const t = useT();
  const locale = useLocale();
  const left = useCountdown(secondsLeft);
  const [refused, setRefused] = useState<{
    film: string;
    why: Rejection;
    /** films of the same name that all fit: the player picks the year */
    choices: Suggestion[];
  } | null>(null);
  const [sending, setSending] = useState(false);
  const up = left <= 0;

  // the clock ticks through the last seconds
  const hurry = left > 0 && left <= 5.5;
  useEffect(() => {
    if (hurry) return sound.play("tick", { seconds: 5.5 });
  }, [hurry]);

  // keeps trying until the server agrees that the time is over
  useEffect(() => {
    if (!up) return;
    const send = () => void onMove({ action: "timeout", number });
    send();
    const again = setInterval(send, 1500);
    return () => clearInterval(again);
  }, [up, number, onMove]);

  const answer = async (films: Suggestion[]) => {
    setSending(true);
    setRefused(null);
    const refusal = await onMove({
      action: "answer",
      number,
      filmIds: films.map((f) => f.id),
    });
    if (refusal)
      setRefused({
        film: (locale === "sk" && films[0].titleSk) || films[0].title,
        why: refusal.why,
        choices: films.filter((f) => refusal.choices?.includes(f.id)),
      });
    setSending(false);
  };

  return (
    <section className="flex flex-col items-center gap-3 rounded-3xl border border-white/10 bg-black/45 p-4 text-center shadow-2xl backdrop-blur-md sm:gap-5 sm:p-7">
      <h2 className="font-display text-2xl font-bold leading-tight text-balance sm:text-4xl">
        {text}
      </h2>
      <div className="flex w-full items-center gap-3" role="timer">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full rounded-full transition-[width] duration-200 ease-linear ${left <= 8 ? "bg-red-400" : "bg-white/70"}`}
            style={{ width: `${(left / QUESTION_SECONDS) * 100}%` }}
          />
        </div>
        <span
          className={`w-8 text-right font-bold tabular-nums ${left <= 8 ? "text-red-300" : "text-white/70"}`}
        >
          {Math.ceil(left)}
        </span>
      </div>
      <FilmInput disabled={sending || up} onPick={answer} />
      <p role="status" className="min-h-6 text-amber-300">
        {refused && t.heist.rejected[refused.why](refused.film)}
      </p>
      {refused?.why === "choose" && (
        <div className="-mt-2 flex flex-wrap justify-center gap-2">
          {refused.choices.map((f) => (
            <button
              key={f.id}
              disabled={sending || up}
              onClick={() => answer([f])}
              className="btn-glass"
            >
              {(locale === "sk" && f.titleSk) || f.title} · {f.year}
            </button>
          ))}
        </div>
      )}
      {percent > 0 && (
        <button
          onClick={() => onMove({ action: "escape" })}
          className="btn-glass"
        >
          {t.heist.run(percent)}
        </button>
      )}
    </section>
  );
}

/** The film and its money; once it's counted: go on, run, or the end. */
function AfterAnswer({
  state,
  seconds,
  text,
  onMove,
  onCounted,
  onResult,
}: {
  state: HeistState;
  /** how long the run and the counting take */
  seconds: number;
  text: string;
  onMove: (move: HeistAction) => Promise<Refusal | undefined>;
  onCounted: (state: HeistState) => void;
  onResult: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { film, rank } = state.answers.at(-1)!;
  const level = rank && rankLevel(rank.place, rank.of);
  const [counted, setCounted] = useState(!film);
  const over = state.phase !== "decision";
  const next = state.answers.length + 1;
  const percent = percentOf(state.total, state.vault);

  // the money is counted (with sound); then the room learns how it went
  useEffect(() => {
    if (!film) return;
    const stop = sound.play("count", { seconds });
    const timer = setTimeout(
      () => {
        setCounted(true);
        onCounted(state);
      },
      seconds * 1000 + 200,
    );
    return () => {
      stop();
      clearTimeout(timer);
    };
    // once per answer: `state` changes with it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film]);

  return (
    <section className="flex flex-col items-center gap-6 rounded-3xl border border-white/10 bg-black/45 p-5 text-center shadow-2xl backdrop-blur-md sm:p-7">
      <p className="text-white/60">{text}</p>
      {film ? (
        <div className="flex items-center gap-5 text-left">
          <FilmPoster film={film} className="w-24 sm:w-28" />
          <div>
            <p className="font-display text-2xl font-bold leading-tight">
              {(locale === "sk" && film.titleSk) || film.title}
            </p>
            <p className="text-white/50">{film.year}</p>
            <p className="font-display mt-2 text-2xl font-extrabold tabular-nums text-emerald-300">
              + {t.money(film.revenue)}
            </p>
          </div>
        </div>
      ) : (
        <p className="font-display text-2xl font-bold">{t.heist.timeUp}</p>
      )}
      {rank && level !== null && (
        <motion.div
          className="-my-2 flex flex-col items-center gap-1"
          initial={{ opacity: 0, scale: 2.2, rotate: -14 }}
          animate={
            counted
              ? { opacity: 1, scale: 1, rotate: -4 }
              : { opacity: 0, scale: 2.2, rotate: -14 }
          }
          transition={{ type: "spring", stiffness: 380, damping: 18 }}
        >
          <span
            className={`font-display rounded-lg border-[3px] px-4 py-1 text-2xl font-black tracking-wide uppercase sm:text-3xl ${
              level === 6
                ? "border-amber-300 text-amber-300 shadow-[0_0_30px_rgba(252,211,77,0.45)]"
                : level >= 4
                  ? "border-emerald-300 text-emerald-300"
                  : level >= 2
                    ? "border-sky-300 text-sky-300"
                    : "border-white/50 text-white/70"
            }`}
          >
            {t.heist.ranks[level]}
          </span>
          <span className="text-sm text-white/55">
            {t.heist.rankOf(rank.place, rank.of)}
          </span>
        </motion.div>
      )}
      <div
        className={`flex w-full flex-col items-center gap-4 transition-opacity duration-300 ${counted ? "" : "invisible opacity-0"}`}
      >
        {over ? (
          <>
            {state.phase === "caught" && (
              <p
                role="alert"
                className="font-display text-3xl font-extrabold text-red-400"
              >
                {t.heist.caught}
              </p>
            )}
            <button onClick={onResult} className="btn-primary px-10">
              {t.round.results}
            </button>
          </>
        ) : (
          <>
            {next === state.questionCount && percent > 0 && (
              <p className="text-lg font-semibold">{t.heist.lastOne}</p>
            )}
            <div className="flex w-full flex-col items-center justify-center gap-3 sm:flex-row">
              <button
                onClick={() => onMove({ action: "next" })}
                className="btn-primary px-10"
              >
                {t.heist.next(next)}
              </button>
              {percent > 0 && (
                <button
                  onClick={() => onMove({ action: "escape" })}
                  className="btn-ghost px-8"
                >
                  {t.heist.run(percent)}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/** Seconds left, counted from when the question appeared. */
function useCountdown(seconds: number): number {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const end = performance.now() + seconds * 1000;
    const timer = setInterval(
      () => setLeft(Math.max(0, (end - performance.now()) / 1000)),
      200,
    );
    return () => clearInterval(timer);
  }, [seconds]);
  return left;
}
