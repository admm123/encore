"use client";
import { motion, useReducedMotion } from "motion/react";
import { COUNT_SECONDS } from "./VaultMeter";

const NOTES = 14;
/** the same "random" flight every time: no difference between server and browser */
const spread = (i: number, salt: number) =>
  (((Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453) % 1) + 1) % 1;

/** Banknotes fly out of the film up into the bag while its money is counted. */
export function CashBurst() {
  if (useReducedMotion()) return null;
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 grid place-items-center"
    >
      {Array.from({ length: NOTES }, (_, i) => {
        const x = (spread(i, 1) - 0.5) * 220;
        const turn = (spread(i, 2) - 0.5) * 540;
        return (
          <motion.div
            key={i}
            className="absolute flex h-6 w-11 items-center justify-center rounded-[3px] border border-emerald-950/40 bg-gradient-to-br from-emerald-200 via-emerald-300 to-emerald-500 shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
            initial={{ x: 0, y: 0, rotate: 0, opacity: 0, scale: 0.6 }}
            animate={{
              x: [0, x * 0.6, x],
              y: [0, -120 - spread(i, 3) * 60, -260 - spread(i, 4) * 120],
              rotate: turn,
              opacity: [0, 1, 1, 0],
              scale: [0.6, 1, 0.8],
            }}
            transition={{
              duration: 1.1,
              delay: (i / NOTES) * (COUNT_SECONDS - 0.7),
              ease: "easeOut",
            }}
          >
            <span className="grid size-4 place-items-center rounded-full border border-emerald-800/50 text-[9px] font-black text-emerald-900">
              $
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
