CREATE TABLE "box_office_picks" (
	"id" serial PRIMARY KEY NOT NULL,
	"session_id" uuid NOT NULL,
	"round_number" smallint NOT NULL,
	"movie_id" bigint NOT NULL,
	"points" smallint NOT NULL,
	"player_seat" smallint NOT NULL,
	"turn_position" smallint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "box_office_rounds" (
	"session_id" uuid NOT NULL,
	"round_number" smallint NOT NULL,
	"movie_ids" bigint[] NOT NULL,
	"top_id" bigint NOT NULL,
	"second_id" bigint NOT NULL,
	CONSTRAINT "box_office_rounds_session_id_round_number_pk" PRIMARY KEY("session_id","round_number")
);
--> statement-breakpoint
-- the new columns are required; the seed fills the films again
DELETE FROM "movies";--> statement-breakpoint
ALTER TABLE "movies" ADD COLUMN "year" smallint NOT NULL;--> statement-breakpoint
ALTER TABLE "movies" ADD COLUMN "revenue" bigint NOT NULL;--> statement-breakpoint
ALTER TABLE "movies" ADD COLUMN "ratings" integer NOT NULL;--> statement-breakpoint
ALTER TABLE "box_office_picks" ADD CONSTRAINT "box_office_picks_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "box_office_rounds" ADD CONSTRAINT "box_office_rounds_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "bo_picks_session_round_seat" ON "box_office_picks" USING btree ("session_id","round_number","player_seat");