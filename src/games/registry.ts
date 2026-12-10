/**
 * Every game in the hub. The navbar and the tenants' home pages are built from this list,
 * so adding a game = adding one entry here + its page under src/app/games/<slug>.
 */
export type GameStatus = "live" | "coming-soon";

export type GameInfo = {
  slug: string;
  /** which world the game belongs to (see config/tenants.ts) */
  tenant: "songs" | "movies";
  title: string;
  tagline: string;
  description: string;
  /** Tailwind gradient classes for the game's card */
  gradient: string;
  status: GameStatus;
};

export const GAMES: GameInfo[] = [
  {
    slug: "hit-of-the-year",
    tenant: "songs",
    title: "Hit of the Year",
    tagline: "Guess the biggest hit of every year",
    description:
      "Travel from 1970 to today. Each year plays 10 songs — pick the one that ruled the charts.",
    gradient: "from-amber-400 via-pink-500 to-cyan-400",
    status: "live",
  },
  {
    slug: "most-played",
    tenant: "songs",
    title: "Most Played",
    tagline: "Which of these 10 songs is played the most?",
    description:
      "Pick a genre, then guess the most played song out of 10. Fresh songs every game — alone or with friends.",
    gradient: "from-red-500 via-fuchsia-500 to-violet-500",
    status: "live",
  },
  {
    slug: "higher-lower",
    tenant: "songs",
    title: "Higher or Lower",
    tagline: "More plays or fewer? Keep the streak alive",
    description:
      "Two songs, one question: does the new one have more plays or fewer? One wrong guess ends your streak.",
    gradient: "from-emerald-400 via-cyan-500 to-blue-600",
    status: "live",
  },
  {
    slug: "blockbuster-of-the-year",
    tenant: "movies",
    title: "Blockbuster of the Year",
    tagline: "Which film made the most money?",
    description:
      "Travel from 1970 to today. Each year shows 10 films — pick the one that earned the most at the box office.",
    gradient: "from-amber-300 via-orange-500 to-red-600",
    status: "live",
  },
];

export const gameHref = (game: GameInfo) => `/games/${game.slug}`;
