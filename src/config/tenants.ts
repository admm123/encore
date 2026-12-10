import { GAMES, gameHref, type GameInfo } from "@/games/registry";

/**
 * The two worlds of the site. "/" lets the visitor pick one; each has its own home page and its
 * own games (GameInfo.tenant in the games registry).
 */
export type TenantId = GameInfo["tenant"];

export type TenantInfo = {
  id: TenantId;
  name: string;
  href: string;
  emoji: string;
  tagline: string;
  /** picture of the card on the start page */
  card: string;
};

export const TENANTS: TenantInfo[] = [
  {
    id: "songs",
    name: "Songs",
    href: "/songs",
    emoji: "🎵",
    tagline: "Guess the hits, beat your friends",
    card: "/images/card-songs.webp",
  },
  {
    id: "movies",
    name: "Movies",
    href: "/movies",
    emoji: "🎬",
    tagline: "Lights off. The show starts soon",
    card: "/images/card-movies.webp",
  },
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
