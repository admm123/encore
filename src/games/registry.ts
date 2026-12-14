import type { Messages } from "@/i18n";

/**
 * Every game in the hub. The navbar and the tenants' home pages are built from this list,
 * so adding a game = adding one entry here + its page under src/app/games/<slug>.
 */
export type GameStatus = "live" | "coming-soon";

export type GameInfo = {
  /** its texts are in src/i18n/messages (games.<slug>) */
  slug: keyof Messages["games"];
  /** which world the game belongs to (see config/tenants.ts) */
  tenant: "songs" | "movies" | "world";
  title: string;
  /** the name in Slovak, when it differs */
  titleSk?: string;
  /** Tailwind gradient classes for the game's card */
  gradient: string;
  status: GameStatus;
  /** a new one every day, the same for everyone: promoted on the home pages (see games/daily.ts) */
  daily?: true;
};

export const GAMES: GameInfo[] = [
  {
    slug: "hit-of-the-year",
    tenant: "songs",
    title: "Hit of the Year",
    gradient: "from-amber-400 via-pink-500 to-cyan-400",
    status: "live",
  },
  {
    slug: "most-played",
    tenant: "songs",
    title: "Most Played",
    gradient: "from-red-500 via-fuchsia-500 to-violet-500",
    status: "live",
  },
  {
    slug: "higher-lower",
    tenant: "songs",
    title: "Higher or Lower",
    gradient: "from-emerald-400 via-cyan-500 to-blue-600",
    status: "live",
  },
  {
    slug: "box-office",
    tenant: "movies",
    title: "Box Office",
    gradient: "from-amber-300 via-orange-500 to-red-600",
    status: "live",
  },
  {
    slug: "heist",
    tenant: "movies",
    title: "The Heist",
    gradient: "from-lime-300 via-emerald-500 to-teal-700",
    daily: true,
    // still being built: playable on the developer's computer only
    status: "live",
  },
  {
    slug: "hranice",
    tenant: "world",
    title: "Borders",
    titleSk: "Hranice",
    gradient: "from-sky-300 via-cyan-500 to-emerald-600",
    // still being built: playable on the developer's computer only
    status: process.env.NODE_ENV === "development" ? "live" : "coming-soon",
  },
];

/** The daily games that can be played now, of one tenant or all. */
export const dailyGames = (tenant?: GameInfo["tenant"]) =>
  GAMES.filter(
    (g) => g.daily && g.status === "live" && (!tenant || g.tenant === tenant),
  );

export const gameHref = (game: GameInfo) => `/games/${game.slug}`;

/** The game's name in the language of the page. */
export const titleOf = (game: GameInfo, locale: string) =>
  (locale === "sk" && game.titleSk) || game.title;
