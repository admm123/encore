"use client";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { FEEDBACK_MS } from "../config";
import { judge, readTyped, type Typed } from "../lib/typed";
import type { Question, TypedAnswer } from "../types";
import type { Answer } from "./QuestionCard";
import { sfx } from "../lib/sound";
import { Context } from "./Context";
import { INK } from "./theme";

/**
 * A question answered by typing: a country, a capital or a year. Enter answers. A typing error gets
 * "Did you mean …? Enter = yes" first; a name we don't know asks to check the spelling. No clock.
 */
export function TypedCard({
  question,
  color,
  onDone,
}: {
  question: Question & { typed: TypedAnswer };
  color: string;
  onDone: (answer: Answer) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const text = question[locale];
  const answer = question.typed;
  const input = useRef<HTMLInputElement>(null);
  const started = useRef(performance.now());
  const [typed, setTyped] = useState("");
  /** what Enter found for the text `for`; shown while the text stays the same */
  const [hint, setHint] = useState<{ for: string; read: Typed } | null>(null);
  const [result, setResult] = useState<{
    right: boolean;
    close: boolean;
  } | null>(null);
  const shown = hint?.for === typed ? hint.read : null;

  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);

  const finish = (read: Typed | null) => {
    if (result) return;
    const ms = performance.now() - started.current;
    const verdict = read ? judge(answer, read) : { right: false, close: false };
    setResult(verdict);
    sfx(verdict.right ? "right" : "wrong");
    setTimeout(
      () => onDone({ right: verdict.right, ms, answered: !!read }),
      FEEDBACK_MS + 600,
    );
  };
  const enter = () => {
    if (result || !typed.trim()) return;
    if (shown?.kind === "guess")
      return finish({ kind: "found", code: shown.code });
    const read = readTyped(answer, typed);
    if (read.kind === "found" || read.kind === "year") finish(read);
    else setHint({ for: typed, read });
  };

  const placeholder =
    answer.kind === "year"
      ? t.typeYear
      : answer.kind === "capital"
        ? t.typeCapital
        : t.typeCountry;
  const message =
    shown?.kind === "guess"
      ? t.didYouMean(shown.name)
      : shown?.kind === "none"
        ? answer.kind === "year"
          ? t.notAYear
          : answer.kind === "capital"
            ? t.unknownCapital
            : t.unknownCountry
        : answer.kind === "year" && answer.tol > 0
          ? t.yearTolerance(answer.tol)
          : "";
  const rightText = text.choices[0];

  return (
    <div className="w-full">
      {question.flag && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/images/flags/${question.flag.toLowerCase()}.webp`}
          alt=""
          className="mx-auto mb-2 h-24 -rotate-2 rounded-lg border-4"
          style={{ borderColor: INK, boxShadow: `0 5px 0 ${INK}` }}
        />
      )}
      {question.context && <Context text={question.context[locale]} />}
      <h2 className="mt-3 text-balance text-center font-display text-2xl font-bold sm:text-3xl">
        {text.q}
      </h2>
      <form
        className="mx-auto mt-6 flex max-w-lg flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          enter();
        }}
      >
        <input
          ref={input}
          value={typed}
          disabled={!!result}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === "Escape" && setHint(null)}
          placeholder={placeholder}
          aria-label={placeholder}
          aria-describedby="hr-typed-hint"
          inputMode={answer.kind === "year" ? "numeric" : "text"}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={answer.kind === "year" ? 4 : 60}
          className="min-w-0 flex-1 rounded-2xl border-[3px] bg-white px-4 py-3 text-center font-display text-2xl font-bold outline-none placeholder:font-semibold placeholder:text-[#1c2541]/30 focus:ring-4"
          style={{ borderColor: INK, ["--tw-ring-color" as string]: color }}
        />
        <button
          type="submit"
          disabled={!!result}
          className="hr-btn rounded-2xl px-6 py-3 font-display text-xl font-bold"
          style={{ backgroundColor: color }}
        >
          {t.answer}
        </button>
      </form>
      <p
        id="hr-typed-hint"
        aria-live="polite"
        className="mt-2 min-h-6 text-center text-sm font-semibold"
      >
        {!result &&
          (shown?.kind === "guess" ? (
            <button
              type="button"
              onClick={enter}
              className="underline decoration-2 underline-offset-2"
            >
              {message}
            </button>
          ) : (
            <span className={shown ? "text-red-600" : "opacity-60"}>
              {message}
            </span>
          ))}
      </p>
      {!result && (
        <div className="mt-1 text-center">
          <button
            type="button"
            onClick={() => finish(null)}
            className="text-sm font-semibold underline opacity-60 hover:opacity-100"
          >
            {t.dontKnow}
          </button>
        </div>
      )}
      <div className="mt-3 min-h-10 text-center" aria-live="polite">
        {result && (
          <motion.p
            initial={{ scale: 0.4, rotate: -8, opacity: 0 }}
            animate={{ scale: 1, rotate: result.right ? -2 : 2, opacity: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 14 }}
            className={`font-display text-2xl font-bold ${result.right ? "text-emerald-600" : "text-red-600"}`}
          >
            {result.right && result.close
              ? t.closeEnough(rightText)
              : result.right
                ? t.right
                : t.wrong}
            {!result.right && (
              <span
                className="ml-2 text-base font-semibold"
                style={{ color: INK }}
              >
                {t.rightWas(rightText)}
              </span>
            )}
          </motion.p>
        )}
      </div>
    </div>
  );
}
