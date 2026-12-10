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
  tagline: string;
  /** picture of the card on the start page */
  card: string;
  /** where the data comes from (footer) */
  credits: string;
};

export const TENANTS: TenantInfo[] = [
  {
    id: "songs",
    name: "Songs",
    href: "/songs",
    tagline: "Guess the hits, beat your friends",
    card: "/images/card-songs.webp",
    credits:
      "Song previews and popularity by Deezer · Release dates from MusicBrainz · Play counts from ListenBrainz",
  },
  {
    id: "movies",
    name: "Movies",
    href: "/movies",
    tagline: "Guess the blockbusters, beat your friends",
    card: "/images/card-movies.webp",
    credits:
      "Box office and film details from Wikipedia and Wikidata · Posters from TMDB",
  },
];

export const tenantCredits = (tenant: TenantId): string =>
  TENANTS.find((t) => t.id === tenant)!.credits;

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
