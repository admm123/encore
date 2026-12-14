import type { ReactNode } from "react";

/**
 * A small looping scene for each game's card on the home page, in white on the card's colours.
 * Pure SVG moved by CSS (globals.css, "arc-…"): stands still for people who ask for less motion.
 */
const SCENES: Record<string, ReactNode> = {
  // a record spins, the years roll by
  "hit-of-the-year": (
    <>
      <g className="arc-spin" style={{ transformOrigin: "62px 50px" }}>
        <circle cx="62" cy="50" r="34" fill="#0b0b12" opacity="0.85" />
        <circle
          cx="62"
          cy="50"
          r="26"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.12"
        />
        <circle
          cx="62"
          cy="50"
          r="19"
          fill="none"
          stroke="#fff"
          strokeOpacity="0.12"
        />
        <circle cx="62" cy="50" r="10" fill="#fff" />
        <path
          d="M62 40a10 10 0 0 1 10 10"
          stroke="#0b0b12"
          strokeWidth="2"
          fill="none"
        />
      </g>
      <svg x="112" y="30" width="80" height="40" overflow="hidden">
        <g className="arc-roll">
          {["1985", "1999", "2007", "2016", "2024", "1985"].map((y, i) => (
            <text
              key={i}
              x="40"
              y={30 + i * 40}
              textAnchor="middle"
              fontSize="30"
              fontWeight="800"
              fill="#fff"
            >
              {y}
            </text>
          ))}
        </g>
      </svg>
    </>
  ),
  // an equalizer: one bar always ahead
  "most-played": (
    <g fill="#fff">
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect
          key={i}
          className="arc-eq"
          x={30 + i * 19}
          y="18"
          width="12"
          height="68"
          rx="4"
          opacity={i === 5 ? 1 : 0.55}
          style={{
            animationDelay: `${-i * 0.23}s`,
            animationDuration: i === 5 ? "0.7s" : undefined,
          }}
        />
      ))}
    </g>
  ),
  // two cards, the arrows trade places
  "higher-lower": (
    <>
      <rect
        x="34"
        y="16"
        width="56"
        height="68"
        rx="10"
        fill="#fff"
        opacity="0.9"
        className="arc-tilt-l"
      />
      <rect
        x="110"
        y="16"
        width="56"
        height="68"
        rx="10"
        fill="#fff"
        opacity="0.55"
        className="arc-tilt-r"
      />
      <g
        className="arc-up"
        stroke="#0b0b12"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M62 64V36M51 47l11-11 11 11" />
      </g>
      <g
        className="arc-down"
        stroke="#0b0b12"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d="M138 36v28M127 53l11 11 11-11" />
      </g>
    </>
  ),
  // the takings roll up
  "box-office": (
    <>
      <text x="38" y="63" fontSize="34" fontWeight="800" fill="#fff">
        $
      </text>
      {[0, 1, 2, 3, 4].map((d) => (
        <svg
          key={d}
          x={60 + d * 24}
          y="28"
          width="24"
          height="44"
          overflow="hidden"
        >
          <g
            className="arc-roll"
            style={{
              animationDelay: `${-d * 0.6}s`,
              animationDuration: `${3 + d * 0.7}s`,
            }}
          >
            {[3, 8, 1, 6, 9, 3].map((n, i) => (
              <text
                key={i}
                x="12"
                y={35 + i * 40}
                textAnchor="middle"
                fontSize="34"
                fontWeight="800"
                fill="#fff"
              >
                {(n + d * 3) % 10}
              </text>
            ))}
          </g>
        </svg>
      ))}
      <text
        x="182"
        y="63"
        fontSize="20"
        fontWeight="800"
        fill="#fff"
        opacity="0.7"
      >
        M
      </text>
    </>
  ),
  // the dial of a safe turns this way and that
  heist: (
    <>
      <rect
        x="52"
        y="10"
        width="96"
        height="80"
        rx="12"
        fill="#0b0b12"
        opacity="0.8"
      />
      <rect
        x="58"
        y="16"
        width="84"
        height="68"
        rx="8"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.25"
      />
      <g className="arc-dial" style={{ transformOrigin: "100px 50px" }}>
        <circle cx="100" cy="50" r="24" fill="#fff" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="100"
            y1="29"
            x2="100"
            y2={i % 3 ? 33 : 36}
            stroke="#0b0b12"
            strokeWidth="2"
            transform={`rotate(${i * 30} 100 50)`}
          />
        ))}
        <circle cx="100" cy="50" r="7" fill="#0b0b12" />
      </g>
      <path d="M100 18l-5 -7h10z" fill="#fff" />
      <circle cx="132" cy="26" r="3" fill="#ef4444" className="arc-blink" />
    </>
  ),
  // little countries change hands
  hranice: (
    <g stroke="#0b0b12" strokeWidth="2.5" strokeLinejoin="round">
      {[
        "M30 30l24-10 18 12-4 22-26 4z",
        "M72 32l26-14 22 10-6 24-24 6z",
        "M120 28l30-6 16 18-12 20-26-6z",
        "M42 58l26-4 20 14-8 20-30-6z",
        "M88 62l26-6 20 12-6 20-34-2z",
        "M134 66l26-6 14 16-16 14-22-8z",
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          className="arc-claim"
          style={{ animationDelay: `${i * 0.9}s` }}
        />
      ))}
      <circle cx="62" cy="40" r="6" fill="#fff" />
    </g>
  ),
};

export function GamePreview({ slug }: { slug: string }) {
  return (
    <svg viewBox="0 0 200 100" className="h-full w-full" aria-hidden>
      {SCENES[slug]}
    </svg>
  );
}
