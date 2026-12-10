"use client";
import { AnimatePresence, motion } from "motion/react";
import { MAX_NAME_LENGTH, MAX_PLAYERS } from "../config";
import { makePlayer } from "../lib/players";
import type { Player } from "../types";

/**
 * "Who's playing?" — add, rename and remove players before the game starts.
 * `rules` is one sentence about scoring, shown under the list.
 */
export function PlayerSetup({
  players,
  onChange,
  rules,
  item = "song",
}: {
  players: Player[];
  onChange: (players: Player[]) => void;
  rules: string;
  /** what the players pick */
  item?: string;
}) {
  const rename = (id: string, name: string) =>
    onChange(
      players.map((p) =>
        p.id === id ? { ...p, name: name.slice(0, MAX_NAME_LENGTH) } : p,
      ),
    );
  const remove = (id: string) => onChange(players.filter((p) => p.id !== id));
  const add = () => {
    // give the new player a colour nobody else has
    const used = new Set(players.map((p) => p.color));
    let seat = players.length;
    for (let i = 0; i < MAX_PLAYERS; i++)
      if (!used.has(makePlayer(i).color)) {
        seat = i;
        break;
      }
    onChange([...players, makePlayer(seat)]);
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-4 text-left backdrop-blur-md">
      <div className="flex items-baseline justify-between px-1">
        <h3 className="font-display text-lg font-bold">Who&apos;s playing?</h3>
        <span className="text-xs text-white/40">
          {players.length} / {MAX_PLAYERS}
        </span>
      </div>
      <ul className="mt-3 space-y-2">
        <AnimatePresence initial={false}>
          {players.map((p, i) => (
            <motion.li
              key={p.id}
              layout
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex items-center gap-2"
            >
              <span
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-black"
                style={{ backgroundColor: p.color }}
              >
                {i + 1}
              </span>
              <input
                value={p.name}
                onChange={(e) => rename(p.id, e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" &&
                  players.length < MAX_PLAYERS &&
                  i === players.length - 1 &&
                  add()
                }
                placeholder={`Player ${i + 1}`}
                maxLength={MAX_NAME_LENGTH}
                aria-label={`Nickname of player ${i + 1}`}
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-semibold outline-none transition placeholder:text-white/30 focus:border-white/40"
              />
              {players.length > 1 && (
                <button
                  onClick={() => remove(p.id)}
                  aria-label={`Remove player ${i + 1}`}
                  className="h-9 w-9 shrink-0 rounded-full text-white/40 transition hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {players.length < MAX_PLAYERS && (
        <button
          onClick={add}
          className="mt-3 w-full rounded-xl border border-dashed border-white/20 py-2 text-sm font-semibold text-white/60 transition hover:border-white/40 hover:text-white"
        >
          + Add player
        </button>
      )}
      <p className="mt-3 px-1 text-xs leading-relaxed text-white/50">
        {players.length > 1
          ? `Players take turns picking a ${item} each round. `
          : "Playing alone? Add friends to compete. "}
        {rules}
      </p>
    </div>
  );
}
