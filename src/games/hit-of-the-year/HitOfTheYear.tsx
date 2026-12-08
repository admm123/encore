"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { usePreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import { GameBar } from "./components/GameBar";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { Round } from "./components/Round";
import { Timeline } from "./components/Timeline";
import { YearTransition } from "./components/YearTransition";
import { themeFor } from "./lib/decade-theme";
import { finalizePlayers, loadRememberedNames, makePlayer, rememberNames } from "./lib/players";
import { clearOldSaves, loadSavedGame, storeSavedGame, type SavedGame } from "./lib/saved-game";
import { pointsFor, standings, turnOrder } from "./lib/scoring";
import { finishSession, recordRound, startSession } from "./lib/session-tracking";
import { RoundsProvider, useRounds } from "./lib/rounds-context";
import type { EditionOption, Pick, Player, RoundResult, Song, YearRound } from "./types";

/** Screens of the game, in order: intro → (transition → round → reveal) × years → results. */
type Screen = "intro" | "transition" | "round" | "reveal" | "results";

/** The game, played with the rounds of one edition (loaded from the database by the page). */
export default function HitOfTheYear({
  editions,
  editionId,
  rounds,
}: {
  editions: EditionOption[];
  editionId: string;
  rounds: YearRound[];
}) {
  return (
    <RoundsProvider editionId={editionId} rounds={rounds}>
      <Game editions={editions} />
    </RoundsProvider>
  );
}

function Game({ editions }: { editions: EditionOption[] }) {
  const { editionId, rounds, firstYear, lastYear } = useRounds();
  const [screen, setScreen] = useState<Screen>("intro");
  const [index, setIndex] = useState(0);
  /** players being set up on the intro screen */
  const [setupPlayers, setSetupPlayers] = useState<Player[]>(() => [makePlayer(0)]);
  /** players of the running game */
  const [players, setPlayers] = useState<Player[]>([]);
  const [results, setResults] = useState<RoundResult[]>([]);
  /** picks made so far in the current year */
  const [picks, setPicks] = useState<Pick[]>([]);
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [previousYear, setPreviousYear] = useState<number | null>(null);
  const player = usePreviewPlayer();
  /** anonymous stats session of the running game: created in the background, so a promise + its result */
  const session = useRef<Promise<string | null>>(Promise.resolve(null));
  const sessionId = useRef<string | null>(null);
  /** stats events are sent one after another, so "finished" never overtakes the last year */
  const sendQueue = useRef<Promise<unknown>>(Promise.resolve());
  const send = (event: (id: string) => Promise<unknown>) => {
    const pending = session.current;
    sendQueue.current = sendQueue.current.then(() => pending).then((id) => (id ? event(id) : null));
  };

  useEffect(() => {
    clearOldSaves();
    setSaved(loadSavedGame(editionId));
    const names = loadRememberedNames();
    if (names.length) setSetupPlayers(names.map((name, seat) => makePlayer(seat, name)));
  }, [editionId]);

  const round = rounds[index];
  const year = screen === "intro" ? firstYear : screen === "results" ? lastYear : (round?.year ?? lastYear);
  const theme = themeFor(year);
  const inGame = screen !== "intro" && screen !== "results";
  const solo = players.length === 1;

  const order = players.length ? turnOrder(players, index) : [];
  const currentPlayer = screen === "round" && picks.length < order.length ? order[picks.length] : null;

  const goTo = useCallback(
    (i: number, from: number | null) => {
      player.stop();
      setPreviousYear(from);
      setIndex(i);
      setPicks([]);
      setScreen("transition");
    },
    [player],
  );

  const startGame = (gamePlayers: Player[]) => {
    const final = finalizePlayers(gamePlayers);
    rememberNames(final);
    setPlayers(final);
    setResults([]);
    sessionId.current = null;
    storeSavedGame({ editionId, sessionId: null, index: 0, players: final, results: [] });
    const started = startSession(editionId, final.length).then((id) => {
      if (session.current !== started) return id; // a newer game was started meanwhile
      sessionId.current = id;
      const s = loadSavedGame(editionId);
      if (id && s && !s.sessionId) storeSavedGame({ ...s, sessionId: id }); // so "continue" keeps the session
      return id;
    });
    session.current = started;
    goTo(0, null);
  };

  const resume = () => {
    if (!saved) return;
    setPlayers(saved.players);
    setResults(saved.results);
    sessionId.current = saved.sessionId;
    session.current = Promise.resolve(saved.sessionId);
    goTo(saved.index, null);
  };

  const pick = (song: Song) => {
    if (screen !== "round" || !currentPlayer) return;
    const yearPicks = [...picks, { playerId: currentPlayer.id, songId: song.id, points: pointsFor(round, song.id) }];
    if (yearPicks.length < players.length) {
      setPicks(yearPicks); // next player's turn
      return;
    }
    // everyone picked: reveal
    const nextResults = [...results, { year: round.year, picks: yearPicks }];
    setPicks(yearPicks);
    setResults(nextResults);
    storeSavedGame({ editionId, sessionId: sessionId.current, index: index + 1, players, results: nextResults });
    const year = round.year;
    send((id) => recordRound(id, year, players, yearPicks));
    setScreen("reveal");
    player.play(round.hitId);
  };

  const nextRound = () => {
    if (screen !== "reveal") return; // the button and the auto timer can both fire
    if (index + 1 >= rounds.length) {
      player.stop();
      storeSavedGame(null);
      send(finishSession);
      setScreen("results");
    } else goTo(index + 1, round.year);
  };

  const backToIntro = () => {
    player.stop();
    setSaved(loadSavedGame(editionId));
    if (players.length) setSetupPlayers(players);
    setScreen("intro");
  };

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <GlowBackdrop a={theme.a} b={theme.b} />

      {inGame && (
        <>
          <GameBar
            accent={theme.accent}
            players={players}
            results={results}
            currentPlayerId={currentPlayer?.id ?? null}
            onHome={backToIntro}
          />
          <Timeline index={index} results={results} accent={theme.accent} />
        </>
      )}

      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            editions={editions}
            saved={saved}
            players={setupPlayers}
            onPlayersChange={setSetupPlayers}
            onStart={() => startGame(setupPlayers)}
            onResume={resume}
          />
        )}

        {screen === "transition" && round && (
          <YearTransition
            key={`transition-${round.year}`}
            from={previousYear}
            to={round.year}
            standings={!solo && results.length > 0 ? standings(players, results) : undefined}
            onDone={() => setScreen("round")}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <Round
            key={`round-${round.year}`}
            round={round}
            players={players}
            picks={picks}
            currentPlayer={currentPlayer}
            revealed={screen === "reveal"}
            player={player}
            onPick={pick}
            onNext={nextRound}
            isLast={index + 1 >= rounds.length}
          />
        )}

        {screen === "results" && (
          <Results
            key="results"
            players={players}
            results={results}
            onPlayAgain={() => startGame(players)}
            onNewPlayers={backToIntro}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
