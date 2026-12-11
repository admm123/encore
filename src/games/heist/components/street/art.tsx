/**
 * The drawings of the street, all plain SVG in a night palette. Every piece is drawn standing on
 * its own bottom edge, so the street can place it with `left` / `bottom`.
 */
import type { CSSProperties } from "react";

const WINDOW = "#ffd27a";

/** a little seeded random generator: the same street on every visit */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const at = (x: number, bottom = 0, extra?: CSSProperties): CSSProperties => ({
  position: "absolute",
  left: x,
  bottom,
  ...extra,
});

export function Building({
  x,
  w,
  h,
  color,
  lit,
}: {
  x: number;
  w: number;
  h: number;
  color: string;
  /** which windows are lit: one bit per window, from a random number */
  lit: number;
}) {
  const cols = Math.max(2, Math.floor((w - 10) / 14));
  const rows = Math.max(2, Math.floor((h - 18) / 18));
  const windows = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const on =
        ((lit >> ((r * cols + c) % 29)) & 1) === 1 && (r + c) % 3 !== 0;
      windows.push(
        <rect
          key={`${r}-${c}`}
          x={8 + c * ((w - 16) / cols) + 1}
          y={12 + r * 18}
          width={(w - 16) / cols - 5}
          height={9}
          rx={1}
          fill={on ? WINDOW : "#0d1226"}
          opacity={on ? 0.85 : 1}
        />,
      );
    }
  return (
    <svg width={w} height={h + 8} style={at(x)} aria-hidden>
      <rect x={0} y={8} width={w} height={h} fill={color} />
      <rect x={w * 0.15} y={0} width={w * 0.2} height={10} fill={color} />
      <g transform="translate(0 8)">{windows}</g>
    </svg>
  );
}

export function Tree({ x, size }: { x: number; size: number }) {
  return (
    <svg width={size * 2} height={size * 2.6} style={at(x)} aria-hidden>
      <rect
        x={size - 3}
        y={size * 1.5}
        width={6}
        height={size * 1.1}
        fill="#2a1c14"
      />
      <circle cx={size} cy={size} r={size} fill="#123526" />
      <circle
        cx={size * 0.65}
        cy={size * 1.15}
        r={size * 0.62}
        fill="#17402e"
      />
      <circle cx={size * 1.35} cy={size * 0.8} r={size * 0.5} fill="#1b4a35" />
    </svg>
  );
}

export function House({
  x,
  w,
  h,
  color,
  roof,
  lit,
}: {
  x: number;
  w: number;
  h: number;
  color: string;
  roof: string;
  lit: boolean;
}) {
  const r = w * 0.42;
  return (
    <svg width={w + 8} height={h + r} style={at(x)} aria-hidden>
      <rect x={4} y={r} width={w} height={h} fill={color} />
      <polygon
        points={`0,${r + 2} ${w / 2 + 4},0 ${w + 8},${r + 2}`}
        fill={roof}
      />
      <rect
        x={w * 0.2}
        y={r + h * 0.3}
        width={w * 0.22}
        height={h * 0.3}
        fill={lit ? WINDOW : "#0d1226"}
        opacity={0.9}
      />
      <rect
        x={w * 0.62}
        y={r + h * 0.45}
        width={w * 0.2}
        height={h * 0.55}
        fill="#2b1d16"
      />
    </svg>
  );
}

export function Warehouse({ x, w, h }: { x: number; w: number; h: number }) {
  const ribs = [];
  for (let i = 8; i < w - 4; i += 9)
    ribs.push(
      <rect key={i} x={i} y={14} width={2} height={h - 14} fill="#202742" />,
    );
  return (
    <svg width={w} height={h + 14} style={at(x)} aria-hidden>
      <polygon
        points={`0,16 ${w / 2},0 ${w},16 ${w},${h + 14} 0,${h + 14}`}
        fill="#262e4f"
      />
      <g transform="translate(0 2)">{ribs}</g>
      <rect
        x={w * 0.35}
        y={h * 0.55}
        width={w * 0.3}
        height={h * 0.45 + 14}
        fill="#171c33"
      />
      <rect
        x={w * 0.1}
        y={22}
        width={12}
        height={6}
        fill={WINDOW}
        opacity={0.7}
      />
    </svg>
  );
}

export function Containers({ x, seed }: { x: number; seed: number }) {
  const r = seeded(seed);
  const colors = ["#7c2d12", "#1e3a8a", "#14532d", "#78350f", "#4c1d95"];
  const pick = () => colors[Math.floor(r() * colors.length)];
  return (
    <svg width={130} height={56} style={at(x)} aria-hidden>
      {[
        [0, 28, pick()],
        [64, 28, pick()],
        [30, 0, pick()],
      ].map(([cx, cy, c], i) => (
        <g key={i} transform={`translate(${cx} ${cy})`}>
          <rect width={62} height={27} fill={c as string} />
          {[8, 18, 28, 38, 48].map((s) => (
            <rect
              key={s}
              x={s}
              y={3}
              width={3}
              height={21}
              fill="#000"
              opacity={0.25}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function Crane({ x }: { x: number }) {
  return (
    <svg width={120} height={170} style={at(x)} aria-hidden>
      <g stroke="#2c3558" strokeWidth={5} fill="none">
        <path d="M30 170 V20 H115 M30 20 L10 40 M30 50 L60 20 M30 90 L45 70" />
        <path d="M100 20 V70" strokeWidth={2} />
      </g>
      <circle cx={115} cy={20} r={3} fill="#ef4444" />
    </svg>
  );
}

export function Lamp({ x, tall = 110 }: { x: number; tall?: number }) {
  return (
    <div style={at(x, 0, { width: 60, height: tall + 30 })} aria-hidden>
      <div
        className="absolute bottom-0 left-1/2 h-24 w-28 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_bottom,rgba(255,210,122,0.28),transparent_70%)]"
        style={{ bottom: -10 }}
      />
      <svg width={60} height={tall + 30} className="absolute bottom-0 left-0">
        <rect x={28} y={24} width={4} height={tall + 6} fill="#3b4366" />
        <path
          d={`M30 26 Q30 12 44 12`}
          stroke="#3b4366"
          strokeWidth={4}
          fill="none"
        />
        <rect x={38} y={12} width={14} height={6} rx={2} fill="#4b5476" />
        <ellipse cx={45} cy={20} rx={6} ry={3} fill="#ffe3a3" />
      </svg>
      <div
        className="absolute h-28 w-24 bg-[linear-gradient(to_bottom,rgba(255,220,150,0.22),transparent)] [clip-path:polygon(40%_0,60%_0,100%_100%,0_100%)]"
        style={{ left: 22, bottom: -4 }}
      />
    </div>
  );
}

export function Bush({ x, w }: { x: number; w: number }) {
  return (
    <svg width={w} height={w * 0.55} style={at(x)} aria-hidden>
      <ellipse
        cx={w * 0.3}
        cy={w * 0.35}
        rx={w * 0.3}
        ry={w * 0.22}
        fill="#163d2b"
      />
      <ellipse
        cx={w * 0.65}
        cy={w * 0.32}
        rx={w * 0.34}
        ry={w * 0.24}
        fill="#1a4532"
      />
    </svg>
  );
}

export function Bench({ x }: { x: number }) {
  return (
    <svg width={46} height={22} style={at(x)} aria-hidden>
      <rect x={0} y={4} width={46} height={4} rx={1} fill="#6b4a2f" />
      <rect x={0} y={11} width={46} height={4} rx={1} fill="#6b4a2f" />
      <rect x={5} y={11} width={3} height={11} fill="#3b4366" />
      <rect x={38} y={11} width={3} height={11} fill="#3b4366" />
    </svg>
  );
}

/** a money sign at the edge of the street: how much a run to here is worth */
export function MoneySign({ x, label }: { x: number; label: string }) {
  return (
    <div
      style={at(x - 30, 0, { width: 60 })}
      className="flex flex-col items-center"
      aria-hidden
    >
      <span className="rounded-[4px] border border-emerald-300/60 bg-emerald-950/90 px-1.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-emerald-200 tabular-nums shadow-[0_0_10px_rgba(110,231,183,0.25)]">
        {label}
      </span>
      <span className="h-6 w-[3px] bg-[#4b5476]" />
    </div>
  );
}

/** the name of the part of town, like a street sign */
export function DistrictSign({ x, name }: { x: number; name: string }) {
  return (
    <div style={at(x, 0)} className="flex flex-col items-start" aria-hidden>
      <span className="rounded-[3px] border-2 border-white/80 bg-[#1d4ed8] px-1.5 py-px text-[10px] font-extrabold tracking-wide whitespace-nowrap text-white uppercase shadow">
        {name}
      </span>
      <span className="ml-2 h-12 w-[3px] bg-[#9aa3c0]" />
    </div>
  );
}

export function Bank({ x }: { x: number }) {
  return (
    <svg width={280} height={170} style={at(x)} aria-hidden>
      <rect x={10} y={40} width={260} height={130} fill="#2b3150" />
      <polygon points="0,44 140,0 280,44" fill="#353c60" />
      <rect x={0} y={40} width={280} height={10} fill="#3d4570" />
      <text
        x={140}
        y={33}
        textAnchor="middle"
        fontSize={20}
        fontWeight={900}
        fill="#e5c76b"
        fontFamily="system-ui, sans-serif"
      >
        BANK
      </text>
      {[30, 75, 185, 230].map((c) => (
        <g key={c}>
          <rect x={c} y={56} width={18} height={108} fill="#4a537c" />
          <rect x={c - 3} y={52} width={24} height={6} fill="#56608d" />
        </g>
      ))}
      {/* the open vault door */}
      <rect x={110} y={88} width={60} height={82} fill="#0b0d18" />
      <rect
        x={110}
        y={88}
        width={60}
        height={82}
        fill="url(#bank-gold)"
        opacity={0.55}
      />
      <defs>
        <radialGradient id="bank-gold" cx="0.5" cy="0.75" r="0.7">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#0b0d18" stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle
        cx={180}
        cy={128}
        r={22}
        fill="#6b7280"
        stroke="#374151"
        strokeWidth={3}
      />
      <rect x={0} y={164} width={280} height={6} fill="#3d4570" />
    </svg>
  );
}

/** the van and the police car are drawn small and shown this much bigger */
export const VAN_SCALE = 1.6;
const POLICE_SCALE = 1.4;

export function Van({ lights = false }: { lights?: boolean }) {
  return (
    <svg
      width={124 * VAN_SCALE}
      height={70 * VAN_SCALE}
      viewBox="0 0 124 70"
      aria-hidden
      className="block overflow-visible"
    >
      <path
        d="M4 14 Q4 6 12 6 H80 Q88 6 94 14 L112 32 Q120 34 120 42 V54 H4 Z"
        fill="#1f2937"
      />
      <path d="M84 12 L104 32 H84 Z" fill="#7dd3fc" opacity={0.45} />
      <rect x={12} y={14} width={60} height={22} rx={3} fill="#111827" />
      <text
        x={42}
        y={30}
        textAnchor="middle"
        fontSize={9}
        fontWeight={800}
        fill="#fbbf24"
        fontFamily="system-ui, sans-serif"
      >
        FLOWERS
      </text>
      <rect x={4} y={44} width={116} height={6} fill="#374151" />
      <circle cx={30} cy={56} r={11} fill="#0b0d18" />
      <circle cx={30} cy={56} r={5} fill="#6b7280" />
      <circle cx={96} cy={56} r={11} fill="#0b0d18" />
      <circle cx={96} cy={56} r={5} fill="#6b7280" />
      <rect
        x={114}
        y={38}
        width={6}
        height={5}
        rx={1}
        fill={lights ? "#fef9c3" : "#a3a3a3"}
      />
      <rect x={4} y={38} width={4} height={6} fill="#ef4444" />
      {lights && (
        <path d="M120 40 L190 26 L190 58 Z" fill="#fef9c3" opacity={0.18} />
      )}
    </svg>
  );
}

export function PoliceBlock({ x }: { x: number }) {
  return (
    <div style={at(x, -26)} aria-hidden>
      <svg
        width={170 * POLICE_SCALE}
        height={78 * POLICE_SCALE}
        viewBox="0 0 170 78"
        className="block overflow-visible"
      >
        {/* the car, facing left */}
        <path
          d="M50 30 Q56 18 70 16 H120 Q132 18 140 30 L160 34 Q166 36 166 46 V60 H40 V44 Q40 34 50 30 Z"
          fill="#e5e7eb"
        />
        <rect x={40} y={44} width={126} height={9} fill="#1e3a8a" />
        <path
          d="M70 20 H96 V32 H60 Z M100 20 H118 Q128 22 134 32 H100 Z"
          fill="#334155"
        />
        <rect
          x={84}
          y={8}
          width={14}
          height={8}
          rx={2}
          className="heist-police"
          fill="#ef4444"
        />
        <rect
          x={98}
          y={8}
          width={14}
          height={8}
          rx={2}
          className="heist-police"
          style={{ animationDelay: "-0.5s" }}
          fill="#3b82f6"
        />
        <circle cx={66} cy={62} r={11} fill="#0b0d18" />
        <circle cx={66} cy={62} r={5} fill="#6b7280" />
        <circle cx={140} cy={62} r={11} fill="#0b0d18" />
        <circle cx={140} cy={62} r={5} fill="#6b7280" />
        {/* the barrier in front of it */}
        <g transform="translate(0 36)">
          <rect x={0} y={0} width={34} height={9} fill="#f8fafc" />
          {[0, 12, 24].map((s) => (
            <path
              key={s}
              d={`M${s} 0 H${s + 6} L${s + 2} 9 H${s - 4} Z`}
              fill="#ef4444"
            />
          ))}
          <rect x={3} y={9} width={3} height={26} fill="#9ca3af" />
          <rect x={28} y={9} width={3} height={26} fill="#9ca3af" />
        </g>
      </svg>
    </div>
  );
}

/** the robber's money bag; `fill` 0–1+ makes it bigger */
export function Bag() {
  return (
    <svg viewBox="0 0 60 64" className="block h-full w-full" aria-hidden>
      <path d="M22 10 Q30 2 38 10 L35 16 H25 Z" fill="#8b6b43" />
      <rect x={23} y={14} width={14} height={5} rx={2} fill="#5b4228" />
      <path
        d="M25 18 Q4 26 6 46 Q8 62 30 62 Q52 62 54 46 Q56 26 35 18 Z"
        fill="#a47c4c"
      />
      <path
        d="M25 18 Q10 28 12 46 Q14 58 24 61 Q10 56 9 44 Q8 28 25 18 Z"
        fill="#000"
        opacity={0.15}
      />
      <text
        x={31}
        y={50}
        textAnchor="middle"
        fontSize={22}
        fontWeight={900}
        fill="#5b4228"
        fontFamily="system-ui, sans-serif"
      >
        $
      </text>
    </svg>
  );
}
