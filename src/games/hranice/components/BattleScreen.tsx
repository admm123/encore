"use client";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { BATTLE_ROUNDS } from "../config";
import { TERRITORY } from "../lib/map";
import { battleLevel, pickQuestion } from "../lib/questions";
import type { HranicePlayer, Question } from "../types";
import { Loading, Panel, PlayerName, Token } from "./Panel";
import { QuestionCard, type Answer } from "./QuestionCard";
import { INK } from "./theme";
import { usePool } from "./usePool";

type Round = { a: Question; d: Question; aAns?: Answer; dAns?: Answer };
type Step = "readyA" | "askA" | "readyD" | "askD" | "summary";
type Side = "A" | "D" | null;

/** Right beats wrong; both right: the faster one (exactly as fast: the defender). */
function winnerOf(r: Round): Side {
  if (!r.aAns || !r.dAns) return null;
  if (r.aAns.right && !r.dAns.right) return "A";
  if (r.dAns.right && !r.aAns.right) return "D";
  if (r.aAns.right && r.dAns.right) return r.aAns.ms < r.dAns.ms ? "A" : "D";
  return null;
}

/** a round's shield: empty, or in the colour of whoever won it */
function Shield({ color, current }: { color?: string; current: boolean }) {
  return (
    <motion.svg
      viewBox="-14 -16 28 32"
      className="h-10 w-9"
      animate={
        color
          ? { scale: [1.5, 1], rotate: [-15, 0] }
          : { scale: current ? 1.1 : 1 }
      }
      transition={{ type: "spring", stiffness: 400, damping: 12 }}
      aria-hidden
    >
      <path
        d="M0 -14L12 -10V0C12 8 6 12 0 15C-6 12 -12 8 -12 0V-10Z"
        fill={color ?? (current ? "#fff" : "#e8dcc0")}
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
        strokeDasharray={current && !color ? "4 3" : undefined}
      />
    </motion.svg>
  );
}

/**
 * A battle over a territory: 3 rounds. In each round the attacker answers a question, then the
 * defender answers a different one of the same level. More rounds won takes it; a draw: the
 * defender keeps it.
 */
export function BattleScreen({
  code,
  attacker,
  defender,
  asked,
  onDone,
}: {
  code: string;
  attacker: HranicePlayer;
  defender: HranicePlayer;
  asked: string[];
  onDone: (attackerWon: boolean, questionIds: string[]) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const { pool, failed, retry } = usePool(code);
  const initial = useMemo(() => {
    if (!pool) return null;
    const used = new Set(asked);
    const items = new Set<string>();
    const take = (level: Question["level"]) => {
      const q = pickQuestion(pool, level, used, items);
      used.add(q.id);
      items.add(q.item);
      return q;
    };
    return Array.from({ length: BATTLE_ROUNDS }, (_, i) => {
      const level = battleLevel(i);
      return { a: take(level), d: take(level) };
    });
    // the questions are drawn once per battle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool]);
  const [answers, setAnswers] = useState<Pick<Round, "aAns" | "dAns">[]>([]);
  const [round, setRound] = useState(0);
  const [step, setStep] = useState<Step>("readyA");
  const [finished, setFinished] = useState(false);

  if (!initial)
    return (
      <Panel>
        <Loading failed={failed} retry={retry} />
      </Panel>
    );

  const rounds: Round[] = initial.map((r, i) => ({ ...r, ...answers[i] }));
  const decided = finished
    ? BATTLE_ROUNDS
    : round + (step === "summary" ? 1 : 0);
  const sides = rounds.map((r, i) => (i < decided ? winnerOf(r) : undefined));
  const score = {
    A: sides.filter((s) => s === "A").length,
    D: sides.filter((s) => s === "D").length,
  };
  const current = rounds[round];
  const answering = step === "readyA" || step === "askA" ? attacker : defender;
  const record = (side: "aAns" | "dAns", a: Answer) =>
    setAnswers((list) => {
      const next = [...list];
      next[round] = { ...next[round], [side]: a };
      return next;
    });
  const attackerWon = score.A > score.D;
  const fighter = (
    p: HranicePlayer,
    label: string,
    n: number,
    align: "left" | "right",
  ) => (
    <div
      className={`flex flex-col items-center gap-1 ${align === "left" ? "sm:items-start" : "sm:items-end"}`}
    >
      <span className="text-xs font-bold uppercase tracking-widest opacity-60">
        {label}
      </span>
      <div
        className={`flex items-center gap-2 ${align === "right" ? "flex-row-reverse" : ""}`}
      >
        <Token name={p.name} color={p.color} size={48} />
        <span className="font-display text-xl font-bold">{p.name}</span>
      </div>
      <motion.span
        key={n}
        initial={{ scale: 1.8 }}
        animate={{ scale: 1 }}
        className="font-display text-4xl font-bold"
      >
        {n}
      </motion.span>
    </div>
  );

  return (
    <Panel>
      {/* who fights whom, over what, and the rounds so far */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        {fighter(attacker, t.attacker, score.A, "left")}
        <div className="flex flex-col items-center gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/flags/${code.toLowerCase()}.webp`}
            alt=""
            className="h-12 rotate-2 rounded border-[3px]"
            style={{ borderColor: INK, boxShadow: `0 4px 0 ${INK}` }}
          />
          <span
            className="-rotate-6 rounded-xl border-[3px] bg-red-500 px-3 font-display text-2xl font-bold text-white"
            style={{ borderColor: INK }}
          >
            VS
          </span>
        </div>
        {fighter(defender, t.defender, score.D, "right")}
      </div>
      <p className="mt-2 text-center font-display text-lg font-bold">
        {t.battleTitle(TERRITORY.get(code)!.name[locale])}
      </p>
      <div className="mt-1 flex justify-center gap-2">
        {rounds.map((_, i) => (
          <Shield
            key={i}
            current={!finished && i === round}
            color={
              sides[i] === "A"
                ? attacker.color
                : sides[i] === "D"
                  ? defender.color
                  : sides[i] === null
                    ? "#b8b0a0"
                    : undefined
            }
          />
        ))}
      </div>

      <div
        className="mt-4 min-h-72 border-t-[3px] border-dashed pt-4"
        style={{ borderColor: `${INK}40` }}
      >
        {finished ? (
          <motion.div
            initial={{ scale: 0.3, rotate: -10 }}
            animate={{ scale: 1, rotate: -2 }}
            transition={{ type: "spring", stiffness: 300, damping: 12 }}
            className="flex flex-col items-center gap-6 py-6 text-center"
          >
            <p
              className="rounded-2xl border-4 px-6 py-3 font-display text-3xl font-bold sm:text-4xl"
              style={{
                borderColor: INK,
                backgroundColor: attackerWon
                  ? attacker.color
                  : score.D > score.A
                    ? defender.color
                    : "#fff",
                boxShadow: `0 6px 0 ${INK}`,
              }}
            >
              {attackerWon
                ? t.battleWonBy(attacker.name)
                : score.D > score.A
                  ? t.battleWonBy(defender.name)
                  : t.battleDraw}
            </p>
            <button
              autoFocus
              onClick={() =>
                onDone(
                  attackerWon,
                  rounds.flatMap((r) => [r.a.id, r.d.id]),
                )
              }
              className="hr-btn rounded-full bg-white px-8 py-3 font-display text-lg font-bold"
            >
              {t.continue}
            </button>
          </motion.div>
        ) : step === "readyA" || step === "readyD" ? (
          <motion.div
            key={`${round}${step}`}
            initial={{ x: step === "readyA" ? -60 : 60, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="flex flex-col items-center gap-5 py-6 text-center"
          >
            <p className="text-sm font-bold uppercase tracking-widest opacity-60">
              {t.round(round + 1, BATTLE_ROUNDS)}
            </p>
            <div className="flex items-center gap-3">
              <Token name={answering.name} color={answering.color} size={56} />
              <p className="font-display text-3xl font-bold sm:text-4xl">
                {t.questionFor(answering.name)}
              </p>
            </div>
            <button
              autoFocus
              onClick={() => setStep(step === "readyA" ? "askA" : "askD")}
              className="hr-btn rounded-full px-8 py-3 font-display text-xl font-bold"
              style={{ backgroundColor: answering.color }}
            >
              {t.ready}
            </button>
            <p className="max-w-md text-sm opacity-70">
              {t.readyNote} {t.otherLooks}
            </p>
          </motion.div>
        ) : step === "askA" || step === "askD" ? (
          <QuestionCard
            key={`${round}${step}`}
            question={step === "askA" ? current.a : current.d}
            color={answering.color}
            onDone={(a) => {
              record(step === "askA" ? "aAns" : "dAns", a);
              setStep(step === "askA" ? "readyD" : "summary");
            }}
          />
        ) : (
          <Summary
            round={current}
            side={winnerOf(current)}
            attacker={attacker}
            defender={defender}
            last={round === BATTLE_ROUNDS - 1}
            onNext={() => {
              if (round === BATTLE_ROUNDS - 1) setFinished(true);
              else {
                setRound(round + 1);
                setStep("readyA");
              }
            }}
          />
        )}
      </div>
    </Panel>
  );
}

function Summary({
  round,
  side,
  attacker,
  defender,
  last,
  onNext,
}: {
  round: Round;
  side: Side;
  attacker: HranicePlayer;
  defender: HranicePlayer;
  last: boolean;
  onNext: () => void;
}) {
  const t = useT().hranice;
  const line = (p: HranicePlayer, a: Answer | undefined, i: number) => (
    <motion.div
      initial={{ x: i ? 40 : -40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ delay: i * 0.12 }}
      className="flex items-center justify-between gap-3 rounded-2xl border-[3px] bg-white px-4 py-3"
      style={{ borderColor: INK }}
    >
      <PlayerName name={p.name} color={p.color} />
      <span
        className={`rounded-full border-2 px-3 py-0.5 font-display font-bold tabular-nums ${a?.right ? "bg-emerald-300" : "bg-red-300"}`}
        style={{ borderColor: INK }}
      >
        {a?.right ? "✓" : "✗"}{" "}
        {a?.answered ? t.seconds(a.ms / 1000) : t.noAnswer}
      </span>
    </motion.div>
  );
  const bothRight = round.aAns?.right && round.dAns?.right;
  const winner = side === "A" ? attacker : side === "D" ? defender : null;
  return (
    <div className="flex flex-col gap-3 py-2">
      {line(attacker, round.aAns, 0)}
      {line(defender, round.dAns, 1)}
      <motion.p
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, rotate: -2 }}
        transition={{ delay: 0.3, type: "spring", stiffness: 400, damping: 12 }}
        className="mx-auto mt-3 rounded-2xl border-[3px] px-5 py-2 text-center font-display text-2xl font-bold"
        style={{ borderColor: INK, backgroundColor: winner?.color ?? "#fff" }}
      >
        {winner ? t.roundWonBy(winner.name) : t.roundNobody}
      </motion.p>
      {bothRight && (
        <p className="text-center text-sm opacity-70">{t.roundFaster}</p>
      )}
      <button
        autoFocus
        onClick={onNext}
        className="hr-btn mx-auto mt-2 rounded-full bg-white px-8 py-3 font-display text-lg font-bold"
      >
        {last ? t.toResult : t.nextRound}
      </button>
    </div>
  );
}
