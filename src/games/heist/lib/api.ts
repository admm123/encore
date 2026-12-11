import { indexFilms } from "./search";
import type {
  FilmEntry,
  HeistAction,
  HeistRanking,
  HeistReply,
  HeistState,
} from "../types";

async function json<T>(url: string, body?: unknown): Promise<T> {
  const res = await fetch(
    url,
    body === undefined
      ? undefined
      : {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        },
  );
  if (!res.ok) throw new HeistError(res.status);
  return res.json();
}
export class HeistError extends Error {
  constructor(readonly status: number) {
    super(`heist: ${status}`);
  }
}

const URL = "/api/games/heist";
export const startHeist = (practice: boolean) =>
  json<HeistState>(URL, { practice });
export const readHeist = (id: string) => json<HeistState>(`${URL}/${id}`);
export const playHeist = (id: string, move: HeistAction) =>
  json<HeistReply>(`${URL}/${id}`, move);

let films: Promise<ReturnType<typeof indexFilms>> | null = null;
/** The film names for the suggestions, loaded once. */
export function loadFilms() {
  films ??= json<FilmEntry[]>(`${URL}/films`).then(indexFilms);
  films.catch(() => (films = null)); // try again next time
  return films;
}

/** only works on the own computer (npm run dev) */
export async function deleteHeist(id: string) {
  const res = await fetch(`${URL}/${id}`, { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new HeistError(res.status);
}

export const readRanking = (id: string) =>
  json<HeistRanking>(`${URL}/${id}/ranking`);
