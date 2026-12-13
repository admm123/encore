"use client";
import { useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { MAP_SIZE, OTHER_LAND, TERRITORIES, TERRITORY } from "../lib/map";
import type { GameState } from "../types";

const FREE = "#2b3242";

/**
 * Europe: every territory in its owner's colour, capitals with their towers. Territories in
 * `options` can be clicked (a white outline); `focus` is the one being fought over.
 */
export function MapView({
  state,
  options,
  focus,
  onPick,
}: {
  state: GameState;
  options: Set<string>;
  focus?: string | null;
  onPick?: (code: string) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const [hover, setHover] = useState<string | null>(null);
  const colorOf = (code: string) => {
    const o = state.owner[code];
    return o === null || o === undefined ? FREE : state.players[o].color;
  };
  const capitals = state.players
    .map((p, i) => ({ code: p.capital, player: i }))
    .filter(
      (c): c is { code: string; player: number } =>
        !!c.code && state.towers[c.code] !== undefined,
    );
  const hovered = hover ? TERRITORY.get(hover) : null;
  const owner = hover ? state.owner[hover] : null;

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${MAP_SIZE.width} ${MAP_SIZE.height}`}
        className="block h-auto max-h-[calc(100dvh-var(--nav-h)-2rem)] w-full rounded-3xl bg-[radial-gradient(ellipse_at_40%_40%,#12203a,#070b14)]"
        role="img"
        aria-label="Europe"
      >
        <path d={OTHER_LAND} fill="#161a22" />
        {TERRITORIES.map((tr) => {
          const can = options.has(tr.code);
          return (
            <path
              key={tr.code}
              data-code={tr.code}
              d={tr.d}
              fill={colorOf(tr.code)}
              fillOpacity={state.owner[tr.code] === null ? 1 : 0.88}
              stroke={can || focus === tr.code ? "#fff" : "#070b14"}
              strokeWidth={can ? 2 : focus === tr.code ? 3 : 1}
              strokeLinejoin="round"
              className={`transition-[fill,stroke] duration-500 ${can ? "cursor-pointer hover:brightness-125" : ""} ${hover === tr.code ? "brightness-125" : ""}`}
              onClick={() => can && onPick?.(tr.code)}
              onMouseEnter={() => setHover(tr.code)}
              onMouseLeave={() => setHover((h) => (h === tr.code ? null : h))}
            />
          );
        })}
        {/* tiny ones get a dot to click */}
        {TERRITORIES.filter((tr) => tr.small).map((tr) => (
          <circle
            key={tr.code}
            data-code={tr.code}
            cx={tr.label[0]}
            cy={tr.label[1]}
            r={8}
            fill={colorOf(tr.code)}
            stroke={options.has(tr.code) ? "#fff" : "#070b14"}
            strokeWidth={2}
            className={options.has(tr.code) ? "cursor-pointer" : ""}
            onClick={() => options.has(tr.code) && onPick?.(tr.code)}
            onMouseEnter={() => setHover(tr.code)}
            onMouseLeave={() => setHover((h) => (h === tr.code ? null : h))}
          />
        ))}
        {capitals.map(({ code, player }) => {
          const [x, y] = TERRITORY.get(code)!.label;
          const towers = state.towers[code];
          return (
            <g
              key={code}
              transform={`translate(${x} ${y})`}
              pointerEvents="none"
            >
              <circle
                r={15}
                fill="#0b0f18"
                stroke={state.players[player].color}
                strokeWidth={2.5}
              />
              {/* a little castle */}
              <path
                d="M-8 6V-4h3v3h3v-3h4v3h3v-3h3V6z"
                fill={state.players[player].color}
              />
              {Array.from({ length: towers }, (_, i) => (
                <rect
                  key={i}
                  x={-9 + i * 7}
                  y={18}
                  width={5}
                  height={5}
                  rx={1}
                  fill={state.players[player].color}
                />
              ))}
            </g>
          );
        })}
      </svg>
      {hovered && (
        <div className="pointer-events-none absolute left-4 top-4 rounded-xl bg-black/70 px-3 py-2 text-sm backdrop-blur">
          <div className="font-bold">{hovered.name[locale]}</div>
          <div className="text-white/60">
            {owner === null || owner === undefined
              ? t.free
              : t.ownedBy(state.players[owner].name)}
            {state.towers[hover!] !== undefined &&
              ` · ${t.capital} · ${t.towers(state.towers[hover!])}`}
          </div>
        </div>
      )}
    </div>
  );
}
