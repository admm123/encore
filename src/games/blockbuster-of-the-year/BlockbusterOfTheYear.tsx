"use client";

import { AnimatePresence } from "motion/react";
import { FilmReel } from "@/components/ui/FilmReel";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { DecadeTable } from "@/games/shared/components/DecadeTable";
import { GameBar } from "@/games/shared/components/GameBar";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import { Timeline } from "@/games/shared/components/Timeline";
import { YearTransition } from "@/games/shared/components/YearTransition";
import { POINTS } from "@/games/shared/config";
import { themeFor } from "@/games/shared/lib/decade-theme";
import { standings } from "@/games/shared/lib/scoring";
import type { RoundTexts } from "@/games/shared/texts";
import { useGuessGame } from "@/games/shared/useGuessGame";
import { Intro } from "./components/Intro";
import { MovieRoundScreen } from "./components/MovieRoundScreen";
import { money } from "./lib/money";
import { blockbusterStats, startSession } from "./lib/stats";
import type { Movie, MovieRound } from "./types";

function verdictFor(share: number): string {
  if (share >= 0.8) return "Hollywood should ask you before every release! 🏆";
  if (share >= 0.55) return "Excellent! You clearly never left the cinema. 🍿";
  if (share >= 0.3) return "Solid, but a few more movie nights won't hurt. 🎟️";
  return "Time for a movie marathon! 🎬";
}

/** Hit of the Year for films: which of a year's 10 films made the most money? */
export default function BlockbusterOfTheYear({
  rounds,
}: {
  rounds: MovieRound[];
}) {
  const game = useGuessGame<MovieRound>({
    storageKey: "encore:blockbuster-of-the-year:v2",
    variantId: "world",
    stats: blockbusterStats,
    sound: false,
  });
  const { screen, round, players } = game;
  const theme = themeFor(round?.key ?? rounds[0].key);
  const inGame = screen !== "intro" && screen !== "results";

  const startGame = (gamePlayers = game.players) =>
    game.start(gamePlayers, rounds, () => startSession(gamePlayers.length));

  const texts = (r: MovieRound): RoundTexts => ({
    overline: themeFor(r.key).label,
    heading: String(r.key),
    topBadge: "👑 Blockbuster of the year",
    secondBadge: "🥈 #2",
    soloPick: "This one!",
    revealTitle: `The biggest film of ${r.key}`,
    closeCall: "So close — that's the #2 film!",
    next: game.isLast ? "Results" : `${r.key + 1} →`,
    songNote: (m) => money((m as Movie).gross),
  });

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      {/* the dark cinema hall, faint while playing */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 bg-cover bg-center transition-opacity duration-700 ${inGame ? "opacity-25" : "opacity-60"}`}
        style={{ backgroundImage: "url(/images/landing-cinema.webp)" }}
      />
      <GlowBackdrop a={null} b={theme.b} />

      {inGame && (
        <>
          <GameBar
            title="Blockbuster of the Year"
            accent={theme.accent}
            players={players}
            results={game.results}
            currentPlayerId={game.currentPlayer?.id ?? null}
            onHome={game.backToIntro}
          />
          <Timeline
            rounds={game.rounds}
            index={game.index}
            results={game.results}
            accent={theme.accent}
            marker={(r) => (r.key % 10 === 0 ? String(r.key) : null)}
          />
        </>
      )}

      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            rounds={rounds}
            saved={game.saved}
            players={game.setupPlayers}
            onPlayersChange={game.setSetupPlayers}
            onStart={() => startGame(game.setupPlayers)}
            onResume={game.resume}
          />
        )}

        {screen === "transition" && round && (
          <YearTransition
            key={`transition-${round.key}`}
            from={
              game.previousIndex !== null
                ? game.rounds[game.previousIndex].key
                : null
            }
            to={round.key}
            standings={
              !game.solo && game.results.length > 0
                ? standings(players, game.results)
                : undefined
            }
            question="Which film ruled the box office?"
            disc={<FilmReel size={520} />}
            onDone={game.showRound}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <MovieRoundScreen
            key={`round-${round.key}`}
            round={round}
            theme={theme}
            texts={texts(round)}
            players={players}
            picks={game.picks}
            currentPlayer={game.currentPlayer}
            revealed={screen === "reveal"}
            onPick={game.pick}
            onNext={game.nextRound}
          />
        )}

        {screen === "results" && (
          <ResultsScreen
            key="results"
            players={players}
            results={game.results}
            maxPoints={game.rounds.length * POINTS.top}
            verdictFor={verdictFor}
            labels={{
              tops: "blockbusters",
              seconds: "second-biggest films",
              topsShort: "Found",
              overline: "The end",
            }}
            disc={<FilmReel size={140} spinning />}
            onPlayAgain={() => startGame()}
            onNewPlayers={game.backToIntro}
          >
            <DecadeTable
              players={players}
              rounds={game.rounds}
              results={game.results}
            />
          </ResultsScreen>
        )}
      </AnimatePresence>
    </div>
  );
}
