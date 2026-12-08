"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { usePreviewPlayer } from "@/lib/audio/usePreviewPlayer";
import { GameBar } from "./components/GameBar";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { Round } from "./components/Round";
import { Timeline } from "./components/Timeline";
import { YearTransition } from "./components/YearTransition";
import { themeFor } from "./lib/decade-theme";
import { loadSavedGame, storeSavedGame, type SavedGame } from "./lib/saved-game";
import { countCorrect, currentStreak } from "./lib/scoring";
import { FIRST_YEAR, LAST_YEAR, ROUNDS } from "./rounds";
import type { Answer, Song } from "./types";

/** Screens of the game, in order: intro → (transition → round → reveal) × years → results. */
type Screen = "intro" | "transition" | "round" | "reveal" | "results";

export default function HitOfTheYear() {
  const [screen, setScreen] = useState<Screen>("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [saved, setSaved] = useState<SavedGame | null>(null);
  const [previousYear, setPreviousYear] = useState<number | null>(null);
  const player = usePreviewPlayer();

  useEffect(() => setSaved(loadSavedGame()), []);

  const round = ROUNDS[index];
  const year = screen === "intro" ? FIRST_YEAR : screen === "results" ? LAST_YEAR : (round?.year ?? LAST_YEAR);
  const theme = themeFor(year);
  const inGame = screen !== "intro" && screen !== "results";

  const goTo = useCallback(
    (i: number, from: number | null) => {
      player.stop();
      setPreviousYear(from);
      setIndex(i);
      setScreen("transition");
    },
    [player],
  );

  const start = (resume: boolean) => {
    if (resume && saved) {
      setAnswers(saved.answers);
      goTo(saved.index, null);
    } else {
      setAnswers([]);
      storeSavedGame({ index: 0, answers: [] });
      goTo(0, null);
    }
  };

  const pick = (song: Song) => {
    if (screen !== "round") return;
    const next = [...answers, { year: round.year, pickedId: song.id, correct: song.id === round.hitId }];
    setAnswers(next);
    storeSavedGame({ index: index + 1, answers: next });
    setScreen("reveal");
    player.play(round.hitId);
  };

  const nextRound = () => {
    if (screen !== "reveal") return; // the button and the auto timer can both fire
    if (index + 1 >= ROUNDS.length) {
      player.stop();
      storeSavedGame(null);
      setScreen("results");
    } else goTo(index + 1, round.year);
  };

  const backToIntro = () => {
    player.stop();
    setSaved(loadSavedGame());
    setScreen("intro");
  };

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <GlowBackdrop a={theme.a} b={theme.b} />

      {inGame && (
        <>
          <GameBar
            accent={theme.accent}
            streak={currentStreak(answers)}
            score={countCorrect(answers)}
            answered={answers.length}
            onHome={backToIntro}
          />
          <Timeline index={index} answers={answers} accent={theme.accent} />
        </>
      )}

      <AnimatePresence mode="wait">
        {screen === "intro" && <Intro key="intro" saved={saved} onStart={start} />}

        {screen === "transition" && round && (
          <YearTransition
            key={`transition-${round.year}`}
            from={previousYear}
            to={round.year}
            onDone={() => setScreen("round")}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <Round
            key={`round-${round.year}`}
            round={round}
            revealed={screen === "reveal"}
            picked={screen === "reveal" ? answers[answers.length - 1] : undefined}
            player={player}
            onPick={pick}
            onNext={nextRound}
            isLast={index + 1 >= ROUNDS.length}
          />
        )}

        {screen === "results" && <Results key="results" answers={answers} onRestart={() => start(false)} />}
      </AnimatePresence>
    </div>
  );
}
