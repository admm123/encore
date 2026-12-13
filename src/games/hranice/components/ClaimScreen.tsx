"use client";
import { useMemo } from "react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import { TYPED_SHARE } from "../config";
import { claimLevel, pickQuestion } from "../lib/questions";
import type { HranicePlayer } from "../types";
import { Loading, Panel, PlayerName } from "./Panel";
import { QuestionCard } from "./QuestionCard";
import { TypedCard } from "./TypedCard";
import { INK } from "./theme";
import { usePool } from "./usePool";

/** A free territory: one question for the player on turn. */
export function ClaimScreen({
  code,
  player,
  asked,
  onDone,
}: {
  code: string;
  player: HranicePlayer;
  asked: string[];
  onDone: (right: boolean, questionId: string) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const { pool, failed, retry } = usePool(code);
  const question = useMemo(
    () => {
      if (!pool) return null;
      // half the time the answer is typed, if the question allows it
      const typed = Math.random() < TYPED_SHARE;
      const q = pickQuestion(pool, claimLevel(), new Set(asked), new Set(), {
        typed,
      });
      return { q, typed: typed && !!q.typed };
    },
    // one question per visit: not again when `asked` changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pool],
  );
  return (
    <Panel>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-3 font-display text-2xl font-bold">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/flags/${code.toLowerCase()}.webp`}
            alt=""
            className="h-8 rounded border-[3px]"
            style={{ borderColor: INK }}
          />
          {t.claimTitle(TERRITORY.get(code)!.name[locale])}
        </h2>
        <PlayerName name={player.name} color={player.color} />
      </div>
      {question?.typed && question.q.typed ? (
        <TypedCard
          question={{ ...question.q, typed: question.q.typed }}
          color={player.color}
          onDone={(a) => onDone(a.right, question.q.id)}
        />
      ) : question ? (
        <QuestionCard
          question={question.q}
          color={player.color}
          onDone={(a) => onDone(a.right, question.q.id)}
        />
      ) : (
        <Loading failed={failed} retry={retry} />
      )}
    </Panel>
  );
}
