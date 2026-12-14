import type { ReactNode } from "react";

const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("en");
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/**
 * Every text of the site in English. The other languages have the same shape (type Messages), so
 * a missing text is a type error. Texts with numbers or names in them are functions.
 */
export const en = {
  site: {
    tagline: "Song and movie minigames. One more round.",
    description:
      "Encore is a hub of quick minigames about songs and movies. Guess the hits, beat your friends, play one more round.",
  },
  number: (n: number) => full.format(n),
  compact: (n: number) => compact.format(n),
  /** 2743577587 → "$2.74B", 103290500 → "$103.3M" */
  money: (dollars: number) =>
    dollars === 0
      ? "$0"
      : dollars >= 1e9
        ? `$${(dollars / 1e9).toFixed(2)}B`
        : `$${(dollars / 1e6).toFixed(1)}M`,
  /** the word after a number of points */
  pts: (n: number): string => plural(n, "pt", "pts"),
  date: (d: Date) => d.toLocaleDateString("en-GB", { dateStyle: "long" }),

  nav: {
    games: "Games",
    comingSoon: "Coming soon",
    language: "Language",
  },
  footer: {
    nonCommercial: "Free, non-commercial hobby project. No ads, no income.",
    legal: "Legal",
    impressum: "Impressum",
    privacy: "Privacy",
    terms: "Terms",
    photo: "Photo",
    photos: "Photos",
  },
  music: {
    on: "Music on",
    play: "Play music",
    off: "Music off",
    turnOn: "Turn background music on",
    turnOff: "Turn background music off",
  },
  fullscreen: {
    enter: "Fullscreen",
    exit: "Exit fullscreen",
    exitHint: "Exit fullscreen (Esc)",
  },
  unavailable: {
    title: "Short intermission",
    text: "Something went wrong on our side. Please try again in a minute.",
  },

  start: { title: "What are we playing?" },
  arcade: {
    all: "All",
    todaysChallenge: "Today's challenge",
    newIn: "New one in",
    play: "Play now",
    playersToday: (n: number) =>
      `${full.format(n)} ${plural(n, "player", "players")} today`,
    escaped: (p: number) => `${p}% got away`,
    bestHaul: (p: number) => `biggest haul: ${p}% of the vault`,
    beFirst: "Nobody has played today's yet",
    playedToday: (n: number) =>
      `${full.format(n)} ${plural(n, "game", "games")} played today`,
    quiet: "Fresh start – no games played yet today",
    live: "Live",
    lastPlayed: (ago: string) => `played ${ago}`,
    today: (n: number) => `${full.format(n)} today`,
    ago: {
      now: "just now",
      minutes: (n: number) => `${n} min ago`,
      hours: (n: number) => `${n} h ago`,
      days: (n: number) => (n === 1 ? "yesterday" : `${n} days ago`),
    },
    streak: (n: number) => `a streak of ${n}`,
    escapedWith: (p: number) => `escaped with ${p}% of the vault`,
    caught: "caught by the police",
    multi: (players: number, top: number) =>
      `${players} players · the winner scored ${full.format(top)}`,
    scored: (n: number) =>
      `scored ${full.format(n)} ${plural(n, "point", "points")}`,
    finished: "finished a game",
  },
  daily: {
    label: "Daily",
  },
  tenants: {
    songs: {
      name: "Songs",
      tagline: "Guess the hits, beat your friends",
      slogan: "Music minigames. One more round.",
      description:
        "Quick music minigames. Guess the hits, beat your friends, play one more round.",
      credits:
        "Song previews and popularity by Deezer · Release dates from MusicBrainz · Play counts from ListenBrainz",
    },
    movies: {
      name: "Movies",
      tagline: "Guess the blockbusters, beat your friends",
      slogan: "Movie minigames. One more round.",
      description:
        "Quick movie minigames. Guess the blockbusters, beat your friends, play one more round.",
      credits:
        "Box office and film details from Wikipedia and Wikidata · Posters from TMDB",
    },
    world: {
      name: "World",
      tagline: "Conquer Europe with what you know",
      slogan: "Knowledge minigames. One more round.",
      description:
        "Quick knowledge minigames. Conquer countries, beat your friends, play one more round.",
      credits: "Facts about countries from Wikidata",
    },
  },
  cards: {
    plays: (n: number) => `${full.format(n)} ${plural(n, "play", "plays")}`,
    more: "More to come",
    moreText: "New games are on the way",
  },
  /** the games' names stay the same in every language */
  games: {
    "hit-of-the-year": {
      tagline: "Guess the biggest hit of every year",
      description:
        "Music game: guess the biggest hit of every year since 1970. Play alone or with friends.",
    },
    "most-played": {
      tagline: "Which of these 10 songs is played the most?",
      description:
        "Music game: pick a genre and guess which of 10 songs has been played the most. New songs every game.",
    },
    "higher-lower": {
      tagline: "More plays or fewer? Keep the streak alive",
      description:
        "Music game: does the next song have more plays or fewer? Keep your streak alive.",
    },
    "box-office": {
      tagline: "Which of these 10 films made the most?",
      description:
        "Movie game: guess which of 10 well-known films made the most money worldwide. New films every game, alone or with friends.",
    },
    heist: {
      tagline: "Name films, fill the bag, don't trip the alarm",
      description:
        "Daily movie game: name five films. What they earned goes into your bag. Get as close to the vault's amount as you can, but never above it.",
    },
    hranice: {
      tagline: "Conquer Europe, one question at a time",
      description:
        "Knowledge game for 2–4 players at one computer: pick a capital, claim countries and win battles with questions about the land you fight over.",
    },
  },

  /* ------------------------------------------------ shared by the games */
  consent: {
    title: "Songs play through Deezer",
    text: (policy: ReactNode): ReactNode => (
      <>
        The song previews, covers and artist pictures come from Deezer and load
        from Deezer&apos;s servers. Deezer receives your IP address and may
        store cookies on your device. Details in our {policy}.
      </>
    ),
    policy: "privacy policy",
    cancel: "Cancel",
    agree: "Agree and play",
    given: "You have allowed the Deezer player in this browser.",
    withdraw: "Withdraw consent",
    notGiven:
      "The Deezer player is not allowed in this browser. You will be asked before the next game starts.",
  },
  player: {
    tap: "Tap a song to load it",
    click: "Click a song to play it",
    tapInside: "👆 Tap ▶ in the Deezer player to hear the song",
    title: "Deezer player",
    pause: "Pause",
    resume: "Resume",
    preview: "Play preview",
    unavailable: "preview unavailable",
    listen: "Listen on Deezer ↗",
  },
  intro: {
    rounds: "Rounds",
    genre: "Genre",
    songsFrom: "Songs from",
    soon: "soon",
    newGame: "New game",
    startRounds: (n: number) => `Start — ${n} rounds`,
    startYear: (year: number) => `Start — ${year}`,
    continueRound: (n: number, total: number) =>
      `Continue — round ${n} of ${total}`,
    continueYear: (year: number) => `Continue from ${year}`,
    saved: (names: string) => `Saved game: ${names}`,
    sameName: "Two players have the same name.",
  },
  players: {
    title: "Who's playing?",
    name: (n: number) => `Player ${n}`,
    nickname: (n: number) => `Nickname of player ${n}`,
    remove: (n: number) => `Remove player ${n}`,
    add: "+ Add player",
    alone: "Playing alone? Add friends to compete.",
    turns: {
      song: "Players take turns picking a song each round.",
      film: "Players take turns picking a film each round.",
    },
  },
  round: {
    round: "Round",
    last: "Last round",
    number: (n: number) => `Round ${n}`,
    next: (n: number) => `Round ${n} →`,
    results: "Results",
    inARow: (n: number) => `${n} in a row`,
    turnOf: (name: string) => `${name}'s turn`,
    pickOf: (n: number, total: number) => `pick ${n} of ${total}`,
    pick: "Pick",
    yourPick: "Your pick",
    songOf: (n: number, total: number) => `Song ${n} / ${total}`,
    nextSong: "Next song →",
    skipAll: "Skip all ⏭",
    playAgain: "↻ Play all again",
    showAll: "Show all ⏭",
    hintRevealed: "Click a song to hear it again.",
    hintListening:
      "Listen… the songs arrive one by one. Click beside the cards to skip a song.",
    hintSolo: (button: string) =>
      `Click a card to hear it again. When you're sure, press “${button}”`,
    hintGroup:
      "Click a card to hear it again. Picks stay visible — choose wisely.",
    correct: (points: number) => `Correct! +${points} 🎉`,
    closeSong: "So close — that's the #2 song!",
    closeFilm: "So close — that's the #2 film!",
    miss: "Not quite!",
  },
  results: {
    playAgain: "Play again",
    addPlayers: "Add players",
    changePlayers: "Change players",
    tie: "It's a tie! 🤝",
    wins: (name: string) => `🏆 ${name} wins!`,
    player: "Player",
    points: "Points",
    seconds: "#2s",
    gotIt: (n: number, total: number) => `${n}/${total} got it`,
    over: "Game over",
    runnersUp: (n: number) => `${n} ${plural(n, "runner-up", "runners-up")}`,
  },
  /** "The '70s" for 1970 */
  decade: (decade: number) =>
    decade < 2000 ? `The '${decade % 100}s` : `The ${decade}s`,

  /* ------------------------------------------------------------ the games */
  hitOfTheYear: {
    editions: { "cz-sk": "Czech & Slovak", world: "World" } as Record<
      string,
      string
    >,
    hits: { "cz-sk": "Czech & Slovak hits", world: "World hits" } as Record<
      string,
      string
    >,
    anyHits: "Hits",
    intro:
      "Travel through time, year by year. Each year plays 10 songs — guess which one was the biggest hit.",
    rules: (top: number, second: number) =>
      `The year's hit = ${top} points, the second-biggest song = ${second}.`,
    question: "Which song ruled this year?",
    badge: "👑 Hit of the year",
    pick: "This is the hit!",
    reveal: (year: number) => `The biggest hit of ${year}`,
    tops: (n: number) => `${n} ${plural(n, "hit", "hits")}`,
    seconds: (n: number) =>
      `${n} ${plural(n, "second-biggest song", "second-biggest songs")}`,
    topsShort: "Hits",
    over: "End of the journey",
    /** best to worst */
    verdicts: [
      "You're a walking hit parade! 🏆",
      "Excellent! Any radio station would hire you. 📻",
      "Solid, but put a few more records on. 🎧",
      "Time for a hits marathon! 💿",
    ],
  },
  mostPlayed: {
    intro: (songs: number) =>
      `10 songs, one question: which one has been played the most? Every game deals new songs${songs ? ` from ${full.format(songs)}` : ""}.`,
    rules: (top: number, second: number) =>
      `The most played song = ${top} points, the second most played = ${second}.`,
    sources:
      "Play counts: ListenBrainz (when every song in a round has one, otherwise Deezer popularity decides).",
    dealing: "Dealing songs…",
    error: "Couldn't deal the songs. Please try again in a moment.",
    question: "Which song has the most plays?",
    badge: "🔥 Most played",
    pick: "Most played!",
    revealPlays: "The most played song",
    revealPopular: "The most popular song",
    plays: (n: number) => `${compact.format(n)} ${plural(n, "play", "plays")}`,
    score: (n: number) => `Deezer score ${compact.format(n)}`,
    tops: (n: number) =>
      `${n} ${plural(n, "most played song", "most played songs")}`,
    winners: "The most played song of each round",
    verdicts: [
      "You know the scene inside out! 🏆",
      "Strong! Mainstage material. 🔥",
      "Not bad — a few more festivals and you're there. 🎧",
      "Time to crank up the playlists! 🔊",
    ],
  },
  higherLower: {
    intro: (
      <>
        You see how often one song was played. Does the next one have{" "}
        <strong className="text-white">more</strong> plays or{" "}
        <strong className="text-white">fewer</strong>? One wrong guess ends your
        streak.
      </>
    ) as ReactNode,
    bestStreak: "Your best streak:",
    start: "Start ▶",
    loading: "Loading songs…",
    error: "Couldn't load songs. Please try again.",
    sources:
      "Play counts: ListenBrainz listens, all versions of a song added up.",
    best: "Best",
    streak: "Streak",
    beatAll: "You beat them all! 🏆",
    changeGenre: "Change genre",
    known: "This song has",
    unknown: "And this one?",
    higher: "Higher",
    lower: "Lower",
    right: "Right! +1",
    wrongMore: "Wrong — it has more plays",
    wrongFewer: "Wrong — it has fewer plays",
    keyboard: "Keyboard: ↑ higher · ↓ lower",
    plays: (n: number) => plural(n, "play", "plays"),
    onDeezer: (title: string) => `${title} on Deezer ↗`,
  },
  boxOffice: {
    intro: (films: number) =>
      `10 well-known films, one question: which one made the most money? Every game deals new films from ${films}.`,
    rules: (top: number, second: number) =>
      `The film that made the most = ${top} points, the #2 = ${second}.`,
    sources:
      "The money is what cinemas took worldwide, all releases together, not adjusted for inflation.",
    dealing: "Dealing films…",
    error: "Couldn't deal the films. Please try again in a moment.",
    question: "Which film made the most money?",
    worldwide: (
      <>
        Which film made the most money{" "}
        <strong className="text-white">worldwide</strong>?
      </>
    ) as ReactNode,
    hint: "Pick the film you think made the most.",
    badge: "👑 Made the most",
    pick: "This one!",
    reveal: "The biggest film of this round",
    tops: (n: number) => `${n} ${plural(n, "biggest film", "biggest films")}`,
    winners: "The biggest film of each round",
    by: (director: string) => `by ${director}`,
    pickLabel: (title: string) => `Pick ${title}`,
    resultLabel: (title: string, rank: number, money: string) =>
      `${title}: number ${rank}, ${money}`,
    over: "The end",
    verdicts: [
      "Hollywood should ask you before every release! 🏆",
      "Excellent! You clearly never left the cinema. 🍿",
      "Solid, but a few more movie nights won't hurt. 🎟️",
      "Time for a movie marathon! 🎬",
    ],
  },
  heist: {
    daily: (date: string) => `The vault of ${date}`,
    practice: "Practice heist",
    inVault: "In the vault",
    rules: (seconds: number) => [
      "Five questions. Answer each one with a film.",
      "What the film earned in cinemas goes into your bag.",
      "Get as close to the vault's amount as you can. Go over it, and the alarm rings: everything is lost.",
      `You have ${seconds} seconds per question, and you can run with the money at any time.`,
    ],
    start: "Open the vault",
    startPractice: "Practice heist",
    resume: "Continue the heist",
    once: "One vault a day, the same for everyone. You can practise as often as you like.",
    loading: "Cracking the lock…",
    error: "That didn't work. Please try again in a moment.",
    question: (n: number, total: number) => `Question ${n} of ${total}`,
    placeholder: "Type a film (English or Slovak name)…",
    label: "Film title",
    unknown: "We don't know a film like that.",
    didYouMean: "Did you mean",
    enterYes: "Enter = yes",
    sound: "Sound",
    /** smallest to biggest haul, see lib/ranks.ts */
    ranks: [
      "Loose Change",
      "Pickpocket",
      "Cat Burglar",
      "Safecracker",
      "Bank Robber",
      "Mastermind",
      "Heist of the Century",
    ],
    rankOf: (place: number, of: number) =>
      of === 1
        ? "The only film that fits"
        : `No. ${place} of ${of} films that fit`,
    getaway: "The getaway car is here!",
    /** the parts of town the robber runs through */
    zones: ["Downtown", "City Park", "River Bridge", "Suburbs", "The Docks"],
    credits: {
      photos: "Photos",
      edited: "edited",
      robber: "Robber",
      sounds: "Music and sounds",
      films: "Posters and film details",
    },
    rejected: {
      wrong: (film: string) =>
        `${film} doesn't fit the question. Try another one!`,
      used: (film: string) => `${film} is already in your bag.`,
      "no-earnings": (film: string) =>
        `${film} fits, but has no known cinema earnings. Try another one!`,
      choose: (film: string) =>
        `More than one film called ${film} fits. Which one do you mean?`,
    },
    inBag: "In the bag",
    left: (money: string) => `${money} to go`,
    over: (money: string) => `${money} too much`,
    timeUp: "Time's up! Nothing goes into the bag.",
    next: (n: number) => `Question ${n} →`,
    run: (percent: number) => `Run with ${percent}%`,
    lastOne: "One question left. Risk it or run?",
    escaped: "You got away!",
    empty: "You left with an empty bag.",
    caught: "Alarm! You're caught.",
    ofVault: (percent: number) => `${percent}% of the vault`,
    lost: (money: string) => `You had ${money} in the bag. All gone.`,
    verdicts: [
      "The perfect crime. Nobody will ever know. 💎",
      "A professional job! 🕶️",
      "Not bad, but there was a lot left in there. 💰",
      "That barely pays for the getaway car. 🚗",
    ],
    yourFilms: "Your films",
    noAnswer: "no film",
    tomorrow: "The next vault opens at midnight.",
    ranking: {
      title: "Today's crew",
      first:
        "You're the first to finish today's vault. Come back later to see how the others did!",
      place: (place: number, players: number) =>
        `Place ${place} of ${players} today`,
      better: (percent: number) => `Better than ${percent}% of today's players`,
      players: (n: number) => (n === 1 ? "1 player" : `${n} players`),
      you: "You",
      percent: (n: number) => `${n}%`,
      axis: "Share of the vault taken",
      caughtNote: "Caught players count as 0%.",
      step: (from: number, to: number) => `${from}–${to}%`,
      chart: (players: number, mine: number) =>
        `How ${players} players did today, by the share of the vault they took. Your result: ${mine}%.`,
    },
  },
  hranice: {
    tagline: "Conquer Europe, one question at a time",
    rules: [
      "2–4 players at one computer. Everyone picks a capital.",
      "On your turn, choose a country that touches yours. A free one: answer one question and it's yours. Sometimes you choose the answer, sometimes you type it.",
      "An enemy's country (as soon as your lands touch): a battle of 3 rounds. In each round the attacker gets a question, then the defender gets a different one. Right beats wrong; if both are right, the faster one wins. A draw: the defender keeps it.",
      "Most questions are about history. Take your time: nobody rushes you, but in a battle the faster right answer wins.",
      "A capital has 3 towers: every battle won breaks one. When it falls, its player is out and all their land changes hands.",
      "The last player standing rules Europe.",
    ],
    players: "Players",
    playersNote: "2–4 players take turns at this computer.",
    start: "Start the game",
    resume: "Continue the game",
    newGame: "New game",
    confirmNew: "Start a new game? The current one will be lost.",
    pickCapital: (name: string) => `${name}, pick your capital`,
    pickCapitalHint: "Not next to another player's capital.",
    yourTurn: (name: string) => `${name}, your turn`,
    hintFree: "Choose a free country next to yours.",
    hintAttack: "Take a free country or attack an enemy next to you!",
    territories: (n: number) => `${n} ${n === 1 ? "country" : "countries"}`,
    towers: (n: number) => `${n} ${n === 1 ? "tower" : "towers"}`,
    capital: "Capital",
    out: "Out",
    free: "Free",
    ownedBy: (name: string) => `${name}'s`,
    loading: "Loading the questions…",
    loadFailed:
      "The questions didn't load. Check your connection and try again.",
    retry: "Try again",
    claimTitle: (country: string) => `Claim ${country}`,
    battleTitle: (country: string) => `Battle for ${country}`,
    attacker: "Attacker",
    defender: "Defender",
    round: (n: number, of: number) => `Round ${n} of ${of}`,
    questionFor: (name: string) => `${name}'s question`,
    ready: "Show my question",
    readyNote:
      "Your time counts from the click. It only matters if you both answer right.",
    otherLooks: "Only one of you answers now.",
    right: "Right!",
    wrong: "Wrong",
    rightWas: (answer: string) => `The right answer: ${answer}`,
    seconds: (s: number) => `${s.toFixed(1)} s`,
    noAnswer: "no answer",
    typeCountry: "Type a country",
    typeCapital: "Type a city",
    typeYear: "Type a year",
    answer: "Answer",
    dontKnow: "I don't know",
    funFact: "Fun fact",
    music: "Music",
    sounds: "Sounds",
    didYouMean: (name: string) => `Did you mean ${name}? Enter = yes`,
    unknownCountry: "We don't know that country. Check the spelling.",
    unknownCapital: "We don't know that city. Check the spelling.",
    notAYear: "Type a year, e.g. 1848.",
    yearTolerance: (n: number) =>
      `Up to ${n} ${n === 1 ? "year" : "years"} off still counts.`,
    closeEnough: (answer: string) => `Close enough! It was ${answer}.`,
    roundWonBy: (name: string) => `${name} wins the round`,
    roundFaster: "Both right: the faster one wins.",
    roundNobody: "Nobody wins the round",
    nextRound: "Next round →",
    toResult: "Result →",
    battleWonBy: (name: string) => `${name} wins the battle!`,
    battleDraw: "A draw: the defender holds on.",
    continue: "Continue",
    events: {
      claimed: "Claimed!",
      claimFailed: "Wrong answer",
      stillFree: (country: string) => `${country} stays free`,
      conquered: "Conquered!",
      defended: "Defended!",
      towerHit: "The capital is hit!",
      towersLeft: (country: string, n: number) =>
        `${country}: ${n} ${n === 1 ? "tower" : "towers"} left`,
      capitalFell: "A capital fell!",
      isOut: (loser: string, winner: string) =>
        `${loser} is out. All their land goes to ${winner}.`,
      skipped: (name: string) => `${name} has no move: next player.`,
      claimedBy: (name: string, country: string) => `${name} claims ${country}`,
      conqueredBy: (name: string, country: string, from: string) =>
        `${name} takes ${country} from ${from}`,
      defendedBy: (name: string, country: string) =>
        `${name} holds on to ${country}`,
      nextTurn: (name: string) => `Next: ${name}`,
    },
    winner: (name: string) => `${name} rules Europe!`,
    playAgain: "Play again",
    credits:
      "Map: Natural Earth · Facts: Wikidata · Flags: Wikimedia Commons · Fun facts: partly Wikipedia (CC BY-SA 4.0)",
  },
  legal: {
    updated: (date: string) => `Last updated: ${date}`,
    noOwner: "The site owner's details are not configured yet.",
    email: "Email",
  },
};

export type Messages = typeof en;
