"use client";
import { useT } from "@/i18n/client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import {
  finalizePlayers,
  loadRememberedNames,
  makePlayer,
  ownNames,
  rememberNames,
} from "./lib/players";
import { savedGameStore, type SavedGame } from "./lib/saved-game";
import { pointsFor, turnOrder } from "./lib/scoring";
import { picksForStats, type StatsApi } from "./lib/stats";
import type { GuessRound, Pick, Player, RoundResult, Song } from "./types";

/** Screens of a game, in order: intro → (transition → round → reveal) × rounds → results. */
export type Screen = "intro" | "transition" | "round" | "reveal" | "results";

/**
 * Everything a "pick one of 10 songs" (or movies) game needs to run: players and turns, points,
 * the saved game (survives a refresh), and anonymous stats sent in order.
 * The game itself only decides which rounds to play and how the screens look.
 */
export function useGuessGame<R extends GuessRound>({
  storageKey,
  variantId,
  stats,
  sound = true,
}: {
  /** where the saved game lives in the browser, one per game */
  storageKey: string;
  /** the edition / genre being played: a saved game only resumes in the same one */
  variantId: string;
  stats: StatsApi;
  /** play the winner's preview on the reveal (off for games without songs) */
  sound?: boolean;
}) {
  const t = useT();
  const store = useMemo(() => savedGameStore<R>(storageKey), [storageKey]);
  const [screen, setScreen] = useState<Screen>("intro");
  const [index, setIndex] = useState(0);
  /** players being set up on the intro screen */
  const [setupPlayers, setSetupPlayers] = useState<Player[]>(() => [
    makePlayer(0),
  ]);
  /** players of the running game */
  const [players, setPlayers] = useState<Player[]>([]);
  const [rounds, setRounds] = useState<R[]>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  /** picks made so far in the current round */
  const [picks, setPicks] = useState<Pick[]>([]);
  const [saved, setSaved] = useState<SavedGame<R> | null>(null);
  const [previousIndex, setPreviousIndex] = useState<number | null>(null);
  const player = usePreviewPlayer();

  // anonymous stats session: created in the background, so a promise + its result
  const session = useRef<Promise<string | null>>(Promise.resolve(null));
  const sessionId = useRef<string | null>(null);
  // stats events are sent one after another, so "finished" never overtakes the last round
  const sendQueue = useRef<Promise<unknown>>(Promise.resolve());
  const send = (event: (id: string) => Promise<unknown>) => {
    const pending = session.current;
    sendQueue.current = sendQueue.current
      .then(() => pending)
      .then((id) => (id ? event(id) : null));
  };

  useEffect(() => {
    setSaved(store.load(variantId));
    const names = loadRememberedNames();
    if (names.length)
      setSetupPlayers(
        ownNames(names.map((name, seat) => makePlayer(seat, name))),
      );
  }, [store, variantId]);

  const round: R | undefined = rounds[index];
  const solo = players.length === 1;
  const order = players.length ? turnOrder(players, index) : [];
  const currentPlayer =
    screen === "round" && picks.length < order.length
      ? order[picks.length]
      : null;
  const isLast = index + 1 >= rounds.length;

  const goTo = useCallback(
    (i: number, from: number | null) => {
      player.stop();
      window.scrollTo({ top: 0 }); // the intro or a long round may have left the page scrolled
      setPreviousIndex(from);
      setIndex(i);
      setPicks([]);
      setScreen("transition");
    },
    [player],
  );

  /** Start a new game with these players and rounds; `startSession` creates the stats session. */
  const start = (
    gamePlayers: Player[],
    gameRounds: R[],
    startSession: () => Promise<string | null>,
  ) => {
    const final = finalizePlayers(gamePlayers, t.players.name);
    rememberNames(final);
    setPlayers(final);
    setRounds(gameRounds);
    setResults([]);
    sessionId.current = null;
    store.store({
      variantId,
      sessionId: null,
      rounds: gameRounds,
      index: 0,
      players: final,
      results: [],
    });
    const started = startSession().then((id) => {
      if (session.current !== started) return id; // a newer game was started meanwhile
      sessionId.current = id;
      const s = store.load(variantId);
      if (id && s && !s.sessionId) store.store({ ...s, sessionId: id }); // so "continue" keeps the session
      return id;
    });
    session.current = started;
    goTo(0, null);
  };

  const resume = () => {
    if (!saved) return;
    setPlayers(saved.players);
    setRounds(saved.rounds);
    setResults(saved.results);
    sessionId.current = saved.sessionId;
    session.current = Promise.resolve(saved.sessionId);
    goTo(saved.index, null);
  };

  const pick = (song: Song) => {
    if (screen !== "round" || !currentPlayer || !round) return;
    const roundPicks = [
      ...picks,
      {
        playerId: currentPlayer.id,
        songId: song.id,
        points: pointsFor(round, song.id),
      },
    ];
    if (roundPicks.length < players.length) {
      setPicks(roundPicks); // next player's turn
      return;
    }
    // everyone picked: reveal
    const nextResults = [...results, { key: round.key, picks: roundPicks }];
    setPicks(roundPicks);
    setResults(nextResults);
    store.store({
      variantId,
      sessionId: sessionId.current,
      rounds,
      index: index + 1,
      players,
      results: nextResults,
    });
    const key = round.key;
    send((id) => stats.round(id, key, picksForStats(players, roundPicks)));
    setScreen("reveal");
    if (sound) player.play(round.topId);
  };

  const nextRound = () => {
    if (screen !== "reveal") return; // the button and the auto timer can both fire
    if (isLast) {
      player.stop();
      store.store(null);
      send(stats.finish);
      setScreen("results");
    } else goTo(index + 1, index);
  };

  const backToIntro = () => {
    player.stop();
    setSaved(store.load(variantId));
    if (players.length) setSetupPlayers(ownNames(players));
    setScreen("intro");
  };

  return {
    screen,
    /** the transition is over: show the round */
    showRound: () => setScreen("round"),
    index,
    previousIndex,
    round,
    rounds,
    isLast,
    players,
    solo,
    results,
    picks,
    currentPlayer,
    saved,
    setupPlayers,
    setSetupPlayers,
    player,
    start,
    resume,
    pick,
    nextRound,
    backToIntro,
  };
}

export type GuessGame<R extends GuessRound> = ReturnType<
  typeof useGuessGame<R>
>;
