import { SITE } from "@/config/site";

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-white/40">
      <p>
        {SITE.name} · {SITE.tagline}
      </p>
      <p className="mt-1">Song previews and popularity by Deezer · Release dates from MusicBrainz · Play counts from ListenBrainz</p>
    </footer>
  );
}
