"use client";
import "@fontsource-variable/fredoka";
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
import { Castle } from "./components/Castle";
import { ClaimScreen } from "./components/ClaimScreen";
import { EventPopup } from "./components/EventPopup";
import { FILL_MS, FLY_MS, MapView, type MapAnim } from "./components/MapView";
import { Setup } from "./components/Setup";
import { Sidebar } from "./components/Sidebar";
import { INK } from "./components/theme";
import { MIN_PLAYERS } from "./config";
import { CODES, TERRITORY } from "./lib/map";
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
import { setMood, sfx, stopMusic, unlock, type Sfx } from "./lib/sound";
import type { GameEvent, GameState } from "./types";

/** what is open over the map: a free territory's question, or a battle */
type Action = { kind: "claim" | "battle"; code: string };
type Shown = { e: GameEvent; n: number; actor: number; anim: MapAnim };

/** where the banner starts: the player's land next to the target that is closest, else their capital */
function launchFrom(
  s: GameState,
  player: number,
  to: string,
): [number, number] | null {
  const [x, y] = TERRITORY.get(to)!.label;
  const mine = TERRITORY.get(to)!.neighbours.filter(
    (c) => s.owner[c] === player,
  );
  const dist = (c: string) =>
    Math.hypot(TERRITORY.get(c)!.label[0] - x, TERRITORY.get(c)!.label[1] - y);
  const start =
    mine.sort((a, b) => dist(a) - dist(b))[0] ?? s.players[player].capital;
  return start ? TERRITORY.get(start)!.label : null;
}

/** paper bits falling over the winner */
function Confetti({ colors }: { colors: string[] }) {
  const [bits] = useState(() =>
    Array.from({ length: 60 }, (_, i) => ({
      x: Math.random() * 100,
      delay: Math.random() * 1.5,
      spin: (Math.random() - 0.5) * 720,
      color: [...colors, "#fff6e0"][i % (colors.length + 1)],
      w: 8 + Math.random() * 8,
    })),
  );
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden motion-reduce:hidden"
      aria-hidden
    >
      {bits.map((b, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block border-2"
          style={{
            left: `${b.x}%`,
            width: b.w,
            height: b.w * 0.6,
            backgroundColor: b.color,
            borderColor: INK,
          }}
          initial={{ y: -40, rotate: 0 }}
          animate={{ y: "110vh", rotate: b.spin }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: b.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      ))}
    </div>
  );
}

/** Hranice: 2–4 players at one computer conquer Europe with questions. */
const EVENT_SOUND: Record<GameEvent["kind"], Sfx> = {
  claimed: "claimed",
  claimFailed: "failed",
  conquered: "conquered",
  defended: "defended",
  towerHit: "boom",
  capitalFell: "fall",
  skipped: "pop",
};

export default function Hranice() {
  const t = useT();
  const [players, setPlayers] = useState<Player[]>(() =>
    Array.from({ length: MIN_PLAYERS }, (_, i) => makePlayer(i)),
  );
  const [saved, setSaved] = useState<GameState | null>(null);
  const [state, setState] = useState<GameState | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  /** what just happened: first played on the map, then told in a popup */
  const [shown, setShown] = useState<Shown | null>(null);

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
  // the banner flies, then the colour spreads, then the popup
  const stage = shown?.anim.stage;
  useEffect(() => {
    if (!stage || stage === "done") return;
    const next =
      stage === "fly" && shown!.anim.success && shown!.anim.changed.length
        ? "fill"
        : "done";
    const id = setTimeout(
      () => setShown((s) => s && { ...s, anim: { ...s.anim, stage: next } }),
      stage === "fly" ? FLY_MS : FILL_MS,
    );
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, shown?.n]);
  // the sounds of each stage
  useEffect(() => {
    if (!stage || !shown) return;
    if (stage === "fly") return sfx("whoosh");
    if (stage === "fill") return sfx("fill");
    sfx(EVENT_SOUND[shown.e.kind]);
    if (shown.e.kind === "capitalFell" && state?.winner !== null) {
      const id = setTimeout(() => sfx("victory"), 1300);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, shown?.n]);
  // music from the first click on (browsers want one); battle music in a battle
  useEffect(() => {
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      stopMusic();
    };
  }, []);
  useEffect(() => {
    setMood(action?.kind === "battle" ? "battle" : "map");
    if (action?.kind === "battle") sfx("horn");
  }, [action?.kind]);

  const show = (prev: GameState, next: GameState, e: GameEvent) => {
    const actor = prev.turn;
    const to = "country" in e ? e.country : null;
    const changed = CODES.filter((c) => prev.owner[c] !== next.owner[c]);
    const success =
      e.kind === "claimed" ||
      e.kind === "conquered" ||
      e.kind === "towerHit" ||
      e.kind === "capitalFell";
    const from = to ? launchFrom(prev, actor, to) : null;
    setShown((old) => ({
      e,
      n: (old?.n ?? 0) + 1,
      actor,
      anim: {
        key: String((old?.n ?? 0) + 1),
        stage: from ? "fly" : "done",
        from,
        to,
        success,
        color: prev.players[actor].color,
        prev: prev.owner,
        changed: to
          ? [to, ...changed.filter((c) => c !== to)].filter((c) =>
              changed.includes(c),
            )
          : changed,
      },
    }));
  };
  // nobody can move (all around is theirs): the next player
  useEffect(() => {
    if (state?.phase === "play" && !targets(state).length) {
      const [next, e] = skip(state);
      setState(next);
      show(state, next, e);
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
      <div className="hranice">
        <Setup
          players={players}
          onChange={setPlayers}
          onStart={start}
          onResume={saved ? () => setState(saved) : undefined}
        />
      </div>
    );

  const options = new Set(action || shown ? [] : targets(state));
  const pick = (code: string) => {
    sfx("pick");
    if (state.phase === "capitals") return setState(pickCapital(state, code));
    setAction({ kind: state.owner[code] === null ? "claim" : "battle", code });
  };
  const after = ([next, e]: [GameState, GameEvent], asked: string[]) => {
    setAction(null);
    setState({ ...next, asked: [...next.asked, ...asked] });
    show(state, next, e);
  };
  const attacking =
    state.phase === "play" &&
    targets(state).some((c) => state.owner[c] !== null);
  const winner = state.winner !== null ? state.players[state.winner] : null;
  const e = shown?.e;
  // a capital hit shakes the board
  const shake =
    (e?.kind === "towerHit" && stage === "done") ||
    (e?.kind === "capitalFell" && stage === "fill");

  return (
    <main className="hranice mx-auto flex w-full max-w-[110rem] flex-col gap-6 p-4 lg:h-[calc(100dvh-var(--nav-h))] lg:flex-row lg:justify-center lg:gap-8 lg:p-5">
      <motion.div
        key={shake ? `shake${shown?.n}` : "map"}
        animate={
          shake
            ? {
                x: [0, -12, 12, -9, 9, -4, 4, 0],
                rotate: [0, -0.6, 0.6, -0.3, 0],
              }
            : undefined
        }
        transition={{ duration: 0.6 }}
        className="flex aspect-[1000/892] min-h-0 min-w-0 items-center justify-center [container-type:size] lg:aspect-auto lg:max-w-[calc((100dvh-var(--nav-h)-3rem)*1.121)] lg:flex-1"
      >
        <MapView
          state={state}
          options={options}
          focus={action?.code}
          anim={shown?.anim}
          onPick={pick}
        />
      </motion.div>
      {/* until the popup is closed, the turn shown is still the one that was just played */}
      <Sidebar
        state={shown ? { ...state, turn: shown.actor } : state}
        attacking={attacking}
        onNewGame={leave}
      />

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
        {shown && stage === "done" && (
          <EventPopup
            key={`popup${shown.n}`}
            event={shown.e}
            state={state}
            actor={shown.actor}
            onClose={() => setShown(null)}
          />
        )}
        {winner && !shown && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1020]/70 p-4"
          >
            <Confetti colors={state.players.map((p) => p.color)} />
            <motion.div
              initial={{ scale: 0.3, rotate: -12 }}
              animate={{ scale: 1, rotate: -2 }}
              transition={{ type: "spring", stiffness: 260, damping: 11 }}
              className="hr-card relative flex flex-col items-center gap-4 rounded-[2rem] px-10 pb-10 pt-6 text-center"
            >
              <svg viewBox="-26 -44 52 62" className="h-32 w-28" aria-hidden>
                <Castle color={winner.color} towers={3} />
              </svg>
              <h2
                className="rounded-2xl border-4 px-5 py-2 font-display text-4xl font-bold sm:text-5xl"
                style={{ borderColor: INK, backgroundColor: winner.color }}
              >
                {t.hranice.winner(winner.name)}
              </h2>
              <p className="text-lg font-semibold">
                {t.hranice.territories(territoriesOf(state, state.winner!))}
              </p>
              <button
                autoFocus
                onClick={() => {
                  storeGame(null);
                  setState(null);
                }}
                className="hr-btn rounded-full bg-orange-400 px-8 py-3 font-display text-xl font-bold"
              >
                {t.hranice.playAgain}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
