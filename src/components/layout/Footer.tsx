"use client";
import { useT } from "@/i18n/client";
import { usePathname } from "next/navigation";
import { SITE } from "@/config/site";
import { tenantOf } from "@/config/tenants";
import { LegalLinks } from "./LegalLinks";

/**
 * Site footer with the credits of the current tenant only; shared pages just show the tagline.
 * It stays below the games' panels (they use z-10 and up). The home pages show the credits
 * themselves and hide this footer with CSS (main[data-home] in globals.css).
 */
export function Footer() {
  const t = useT();
  const tenant = tenantOf(usePathname());
  return (
    <footer className="site-footer relative z-[5] border-t border-white/10 px-4 py-8 text-center text-xs text-white/40">
      <p>
        {tenant
          ? t.tenants[tenant].credits
          : `${SITE.name} · ${t.site.tagline}`}
      </p>
      {tenant === "movies" && <TmdbNotice />}
      <LegalLinks className="mt-3" />
    </footer>
  );
}

/** TMDB asks every site that uses its posters to show its logo and this sentence. */
function TmdbNotice() {
  return (
    <p className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
      <a
        href="https://www.themoviedb.org"
        className="opacity-80 hover:opacity-100"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tmdb.svg" alt="TMDB" className="h-2.5" />
      </a>
      This website uses TMDB and the TMDB APIs but is not endorsed, certified,
      or otherwise approved by TMDB.
    </p>
  );
}
