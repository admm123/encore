"use client";
import { motion } from "motion/react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import type { GameEvent, GameState } from "../types";
import { INK } from "./theme";

/** What just happened: a ribbon that drops onto the map for a few seconds. */
export function EventBanner({
  event,
  state,
}: {
  event: GameEvent;
  state: GameState;
}) {
  const t = useT().hranice.events;
  const locale = useLocale();
  const name = (i: number) => state.players[i].name;
  const land =
    "country" in event ? TERRITORY.get(event.country)!.name[locale] : "";
  const color =
    event.kind === "claimFailed"
      ? "#fff6e0"
      : state.players[event.player].color;
  const big = event.kind === "capitalFell" || event.kind === "towerHit";
  const [title, detail] =
    event.kind === "claimed"
      ? [t.claimed, `${land} → ${name(event.player)}`]
      : event.kind === "claimFailed"
        ? [t.claimFailed, t.stillFree(land)]
        : event.kind === "conquered"
          ? [t.conquered, `${land} → ${name(event.player)}`]
          : event.kind === "defended"
            ? [t.defended, `${land} · ${name(event.player)}`]
            : event.kind === "towerHit"
              ? [t.towerHit, t.towersLeft(land, event.left)]
              : event.kind === "capitalFell"
                ? [
                    t.capitalFell,
                    t.isOut(name(event.loser), name(event.player)),
                  ]
                : ["", t.skipped(name(event.player))];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-6 z-30 flex justify-center">
      <motion.div
        role="status"
        initial={{ y: -120, rotate: -8, scale: 0.8 }}
        animate={{ y: 0, rotate: -2, scale: big ? 1.1 : 1 }}
        exit={{ y: -40, opacity: 0, scale: 0.9 }}
        transition={{ type: "spring", stiffness: 380, damping: 14 }}
        className="rounded-2xl border-4 px-7 py-3 text-center"
        style={{
          borderColor: INK,
          backgroundColor: color,
          color: INK,
          boxShadow: `0 6px 0 ${INK}`,
        }}
      >
        {title && <p className="font-display text-3xl font-bold">{title}</p>}
        <p className="font-semibold">{detail}</p>
      </motion.div>
    </div>
  );
}
