/**
 * Every game in the hub. The navbar and the landing page are built from this list,
 * so adding a game = adding one entry here + its page under src/app/games/<slug>.
 */
export type GameStatus = "live" | "coming-soon";

export type GameInfo = {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  emoji: string;
  /** Tailwind gradient classes for the game's card */
  gradient: string;
  status: GameStatus;
};

export const GAMES: GameInfo[] = [
  {
    slug: "hit-of-the-year",
    title: "Hit of the Year",
    tagline: "Guess the biggest hit of every year",
    description:
      "Travel from 1970 to today. Each year plays 10 songs — pick the one that ruled the charts.",
    emoji: "💿",
    gradient: "from-amber-400 via-pink-500 to-cyan-400",
    status: "live",
  },
  {
    slug: "most-played",
    title: "Most Played",
    tagline: "Which of these 10 songs is played the most?",
    description:
      "Pick a genre, then guess the most played song out of 10. Fresh songs every game — alone or with friends.",
    emoji: "🔥",
    gradient: "from-red-500 via-fuchsia-500 to-violet-500",
    status: "live",
  },
];

export const gameHref = (game: GameInfo) => `/games/${game.slug}`;
export const liveGames = () => GAMES.filter((g) => g.status === "live");
