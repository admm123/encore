"use client";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { CAPITAL_TOWERS } from "../config";
import { territoriesOf } from "../lib/rules";
import { isOff, onSoundChange, setOff } from "../lib/sound";
import type { GameState } from "../types";
import { Token } from "./Panel";
import { INK } from "./theme";

/** a capital's towers as little turrets: standing or broken */
function Towers({ left, color }: { left: number; color: string }) {
  return (
    <span className="flex gap-0.5" aria-hidden>
      {Array.from({ length: CAPITAL_TOWERS }, (_, i) => (
        <svg key={i} viewBox="0 0 10 14" className="h-4 w-3">
          <path
            d={
              i < left
                ? "M1 13V1h2.7v2h2.6V1H9v12z"
                : "M1 13V7l2 -1.5l2 2l2 -2.5l2 1.5v6.5z"
            }
            fill={i < left ? color : "#9aa0ad"}
            stroke={INK}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </span>
  );
}

/** Whose turn it is and how everyone stands. */
export function Sidebar({
  state,
  attacking,
  onNewGame,
}: {
  state: GameState;
  attacking: boolean;
  onNewGame: () => void;
}) {
  const t = useT().hranice;
  const player = state.players[state.turn];
  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-80 lg:overflow-y-auto lg:px-2 lg:pt-2 lg:pb-3">
      {state.phase !== "over" && (
        <motion.div
          key={`${state.turn}${state.phase}`}
          initial={{ rotate: -6, scale: 0.8 }}
          animate={{ rotate: -1.5, scale: 1 }}
          transition={{ type: "spring", stiffness: 350, damping: 15 }}
          className="hr-card rounded-[1.75rem] p-5"
          style={{ backgroundColor: player.color }}
        >
          <div className="flex items-center gap-3">
            <Token name={player.name} color="#fff6e0" size={44} />
            <p className="font-display text-2xl font-bold leading-tight">
              {state.phase === "capitals"
                ? t.pickCapital(player.name)
                : t.yourTurn(player.name)}
            </p>
          </div>
          <p className="mt-3 font-medium">
            {state.phase === "capitals"
              ? t.pickCapitalHint
              : attacking
                ? t.hintAttack
                : t.hintFree}
          </p>
        </motion.div>
      )}

      <ul className="space-y-3">
        {state.players.map((p, i) => {
          const mine = i === state.turn && state.phase !== "over";
          return (
            <motion.li
              key={p.id}
              layout
              className={`hr-card flex items-center justify-between gap-3 rounded-2xl px-4 py-3 ${p.out ? "opacity-50 grayscale" : ""}`}
              style={{
                boxShadow: mine
                  ? `0 8px 0 ${INK}, 0 0 0 4px ${p.color}`
                  : `0 8px 0 ${INK}`,
              }}
            >
              <span className="flex min-w-0 items-center gap-2 font-display text-lg font-bold">
                <Token name={p.name} color={p.color} size={32} />
                <span className={`truncate ${p.out ? "line-through" : ""}`}>
                  {p.name}
                </span>
              </span>
              <span className="flex shrink-0 flex-col items-end gap-1 text-sm font-semibold">
                {p.out ? (
                  t.out
                ) : (
                  <>
                    <motion.span
                      key={territoriesOf(state, i)}
                      initial={{ scale: 1.6 }}
                      animate={{ scale: 1 }}
                    >
                      {t.territories(territoriesOf(state, i))}
                    </motion.span>
                    {p.capital && state.towers[p.capital] !== undefined && (
                      <span aria-label={t.towers(state.towers[p.capital])}>
                        <Towers
                          left={state.towers[p.capital]}
                          color={p.color}
                        />
                      </span>
                    )}
                  </>
                )}
              </span>
            </motion.li>
          );
        })}
      </ul>
      <div className="flex flex-wrap gap-2 self-start">
        <button
          onClick={onNewGame}
          className="hr-btn rounded-full bg-white px-4 py-1.5 text-sm font-bold text-[#1c2541]"
        >
          {t.newGame}
        </button>
        <SoundSwitch channel="music" label={t.music} />
        <SoundSwitch channel="sfx" label={t.sounds} />
      </div>
      <p className="mt-auto text-[11px] text-white/40">{t.credits}</p>
    </aside>
  );
}

/** music or effects on/off (remembered in this browser) */
function SoundSwitch({
  channel,
  label,
}: {
  channel: "music" | "sfx";
  label: string;
}) {
  const off = useSyncExternalStore(
    onSoundChange,
    () => isOff(channel),
    () => false,
  );
  return (
    <button
      type="button"
      aria-pressed={!off}
      onClick={() => setOff(channel, !off)}
      className="hr-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold"
      style={{
        backgroundColor: off ? "#ffffff99" : "#ffd166",
        color: INK,
      }}
    >
      <SoundIcon channel={channel} off={off} /> {label}
    </button>
  );
}

function SoundIcon({
  channel,
  off,
}: {
  channel: "music" | "sfx";
  off: boolean;
}) {
  return (
    <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
      {channel === "music" ? (
        <path
          d="M7 15V4l9-2v11"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
        />
      ) : (
        <path d="M3 8h3l5-4v12l-5-4H3z" fill="currentColor" />
      )}
      {channel === "music" ? (
        <>
          <circle cx={5} cy={15} r={2.5} fill="currentColor" />
          <circle cx={14} cy={13} r={2.5} fill="currentColor" />
        </>
      ) : (
        !off && (
          <path
            d="M14 7q2 3 0 6M16.5 5q3.5 5 0 10"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
          />
        )
      )}
      {off && (
        <path
          d="M2 2L18 18"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}
