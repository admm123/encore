"use client";
import { usePathname } from "next/navigation";
import { SITE } from "@/config/site";
import { LegalLinks } from "./LegalLinks";

/** Site footer; the home page is a single screen and shows the credits itself. */
export function Footer() {
  if (usePathname() === "/") return null;
  return (
    <footer className="relative z-10 border-t border-white/10 py-8 text-center text-xs text-white/40">
      <p>
        {SITE.name} · {SITE.tagline}
      </p>
      <p className="mt-1">{SITE.credits}</p>
      <LegalLinks className="mt-3" />
    </footer>
  );
}
