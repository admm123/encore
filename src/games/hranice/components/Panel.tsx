"use client";
import { motion } from "motion/react";
import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { useT } from "@/i18n/client";

/** The window over the map in which questions and battles happen. */
export function Panel({ children }: { children: ReactNode }) {
  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        role="dialog"
        aria-modal
        initial={{ scale: 0.94, y: 12 }}
        animate={{ scale: 1, y: 0 }}
        className="max-h-full w-full max-w-3xl overflow-y-auto rounded-3xl border border-white/10 bg-[#0d1220]/95 p-6 shadow-2xl sm:p-8"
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
    <div className="flex flex-col items-center gap-4 py-10 text-white/70">
      {failed ? (
        <>
          <p>{t.loadFailed}</p>
          <button
            onClick={retry}
            className="rounded-full bg-white px-5 py-2 font-semibold text-black"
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

export function PlayerName({ name, color }: { name: string; color: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold">
      <span
        className="h-3 w-3 rounded-full"
        style={{ backgroundColor: color }}
      />
      {name}
    </span>
  );
}
