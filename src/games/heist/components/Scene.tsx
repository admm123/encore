"use client";
import { AnimatePresence, motion } from "motion/react";

export type Mood = "vault" | "caught" | "escaped";

/** where the beams hang and how far they swing (degrees); later ones appear as the bag fills */
const BEAMS = [
  { left: 18, from: 18, to: -10, speed: 9 },
  { left: 82, from: -16, to: 12, speed: 11 },
  { left: 40, from: 26, to: 4, speed: 13 },
  { left: 63, from: -24, to: -2, speed: 10 },
  { left: 8, from: 32, to: 10, speed: 8 },
  { left: 92, from: -30, to: -8, speed: 12 },
  { left: 52, from: 14, to: -14, speed: 7 },
];

/**
 * The room behind the game: a dark vault with sweeping laser beams, more and brighter the fuller the
 * bag (`heat` 0–1); police lights when caught; a night highway when the crew got away.
 */
export function Scene({ mood, heat }: { mood: Mood; heat: number }) {
  const escaped = mood === "escaped";
  const beams =
    mood === "vault" ? 2 + Math.round(heat * (BEAMS.length - 2)) : 0;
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

      {BEAMS.map((b, i) => (
        <div
          key={i}
          className="absolute -top-[10%] h-[130%] w-0.5 origin-top transition-opacity duration-1000"
          style={{
            left: `${b.left}%`,
            opacity: i < beams ? 0.35 + heat * 0.5 : 0,
          }}
        >
          <div
            className="heist-beam h-full w-full origin-top bg-gradient-to-b from-red-500/0 via-red-500 to-red-500/0 shadow-[0_0_10px_2px_rgba(255,30,30,0.55)]"
            style={
              {
                "--from": `${b.from}deg`,
                "--to": `${b.to}deg`,
                "--speed": `${b.speed * (1 - heat * 0.4)}s`,
              } as React.CSSProperties
            }
          />
        </div>
      ))}

      {/* a red glow from below that grows with the risk */}
      <div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-red-700/40 to-transparent transition-opacity duration-1000"
        style={{ opacity: mood === "vault" ? heat * heat : 0 }}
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
