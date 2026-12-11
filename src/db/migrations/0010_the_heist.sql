CREATE TABLE "heist_days" (
	"day" date PRIMARY KEY NOT NULL,
	"questions" jsonb NOT NULL,
	"vault" bigint NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "heist_films" (
	"id" integer PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"title_sk" text,
	"aliases" text[] NOT NULL,
	"year" smallint NOT NULL,
	"poster" text,
	"ratings" integer NOT NULL,
	"revenue" bigint,
	"tags" text[] NOT NULL
);
--> statement-breakpoint
CREATE TABLE "heist_people" (
	"tag" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL
);
