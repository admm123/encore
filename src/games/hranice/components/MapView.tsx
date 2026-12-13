"use client";
import { motion } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { useLocale, useT } from "@/i18n/client";
import { MAP_SIZE, OTHER_LAND, TERRITORIES, TERRITORY } from "../lib/map";
import type { GameState } from "../types";
import { Castle } from "./Castle";
import { FREE, INK, OTHER, SEA, WAVE } from "./theme";

const flagSrc = (code: string) => `/images/flags/${code.toLowerCase()}.webp`;

/**
 * What just happened, played on the map: `fly`: a banner in the player's colour flies from their
 * land to the territory (and bounces back if it failed); `fill`: the territories in `changed` take
 * their new colour from the middle out (until then they keep `prev`); `done`: all as in the state.
 */
export type MapAnim = {
  key: string;
  stage: "fly" | "fill" | "done";
  from: [number, number] | null;
  to: string | null;
  success: boolean;
  color: string;
  prev: Record<string, number | null>;
  changed: string[];
};
export const FLY_MS = 1100;
export const FILL_MS = 1500;
/** how far the sea goes past the map's edges (map units) */
const SEA_PAD = 4000;
/** the land is drawn up to x 1030 and y 922: past that, east and south, it is all land */
const BEYOND = [
  { x: 1029, y: -SEA_PAD, width: SEA_PAD, height: 2 * SEA_PAD },
  { x: -SEA_PAD, y: 921, width: 2 * SEA_PAD, height: SEA_PAD },
];
/** room kept free on the right for the cards on wide screens, and around the map (px) */
const CARDS_PX = 368;
const GAP_PX = 16;

/** the part of the board to show so the map fits, centred in the space left of the cards */
function viewFor(w: number, h: number) {
  const { width: mw, height: mh } = MAP_SIZE;
  if (!w || !h) return `0 0 ${mw} ${mh}`;
  const right = w >= 1024 ? CARDS_PX : 0;
  // the full height: the map's top and bottom edges fall on the screen's
  const s = Math.min((w - right - 2 * GAP_PX) / mw, h / mh);
  const vw = w / s;
  const vh = h / s;
  const x = -((w - right) / s - mw) / 2;
  const y = -(vh - mh) / 2;
  return `${x} ${y} ${vw} ${vh}`;
}

function Flight({ anim }: { anim: MapAnim }) {
  const [x0, y0] = anim.from!;
  const [x1, y1] = TERRITORY.get(anim.to!)!.label;
  const top = Math.min(y0, y1) - 70;
  const near = [x0 + (x1 - x0) * 0.8, y0 + (y1 - y0) * 0.8];
  return (
    <motion.g
      pointerEvents="none"
      initial={{ x: x0, y: y0, scale: 0.4 }}
      animate={
        anim.success
          ? {
              x: [x0, (x0 + x1) / 2, x1],
              y: [y0, top, y1],
              scale: [0.6, 1.4, 1],
            }
          : {
              x: [x0, near[0], x0],
              y: [y0, top, y0],
              scale: [0.6, 1.3, 0.6],
              opacity: [1, 1, 0],
            }
      }
      transition={{ duration: FLY_MS / 1000, ease: "easeInOut" }}
    >
      <ellipse cy={4} rx={10} ry={3} fill={INK} opacity={0.3} />
      <path d="M0 2V-40" stroke={INK} strokeWidth={3} strokeLinecap="round" />
      <path
        d="M1 -40h24l-7 8l7 8h-24z"
        fill={anim.color}
        stroke={INK}
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
    </motion.g>
  );
}

/** a round badge over a territory you can choose: "?" for a free one, swords for a battle */
function Badge({
  at,
  battle,
  color,
}: {
  at: [number, number];
  battle: boolean;
  color: string;
}) {
  return (
    <g transform={`translate(${at[0]} ${at[1]})`} pointerEvents="none">
      <g className="hr-bob">
        <circle
          r={13}
          fill={battle ? "#ef4444" : "#fff"}
          stroke={INK}
          strokeWidth={2.5}
        />
        {battle ? (
          <g stroke={INK} strokeWidth={2.6} strokeLinecap="round">
            <path d="M-6 -6L6 6M6 -6L-6 6" />
            <path d="M-7 2l5 5M7 2l-5 5" stroke="#fff" strokeWidth={2} />
          </g>
        ) : (
          <text
            y={6}
            textAnchor="middle"
            fontSize={18}
            fontWeight={700}
            fill={color}
            stroke={INK}
            strokeWidth={0.8}
          >
            ?
          </text>
        )}
      </g>
    </g>
  );
}

/**
 * Europe as a cartoon board: every territory in its owner's colour, capitals as castles.
 * Territories in `options` can be clicked (marching outline and a badge); `focus` is the one
 * being fought over; `anim` shows what just happened: a banner flies over, the new colour spreads.
 */
export function MapView({
  state,
  options,
  focus,
  anim,
  onPick,
}: {
  state: GameState;
  options: Set<string>;
  focus?: string | null;
  anim?: MapAnim | null;
  onPick?: (code: string) => void;
}) {
  const t = useT().hranice;
  const locale = useLocale();
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(() => viewFor(0, 0));
  useLayoutEffect(() => {
    const el = box.current!;
    const fit = () => setView(viewFor(el.clientWidth, el.clientHeight));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [hover, setHover] = useState<{
    code: string;
    x: number;
    y: number;
  } | null>(null);
  const ownerColor = (o: number | null | undefined) =>
    o === null || o === undefined ? FREE : state.players[o].color;
  const colorOf = (code: string) =>
    ownerColor(
      anim && anim.stage !== "done" && anim.changed.includes(code)
        ? anim.prev[code]
        : state.owner[code],
    );
  const turnColor = state.players[state.turn]?.color ?? "#fff";
  const capitals = state.players
    .map((p, i) => ({ code: p.capital, player: i }))
    .filter(
      (c): c is { code: string; player: number } =>
        !!c.code && state.towers[c.code] !== undefined,
    );
  const hovered = hover ? TERRITORY.get(hover.code)! : null;
  const owner = hover ? state.owner[hover.code] : null;
  const lifted = hover && options.has(hover.code) ? hovered : null;

  const track = (code: string) => (e: React.MouseEvent) => {
    const r = box.current!.getBoundingClientRect();
    setHover({ code, x: e.clientX - r.left, y: e.clientY - r.top });
  };
  const leave = (code: string) => () =>
    setHover((h) => (h?.code === code ? null : h));
  const events = (code: string) => ({
    "data-code": code,
    onClick: () => options.has(code) && onPick?.(code),
    onMouseMove: track(code),
    onMouseLeave: leave(code),
    className: options.has(code) ? "cursor-pointer" : undefined,
  });

  return (
    <div ref={box} className="relative h-full w-full">
      <svg
        viewBox={view}
        className="block h-full w-full"
        style={{ backgroundColor: SEA }}
        role="img"
        aria-label="Europe"
      >
        <defs>
          <pattern
            id="hr-waves"
            width={90}
            height={46}
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M8 14q6 -6 12 0t12 0"
              fill="none"
              stroke={WAVE}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
            <path
              d="M53 37q6 -6 12 0t12 0"
              fill="none"
              stroke={WAVE}
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </pattern>
          <pattern
            id="hr-dots"
            width={14}
            height={14}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={3} cy={3} r={1.4} fill={INK} opacity={0.12} />
          </pattern>
        </defs>
        <rect
          x={-SEA_PAD}
          y={-SEA_PAD}
          width={MAP_SIZE.width + 2 * SEA_PAD}
          height={MAP_SIZE.height + 2 * SEA_PAD}
          fill="url(#hr-waves)"
        />
        {/* past the map's data, east and south, the land goes on (Asia, Africa): not in the game */}
        {BEYOND.map((r, i) => (
          <g key={i}>
            <rect {...r} fill={OTHER} />
            <rect {...r} fill="url(#hr-dots)" />
          </g>
        ))}
        <g>
          {/* the board's edge: all land again, lower and in ink */}
          <g transform="translate(0 6)" fill={INK}>
            <path d={OTHER_LAND} />
            {TERRITORIES.map((tr) => (
              <path key={tr.code} d={tr.d} />
            ))}
          </g>
          <path
            d={OTHER_LAND}
            fill={OTHER}
            stroke={INK}
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path d={OTHER_LAND} fill="url(#hr-dots)" pointerEvents="none" />

          {TERRITORIES.map((tr) => (
            <path
              key={tr.code}
              d={tr.d}
              fill={colorOf(tr.code)}
              stroke={INK}
              strokeWidth={2.5}
              strokeLinejoin="round"
              style={{ transition: "fill 600ms" }}
              {...events(tr.code)}
            />
          ))}
          {/* free land is a little grainy, like paper */}
          {TERRITORIES.filter((tr) => state.owner[tr.code] === null).map(
            (tr) => (
              <path
                key={tr.code}
                d={tr.d}
                fill="url(#hr-dots)"
                pointerEvents="none"
              />
            ),
          )}
        </g>

        {/* what you can choose: a light wash and an edge in the colour of the player on turn */}
        {TERRITORIES.filter((tr) => options.has(tr.code)).map((tr) => (
          <path
            key={tr.code}
            d={tr.d}
            fill={turnColor}
            fillOpacity={0.22}
            stroke={turnColor}
            strokeWidth={3.5}
            strokeLinejoin="round"
            pointerEvents="none"
          />
        ))}
        {focus && (
          <path
            d={TERRITORY.get(focus)!.d}
            fill="none"
            stroke="#fff"
            strokeWidth={6}
            strokeLinejoin="round"
            pointerEvents="none"
          />
        )}

        {/* the one under the mouse comes up off the board */}
        {lifted && (
          <g pointerEvents="none">
            <path d={lifted.d} transform="translate(0 6)" fill={INK} />
            <path
              d={lifted.d}
              transform="translate(0 -3)"
              fill={colorOf(lifted.code)}
              stroke={INK}
              strokeWidth={3}
              strokeLinejoin="round"
            />
            <path
              d={lifted.d}
              transform="translate(0 -3)"
              fill="#fff"
              opacity={0.25}
            />
          </g>
        )}

        {/* tiny ones get a dot to click */}
        {TERRITORIES.filter((tr) => tr.small).map((tr) => (
          <circle
            key={tr.code}
            cx={tr.label[0]}
            cy={tr.label[1]}
            r={9}
            fill={colorOf(tr.code)}
            stroke={options.has(tr.code) ? turnColor : INK}
            strokeWidth={3}
            {...events(tr.code)}
          />
        ))}

        {/* a territory changing hands: the new colour spreads from its middle */}
        {anim?.stage === "fill" &&
          anim.changed.map((code, i) => {
            const tr = TERRITORY.get(code)!;
            const id = `hr-grow-${anim.key}-${code}`;
            return (
              <g key={id} pointerEvents="none">
                <clipPath id={id}>
                  <motion.circle
                    cx={tr.label[0]}
                    cy={tr.label[1]}
                    initial={{ r: 0 }}
                    animate={{ r: 650 }}
                    transition={{
                      duration: 1.3,
                      delay: Math.min(0.6, i * 0.04),
                      ease: "easeIn",
                    }}
                  />
                </clipPath>
                <path
                  d={tr.d}
                  fill={ownerColor(state.owner[code])}
                  stroke={INK}
                  strokeWidth={2.5}
                  clipPath={`url(#${id})`}
                />
              </g>
            );
          })}
        {anim?.stage === "fill" && anim.to && (
          <motion.circle
            key={`ring-${anim.key}`}
            cx={TERRITORY.get(anim.to)!.label[0]}
            cy={TERRITORY.get(anim.to)!.label[1]}
            fill="none"
            stroke="#fff"
            strokeWidth={5}
            initial={{ r: 4, opacity: 1 }}
            animate={{ r: 110, opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            pointerEvents="none"
          />
        )}

        {TERRITORIES.filter(
          (tr) => options.has(tr.code) && state.phase === "play",
        ).map((tr) => (
          <Badge
            key={tr.code}
            at={tr.label}
            battle={state.owner[tr.code] !== null}
            color={turnColor}
          />
        ))}

        {capitals.map(({ code, player }) => {
          const [x, y] = TERRITORY.get(code)!.label;
          return (
            <motion.g
              key={code}
              pointerEvents="none"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 14 }}
              style={{ x, y }}
            >
              <circle
                cy={-6}
                r={27}
                fill="#fff6e0"
                stroke={INK}
                strokeWidth={3}
              />
              <circle
                cy={-6}
                r={21}
                fill="none"
                stroke={state.players[player].color}
                strokeWidth={3}
              />
              <g transform="translate(0 -4) scale(0.72)">
                <Castle
                  color={state.players[player].color}
                  towers={state.towers[code]}
                />
              </g>
            </motion.g>
          );
        })}

        {anim?.stage === "fly" && anim.from && anim.to && (
          <Flight anim={anim} />
        )}

        {/* a compass in the Atlantic, for the look */}
        <g transform="translate(70 830)" pointerEvents="none" opacity={0.85}>
          <circle r={30} fill={SEA} stroke={WAVE} strokeWidth={3} />
          <path d="M0 -26L7 0L0 26L-7 0Z" fill={WAVE} />
          <path d="M0 -26L7 0H-7Z" fill="#fff" />
          <path d="M-26 0L0 -6L26 0L0 6Z" fill={WAVE} opacity={0.7} />
        </g>
      </svg>

      {hovered && hover && (
        <div
          className="pointer-events-none absolute z-20 flex items-center gap-2 rounded-2xl border-[3px] px-3 py-2 text-sm"
          style={{
            left: Math.min(hover.x + 16, (box.current?.clientWidth ?? 0) - 200),
            top: hover.y + 16,
            borderColor: INK,
            backgroundColor: "#fff6e0",
            color: INK,
            boxShadow: `0 4px 0 ${INK}`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={flagSrc(hovered.code)}
            alt=""
            className="h-6 rounded-sm border-2"
            style={{ borderColor: INK }}
          />
          <div>
            <div className="font-display font-bold leading-tight">
              {hovered.name[locale]}
            </div>
            <div className="text-xs opacity-70">
              {owner === null || owner === undefined
                ? t.free
                : t.ownedBy(state.players[owner].name)}
              {state.towers[hover.code] !== undefined &&
                ` · ${t.capital} · ${t.towers(state.towers[hover.code])}`}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
