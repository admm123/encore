"use client";
import { AnimatePresence, motion } from "motion/react";

export type Mood = "vault" | "caught" | "escaped";

/**
 * The room behind the game: a dark vault, glowing a little redder the fuller the bag (`heat` 0–1);
 * police lights when caught; a night highway when the crew got away.
 */
export function Scene({ mood, heat }: { mood: Mood; heat: number }) {
  const escaped = mood === "escaped";
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#050807]"
    >
      <AnimatePresence>
        <motion.div
          key={escaped ? "getaway" : "vault"}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        >
          <div
            className="heist-drift absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(/images/heist/${escaped ? "getaway" : "vault-boxes"}.webp)`,
            }}
          />
        </motion.div>
      </AnimatePresence>
      {/* keeps the text readable: dark at the edges and behind the middle column */}
      <div
        className={`absolute inset-0 ${escaped ? "bg-[radial-gradient(ellipse_at_center,rgba(5,8,7,0.55)_0%,rgba(5,8,7,0.8)_65%,#050807_100%)]" : "bg-[radial-gradient(ellipse_at_center,rgba(5,8,7,0.35)_0%,rgba(5,8,7,0.75)_60%,#050807_100%)]"}`}
      />

      {/* a red glow from below that grows with the risk */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-red-700/40 to-transparent transition-opacity duration-1000"
        style={{ opacity: mood === "vault" ? heat * heat * 0.7 : 0 }}
      />

      <AnimatePresence>
        {mood === "caught" && (
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 bg-red-950/50" />
            <div className="heist-police absolute -left-1/4 -top-1/4 h-[90vmax] w-[90vmax] rounded-full bg-red-600/45 blur-[90px]" />
            <div
              className="heist-police absolute -right-1/4 -top-1/4 h-[90vmax] w-[90vmax] rounded-full bg-blue-600/45 blur-[90px]"
              style={{ animationDelay: "-0.5s" }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div className="noise absolute inset-0 opacity-[0.07]" />
    </div>
  );
}
