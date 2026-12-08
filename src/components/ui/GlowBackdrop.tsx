"use client";
import { motion } from "motion/react";

/**
 * Two slowly drifting colour glows behind the page (top left `a`, bottom right `b`), plus grain.
 * Colours animate when they change. `a = null` leaves the top-left glow out.
 */
export function GlowBackdrop({ a, b }: { a: string | null; b: string }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      {a && (
        <motion.div
          className="absolute -left-40 -top-40 h-[42rem] w-[42rem] rounded-full blur-[120px]"
          animate={{ backgroundColor: a, x: [0, 60, 0], y: [0, 40, 0] }}
          transition={{
            backgroundColor: { duration: 1.6 },
            x: { duration: 18, repeat: Infinity, ease: "easeInOut" },
            y: { duration: 14, repeat: Infinity, ease: "easeInOut" },
          }}
          style={{ opacity: 0.35 }}
        />
      )}
      <motion.div
        className="absolute -bottom-48 -right-40 h-[40rem] w-[40rem] rounded-full blur-[120px]"
        animate={{ backgroundColor: b, x: [0, -50, 0], y: [0, -30, 0] }}
        transition={{
          backgroundColor: { duration: 1.6 },
          x: { duration: 16, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 20, repeat: Infinity, ease: "easeInOut" },
        }}
        style={{ opacity: 0.35 }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(transparent_0,#07070c_75%)]" />
      <div className="noise absolute inset-0 opacity-[0.06]" />
    </div>
  );
}
