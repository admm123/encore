"use client";
import { motion } from "motion/react";
import { useLocale, useT } from "@/i18n/client";
import { MAX_NAME_LENGTH } from "@/games/shared/config";
import { makePlayer } from "@/games/shared/lib/players";
import type { Player } from "@/games/shared/types";
import { MAX_PLAYERS, MIN_PLAYERS } from "../config";
import { Castle } from "./Castle";
import { Token } from "./Panel";
import { INK } from "./theme";

/** Before the game: the rules and 2–4 players. */
export function Setup({
  players,
  onChange,
  onStart,
  onResume,
}: {
  players: Player[];
  onChange: (players: Player[]) => void;
  onStart: () => void;
  /** set when a game is waiting in this browser */
  onResume?: () => void;
}) {
  const t = useT();
  const locale = useLocale();
  const h = t.hranice;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 px-4 py-10">
      <div className="flex flex-col items-center text-center">
        <div className="flex items-end gap-1" aria-hidden>
          {["#fbbf24", "#f472b6", "#22d3ee"].map((c, i) => (
            <motion.svg
              key={c}
              viewBox="-24 -42 48 58"
              className={i === 1 ? "h-20 w-16" : "h-14 w-12"}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{
                delay: 0.1 * i,
                type: "spring",
                stiffness: 300,
                damping: 12,
              }}
            >
              <Castle color={c} towers={3} />
            </motion.svg>
          ))}
        </div>
        <motion.h1
          initial={{ scale: 0.6, rotate: -4 }}
          animate={{ scale: 1, rotate: -2 }}
          transition={{ type: "spring", stiffness: 260, damping: 10 }}
          className="font-display text-7xl font-bold tracking-tight text-[#fff6e0] sm:text-8xl"
          style={{ textShadow: "0 6px 0 #f97316, 0 10px 0 #7c2d12" }}
        >
          {locale === "sk" ? "Hranice" : "Borders"}
        </motion.h1>
        <p className="mt-4 text-lg font-medium text-white/80">{h.tagline}</p>
      </div>
      {onResume && (
        <button
          onClick={onResume}
          className="hr-btn rounded-full bg-amber-300 px-8 py-3 font-display text-xl font-bold text-[#1c2541]"
        >
          {h.resume}
        </button>
      )}
      <div className="grid w-full gap-6 md:grid-cols-[1.2fr_1fr]">
        <ol className="hr-card space-y-3 rounded-[2rem] p-6 leading-relaxed">
          {h.rules.map((rule, i) => (
            <li key={i} className="flex gap-3">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-[3px] bg-amber-300 text-sm font-bold"
                style={{ borderColor: INK }}
              >
                {i + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
        <div className="hr-card rounded-[2rem] p-6">
          <h2 className="font-display text-2xl font-bold">{h.players}</h2>
          <ul className="mt-3 space-y-3">
            {players.map((p, i) => (
              <li key={p.id} className="flex items-center gap-2">
                <Token name={p.name || `${i + 1}`} color={p.color} size={40} />
                <input
                  value={p.name}
                  onChange={(e) =>
                    onChange(
                      players.map((x) =>
                        x.id === p.id
                          ? {
                              ...x,
                              name: e.target.value.slice(0, MAX_NAME_LENGTH),
                            }
                          : x,
                      ),
                    )
                  }
                  placeholder={t.players.name(i + 1)}
                  maxLength={MAX_NAME_LENGTH}
                  aria-label={t.players.nickname(i + 1)}
                  className="min-w-0 flex-1 rounded-xl border-[3px] bg-white px-3 py-2 font-semibold outline-none placeholder:text-[#1c2541]/35 focus:ring-4 focus:ring-amber-300"
                  style={{ borderColor: INK }}
                />
                {players.length > MIN_PLAYERS && (
                  <button
                    onClick={() =>
                      onChange(players.filter((x) => x.id !== p.id))
                    }
                    aria-label={t.players.remove(i + 1)}
                    className="h-9 w-9 shrink-0 rounded-full font-bold opacity-50 hover:bg-[#1c2541]/10 hover:opacity-100"
                  >
                    ✕
                  </button>
                )}
              </li>
            ))}
          </ul>
          {players.length < MAX_PLAYERS && (
            <button
              onClick={() => {
                const used = new Set(players.map((p) => p.color));
                const seat =
                  [0, 1, 2, 3].find((i) => !used.has(makePlayer(i).color)) ??
                  players.length;
                onChange([...players, makePlayer(seat)]);
              }}
              className="mt-3 w-full rounded-xl border-[3px] border-dashed py-2 font-semibold opacity-60 hover:opacity-100"
              style={{ borderColor: INK }}
            >
              {t.players.add}
            </button>
          )}
          <p className="mt-3 text-sm opacity-60">{h.playersNote}</p>
          <button
            onClick={onStart}
            className="hr-btn mt-5 w-full rounded-full bg-orange-400 py-3 font-display text-xl font-bold"
          >
            {onResume ? h.newGame : h.start}
          </button>
        </div>
      </div>
      <p className="text-center text-xs text-white/40">{h.credits}</p>
    </div>
  );
}
