"use client";
import { motion, useReducedMotion } from "motion/react";

const BOLTS = 16;
const SPOKES = 6;
const around = (n: number, r: number) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r] as const;
  });

/** when the door has swung open, the view flies in through it (seconds) */
const DIVE_AT = 1.45;
const DIVE_FOR = 0.95;
/** the door stands open (ms): the heist may begin, the view flies in meanwhile */
export const OPEN_MS = 1550;
/** how long the whole opening takes, in ms: wheel, door, flying in */
export const OPENING_MS = (DIVE_AT + DIVE_FOR) * 1000;

/**
 * A round steel vault door. `opening`: the wheel turns, the door swings open on its hinge and
 * the vault's gold light shines out, then the view flies in through the doorway until the vault
 * fills the screen (OPENING_MS).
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
    <motion.div
      aria-hidden
      className={`relative [perspective:900px] ${className}`}
      animate={{ scale: opening && !still ? 18 : 1 }}
      transition={
        opening
          ? { delay: DIVE_AT, duration: DIVE_FOR, ease: [0.55, 0, 0.9, 0.4] }
          : { duration: 0 }
      }
    >
      {/* the inside: the vault's rows of boxes in gold light, seen through the doorway */}
      <div className="absolute inset-[6%] overflow-hidden rounded-full bg-[#1a1206] shadow-[inset_0_0_30px_rgba(0,0,0,0.9)]">
        <div className="absolute inset-0 bg-[url(/images/heist/vault-boxes.webp)] bg-cover bg-center opacity-90 sepia" />
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(253,230,138,0.85)_0%,rgba(245,158,11,0.45)_30%,rgba(120,53,15,0.35)_55%,rgba(10,10,10,0.9)_78%)]" />
        {/* the light grows as we fly in */}
        <motion.div
          className="absolute inset-0 bg-amber-100"
          initial={{ opacity: 0 }}
          animate={{ opacity: opening && !still ? [0, 0, 0.45] : 0 }}
          transition={
            opening
              ? {
                  delay: DIVE_AT,
                  duration: DIVE_FOR,
                  times: [0, 0.55, 1],
                  ease: "easeIn",
                }
              : { duration: 0 }
          }
        />
      </div>
      <motion.div
        className="relative"
        style={{ transformOrigin: "4% 50%" }}
        animate={
          opening
            ? still
              ? { opacity: 0.3 }
              : { rotateY: -112, opacity: [1, 1, 0] }
            : { rotateY: 0, opacity: 1 }
        }
        transition={{
          delay: still ? 0 : 0.75,
          duration: 0.8,
          ease: [0.5, 0, 0.3, 1],
          // the open door leaf fades away once the view flies past it
          opacity: {
            delay: 0.75,
            duration: DIVE_AT - 0.75 + 0.25,
            times: [0, 0.75, 1],
          },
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
    </motion.div>
  );
}
