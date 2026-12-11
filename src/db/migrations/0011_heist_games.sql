CREATE TABLE "heist_games" (
	"session_id" uuid PRIMARY KEY NOT NULL,
	"day" date,
	"questions" jsonb NOT NULL,
	"vault" bigint NOT NULL,
	"film_ids" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"total" bigint DEFAULT 0 NOT NULL,
	"asked_at" timestamp with time zone,
	"status" text DEFAULT 'playing' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "heist_games" ADD CONSTRAINT "heist_games_session_id_game_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."game_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "heist_games_day" ON "heist_games" USING btree ("day","status");