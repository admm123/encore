"use client";
import { useEffect, useRef, useState } from "react";
import { startLounge, type Lounge } from "@/lib/audio/lounge";

const KEY = "encore:home-music";

/**
 * Quiet lounge music on the Songs and Movies home pages. Browsers only allow sound after the visitor did something,
 * so it starts on the first click / key press (unless it was switched off before). Stops when
 * leaving them.
 */
export function HomeMusic() {
  const [on, setOn] = useState(true);
  const [playing, setPlaying] = useState(false);
  const lounge = useRef<Lounge | null>(null);

  useEffect(() => {
    const wanted = localStorage.getItem(KEY) !== "off";
    setOn(wanted);
    if (!wanted) return;
    const start = () => {
      if (lounge.current || localStorage.getItem(KEY) === "off") return;
      lounge.current = startLounge();
      setPlaying(true);
    };
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);
  useEffect(() => () => lounge.current?.stop(), []);

  const toggle = () => {
    if (lounge.current) {
      lounge.current.stop();
      lounge.current = null;
      setPlaying(false);
      setOn(false);
      localStorage.setItem(KEY, "off");
    } else {
      lounge.current = startLounge();
      setPlaying(true);
      setOn(true);
      localStorage.setItem(KEY, "on");
    }
  };

  return (
    <button
      onClick={toggle}
      // the first click on the page also starts the music: don't let this button undo it
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={
        playing ? "Turn background music off" : "Turn background music on"
      }
      className="fixed bottom-4 right-4 z-20 flex items-center gap-2 rounded-full border border-white/10 bg-black/40 px-3 py-1.5 text-xs text-white/60 backdrop-blur transition hover:text-white"
    >
      <span className={playing ? "animate-pulse" : ""}>♫</span>
      {/* phones: only the note, so it doesn't cover the links at the bottom */}
      <span className="hidden sm:inline">
        {playing ? "Music on" : on ? "Play music" : "Music off"}
      </span>
    </button>
  );
}
