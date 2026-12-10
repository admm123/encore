"use client";
import { useState } from "react";
import type { Movie } from "../types";

/** Colours of the drawn posters: background from → to, the shape. */
const PALETTES = [
  ["#1b1035", "#5b1a4e", "#ff6b4a"],
  ["#06231f", "#0f5c4d", "#f5c451"],
  ["#0a1a3a", "#1f4e8c", "#ff9f45"],
  ["#2b0a0a", "#8c1c13", "#f2c14e"],
  ["#12121c", "#343a5e", "#8ee3ef"],
  ["#2a1506", "#9a4a12", "#ffd9a0"],
  ["#1d0b26", "#6d2a86", "#f7a1c4"],
  ["#071c12", "#26643a", "#d7e86a"],
];

const VIEW = { w: 200, h: 300 };

/** The big shape of a drawn poster. */
function Motif({ kind, color }: { kind: number; color: string }) {
  switch (kind) {
    case 0: // low sun with stripes
      return (
        <g fill={color}>
          <circle cx="100" cy="120" r="62" />
          {[120, 134, 148, 162, 176].map((y, i) => (
            <rect
              key={y}
              x="30"
              y={y}
              width="140"
              height={3 + i * 1.6}
              fill="rgba(0,0,0,0.55)"
            />
          ))}
        </g>
      );
    case 1: // spotlight beams
      return (
        <g fill={color}>
          <path d="M-10 -10 L120 300 L30 300 Z" opacity="0.35" />
          <path d="M210 -10 L80 300 L170 300 Z" opacity="0.35" />
          <circle cx="100" cy="125" r="34" opacity="0.95" />
        </g>
      );
    case 2: // rings, like a target or a tunnel
      return (
        <g fill="none" stroke={color} strokeWidth="9">
          {[18, 44, 70, 96].map((r, i) => (
            <circle key={r} cx="100" cy="120" r={r} opacity={1 - i * 0.22} />
          ))}
        </g>
      );
    case 3: // mountains under a moon
      return (
        <g>
          <circle cx="142" cy="72" r="26" fill={color} />
          <path
            d="M-10 210 L60 105 L104 165 L138 122 L215 215 Z"
            fill={color}
            opacity="0.5"
          />
          <path
            d="M-10 230 L40 170 L92 222 L150 160 L215 235 Z"
            fill="rgba(0,0,0,0.5)"
          />
        </g>
      );
    case 4: // diagonal blocks
      return (
        <g fill={color}>
          <path d="M-20 190 L220 30 L220 78 L-20 238 Z" />
          <path d="M-20 130 L220 -30 L220 -12 L-20 148 Z" opacity="0.5" />
        </g>
      );
    default: // city at night
      return (
        <g fill={color}>
          <circle cx="58" cy="70" r="20" />
          {[
            [0, 150, 30],
            [32, 110, 26],
            [60, 140, 34],
            [96, 82, 28],
            [126, 128, 32],
            [160, 100, 40],
          ].map(([x, y, w]) => (
            <rect key={x} x={x} y={y} width={w} height={220} opacity="0.55" />
          ))}
        </g>
      );
  }
}

/**
 * A film's poster: the real one (TMDB), or a drawn one when there is none or it doesn't load.
 * `look` (the film's place in the year's list) picks its colours and shape, so the posters of a
 * year differ. Fills its parent.
 */
export function Poster({ movie, look }: { movie: Movie; look: number }) {
  const [broken, setBroken] = useState(false);
  if (movie.poster && !broken)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/movies/poster${movie.poster}`}
        alt=""
        onError={() => setBroken(true)}
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  const [from, to, shape] = PALETTES[look % PALETTES.length];
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 h-full w-full"
    >
      <defs>
        <linearGradient id={`poster-${movie.id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={from} />
          <stop offset="1" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width={VIEW.w} height={VIEW.h} fill={`url(#poster-${movie.id})`} />
      <Motif kind={look % 6} color={shape} />
    </svg>
  );
}
