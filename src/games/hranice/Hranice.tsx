"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";
import {
  finalizePlayers,
  loadRememberedNames,
  makePlayer,
  rememberNames,
} from "@/games/shared/lib/players";
import type { Player } from "@/games/shared/types";
import { BattleScreen } from "./components/BattleScreen";
import { ClaimScreen } from "./components/ClaimScreen";
import { EventBanner } from "./components/EventBanner";
import { MapView } from "./components/MapView";
import { Setup } from "./components/Setup";
import { Sidebar } from "./components/Sidebar";
import { MIN_PLAYERS } from "./config";
import {
  battle,
  claim,
  newGame,
  pickCapital,
  skip,
  targets,
  territoriesOf,
} from "./lib/rules";
import { loadGame, storeGame } from "./lib/saved";
import type { GameEvent, GameState } from "./types";

/** what is open over the map: a free territory's question, or a battle */
type Action = { kind: "claim" | "battle"; code: string };
const EVENT_MS = 3500;

/** Hranice: 2–4 players at one computer conquer Europe with questions. */
export default function Hranice() {
  const t = useT();
  const [players, setPlayers] = useState<Player[]>(() =>
    Array.from({ length: MIN_PLAYERS }, (_, i) => makePlayer(i)),
  );
  const [saved, setSaved] = useState<GameState | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [event, setEvent] = useState<GameEvent | null>(null);

  // the names of last time and a waiting game, only in the browser
  useEffect(() => {
    const names = loadRememberedNames();
    if (names.length)
      setPlayers((list) =>
        list.map((p, i) => ({ ...p, name: names[i] ?? p.name })),
      );
    setSaved(loadGame());
  }, []);
  useEffect(() => {
    if (state) storeGame(state);
  }, [state]);
  useEffect(() => {
    if (!event) return;
    const id = setTimeout(() => setEvent(null), EVENT_MS);
    return () => clearTimeout(id);
  }, [event]);
  // nobody can move (all around is theirs): the next player
  useEffect(() => {
    if (state?.phase === "play" && !targets(state).length) {
      const [next, e] = skip(state);
      setState(next);
      setEvent(e);
    }
  }, [state]);

  const start = () => {
    rememberNames(players);
    setState(newGame(finalizePlayers(players, t.players.name)));
    setSaved(null);
  };
  const leave = () => {
    if (!confirm(t.hranice.confirmNew)) return;
    storeGame(null);
    setState(null);
    setAction(null);
  };

  if (!state)
    return (
      <Setup
        players={players}
        onChange={setPlayers}
        onStart={start}
        onResume={saved ? () => setState(saved) : undefined}
      />
    );

  const options = new Set(action ? [] : targets(state));
  const pick = (code: string) => {
    if (state.phase === "capitals") return setState(pickCapital(state, code));
    setAction({ kind: state.owner[code] === null ? "claim" : "battle", code });
  };
  const after = ([next, e]: [GameState, GameEvent], asked: string[]) => {
    setAction(null);
    setState({ ...next, asked: [...next.asked, ...asked] });
    setEvent(e);
  };
  const attacking =
    state.phase === "play" &&
    targets(state).some((c) => state.owner[c] !== null);
  const winner = state.winner !== null ? state.players[state.winner] : null;

  return (
    <main className="mx-auto flex w-full max-w-[110rem] flex-col gap-4 px-4 py-4 lg:flex-row">
      <div className="relative min-w-0 flex-1">
        <MapView
          state={state}
          options={options}
          focus={action?.code}
          onPick={pick}
        />
        <AnimatePresence>
          {event && (
            <EventBanner
              key={JSON.stringify(event)}
              event={event}
              state={state}
            />
          )}
        </AnimatePresence>
      </div>
      <Sidebar state={state} attacking={attacking} onNewGame={leave} />

      <AnimatePresence>
        {action?.kind === "claim" && (
          <ClaimScreen
            key={action.code}
            code={action.code}
            player={state.players[state.turn]}
            asked={state.asked}
            onDone={(right, id) =>
              after(claim(state, action.code, right), [id])
            }
          />
        )}
        {action?.kind === "battle" && (
          <BattleScreen
            key={action.code}
            code={action.code}
            attacker={state.players[state.turn]}
            defender={state.players[state.owner[action.code]!]}
            asked={state.asked}
            onDone={(won, ids) => after(battle(state, action.code, won), ids)}
          />
        )}
        {winner && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          >
            <div
              className="flex flex-col items-center gap-5 rounded-3xl border p-10 text-center"
              style={{
                borderColor: winner.color,
                boxShadow: `0 0 120px -20px ${winner.color}`,
              }}
            >
              <svg viewBox="-12 -10 24 20" className="h-20 w-24" aria-hidden>
                <path
                  d="M-10 8V-6h4v4h4v-4h4v4h4v-4h4V8z"
                  fill={winner.color}
                />
              </svg>
              <h2
                className="font-display text-4xl font-extrabold sm:text-5xl"
                style={{ color: winner.color }}
              >
                {t.hranice.winner(winner.name)}
              </h2>
              <p className="text-white/60">
                {t.hranice.territories(territoriesOf(state, state.winner!))}
              </p>
              <button
                autoFocus
                onClick={() => {
                  storeGame(null);
                  setState(null);
                }}
                className="rounded-full bg-white px-6 py-3 font-semibold text-black"
              >
                {t.hranice.playAgain}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
