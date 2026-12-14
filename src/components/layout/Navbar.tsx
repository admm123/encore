"use client";
import { useLocale, useT } from "@/i18n/client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { LanguageSwitch } from "@/components/layout/LanguageSwitch";
import { GameIcon } from "@/components/ui/GameIcon";
import { SITE } from "@/config/site";
import { TENANTS, tenantGames, tenantOf } from "@/config/tenants";
import { gameHref, titleOf } from "@/games/registry";

export function Navbar() {
  const t = useT();
  const locale = useLocale();
  const pathname = usePathname();
  const tenant = tenantOf(pathname);
  // the menu lists the current tenant's games only
  const games = tenant ? tenantGames(tenant) : [];
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // close the games menu on navigation and on outside click
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <nav className="sticky top-0 z-40 h-[var(--nav-h)] border-b border-white/10 bg-[#07070c]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        <Link
          href="/"
          className="font-display flex h-14 items-center gap-2 text-xl font-extrabold tracking-tight"
        >
          <span className="inline-block h-6 w-6 shrink-0 rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400 ring-4 ring-white/10" />
          {/* very narrow phones: the round logo alone, so the menu stays on one line */}
          <span className="max-[399px]:sr-only">{SITE.name}</span>
        </Link>

        <div className="flex h-14 items-center gap-1 sm:gap-3">
          {/* hidden on the start page (globals.css): the cards are the switch there */}
          <div className="tenant-switch flex rounded-full bg-white/5 p-1 text-xs font-semibold sm:text-sm">
            {TENANTS.map((tenantInfo) => (
              <Link
                key={tenantInfo.id}
                href={tenantInfo.href}
                aria-current={tenantInfo.id === tenant ? "true" : undefined}
                className={`rounded-full px-2.5 py-1 transition sm:px-3 ${tenantInfo.id === tenant ? "bg-white text-black" : "text-white/60 hover:text-white"}`}
              >
                {t.tenants[tenantInfo.id].name}
              </Link>
            ))}
          </div>
          {games.length > 0 && (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                className="flex items-center gap-1 rounded-full px-2.5 py-2 text-sm sm:px-4 font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {t.nav.games}{" "}
                <span className={`transition ${open ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </button>
              {open && (
                <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#111118]/95 p-2 shadow-2xl backdrop-blur-xl">
                  {games.map((game) => {
                    const live = game.status === "live";
                    const active = pathname === gameHref(game);
                    const body = (
                      <>
                        <GameIcon game={game} className="h-9 w-9" />
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            {titleOf(game, locale)}
                          </span>
                          <span className="block truncate text-xs text-white/50">
                            {live
                              ? t.games[game.slug].tagline
                              : t.nav.comingSoon}
                          </span>
                        </span>
                      </>
                    );
                    return live ? (
                      <Link
                        key={game.slug}
                        href={gameHref(game)}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2 transition hover:bg-white/10 ${active ? "bg-white/10" : ""}`}
                      >
                        {body}
                      </Link>
                    ) : (
                      <div
                        key={game.slug}
                        className="flex items-center gap-3 rounded-xl px-3 py-2 opacity-40"
                      >
                        {body}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          <LanguageSwitch />
        </div>
      </div>
    </nav>
  );
}
