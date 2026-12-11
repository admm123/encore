/**
 * Database tables. Change this file, then `npm run db:generate` (writes a migration)
 * and `npm run db:migrate` (applies it).
 */
import {
  bigint,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  serial,
  smallint,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Question } from "@/games/heist/lib/catalog";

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

/* ------------------------------------------------------------- Box Office */

/** Films, keyed by the number of their Wikidata id (Q44578 → 44578). */
export const movies = pgTable("movies", {
  id: bigint("id", { mode: "number" }).primaryKey(),
  title: text("title").notNull(),
  titleSk: text("title_sk"), // Slovak title; null: shown in English
  year: smallint("year").notNull(),
  director: text("director").notNull(),
  cast: text("cast_names").array().notNull(), // main stars, at most 3
  tmdbId: integer("tmdb_id"),
  poster: text("poster"), // TMDB poster path; null: the game draws its own
  /** worldwide, all releases, US dollars */
  revenue: bigint("revenue", { mode: "number" }).notNull(),
  /** number of TMDB ratings: how well known the film is */
  ratings: integer("ratings").notNull(),
});

/** The rounds a game was dealt (random per game), so picks can be checked on the server. */
export const boxOfficeRounds = pgTable(
  "box_office_rounds",
  {
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    roundNumber: smallint("round_number").notNull(), // 1-based
    movieIds: bigint("movie_ids", { mode: "number" }).array().notNull(),
    topId: bigint("top_id", { mode: "number" }).notNull(),
    secondId: bigint("second_id", { mode: "number" }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.roundNumber] })],
);

/** Every pick in Box Office. */
export const boxOfficePicks = pgTable(
  "box_office_picks",
  {
    id: serial("id").primaryKey(),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    roundNumber: smallint("round_number").notNull(),
    movieId: bigint("movie_id", { mode: "number" }).notNull(),
    points: smallint("points").notNull(),
    playerSeat: smallint("player_seat").notNull(),
    turnPosition: smallint("turn_position").notNull(),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("bo_picks_session_round_seat").on(t.sessionId, t.roundNumber, t.playerSeat)],
);

/* -------------------------------------------------------------- The Heist */

/** Every film that can be typed, keyed by its TMDB id (from pipeline/heist). */
export const heistFilms = pgTable("heist_films", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  titleSk: text("title_sk"), // null: same as the English one, or unknown
  /** Czech and original titles, so they are found too */
  aliases: text("aliases").array().notNull(),
  year: smallint("year").notNull(),
  poster: text("poster"),
  ratings: integer("ratings").notNull(),
  /** worldwide, US dollars; null: no known cinema earnings (streaming films, …) */
  revenue: bigint("revenue", { mode: "number" }),
  /** what is true for the film, e.g. {genre:comedy,decade:1990,actor:31} */
  tags: text("tags").array().notNull(),
});

/** The stars and directors that questions ask for. */
export const heistPeople = pgTable("heist_people", {
  tag: text("tag").primaryKey(), // "actor:31"
  name: text("name").notNull(),
});

/** The vault of each day, the same for everyone; made when the first visitor of the day comes. */
export const heistDays = pgTable("heist_days", {
  day: date("day").primaryKey(), // Slovak time
  questions: jsonb("questions").$type<Question[]>().notNull(),
  vault: bigint("vault", { mode: "number" }).notNull(),
  createdAt: createdAt(),
});

/** One heist, daily or practice. All its state is here: the browser only ever sees what it may know. */
export const heistGames = pgTable(
  "heist_games",
  {
    sessionId: uuid("session_id")
      .primaryKey()
      .references(() => gameSessions.id, { onDelete: "cascade" }),
    day: date("day"), // null: a practice heist with its own questions
    questions: jsonb("questions").$type<Question[]>().notNull(),
    vault: bigint("vault", { mode: "number" }).notNull(),
    /** one entry per question so far; null: time ran out */
    filmIds: jsonb("film_ids").$type<(number | null)[]>().notNull().default([]),
    total: bigint("total", { mode: "number" }).notNull().default(0),
    /** when the open question was shown; null: between two questions, or over */
    askedAt: timestamp("asked_at", { withTimezone: true }),
    status: text("status", { enum: ["playing", "escaped", "caught"] }).notNull().default("playing"),
  },
  (t) => [index("heist_games_day").on(t.day, t.status)],
);
