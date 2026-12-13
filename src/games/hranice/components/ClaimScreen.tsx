"use client";
import { useMemo } from "react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import { claimLevel, pickQuestion } from "../lib/questions";
import type { HranicePlayer } from "../types";
import { Loading, Panel, PlayerName } from "./Panel";
import { QuestionCard } from "./QuestionCard";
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
    () => pool && pickQuestion(pool, claimLevel(), new Set(asked), new Set()),
    // one question per visit: not again when `asked` changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pool],
  );
  return (
    <Panel>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-bold text-white/80">
          {t.claimTitle(TERRITORY.get(code)!.name[locale])}
        </h2>
        <PlayerName name={player.name} color={player.color} />
      </div>
      {question ? (
        <QuestionCard
          question={question}
          color={player.color}
          onDone={(a) => onDone(a.right, question.id)}
        />
      ) : (
        <Loading failed={failed} retry={retry} />
      )}
    </Panel>
  );
}
