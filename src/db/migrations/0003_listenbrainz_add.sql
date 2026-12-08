ALTER TABLE "most_played_tracks" ADD COLUMN "listens" bigint;--> statement-breakpoint
ALTER TABLE "most_played_tracks" ADD COLUMN "listeners" bigint;--> statement-breakpoint
UPDATE "most_played_rounds" SET "measure" = 'listenbrainz' WHERE "measure" = 'lastfm';
