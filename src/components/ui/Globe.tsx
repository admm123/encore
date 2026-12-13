import type { CSSProperties } from "react";

const MERIDIANS = 6;
const PARALLELS = [-50, -25, 0, 25, 50];
const R = 64;
const C = { x: 100, y: 90 };

/**
 * A desk globe, the world tenant's counterpart of the Vinyl and the FilmReel: a dark metal ball
 * with a fine grid, a brass ring and a stand. With `spinning` its meridians turn
 * (styles: .globe-* in globals.css).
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
      className={`drop-shadow-[0_0_40px_rgba(0,0,0,0.7)] ${spinning ? "globe-spinning" : ""}`}
    >
      <defs>
        <radialGradient id="globe-ball" cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#4a4a54" />
          <stop offset="0.55" stopColor="#1d1d24" />
          <stop offset="1" stopColor="#0b0b10" />
        </radialGradient>
        <linearGradient id="globe-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#34d399" />
        </linearGradient>
        <linearGradient id="globe-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4a54" />
          <stop offset="0.5" stopColor="#1d1d24" />
          <stop offset="1" stopColor="#3a3a44" />
        </linearGradient>
        <clipPath id="globe-clip">
          <circle cx={C.x} cy={C.y} r={R} />
        </clipPath>
      </defs>

      {/* the stand */}
      <rect x="97" y="162" width="6" height="22" fill="#2a2a32" />
      <ellipse cx="100" cy="186" rx="34" ry="7" fill="url(#globe-metal)" />

      <circle cx={C.x} cy={C.y} r={R} fill="url(#globe-ball)" />
      {/* the grid and the equator lean like the Earth's axis */}
      <g transform={`rotate(-23 ${C.x} ${C.y})`}>
        <g
          clipPath="url(#globe-clip)"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1"
        >
          {PARALLELS.map((lat) => {
            const rad = (lat * Math.PI) / 180;
            return (
              <ellipse
                key={lat}
                cx={C.x}
                cy={(C.y - R * Math.sin(rad)).toFixed(2)}
                rx={(R * Math.cos(rad)).toFixed(2)}
                ry={(9 * Math.cos(rad)).toFixed(2)}
              />
            );
          })}
          {Array.from({ length: MERIDIANS }, (_, i) => (
            <ellipse
              key={i}
              className="globe-meridian"
              cx={C.x}
              cy={C.y}
              rx={R}
              ry={R}
              vectorEffect="non-scaling-stroke"
              style={
                {
                  // still: spread around the globe; turning: one after another, 30° apart
                  "--globe-start": Math.cos((i * Math.PI) / MERIDIANS).toFixed(
                    3,
                  ),
                  animationDelay: `${(-i * 12) / (2 * MERIDIANS)}s`,
                } as CSSProperties
              }
            />
          ))}
        </g>
        {/* the equator, in the world's colours, like the record's label */}
        <ellipse
          cx={C.x}
          cy={C.y}
          rx={R}
          ry="9"
          fill="none"
          stroke="url(#globe-brass)"
          strokeWidth="2"
        />
      </g>
      <ellipse cx="78" cy="62" rx="20" ry="11" fill="rgba(255,255,255,0.08)" />
      {/* the ring that holds the ball, standing on the stand */}
      <g>
        <path
          d={`M ${C.x} ${C.y - R - 8} A ${R + 8} ${R + 8} 0 0 1 ${C.x} ${C.y + R + 8}`}
          fill="none"
          stroke="url(#globe-metal)"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <circle cx={C.x} cy={C.y - R - 8} r="3.5" fill="url(#globe-brass)" />
        <circle cx={C.x} cy={C.y + R + 8} r="3.5" fill="url(#globe-brass)" />
      </g>
    </svg>
  );
}
