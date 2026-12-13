"use client";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { useT } from "@/i18n/client";
import { INK } from "./theme";

/** The paper card over the map in which questions and battles happen. */
export function Panel({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#0b1020]/70 p-4 backdrop-blur-[2px]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        role="dialog"
        aria-modal
        initial={{ scale: 0.7, rotate: -3, y: 40 }}
        animate={{ scale: 1, rotate: 0, y: 0 }}
        exit={{ scale: 0.8, opacity: 0 }}
        transition={{ type: "spring", stiffness: 320, damping: 20 }}
        className="hr-card max-h-full w-full max-w-3xl overflow-y-auto rounded-[2rem] p-6 sm:p-8"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/** While the questions load, or when they didn't. */
export function Loading({
  failed,
  retry,
}: {
  failed: boolean;
  retry: () => void;
}) {
  const t = useT().hranice;
  return (
    <div className="flex flex-col items-center gap-4 py-10 font-semibold">
      {failed ? (
        <>
          <p>{t.loadFailed}</p>
          <button
            onClick={retry}
            className="hr-btn rounded-full bg-white px-5 py-2 font-bold"
          >
            {t.retry}
          </button>
        </>
      ) : (
        <>
          <Spinner />
          <p>{t.loading}</p>
        </>
      )}
    </div>
  );
}

/** a player's round token: their colour and first letter */
export function Token({
  name,
  color,
  size = 40,
}: {
  name: string;
  color: string;
  size?: number;
}) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full border-[3px] font-display font-bold"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        borderColor: INK,
        color: INK,
        fontSize: size * 0.45,
      }}
      aria-hidden
    >
      {[...name.trim()][0]?.toUpperCase() ?? "?"}
    </span>
  );
}

export function PlayerName({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-display font-bold">
      <Token name={name} color={color} size={28} />
      {name}
    </span>
  );
}
