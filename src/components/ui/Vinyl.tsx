"use client";
import { motion } from "motion/react";

/** A vinyl record; spins when `spinning` is set. */
export function Vinyl({
  size,
  spinning,
}: {
  size: number;
  spinning?: boolean;
}) {
  return (
    <motion.div
      style={{ width: size, height: size }}
      className="relative rounded-full bg-[repeating-radial-gradient(circle,#111_0,#111_2px,#1c1c1c_3px,#111_4px)] shadow-[0_0_80px_rgba(0,0,0,0.6)]"
      animate={spinning ? { rotate: 360 } : undefined}
      transition={
        spinning ? { duration: 4, repeat: Infinity, ease: "linear" } : undefined
      }
    >
      <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_30deg,transparent_0deg,rgba(255,255,255,0.12)_40deg,transparent_80deg,transparent_180deg,rgba(255,255,255,0.08)_220deg,transparent_260deg)]" />
      <div
        className="absolute inset-0 m-auto rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400"
        style={{ width: size * 0.34, height: size * 0.34 }}
      />
      <div className="absolute inset-0 m-auto h-[6%] w-[6%] rounded-full bg-[#07070c]" />
    </motion.div>
  );
}
