"use client";
import { useT } from "@/i18n/client";
import { CAPITAL_TOWERS } from "../config";
import { territoriesOf } from "../lib/rules";
import type { GameState } from "../types";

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
    <aside className="flex w-full flex-col gap-4 lg:w-80">
      {state.phase !== "over" && (
        <div
          className="rounded-3xl border p-5"
          style={{
            borderColor: player.color,
            boxShadow: `0 0 40px -12px ${player.color}`,
          }}
        >
          <p
            className="font-display text-2xl font-extrabold"
            style={{ color: player.color }}
          >
            {state.phase === "capitals"
              ? t.pickCapital(player.name)
              : t.yourTurn(player.name)}
          </p>
          <p className="mt-2 text-sm text-white/60">
            {state.phase === "capitals"
              ? t.pickCapitalHint
              : attacking
                ? t.hintAttack
                : t.hintFree}
          </p>
        </div>
      )}
      <ul className="space-y-2">
        {state.players.map((p, i) => (
          <li
            key={p.id}
            className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 ${i === state.turn && state.phase !== "over" ? "border-white/30 bg-white/[0.07]" : "border-white/5 bg-white/[0.03]"} ${p.out ? "opacity-40" : ""}`}
          >
            <span className="flex min-w-0 items-center gap-2 font-bold">
              <span
                className="h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span className="truncate">{p.name}</span>
            </span>
            <span className="shrink-0 text-right text-xs text-white/60">
              {p.out ? (
                t.out
              ) : (
                <>
                  {t.territories(territoriesOf(state, i))}
                  {p.capital && state.towers[p.capital] !== undefined && (
                    <span
                      className="block"
                      aria-label={t.towers(state.towers[p.capital])}
                    >
                      {"▮".repeat(state.towers[p.capital])}
                      <span className="opacity-30">
                        {"▮".repeat(CAPITAL_TOWERS - state.towers[p.capital])}
                      </span>
                    </span>
                  )}
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
      <button
        onClick={onNewGame}
        className="self-start text-sm text-white/40 hover:text-white"
      >
        {t.newGame}
      </button>
      <p className="mt-auto text-[11px] text-white/30">{t.credits}</p>
    </aside>
  );
}
