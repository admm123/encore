import { CAPITAL_TOWERS } from "../config";
import type { GameEvent, GameState, HranicePlayer } from "../types";
import { CODES, TERRITORY } from "./map";

/**
 * The rules of Hranice, without any screen:
 * - Everyone picks a capital (not next to another capital). It has 3 towers.
 * - On your turn you choose a territory next to yours. A free one: one question, right = yours.
 *   An enemy's: a battle (3 rounds). While a free territory borders you, you take free ones first.
 * - A battle won takes the territory; against a capital it breaks one tower. The last tower:
 *   the capital falls, its player is out and all their land goes to the winner.
 * - The game ends when one player is left.
 */

export function newGame(
  players: { id: string; name: string; color: string }[],
): GameState {
  return {
    players: players.map((p) => ({ ...p, capital: null, out: false })),
    owner: Object.fromEntries(CODES.map((c) => [c, null])),
    towers: {},
    turn: 0,
    phase: "capitals",
    winner: null,
    asked: [],
  };
}

const lands = (s: GameState, player: number) =>
  CODES.filter((c) => s.owner[c] === player);
const around = (s: GameState, player: number) =>
  [
    ...new Set(lands(s, player).flatMap((c) => TERRITORY.get(c)!.neighbours)),
  ].filter((c) => s.owner[c] !== player);

/** Where a capital may go: free, and not next to another capital. */
export function capitalOptions(s: GameState): string[] {
  const capitals = s.players
    .map((p) => p.capital)
    .filter((c): c is string => !!c);
  return CODES.filter(
    (c) =>
      s.owner[c] === null &&
      !capitals.some((x) => TERRITORY.get(x)!.neighbours.includes(c)),
  );
}

/** What the player on turn may choose: free territories next to theirs, else enemy ones. */
export function targets(s: GameState): string[] {
  if (s.phase === "capitals") return capitalOptions(s);
  if (s.phase !== "play") return [];
  const near = around(s, s.turn);
  const free = near.filter((c) => s.owner[c] === null);
  return free.length ? free : near;
}

/** the next player still in the game who can do something; their turn */
function nextTurn(s: GameState): GameState {
  const n = s.players.length;
  let next = { ...s };
  for (let step = 1; step <= n; step++) {
    const turn = (s.turn + step) % n;
    if (s.players[turn].out) continue;
    next = { ...s, turn };
    if (targets(next).length) return next;
  }
  return next;
}

function finished(s: GameState): GameState {
  const alive = s.players.map((p, i) => (p.out ? -1 : i)).filter((i) => i >= 0);
  if (alive.length === 1) return { ...s, phase: "over", winner: alive[0] };
  return s;
}

export function pickCapital(s: GameState, code: string): GameState {
  if (s.phase !== "capitals" || !capitalOptions(s).includes(code)) return s;
  const players = s.players.map((p, i) =>
    i === s.turn ? { ...p, capital: code } : p,
  );
  const picked = {
    ...s,
    players,
    owner: { ...s.owner, [code]: s.turn },
    towers: { ...s.towers, [code]: CAPITAL_TOWERS },
  };
  if (players.every((p) => p.capital))
    return { ...picked, phase: "play", turn: 0 };
  return { ...picked, turn: s.turn + 1 };
}

/** A free territory, after its question. */
export function claim(
  s: GameState,
  code: string,
  right: boolean,
): [GameState, GameEvent] {
  const player = s.turn;
  const event: GameEvent = {
    kind: right ? "claimed" : "claimFailed",
    country: code,
    player,
  };
  const after = right ? { ...s, owner: { ...s.owner, [code]: player } } : s;
  return [nextTurn(after), event];
}

/** An enemy territory, after the battle. */
export function battle(
  s: GameState,
  code: string,
  attackerWon: boolean,
): [GameState, GameEvent] {
  const attacker = s.turn;
  const defender = s.owner[code]!;
  if (!attackerWon)
    return [
      nextTurn(s),
      { kind: "defended", country: code, player: defender, attacker },
    ];

  const isCapital = s.players[defender].capital === code;
  if (!isCapital)
    return [
      nextTurn({ ...s, owner: { ...s.owner, [code]: attacker } }),
      { kind: "conquered", country: code, player: attacker, from: defender },
    ];

  const left = (s.towers[code] ?? 1) - 1;
  if (left > 0)
    return [
      nextTurn({ ...s, towers: { ...s.towers, [code]: left } }),
      { kind: "towerHit", country: code, player: defender, left },
    ];

  // the capital falls: its player is out, all their land changes hands
  const owner = Object.fromEntries(
    Object.entries(s.owner).map(([c, o]) => [c, o === defender ? attacker : o]),
  );
  const towers = { ...s.towers };
  delete towers[code];
  const players: HranicePlayer[] = s.players.map((p, i) =>
    i === defender ? { ...p, out: true } : p,
  );
  const after = finished({ ...s, owner, towers, players });
  return [
    after.phase === "over" ? after : nextTurn(after),
    { kind: "capitalFell", country: code, player: attacker, loser: defender },
  ];
}

/** The player on turn has nothing to choose (can't happen often): the next one plays. */
export function skip(s: GameState): [GameState, GameEvent] {
  return [nextTurn(s), { kind: "skipped", player: s.turn }];
}

export const territoriesOf = (s: GameState, player: number) =>
  lands(s, player).length;
