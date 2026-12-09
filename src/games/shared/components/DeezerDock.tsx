"use client";
import { AnimatePresence, motion } from "motion/react";
import {
  WIDGET_ORIGIN,
  type PreviewPlayer,
} from "@/lib/audio/usePreviewPlayer";

/**
 * The official Deezer Widget playing the current song, docked at the bottom of the screen.
 * (Deezer's terms: sound only through their widget, with Deezer visibly credited — the widget
 * carries the Deezer logo and links to the song on Deezer.)
 */
export function DeezerDock({ player }: { player: PreviewPlayer }) {
  const w = player.widget;
  return (
    <AnimatePresence>
      {w && (
        <motion.div
          className="fixed inset-x-0 bottom-3 z-40 mx-auto w-[min(34rem,calc(100%-1.5rem))] overflow-hidden rounded-2xl shadow-2xl shadow-black/60 ring-1 ring-white/10"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
        >
          <iframe
            key={w.nonce}
            ref={player.frame}
            title="Deezer player"
            src={`${WIDGET_ORIGIN}/widget/dark/track/${w.trackId}?autoplay=1&tracklist=false&hideRedirectModal=1`}
            className="block h-[96px] w-full"
            allow="encrypted-media; autoplay; clipboard-write"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
