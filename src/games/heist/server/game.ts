import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { gameSessions, heistGames } from "@/db/schema";
import { QUESTION_SECONDS } from "../config";
import type { Question } from "../lib/catalog";
import { fits } from "../lib/daily";
import type {
  HeistAction,
  HeistFilmInfo,
  HeistReply,
  HeistState,
  Rejection,
} from "../types";
import { getDay, getPracticeVault, today } from "./day";
import { getFilms } from "./films";

const GAME = "heist";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
/** An answer may arrive a little late: the way over the network isn't the player's fault. */
const GRACE_SECONDS = 4;

type Game = typeof heistGames.$inferSelect;

const secondsLeft = (game: Game) =>
  game.askedAt
    ? QUESTION_SECONDS - (Date.now() - game.askedAt.getTime()) / 1000
    : 0;

/** Opens today's vault or a practice one; the clock of the first question starts. */
/** `seen`: for practice, questions the player saw lately (they come only when nothing else is left). */
export async function startHeist(
  practice: boolean,
  seen: ReadonlySet<string> = new Set(),
): Promise<HeistState> {
  const day = practice ? null : today();
  const { questions, vault } = day
    ? await getDay(day)
    : await getPracticeVault(seen);
  const game = await db.transaction(async (tx) => {
    const [session] = await tx
      .insert(gameSessions)
      .values({
        gameSlug: GAME,
        variant: practice ? "practice" : "daily",
        playerCount: 1,
        roundsTotal: questions.length,
      })
      .returning({ id: gameSessions.id });
    const [created] = await tx
      .insert(heistGames)
      .values({
        sessionId: session.id,
        day,
        questions,
        vault,
        askedAt: new Date(),
      })
      .returning();
    return created;
  });
  return toState(game);
}

/** Deletes a heist (only for trying the game out on the own computer, see the route). */
export async function deleteHeist(id: string): Promise<boolean> {
  if (!UUID.test(id)) return false;
  const gone = await db
    .delete(gameSessions)
    .where(eq(gameSessions.id, id))
    .returning({ id: gameSessions.id });
  return gone.length > 0;
}

/** The game as it is now; null: there is no such game. */
export async function readHeist(id: string): Promise<HeistState | null> {
  if (!UUID.test(id)) return null;
  const [game] = await db
    .select()
    .from(heistGames)
    .where(eq(heistGames.sessionId, id));
  if (!game) return null;
  // the page was closed while the clock ran out
  if (game.askedAt && secondsLeft(game) < -GRACE_SECONDS)
    return (
      (
        await playHeist(id, {
          action: "timeout",
          number: game.filmIds.length + 1,
        })
      )?.state ?? null
    );
  return toState(game);
}

/** One move. null: no such game. A move that isn't possible now changes nothing and returns the state. */
export async function playHeist(
  id: string,
  move: HeistAction,
): Promise<HeistReply | null> {
  if (!UUID.test(id)) return null;
  const films = await getFilms();
  const result = await db.transaction(
    async (
      tx,
    ): Promise<{
      game: Game;
      rejected?: Rejection;
      choices?: number[];
    } | null> => {
      // the lock makes double clicks wait for each other
      const [game] = await tx
        .select()
        .from(heistGames)
        .where(eq(heistGames.sessionId, id))
        .for("update");
      if (!game) return null;
      const number = game.filmIds.length + 1;
      const change = moveOf(game, number);
      if (!change || "rejected" in change) return { game, ...change };

      const [changed] = await tx
        .update(heistGames)
        .set(change)
        .where(eq(heistGames.sessionId, id))
        .returning();
      const over = changed.status !== "playing";
      await tx
        .update(gameSessions)
        .set({
          roundsPlayed: changed.filmIds.length,
          lastActivityAt: new Date(),
          ...(over && { status: "finished" as const, finishedAt: new Date() }),
        })
        .where(eq(gameSessions.id, id));
      return { game: changed };
    },
  );
  return (
    result && {
      state: await toState(result.game),
      rejected: result.rejected,
      choices: result.choices,
    }
  );

  function moveOf(
    game: Game,
    number: number,
  ): Partial<Game> | { rejected: Rejection; choices?: number[] } | null {
    if (game.status !== "playing") return null;
    const open = game.askedAt !== null;
    const last = number === game.questions.length;
    switch (move.action) {
      case "next":
        return open ? null : { askedAt: new Date() };
      case "escape":
        return game.total > 0 ? { status: "escaped", askedAt: null } : null;
      case "timeout":
        if (!open || move.number !== number || secondsLeft(game) > 1)
          return null;
        return {
          filmIds: [...game.filmIds, null],
          askedAt: null,
          ...(last && { status: "escaped" as const }),
        };
      case "answer": {
        if (!open || move.number !== number) return null;
        if (secondsLeft(game) < -GRACE_SECONDS)
          return {
            filmIds: [...game.filmIds, null],
            askedAt: null,
            ...(last && { status: "escaped" as const }),
          };
        // films of the same name: the one that fits counts; if several fit, the player picks
        const named = move.filmIds.flatMap((id) => films.byId.get(id) ?? []);
        if (!named.length) return null;
        const fresh = named.filter((f) => !game.filmIds.includes(f.id));
        if (!fresh.length) return { rejected: "used" };
        const fitting = fresh.filter((f) =>
          fits(f, game.questions[number - 1]),
        );
        if (!fitting.length) return { rejected: "wrong" };
        const counting = fitting.filter((f) => f.revenue !== null);
        if (!counting.length) return { rejected: "no-earnings" };
        if (counting.length > 1)
          return { rejected: "choose", choices: counting.map((f) => f.id) };
        const film = counting[0];
        const total = game.total + film.revenue!;
        return {
          filmIds: [...game.filmIds, film.id],
          total,
          askedAt: null,
          ...(total > game.vault
            ? { status: "caught" as const }
            : last
              ? { status: "escaped" as const }
              : {}),
        };
      }
    }
  }
}

async function toState(game: Game): Promise<HeistState> {
  const { list, byId } = await getFilms();
  /** the film's place by earnings among all films with known earnings that fit the question */
  const rank = (id: number, question: Question) => {
    const film = byId.get(id);
    if (film?.revenue == null) return null;
    const fitting = list.filter((f) => f.revenue !== null && fits(f, question));
    return {
      place: 1 + fitting.filter((f) => f.revenue! > film.revenue!).length,
      of: fitting.length,
    };
  };
  const info = (id: number): HeistFilmInfo | null => {
    const f = byId.get(id);
    return f
      ? {
          id,
          title: f.title,
          titleSk: f.titleSk,
          year: f.year,
          poster: f.poster,
          revenue: f.revenue ?? 0,
        }
      : null;
  };
  const open = game.status === "playing" && game.askedAt !== null;
  return {
    id: game.sessionId,
    day: game.day,
    vault: game.vault,
    total: game.total,
    questionCount: game.questions.length,
    phase:
      game.status === "playing"
        ? open
          ? "question"
          : "decision"
        : game.status,
    question: open ? game.questions[game.filmIds.length] : null,
    secondsLeft: Math.max(0, secondsLeft(game)),
    answers: game.filmIds.map((id, i) => ({
      question: game.questions[i],
      film: id === null ? null : info(id),
      rank: id === null ? null : rank(id, game.questions[i]),
    })),
    // the result lists all questions, also those not reached; no other films are shown
    reveal:
      game.status === "playing"
        ? null
        : game.questions.map((question) => ({ question })),
  };
}
