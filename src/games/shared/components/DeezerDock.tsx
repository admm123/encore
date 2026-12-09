"use client";
import {
  WIDGET_ORIGIN,
  type PreviewPlayer,
} from "@/lib/audio/usePreviewPlayer";

/**
 * The official Deezer Widget playing the current song (Deezer's terms: sound only through their
 * widget; it carries Deezer's logo and links to the song on Deezer). Shown only while a song is
 * loading, playing or paused (a widget left mounted would start again by itself); otherwise a
 * placeholder of the same size keeps the layout still.
 */
export function DeezerDock({ player }: { player: PreviewPlayer }) {
  const w = player.widget;
  const active =
    w !== null &&
    (player.loadingId ?? player.playingId ?? player.pausedId) === w.trackId;
  return (
    <div className="relative h-[150px] w-full overflow-hidden rounded-2xl bg-white/[0.03] ring-1 ring-white/10 sm:w-[22rem]">
      {active ? (
        <iframe
          key={w.nonce}
          ref={player.frame}
          title="Deezer player"
          src={`${WIDGET_ORIGIN}/widget/dark/track/${w.trackId}?autoplay=1&tracklist=false&hideRedirectModal=1`}
          className="block h-full w-full"
          allow="encrypted-media; autoplay; clipboard-write"
        />
      ) : (
        <div className="flex h-full items-center justify-center text-sm text-white/30">
          ♪ Click a song to play it
        </div>
      )}
    </div>
  );
}
