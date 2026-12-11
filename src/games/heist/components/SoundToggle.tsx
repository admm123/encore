"use client";
import { useSyncExternalStore } from "react";
import { useT } from "@/i18n/client";
import { isMuted, onMutedChange, setMuted, unlock } from "../lib/sound";

/** Sound on / off, remembered in this browser. */
export function SoundToggle({ className = "" }: { className?: string }) {
  const t = useT();
  const muted = useSyncExternalStore(onMutedChange, isMuted, () => false);
  return (
    <button
      type="button"
      onClick={() => {
        unlock();
        setMuted(!muted);
      }}
      aria-pressed={!muted}
      aria-label={t.heist.sound}
      title={t.heist.sound}
      className={`grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-black/40 text-white/80 backdrop-blur transition hover:bg-white/15 hover:text-white ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-4.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M11 5 6 9H3v6h3l5 4z" fill="currentColor" />
        {muted ? (
          <path d="m22 9-6 6m0-6 6 6" />
        ) : (
          <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
        )}
      </svg>
    </button>
  );
}
