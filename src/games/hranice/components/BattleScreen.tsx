"use client";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { BATTLE_ROUNDS } from "../config";
import { TERRITORY } from "../lib/map";
import { battleLevel, pickQuestion } from "../lib/questions";
import type { HranicePlayer, Question } from "../types";
import { Loading, Panel, PlayerName } from "./Panel";
import { QuestionCard, type Answer } from "./QuestionCard";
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
  const sides = rounds.map(winnerOf);
  const score = {
    A: sides
      .slice(0, finished ? undefined : round + (step === "summary" ? 1 : 0))
      .filter((s) => s === "A").length,
    D: 0,
  };
  score.D = sides
    .slice(0, finished ? undefined : round + (step === "summary" ? 1 : 0))
    .filter((s) => s === "D").length;
  const current = rounds[round];
  const answering = step === "readyA" || step === "askA" ? attacker : defender;
  const record = (side: "aAns" | "dAns", a: Answer) =>
    setAnswers((list) => {
      const next = [...list];
      next[round] = { ...next[round], [side]: a };
      return next;
    });
  const attackerWon = score.A > score.D;

  return (
    <Panel>
      {/* who fights whom, and the rounds so far */}
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-center text-xl font-bold text-white/80">
          {t.battleTitle(TERRITORY.get(code)!.name[locale])}
        </h2>
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
          <div className="text-left">
            <div className="text-xs uppercase tracking-widest text-white/40">
              {t.attacker}
            </div>
            <PlayerName name={attacker.name} color={attacker.color} />
          </div>
          <div className="font-display text-3xl font-extrabold tabular-nums">
            {score.A} : {score.D}
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-widest text-white/40">
              {t.defender}
            </div>
            <PlayerName name={defender.name} color={defender.color} />
          </div>
        </div>
        <div className="flex justify-center gap-2" aria-hidden>
          {rounds.map((_, i) => {
            const done =
              finished || i < round || (i === round && step === "summary");
            const side = done ? sides[i] : undefined;
            return (
              <span
                key={i}
                className="h-2.5 w-10 rounded-full"
                style={{
                  backgroundColor:
                    side === "A"
                      ? attacker.color
                      : side === "D"
                        ? defender.color
                        : done
                          ? "#ffffff40"
                          : i === round
                            ? "#ffffff30"
                            : "#ffffff10",
                }}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-6 min-h-72">
        {finished ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center gap-5 py-6 text-center"
          >
            <p
              className="font-display text-3xl font-extrabold"
              style={{ color: attackerWon ? attacker.color : defender.color }}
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
              className="rounded-full bg-white px-6 py-3 font-semibold text-black"
            >
              {t.continue}
            </button>
          </motion.div>
        ) : step === "readyA" || step === "readyD" ? (
          <div className="flex flex-col items-center gap-4 py-8 text-center">
            <p className="text-sm uppercase tracking-widest text-white/40">
              {t.round(round + 1, BATTLE_ROUNDS)}
            </p>
            <p
              className="font-display text-3xl font-extrabold"
              style={{ color: answering.color }}
            >
              {t.questionFor(answering.name)}
            </p>
            <button
              autoFocus
              onClick={() => setStep(step === "readyA" ? "askA" : "askD")}
              className="rounded-full px-6 py-3 font-semibold text-black"
              style={{ backgroundColor: answering.color }}
            >
              {t.ready}
            </button>
            <p className="text-sm text-white/50">
              {t.readyNote} {t.otherLooks}
            </p>
          </div>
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
            side={sides[round]}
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
  const line = (p: HranicePlayer, a?: Answer) => (
    <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.05] px-4 py-3">
      <PlayerName name={p.name} color={p.color} />
      <span
        className={`font-semibold tabular-nums ${a?.right ? "text-emerald-300" : "text-red-300"}`}
      >
        {a?.right ? "✓" : "✗"}{" "}
        {a?.answered ? t.seconds(a.ms / 1000) : t.noAnswer}
      </span>
    </div>
  );
  const bothRight = round.aAns?.right && round.dAns?.right;
  const winner = side === "A" ? attacker : side === "D" ? defender : null;
  return (
    <div className="flex flex-col gap-3 py-4">
      {line(attacker, round.aAns)}
      {line(defender, round.dAns)}
      <motion.p
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-3 text-center font-display text-2xl font-extrabold"
        style={{ color: winner?.color }}
      >
        {winner ? t.roundWonBy(winner.name) : t.roundNobody}
      </motion.p>
      {bothRight && (
        <p className="text-center text-sm text-white/50">{t.roundFaster}</p>
      )}
      <button
        autoFocus
        onClick={onNext}
        className="mx-auto mt-2 rounded-full bg-white px-6 py-3 font-semibold text-black"
      >
        {last ? t.toResult : t.nextRound}
      </button>
    </div>
  );
}
