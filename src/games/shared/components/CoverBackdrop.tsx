"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { fetchTrackMeta } from "@/lib/deezer";

/**
 * The cover of the song that's playing, big, blurred and darkened behind the round. Fades from
 * one cover to the next; stays on the last one while nothing plays.
 */
export function CoverBackdrop({ trackId }: { trackId: number | null }) {
  const [cover, setCover] = useState<string | null>(null);
  useEffect(() => {
    if (trackId === null) return;
    let live = true;
    fetchTrackMeta(trackId).then((m) => {
      const src = m.coverBig || m.cover;
      if (!live || !src) return;
      // load it before showing, so the fade doesn't start on an empty image
      const img = new Image();
      img.onload = () => live && setCover(src);
      img.src = src;
    });
    return () => {
      live = false;
    };
  }, [trackId]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
    >
      <AnimatePresence>
        {cover && (
          <motion.div
            key={cover}
            className="absolute -inset-16 bg-cover bg-center"
            style={{
              backgroundImage: `url(${cover})`,
              filter: "blur(18px) saturate(1.15)",
            }}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 0.7, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
      {/* keep text readable: darker at the edges and at the bottom */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(7,7,12,0.45)_0%,rgba(7,7,12,0.8)_85%)]" />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#07070c]/80" />
    </motion.div>
  );
}
