import type { CSSProperties } from "react";

const MERIDIANS = 6;
const PARALLELS = [-60, -30, 0, 30, 60];

/**
 * A globe, the world tenant's counterpart of the Vinyl and the FilmReel. With `spinning` its
 * meridians turn (styles: .globe-* in globals.css).
 */
export function Globe({
  size,
  spinning,
}: {
  size: number;
  spinning?: boolean;
}) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`rounded-full drop-shadow-[0_0_40px_rgba(249,115,22,0.35)] ${spinning ? "globe-spinning" : ""}`}
    >
      <defs>
        <radialGradient id="globe-sea" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#fdba74" />
          <stop offset="0.55" stopColor="#c2410c" />
          <stop offset="1" stopColor="#3b1206" />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="92" fill="url(#globe-sea)" />
      <g
        fill="none"
        stroke="rgba(255,237,213,0.55)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      >
        {PARALLELS.map((lat) => {
          const rad = (lat * Math.PI) / 180;
          return (
            <ellipse
              key={lat}
              cx="100"
              cy={(100 - 92 * Math.sin(rad)).toFixed(2)}
              rx={(92 * Math.cos(rad)).toFixed(2)}
              ry={(14 * Math.cos(rad)).toFixed(2)}
            />
          );
        })}
        {Array.from({ length: MERIDIANS }, (_, i) => (
          <ellipse
            key={i}
            className="globe-meridian"
            cx="100"
            cy="100"
            rx="92"
            ry="92"
            vectorEffect="non-scaling-stroke"
            style={
              {
                // still: spread around the globe; turning: one after another, 30° apart
                "--globe-start": Math.cos((i * Math.PI) / MERIDIANS).toFixed(3),
                animationDelay: `${(-i * 12) / (2 * MERIDIANS)}s`,
              } as CSSProperties
            }
          />
        ))}
      </g>
      <circle
        cx="100"
        cy="100"
        r="92"
        fill="none"
        stroke="rgba(255,237,213,0.8)"
        strokeWidth="2"
      />
      <ellipse cx="72" cy="58" rx="30" ry="16" fill="rgba(255,255,255,0.12)" />
    </svg>
  );
}
