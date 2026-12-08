/**
 * Database tables. Change this file, then `npm run db:generate` (writes a migration)
 * and `npm run db:migrate` (applies it).
 */
import { bigint, index, integer, pgTable, primaryKey, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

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
  country: text("country").notNull(), // ISO code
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
