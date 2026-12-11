"use client";
import { motion, useReducedMotion } from "motion/react";

const BOLTS = 16;
const SPOKES = 6;
const around = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r] as const;
  });

/**
 * A round steel vault door. `opening`: the wheel turns, then the door swings open on its hinge
 * and the gold light inside shines out (about 1.5 s).
 */
export function VaultDoor({
  opening,
  className = "",
}: {
  opening: boolean;
  className?: string;
}) {
  const still = useReducedMotion();
  return (
    <div aria-hidden className={`relative [perspective:900px] ${className}`}>
      {/* the inside: dark, with the gold of the vault shining out */}
      <div className="absolute inset-[6%] rounded-full bg-[radial-gradient(circle,#fde68a_0%,#f59e0b_25%,#78350f_55%,#0a0a0a_75%)] shadow-[inset_0_0_30px_rgba(0,0,0,0.9)]" />
      <motion.div
        className="relative"
        style={{ transformOrigin: "4% 50%" }}
        animate={
          opening
            ? { rotateY: still ? 0 : -112, opacity: still ? 0.3 : 1 }
            : { rotateY: 0, opacity: 1 }
        }
        transition={{
          delay: still ? 0 : 0.75,
          duration: 0.8,
          ease: [0.5, 0, 0.3, 1],
        }}
      >
        <svg
          viewBox="0 0 200 200"
          className="block h-full w-full drop-shadow-[0_20px_40px_rgba(0,0,0,0.7)]"
        >
          <defs>
            <linearGradient id="vd-rim" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#e5e7eb" />
              <stop offset="0.45" stopColor="#6b7280" />
              <stop offset="1" stopColor="#1f2937" />
            </linearGradient>
            <radialGradient id="vd-face" cx="0.38" cy="0.32" r="0.8">
              <stop offset="0" stopColor="#d1d5db" />
              <stop offset="0.55" stopColor="#6b7280" />
              <stop offset="1" stopColor="#374151" />
            </radialGradient>
            <linearGradient id="vd-steel" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f9fafb" />
              <stop offset="1" stopColor="#9ca3af" />
            </linearGradient>
          </defs>
          {/* hinges */}
          <rect x="0" y="52" width="14" height="22" rx="3" fill="#4b5563" />
          <rect x="0" y="126" width="14" height="22" rx="3" fill="#4b5563" />
          <circle
            cx="100"
            cy="100"
            r="97"
            fill="url(#vd-rim)"
            stroke="#111827"
            strokeWidth="2"
          />
          <circle
            cx="100"
            cy="100"
            r="82"
            fill="url(#vd-face)"
            stroke="#111827"
            strokeWidth="2"
          />
          {around(BOLTS, 89.5).map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="3.4"
              fill="url(#vd-steel)"
              stroke="#111827"
              strokeWidth="0.8"
            />
          ))}
          <circle
            cx="100"
            cy="100"
            r="64"
            fill="none"
            stroke="#1f2937"
            strokeWidth="2.5"
          />
          <circle
            cx="100"
            cy="100"
            r="60"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.14"
            strokeWidth="1.5"
          />
          {/* the dial of the combination lock */}
          <g transform="translate(100 46)">
            <circle r="9" fill="#111827" />
            <circle r="7" fill="url(#vd-steel)" />
            <rect x="-0.8" y="-7" width="1.6" height="4" fill="#111827" />
          </g>
          <motion.g
            style={{ transformOrigin: "100px 100px", transformBox: "view-box" }}
            animate={{ rotate: opening && !still ? -300 : 0 }}
            transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          >
            {around(SPOKES, 40).map(([x, y], i) => (
              <g key={i}>
                <line
                  x1="100"
                  y1="100"
                  x2={x}
                  y2={y}
                  stroke="#111827"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <line
                  x1="100"
                  y1="100"
                  x2={x}
                  y2={y}
                  stroke="url(#vd-steel)"
                  strokeWidth="5"
                  strokeLinecap="round"
                />
                <circle
                  cx={x}
                  cy={y}
                  r="6.5"
                  fill="url(#vd-steel)"
                  stroke="#111827"
                  strokeWidth="1.2"
                />
              </g>
            ))}
            <circle
              cx="100"
              cy="100"
              r="15"
              fill="url(#vd-steel)"
              stroke="#111827"
              strokeWidth="1.5"
            />
            <circle cx="100" cy="100" r="6" fill="#374151" />
          </motion.g>
          {/* shine */}
          <ellipse
            cx="72"
            cy="58"
            rx="46"
            ry="22"
            fill="#ffffff"
            opacity="0.08"
            transform="rotate(-30 72 58)"
          />
        </svg>
      </motion.div>
    </div>
  );
}
