CREATE TABLE "most_played_genres" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"emoji" text NOT NULL,
	"status" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "most_played_picks" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" uuid NOT NULL,
	"round_number" smallint NOT NULL,
	"track_id" bigint NOT NULL,
	"points" smallint NOT NULL,
	"player_seat" smallint NOT NULL,
	"turn_position" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "most_played_rounds" (
	"session_id" uuid NOT NULL,
	"round_number" smallint NOT NULL,
	"track_ids" bigint[] NOT NULL,
	"top_id" bigint NOT NULL,
	"second_id" bigint NOT NULL,
	"measure" text NOT NULL,
	CONSTRAINT "most_played_rounds_session_id_round_number_pk" PRIMARY KEY("session_id","round_number")
);
--> statement-breakpoint
CREATE TABLE "most_played_tracks" (
	"genre_id" text NOT NULL,
	"track_id" bigint NOT NULL,
	"artist" text NOT NULL,
	"title" text NOT NULL,
	"deezer_rank" integer NOT NULL,
	"lastfm_plays" bigint,
	"lastfm_listeners" bigint,
	CONSTRAINT "most_played_tracks_genre_id_track_id_pk" PRIMARY KEY("genre_id","track_id")
);
--> statement-breakpoint
ALTER TABLE "game_sessions" ADD COLUMN "variant" text;--> statement-breakpoint
ALTER TABLE "most_played_picks" ADD CONSTRAINT "most_played_picks_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "most_played_rounds" ADD CONSTRAINT "most_played_rounds_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "most_played_tracks" ADD CONSTRAINT "most_played_tracks_genre_id_most_played_genres_id_fk" FOREIGN KEY ("genre_id") REFERENCES "public"."most_played_genres"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "mp_picks_session_round_seat" ON "most_played_picks" USING btree ("session_id","round_number","player_seat");--> statement-breakpoint
-- older Hit of the Year sessions: the variant is their edition
UPDATE "game_sessions" SET "variant" = "edition_id" WHERE "variant" IS NULL AND "edition_id" IS NOT NULL;
