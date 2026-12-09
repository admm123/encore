import { SITE } from "@/config/site";
import { LegalLinks } from "./LegalLinks";

/**
 * Site footer. The home page is a single screen that shows the credits itself, so it hides this
 * footer with CSS (main[data-home] in globals.css): no client code, works in every build.
 */
export function Footer() {
  return (
    <footer className="site-footer relative z-10 border-t border-white/10 py-8 text-center text-xs text-white/40">
      <p>
        {SITE.name} · {SITE.tagline}
      </p>
      <p className="mt-1">{SITE.credits}</p>
      <LegalLinks className="mt-3" />
    </footer>
  );
}
