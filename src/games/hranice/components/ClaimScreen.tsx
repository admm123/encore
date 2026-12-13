"use client";
import { useMemo } from "react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import { claimLevel, pickQuestion } from "../lib/questions";
import type { HranicePlayer } from "../types";
import { Loading, Panel, PlayerName } from "./Panel";
import { QuestionCard } from "./QuestionCard";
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
    () => pool && pickQuestion(pool, claimLevel(), new Set(asked), new Set()),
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
