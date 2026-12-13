"use client";
import { motion } from "motion/react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import type { GameEvent, GameState } from "../types";
import { Castle } from "./Castle";
import { Token } from "./Panel";
import { INK } from "./theme";

/**
 * What just happened, in a card in the middle: who took what, who held on, which capital was hit.
 * The game waits until it is closed (Continue or Enter), so everyone sees it.
 */
export function EventPopup({
  event,
  state,
  actor,
  onClose,
}: {
  event: GameEvent;
  state: GameState;
  /** who played the turn */
  actor: number;
  onClose: () => void;
}) {
  const h = useT().hranice;
  const t = h.events;
  const locale = useLocale();
  const name = (i: number) => state.players[i].name;
  const code = "country" in event ? event.country : null;
  const land = code ? TERRITORY.get(code)!.name[locale] : "";
  const good =
    event.kind === "claimed" ||
    event.kind === "conquered" ||
    event.kind === "capitalFell" ||
    event.kind === "towerHit";
  const who = state.players[event.kind === "defended" ? event.player : actor];
  const [title, line] =
    event.kind === "claimed"
      ? [t.claimed, t.claimedBy(name(event.player), land)]
      : event.kind === "claimFailed"
        ? [t.claimFailed, t.stillFree(land)]
        : event.kind === "conquered"
          ? [
              t.conquered,
              t.conqueredBy(name(event.player), land, name(event.from)),
            ]
          : event.kind === "defended"
            ? [t.defended, t.defendedBy(name(event.player), land)]
            : event.kind === "towerHit"
              ? [t.towerHit, t.towersLeft(land, event.left)]
              : event.kind === "capitalFell"
                ? [
                    t.capitalFell,
                    t.isOut(name(event.loser), name(event.player)),
                  ]
                : ["", t.skipped(name(event.player))];
  const next = state.phase === "play" ? state.players[state.turn] : null;
  const castle = event.kind === "towerHit" || event.kind === "capitalFell";

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b1020]/50 p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <motion.div
        role="dialog"
        aria-modal
        aria-labelledby="hr-popup-title"
        initial={{ scale: 0.3, rotate: -10, y: -80 }}
        animate={{ scale: 1, rotate: -1.5, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 380, damping: 15 }}
        className="hr-card flex w-full max-w-md flex-col items-center gap-4 rounded-[2rem] px-8 pb-8 pt-6 text-center"
      >
        <div className="flex items-center gap-3">
          <Token name={who.name} color={who.color} size={52} />
          {code && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/images/flags/${code.toLowerCase()}.webp`}
              alt=""
              className="h-12 rotate-3 rounded border-[3px]"
              style={{ borderColor: INK, boxShadow: `0 4px 0 ${INK}` }}
            />
          )}
          {castle && code && (
            <svg viewBox="-26 -44 52 62" className="h-14 w-12" aria-hidden>
              <Castle
                color={state.players[state.owner[code] ?? actor].color}
                towers={state.towers[code] ?? 0}
              />
            </svg>
          )}
        </div>
        {title && (
          <h2
            id="hr-popup-title"
            className="rounded-2xl border-4 px-5 py-1 font-display text-3xl font-bold sm:text-4xl"
            style={{
              borderColor: INK,
              backgroundColor: good ? who.color : "#fff",
              boxShadow: `0 5px 0 ${INK}`,
            }}
          >
            {title}
          </h2>
        )}
        <p className="font-display text-xl font-bold">{line}</p>
        {next && (
          <p className="text-sm font-semibold opacity-60">
            {t.nextTurn(next.name)}
          </p>
        )}
        <button
          autoFocus
          onClick={onClose}
          className="hr-btn rounded-full px-8 py-3 font-display text-lg font-bold"
          style={{ backgroundColor: next?.color ?? "#fff" }}
        >
          {h.continue}
        </button>
      </motion.div>
    </motion.div>
  );
}
