"use client";
import { useEffect, useRef } from "react";
import {
  WIDGET_ORIGIN,
  type PreviewPlayer,
} from "@/lib/audio/usePreviewPlayer";

/**
 * The official Deezer Widget playing the current song (Deezer's terms: sound only through their
 * widget; it carries Deezer's logo and links to the song on Deezer). Shown only while a song is
 * loading, playing or paused (a widget left mounted would start again by itself); otherwise a
 * placeholder of the same size keeps the layout still. On phones the visitor starts each song
 * with ▶ in the widget: a hint says so and the widget scrolls into view.
 */
export function DeezerDock({ player }: { player: PreviewPlayer }) {
  const w = player.widget;
  const box = useRef<HTMLDivElement>(null);
  const active =
    w !== null &&
    (player.loadingId ?? player.playingId ?? player.pausedId) === w.trackId;
  const waiting = w !== null && player.waitingForTap === w.trackId;

  useEffect(() => {
    if (waiting)
      box.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [waiting, w?.nonce]);

  return (
    <div ref={box} className="flex w-full flex-col gap-2 sm:w-[22rem]">
      <div
        className={`relative h-[150px] w-full overflow-hidden rounded-2xl bg-white/[0.03] ring-1 transition ${
          waiting ? "ring-2 ring-white/70" : "ring-white/10"
        }`}
      >
        {active ? (
          <iframe
            key={w.nonce}
            ref={player.frame}
            title="Deezer player"
            src={`${WIDGET_ORIGIN}/widget/dark/track/${w.trackId}?${w.autoplay ? "autoplay=1&" : ""}tracklist=false&hideRedirectModal=1`}
            className="block h-full w-full"
            allow="encrypted-media; autoplay; clipboard-write"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-white/30">
            ♪{" "}
            {player.tapToPlay
              ? "Tap a song to load it"
              : "Click a song to play it"}
          </div>
        )}
      </div>
      {waiting && (
        <p className="animate-pulse text-center text-sm font-semibold text-white">
          👆 Tap ▶ in the Deezer player to hear the song
        </p>
      )}
    </div>
  );
}
