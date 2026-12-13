import { GAMES, gameHref, type GameInfo } from "@/games/registry";

/**
 * The worlds of the site. "/" lets the visitor pick one; each has its own home page and its
 * own games (GameInfo.tenant in the games registry). Texts: src/i18n/messages (tenants.<id>).
 */
export type TenantId = GameInfo["tenant"];

export type TenantInfo = {
  id: TenantId;
  href: string;
  /** picture of the card on the start page */
  card: string;
};

export const TENANTS: TenantInfo[] = [
  {
    id: "songs",
    href: "/songs",
    card: "/images/card-songs.webp",
  },
  {
    id: "movies",
    href: "/movies",
    card: "/images/card-movies.webp",
  },
  // still being built: shown on the developer's computer only
  ...(process.env.NODE_ENV === "development"
    ? [
        {
          id: "world" as const,
          href: "/world",
          card: "/images/card-world.webp",
        },
      ]
    : []),
];

export const tenantGames = (tenant: TenantId): GameInfo[] =>
  GAMES.filter((g) => g.tenant === tenant);

/** The tenant a page belongs to; null for shared pages (start page, legal pages, admin). */
export function tenantOf(pathname: string): TenantId | null {
  const inside = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);
  return (
    TENANTS.find((t) => inside(t.href))?.id ??
    GAMES.find((g) => inside(gameHref(g)))?.tenant ??
    null
  );
}
