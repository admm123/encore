"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SITE } from "@/config/site";
import { GAMES, gameHref } from "@/games/registry";

export function Navbar() {
  const pathname = usePathname();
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
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="font-display flex items-center gap-2 text-xl font-extrabold tracking-tight"
        >
          <span className="inline-block h-6 w-6 rounded-full bg-gradient-to-br from-amber-400 via-pink-500 to-cyan-400 ring-4 ring-white/10" />
          {SITE.name}
        </Link>

        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="flex items-center gap-1 rounded-full px-4 py-2 text-sm font-semibold text-white/80 transition hover:bg-white/10 hover:text-white"
          >
            Games{" "}
            <span className={`transition ${open ? "rotate-180" : ""}`}>▾</span>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-72 overflow-hidden rounded-2xl border border-white/10 bg-[#111118]/95 p-2 shadow-2xl backdrop-blur-xl">
              {GAMES.map((game) => {
                const live = game.status === "live";
                const active = pathname === gameHref(game);
                const body = (
                  <>
                    <span className="text-2xl">{game.emoji}</span>
                    <span className="min-w-0">
                      <span className="block font-semibold">{game.title}</span>
                      <span className="block truncate text-xs text-white/50">
                        {live ? game.tagline : "Coming soon"}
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
      </div>
    </nav>
  );
}
