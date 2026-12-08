"use client";
import { motion } from "motion/react";

export function Spinner() {
  return (
    <motion.span
      className="block h-6 w-6 rounded-full border-2 border-white/30 border-t-white"
      animate={{ rotate: 360 }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
    />
  );
}
