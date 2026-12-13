"use client";
import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { FEEDBACK_MS } from "../config";
import { shuffled } from "../lib/questions";
import type { Question } from "../types";
import { sfx } from "../lib/sound";
import { Context } from "./Context";
import { INK } from "./theme";

export type Answer = { right: boolean; ms: number; answered: boolean };

const flagSrc = (code: string) => `/images/flags/${code.toLowerCase()}.webp`;

/**
 * One question with 4 choices (keys 1–4 work too). No clock to see: the time is only measured, for
 * a battle where both answer right. After the answer the right one lights up for a moment, then
 * `onDone`.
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
  const [picked, setPicked] = useState<number | undefined>(undefined);
  const done = useRef(onDone);
  done.current = onDone;

  const answer = (slot: number) => {
    if (picked !== undefined) return;
    const ms = performance.now() - started.current;
    setPicked(slot);
    sfx(slot === right ? "right" : "wrong");
    setTimeout(
      () => done.current({ right: slot === right, ms, answered: true }),
      FEEDBACK_MS,
    );
  };
  const answerRef = useRef(answer);
  answerRef.current = answer;

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= 4) answerRef.current(n - 1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);

  const over = picked !== undefined;
  const won = over && picked === right;
  const status = !over ? null : won ? t.right : t.wrong;

  return (
    <div className="w-full">
      {question.flag && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={flagSrc(question.flag)}
          alt=""
          className="mx-auto mb-2 h-24 -rotate-2 rounded-lg border-4"
          style={{ borderColor: INK, boxShadow: `0 5px 0 ${INK}` }}
        />
      )}
      {question.context && <Context text={question.context[locale]} />}
      <h2 className="mt-3 text-balance text-center font-display text-2xl font-bold sm:text-3xl">
        {text.q}
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {order.map((original, slot) => {
          const isRight = slot === right;
          const look = !over
            ? "bg-white"
            : isRight
              ? "bg-emerald-400"
              : slot === picked
                ? "bg-red-400"
                : "bg-white opacity-40";
          return (
            <motion.button
              key={slot}
              disabled={over}
              animate={
                over && isRight
                  ? { scale: [1, 1.08, 1] }
                  : over && slot === picked
                    ? { x: [0, -8, 8, -6, 6, 0] }
                    : undefined
              }
              transition={{ duration: 0.45 }}
              onClick={() => answer(slot)}
              className={`hr-btn flex min-h-16 items-center gap-3 rounded-2xl px-4 py-3 text-left text-lg font-semibold ${look}`}
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-[3px] font-display text-sm font-bold"
                style={{ borderColor: INK, backgroundColor: color }}
              >
                {slot + 1}
              </span>
              {question.flags ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={flagSrc(question.flags[original])}
                  alt={`${slot + 1}`}
                  className="h-14 rounded border-[3px]"
                  style={{ borderColor: INK }}
                />
              ) : (
                <span>{text.choices[original]}</span>
              )}
            </motion.button>
          );
        })}
      </div>
      <div className="mt-5 min-h-8 text-center" aria-live="polite">
        {status && (
          <motion.p
            initial={{ scale: 0.4, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: won ? -2 : 2, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
            className={`font-display text-2xl font-bold ${won ? "text-emerald-600" : "text-red-600"}`}
          >
            {status}
            {!won && !question.flags && (
              <span
                className="ml-2 text-base font-semibold"
                style={{ color: INK }}
              >
                {t.rightWas(text.choices[0])}
              </span>
            )}
          </motion.p>
        )}
      </div>
    </div>
  );
}
