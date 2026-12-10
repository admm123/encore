/**
 * Database tables. Change this file, then `npm run db:generate` (writes a migration)
 * and `npm run db:migrate` (applies it).
 */
import {
  bigint,
  date,
  index,
  integer,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------ hub catalog */

/** Games of the hub (synced from src/games/registry.ts by the seed). */
export const games = pgTable("games", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  status: text("status", { enum: ["live", "coming-soon"] }).notNull(),
  createdAt: createdAt(),
});

/* ------------------------------------------------------ Hit of the Year */

/** A song set of a game, by country/language: "Czech & Slovak", later "Poland", … */
export const editions = pgTable("editions", {
  id: text("id").primaryKey(), // e.g. "cz-sk"
  gameSlug: text("game_slug")
    .notNull()
    .references(() => games.slug),
  name: text("name").notNull(),
  flag: text("flag").notNull(), // emoji
  countries: text("countries").array().notNull(), // ISO codes, e.g. {CZ,SK}
  status: text("status", { enum: ["live", "coming-soon"] }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

/** Songs, keyed by their Deezer track id. */
export const songs = pgTable("songs", {
  id: bigint("id", { mode: "number" }).primaryKey(), // Deezer track id
  artist: text("artist").notNull(),
  title: text("title").notNull(),
  country: text("country"), // ISO code; null when unknown (World edition)
  createdAt: createdAt(),
});

/** One year of an edition: which song was the hit and which the #2. */
export const rounds = pgTable(
  "rounds",
  {
    id: serial("id").primaryKey(),
    editionId: text("edition_id")
      .notNull()
      .references(() => editions.id),
    year: integer("year").notNull(),
    hitSongId: bigint("hit_song_id", { mode: "number" })
      .notNull()
      .references(() => songs.id),
    runnerUpSongId: bigint("runner_up_song_id", { mode: "number" })
      .notNull()
      .references(() => songs.id),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("rounds_edition_year").on(t.editionId, t.year)],
);

/** The 10 songs played in a round. */
export const roundSongs = pgTable(
  "round_songs",
  {
    roundId: integer("round_id")
      .notNull()
      .references(() => rounds.id, { onDelete: "cascade" }),
    songId: bigint("song_id", { mode: "number" })
      .notNull()
      .references(() => songs.id),
    position: integer("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.roundId, t.songId] }), index("round_songs_song").on(t.songId)],
);

/* --------------------------------------------- anonymous usage statistics */
/*
 * No cookies, no IP addresses, no nicknames are stored. A visitor is counted per day by a
 * hash of (IP + browser + a random salt of that day). The salt is deleted when the day ends,
 * so a hash can't be traced back or linked to the same person on another day.
 */

/** The random salt of each day; only today's row is kept. */
export const dailySalts = pgTable("daily_salts", {
  day: date("day").primaryKey(),
  salt: text("salt").notNull(),
});

/** One row per anonymous visitor per day (count rows = unique visitors). */
export const dailyVisitors = pgTable(
  "daily_visitors",
  {
    day: date("day").notNull(),
    visitorHash: text("visitor_hash").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.day, t.visitorHash] })],
);

/** Page views per page per day. */
export const dailyPageViews = pgTable(
  "daily_page_views",
  {
    day: date("day").notNull(),
    path: text("path").notNull(),
    views: integer("views").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.path] })],
);

/** One game played (any game of the hub). Scores are kept without names. */
export const gameSessions = pgTable(
  "game_sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    gameSlug: text("game_slug")
      .notNull()
      .references(() => games.slug),
    editionId: text("edition_id").references(() => editions.id),
    /** what was played: edition of Hit of the Year, genre of Most Played, … */
    variant: text("variant"),
    playerCount: smallint("player_count").notNull(),
    roundsTotal: smallint("rounds_total").notNull(),
    roundsPlayed: smallint("rounds_played").notNull().default(0),
    status: text("status", { enum: ["playing", "finished"] }).notNull().default("playing"),
    /** final points per player, highest first */
    scores: integer("scores").array(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    lastActivityAt: timestamp("last_activity_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
  },
  (t) => [index("game_sessions_game_started").on(t.gameSlug, t.startedAt)],
);

/** Every pick in Hit of the Year: shows which years are hard and which songs confuse people. */
export const hitOfTheYearPicks = pgTable(
  "hit_of_the_year_picks",
  {
    id: serial("id").primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    roundId: integer("round_id")
      .notNull()
      .references(() => rounds.id),
    songId: bigint("song_id", { mode: "number" })
      .notNull()
      .references(() => songs.id),
    points: smallint("points").notNull(),
    /** 0-based seat of the player (order on the setup screen) */
    playerSeat: smallint("player_seat").notNull(),
    /** 0 = picked first that year */
    turnPosition: smallint("turn_position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("picks_session_round_seat").on(t.sessionId, t.roundId, t.playerSeat),
    index("picks_round").on(t.roundId),
  ],
);

/** Deezer previews that failed to play, per track per day: songs to replace. */
export const previewFailures = pgTable(
  "preview_failures",
  {
    day: date("day").notNull(),
    trackId: bigint("track_id", { mode: "number" }).notNull(),
    failures: integer("failures").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.day, t.trackId] })],
);

/* ------------------------------------------------------------ Most Played */

/** Genres of Most Played (synced from src/games/most-played/genres.ts by the seed). */
export const mostPlayedGenres = pgTable("most_played_genres", {
  id: text("id").primaryKey(), // e.g. "hardstyle-uptempo"
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  status: text("status", { enum: ["live", "coming-soon"] }).notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: createdAt(),
});

/** The song pool of each genre, with both popularity numbers (from the pipeline). */
export const mostPlayedTracks = pgTable(
  "most_played_tracks",
  {
    genreId: text("genre_id")
      .notNull()
      .references(() => mostPlayedGenres.id),
    trackId: bigint("track_id", { mode: "number" }).notNull(), // Deezer track id
    artist: text("artist").notNull(),
    title: text("title").notNull(),
    deezerRank: integer("deezer_rank").notNull(),
    /** ListenBrainz listens (all versions of the song summed), null when unknown */
    listens: bigint("listens", { mode: "number" }),
    listeners: bigint("listeners", { mode: "number" }),
  },
  (t) => [primaryKey({ columns: [t.genreId, t.trackId] })],
);

/** The rounds a game was dealt (random per game), so picks can be checked on the server. */
export const mostPlayedRounds = pgTable(
  "most_played_rounds",
  {
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    roundNumber: smallint("round_number").notNull(), // 1-based
    trackIds: bigint("track_ids", { mode: "number" }).array().notNull(),
    topId: bigint("top_id", { mode: "number" }).notNull(),
    secondId: bigint("second_id", { mode: "number" }).notNull(),
    /** which number decided the round: ListenBrainz listens or Deezer popularity */
    measure: text("measure", { enum: ["listenbrainz", "deezer"] }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.roundNumber] })],
);

/** Every pick in Most Played. */
export const mostPlayedPicks = pgTable(
  "most_played_picks",
  {
    id: serial("id").primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    roundNumber: smallint("round_number").notNull(),
    trackId: bigint("track_id", { mode: "number" }).notNull(),
    points: smallint("points").notNull(),
    playerSeat: smallint("player_seat").notNull(),
    turnPosition: smallint("turn_position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("mp_picks_session_round_seat").on(t.sessionId, t.roundNumber, t.playerSeat)],
);

/* ------------------------------------------------ Blockbuster of the Year */

/** Films, keyed by the number of their Wikidata id (Q44578 → 44578). */
export const movies = pgTable("movies", {
  id: bigint("id", { mode: "number" }).primaryKey(),
  title: text("title").notNull(),
  director: text("director").notNull(),
  cast: text("cast_names").array().notNull(), // main stars, at most 3
  tmdbId: integer("tmdb_id"),
  poster: text("poster"), // TMDB poster path; null: the game draws its own
});

/** One year: what its amounts measure, the top film and the #2. */
export const movieRounds = pgTable("movie_rounds", {
  year: integer("year").primaryKey(),
  scope: text("scope", { enum: ["us-rentals", "us", "worldwide"] }).notNull(),
  topMovieId: bigint("top_movie_id", { mode: "number" })
    .notNull()
    .references(() => movies.id),
  secondMovieId: bigint("second_movie_id", { mode: "number" })
    .notNull()
    .references(() => movies.id),
});

/** The 10 films of a year with the money they made (US dollars, as in the round's scope). */
export const movieRoundEntries = pgTable(
  "movie_round_entries",
  {
    year: integer("year")
      .notNull()
      .references(() => movieRounds.year, { onDelete: "cascade" }),
    movieId: bigint("movie_id", { mode: "number" })
      .notNull()
      .references(() => movies.id),
    gross: bigint("gross", { mode: "number" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.year, t.movieId] })],
);

/** Every pick in Blockbuster of the Year. */
export const moviePicks = pgTable(
  "movie_picks",
  {
    id: serial("id").primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    year: integer("year").notNull(),
    movieId: bigint("movie_id", { mode: "number" }).notNull(),
    points: smallint("points").notNull(),
    playerSeat: smallint("player_seat").notNull(),
    turnPosition: smallint("turn_position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("movie_picks_session_year_seat").on(t.sessionId, t.year, t.playerSeat)],
);
