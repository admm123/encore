"use client";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useState } from "react";
import { hasDeezerConsent, setDeezerConsent } from "@/lib/consent";

/**
 * Asks once before the first game: the Deezer player (and Deezer's images) may only load with the
 * visitor's consent. `ask(run)` runs `run` right away if consent was given before, otherwise after
 * the visitor agrees (the click also lets the player start with sound).
 */
export function useDeezerConsent() {
  const [pending, setPending] = useState<(() => void) | null>(null);

  const ask = useCallback((run: () => void) => {
    if (hasDeezerConsent()) run();
    else setPending(() => run);
  }, []);

  const dialog = (
    <AnimatePresence>
      {pending && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="deezer-consent-title"
        >
          <motion.div
            className="w-full max-w-md rounded-3xl border border-white/10 bg-[#111118] p-6 shadow-2xl"
            initial={{ scale: 0.94, y: 12 }}
            animate={{ scale: 1, y: 0 }}
          >
            <h2
              id="deezer-consent-title"
              className="font-display text-2xl font-extrabold"
            >
              Songs play through Deezer
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              The song previews, covers and artist pictures come from Deezer and
              load from Deezer&apos;s servers. Deezer receives your IP address
              and may store cookies on your device. Details in our{" "}
              <Link
                href="/privacy"
                className="text-white underline underline-offset-2"
              >
                privacy policy
              </Link>
              .
            </p>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button onClick={() => setPending(null)} className="btn-glass">
                Cancel
              </button>
              <button
                onClick={() => {
                  const run = pending;
                  setDeezerConsent(true);
                  setPending(null);
                  run();
                }}
                className="rounded-full bg-white px-5 py-2.5 font-bold text-black transition hover:scale-105"
              >
                Agree and play
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return { ask, dialog };
}
