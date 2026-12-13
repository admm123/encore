"use client";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { ANSWER_SECONDS, FEEDBACK_MS } from "../config";
import { shuffled } from "../lib/questions";
import type { Question } from "../types";

export type Answer = { right: boolean; ms: number; answered: boolean };

const flagSrc = (code: string) => `/images/flags/${code.toLowerCase()}.webp`;

/**
 * One question with 4 choices (keys 1–4 work too) and a clock. After the answer the right one
 * lights up for a moment, then `onDone`.
 */
export function QuestionCard({
  question,
  color,
  onDone,
}: {
  question: Question;
  /** the answering player's colour */
  color: string;
  onDone: (answer: Answer) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const { order, right } = useMemo(() => shuffled(question), [question]);
  const text = question[locale];
  const started = useRef(performance.now());
  const [picked, setPicked] = useState<number | null | undefined>(undefined);
  const [left, setLeft] = useState(ANSWER_SECONDS);
  const done = useRef(onDone);
  done.current = onDone;

  const answer = (slot: number | null) => {
    if (picked !== undefined) return;
    const ms = performance.now() - started.current;
    setPicked(slot);
    setTimeout(
      () =>
        done.current({ right: slot === right, ms, answered: slot !== null }),
      FEEDBACK_MS,
    );
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;

  useEffect(() => {
    const id = setInterval(() => {
      const rest =
        ANSWER_SECONDS - (performance.now() - started.current) / 1000;
      setLeft(Math.max(0, rest));
      if (rest <= 0) answerRef.current(null);
    }, 100);
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answerRef.current(n - 1);
    };
    window.addEventListener("keydown", key);
    return () => {
      clearInterval(id);
      window.removeEventListener("keydown", key);
    };
  }, []);

  const over = picked !== undefined;
  const status = !over
    ? null
    : picked === null
      ? t.timeUp
      : picked === right
        ? t.right
        : t.wrong;

  return (
    <div className="w-full">
      <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full transition-[width] duration-100 ease-linear"
          style={{
            width: `${(over ? 0 : left / ANSWER_SECONDS) * 100}%`,
            backgroundColor: left < 4 ? "#f87171" : color,
          }}
        />
      </div>
      <div className="mt-1 text-right text-xs tabular-nums text-white/50">
        {over ? "" : t.timeLeft(Math.ceil(left))}
      </div>
      {question.flag && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={flagSrc(question.flag)}
          alt=""
          className="mx-auto mb-4 h-24 rounded-md shadow-lg ring-1 ring-white/20"
        />
      )}
      <h2 className="font-display text-balance text-center text-2xl font-bold sm:text-3xl">
        {text.q}
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {order.map((original, slot) => {
          const isRight = slot === right;
          const look = !over
            ? "border-white/15 bg-white/[0.06] hover:border-white/40 hover:bg-white/10"
            : isRight
              ? "border-emerald-400 bg-emerald-500/25"
              : slot === picked
                ? "border-red-400 bg-red-500/25"
                : "border-white/5 bg-white/[0.02] opacity-50";
          return (
            <motion.button
              key={slot}
              whileTap={over ? undefined : { scale: 0.97 }}
              disabled={over}
              onClick={() => answer(slot)}
              className={`flex min-h-16 items-center gap-3 rounded-2xl border px-4 py-3 text-left text-lg font-semibold transition ${look}`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sm text-white/60">
                {slot + 1}
              </span>
              {question.flags ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={flagSrc(question.flags[original])}
                  alt={`${slot + 1}`}
                  className="h-14 rounded ring-1 ring-white/20"
                />
              ) : (
                <span>{text.choices[original]}</span>
              )}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-4 h-6 text-center font-semibold" aria-live="polite">
        {status && (
          <span
            className={picked === right ? "text-emerald-300" : "text-red-300"}
          >
            {status}
            {picked !== right &&
              !question.flags &&
              ` · ${t.rightWas(text.choices[0])}`}
          </span>
        )}
      </div>
    </div>
  );
}
