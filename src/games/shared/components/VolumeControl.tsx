"use client";
import { useRef } from "react";

/** Speaker button (mute / unmute) with a volume slider next to it. */
export function VolumeControl({
  volume,
  onChange,
  accent,
}: {
  volume: number;
  onChange: (volume: number) => void;
  accent: string;
}) {
  // volume to go back to when unmuting
  const beforeMute = useRef(volume > 0 ? volume : 0.8);
  const muted = volume === 0;
  const toggle = () => {
    if (muted) onChange(beforeMute.current || 0.8);
    else {
      beforeMute.current = volume;
      onChange(0);
    }
  };
  const icon = muted ? "🔇" : volume < 0.34 ? "🔈" : volume < 0.67 ? "🔉" : "🔊";

  return (
    <div className="flex items-center gap-2 rounded-full bg-white/10 py-1 pl-2 pr-3">
      <button
        type="button"
        onClick={toggle}
        aria-label={muted ? "Unmute" : "Mute"}
        title={muted ? "Unmute" : "Mute"}
        className="w-6 text-base leading-none"
      >
        {icon}
      </button>
      <input
        type="range"
        min={0}
        max={100}
        step={1}
        value={Math.round(volume * 100)}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
        aria-label="Volume"
        className="h-1.5 w-20 cursor-pointer appearance-none rounded-full bg-white/20 sm:w-24"
        style={{
          accentColor: accent,
          background: `linear-gradient(to right, ${accent} ${volume * 100}%, rgb(255 255 255 / 0.2) ${volume * 100}%)`,
        }}
      />
    </div>
  );
}
