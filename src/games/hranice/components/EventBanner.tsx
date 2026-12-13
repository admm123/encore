"use client";
import { motion } from "motion/react";
import { useLocale, useT } from "@/i18n/client";
import { TERRITORY } from "../lib/map";
import type { GameEvent, GameState } from "../types";

/** What just happened, over the map for a few seconds. */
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
  const color = state.players[event.player].color;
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
    <motion.div
      role="status"
      initial={{ opacity: 0, y: -16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10 }}
      className="pointer-events-none absolute left-1/2 top-4 z-30 -translate-x-1/2 rounded-2xl border bg-black/80 px-6 py-3 text-center backdrop-blur"
      style={{ borderColor: color }}
    >
      {title && (
        <p className="font-display text-2xl font-extrabold" style={{ color }}>
          {title}
        </p>
      )}
      <p className="text-sm text-white/80">{detail}</p>
    </motion.div>
  );
}
