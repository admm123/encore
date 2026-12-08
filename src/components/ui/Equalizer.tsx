"use client";
import { motion } from "motion/react";

/** Four bouncing bars: "music is playing". */
export function Equalizer() {
  return (
    <span className="flex h-6 items-end gap-[3px]">
      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          className="w-[4px] rounded-sm bg-white"
          animate={{ height: ["30%", "100%", "50%", "85%", "30%"] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </span>
  );
}
