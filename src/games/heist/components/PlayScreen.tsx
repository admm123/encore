"use client";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { QUESTION_SECONDS } from "../config";
import { questionText } from "../lib/catalog";
import { percentOf } from "../lib/percent";
import type { Suggestion } from "../lib/search";
import type { HeistAction, HeistState, Rejection } from "../types";
import { FilmInput } from "./FilmInput";
import { FilmPoster } from "./FilmPoster";
import { COUNT_SECONDS, VaultMeter } from "./VaultMeter";

export function PlayScreen({
  state,
  error,
  onMove,
  onResult,
  onHome,
}: {
  state: HeistState;
  error: string | null;
  onMove: (move: HeistAction) => Promise<Rejection | undefined>;
  onResult: () => void;
  onHome: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const { phase, question, answers, total, vault } = state;
  const open = phase === "question" && question;
  const last = answers.at(-1);
  const before = open ? total : total - (last?.film?.revenue ?? 0);
  const number = open ? answers.length + 1 : answers.length;

  return (
    <motion.main
      className="relative z-10 mx-auto flex max-w-2xl flex-col gap-4 px-4 py-4 sm:gap-6 sm:px-6 sm:py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* phones: while typing, the keyboard needs the room; one line says the same */}
      {open && (
        <p className="flex justify-between text-sm tabular-nums text-white/70 sm:hidden">
          <span>
            {number}/{state.questionCount}
          </span>
          <span>
            {t.heist.inBag}: {t.money(total)} ·{" "}
            <strong className="text-emerald-300">
              {t.heist.left(t.money(vault - total))}
            </strong>
          </span>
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
        <span className="text-sm text-white/60">
          {t.heist.question(number, state.questionCount)}
        </span>
      </header>

      <div className={open ? "max-sm:hidden" : ""}>
        <VaultMeter
          key={`meter-${answers.length}`}
          from={before}
          total={total}
          vault={vault}
        />
      </div>

      {open ? (
        <OpenQuestion
          key={`open-${answers.length}`}
          text={questionText(question, locale)}
          number={number}
          secondsLeft={state.secondsLeft}
          percent={percentOf(total, vault)}
          onMove={onMove}
        />
      ) : (
        last && (
          <AfterAnswer
            key={`after-${answers.length}`}
            state={state}
            text={questionText(last.question, locale)}
            onMove={onMove}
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
  onMove: (move: HeistAction) => Promise<Rejection | undefined>;
}) {
  const t = useT();
  const locale = useLocale();
  const left = useCountdown(secondsLeft);
  const [refused, setRefused] = useState<{
    film: string;
    why: Rejection;
  } | null>(null);
  const [sending, setSending] = useState(false);
  const up = left <= 0;

  // keeps trying until the server agrees that the time is over
  useEffect(() => {
    if (!up) return;
    const send = () => void onMove({ action: "timeout", number });
    send();
    const again = setInterval(send, 1500);
    return () => clearInterval(again);
  }, [up, number, onMove]);

  const answer = async (film: Suggestion) => {
    setSending(true);
    setRefused(null);
    const why = await onMove({ action: "answer", number, filmId: film.id });
    if (why)
      setRefused({
        film: (locale === "sk" && film.titleSk) || film.title,
        why,
      });
    setSending(false);
  };

  return (
    <section className="flex flex-col items-center gap-3 text-center sm:gap-5">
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
  text,
  onMove,
  onResult,
}: {
  state: HeistState;
  text: string;
  onMove: (move: HeistAction) => Promise<Rejection | undefined>;
  onResult: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const film = state.answers.at(-1)!.film;
  const [counted, setCounted] = useState(!film);
  const over = state.phase !== "decision";
  const next = state.answers.length + 1;
  const percent = percentOf(state.total, state.vault);

  useEffect(() => {
    if (!film) return;
    const timer = setTimeout(
      () => setCounted(true),
      COUNT_SECONDS * 1000 + 200,
    );
    return () => clearTimeout(timer);
  }, [film]);

  return (
    <section className="flex flex-col items-center gap-6 text-center">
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
