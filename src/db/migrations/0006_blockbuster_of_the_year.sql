CREATE TABLE "movie_picks" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" uuid NOT NULL,
	"year" integer NOT NULL,
	"movie_id" bigint NOT NULL,
	"points" smallint NOT NULL,
	"player_seat" smallint NOT NULL,
	"turn_position" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "movie_round_entries" (
	"year" integer NOT NULL,
	"movie_id" bigint NOT NULL,
	"gross" bigint NOT NULL,
	CONSTRAINT "movie_round_entries_year_movie_id_pk" PRIMARY KEY("year","movie_id")
);
--> statement-breakpoint
CREATE TABLE "movie_rounds" (
	"year" integer PRIMARY KEY NOT NULL,
	"scope" text NOT NULL,
	"top_movie_id" bigint NOT NULL,
	"second_movie_id" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "movies" (
	"id" bigint PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"director" text NOT NULL,
	"cast_names" text[] NOT NULL,
	"tmdb_id" integer,
	"poster" text
);
--> statement-breakpoint
ALTER TABLE "movie_picks" ADD CONSTRAINT "movie_picks_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_round_entries" ADD CONSTRAINT "movie_round_entries_year_movie_rounds_year_fk" FOREIGN KEY ("year") REFERENCES "public"."movie_rounds"("year") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_round_entries" ADD CONSTRAINT "movie_round_entries_movie_id_movies_id_fk" FOREIGN KEY ("movie_id") REFERENCES "public"."movies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_rounds" ADD CONSTRAINT "movie_rounds_top_movie_id_movies_id_fk" FOREIGN KEY ("top_movie_id") REFERENCES "public"."movies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movie_rounds" ADD CONSTRAINT "movie_rounds_second_movie_id_movies_id_fk" FOREIGN KEY ("second_movie_id") REFERENCES "public"."movies"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "movie_picks_session_year_seat" ON "movie_picks" USING btree ("session_id","year","player_seat");