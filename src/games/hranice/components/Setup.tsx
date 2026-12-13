"use client";
import { useT } from "@/i18n/client";
import { MAX_NAME_LENGTH } from "@/games/shared/config";
import { makePlayer } from "@/games/shared/lib/players";
import type { Player } from "@/games/shared/types";
import { MAX_PLAYERS, MIN_PLAYERS } from "../config";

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
  const h = t.hranice;
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-8 px-4 py-10">
      <div className="text-center">
        <h1 className="font-display text-6xl font-extrabold tracking-tight sm:text-7xl">
          Hranice
          <span className="bg-gradient-to-r from-amber-300 to-orange-500 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-3 text-white/60">{h.tagline}</p>
      </div>
      {onResume && (
        <button
          onClick={onResume}
          className="rounded-full bg-white px-8 py-3 text-lg font-semibold text-black"
        >
          {h.resume}
        </button>
      )}
      <div className="grid w-full gap-6 md:grid-cols-[1.2fr_1fr]">
        <ol className="space-y-3 rounded-3xl border border-white/10 bg-white/[0.04] p-6 text-sm leading-relaxed text-white/75">
          {h.rules.map((rule, i) => (
            <li key={i} className="flex gap-3">
              <span className="font-display font-bold text-amber-300">
                {i + 1}
              </span>
              <span>{rule}</span>
            </li>
          ))}
        </ol>
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6">
          <h2 className="font-display text-lg font-bold">{h.players}</h2>
          <ul className="mt-3 space-y-2">
            {players.map((p, i) => (
              <li key={p.id} className="flex items-center gap-2">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold text-black"
                  style={{ backgroundColor: p.color }}
                >
                  {i + 1}
                </span>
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
                  className="min-w-0 flex-1 rounded-xl border border-white/10 bg-black/30 px-3 py-2 font-semibold outline-none placeholder:text-white/30 focus:border-white/40"
                />
                {players.length > MIN_PLAYERS && (
                  <button
                    onClick={() =>
                      onChange(players.filter((x) => x.id !== p.id))
                    }
                    aria-label={t.players.remove(i + 1)}
                    className="h-9 w-9 shrink-0 rounded-full text-white/40 hover:bg-white/10 hover:text-white"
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
              className="mt-3 w-full rounded-xl border border-dashed border-white/20 py-2 text-sm font-semibold text-white/60 hover:border-white/40 hover:text-white"
            >
              {t.players.add}
            </button>
          )}
          <p className="mt-3 text-xs text-white/50">{h.playersNote}</p>
          <button
            onClick={onStart}
            className="mt-5 w-full rounded-full bg-gradient-to-r from-amber-300 to-orange-500 py-3 text-lg font-bold text-black"
          >
            {onResume ? h.newGame : h.start}
          </button>
        </div>
      </div>
      <p className="text-center text-xs text-white/30">{h.credits}</p>
    </div>
  );
}
