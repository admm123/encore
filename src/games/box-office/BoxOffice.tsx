"use client";

import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { FilmReel } from "@/components/ui/FilmReel";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { GameBar } from "@/games/shared/components/GameBar";
import { ResultsScreen } from "@/games/shared/components/ResultsScreen";
import { RoundTransition } from "@/games/shared/components/RoundTransition";
import { RoundWinners } from "@/games/shared/components/RoundWinners";
import { Timeline } from "@/games/shared/components/Timeline";
import { DEFAULT_ROUND_COUNT, POINTS } from "@/games/shared/config";
import { recentlySeen } from "@/games/shared/lib/recently-seen";
import { standings } from "@/games/shared/lib/scoring";
import type { RoundTexts } from "@/games/shared/texts";
import type { Player, RoundTheme } from "@/games/shared/types";
import { useGuessGame } from "@/games/shared/useGuessGame";
import { Intro } from "./components/Intro";
import { MovieRoundScreen } from "./components/MovieRoundScreen";
import { RECENTLY_SEEN_LIMIT } from "./config";
import { money } from "./lib/money";
import { boxOfficeStats, deal } from "./lib/stats";
import type { Movie, MovieRound } from "./types";

const THEME: RoundTheme = { a: "#f59e0b", b: "#b91c1c", accent: "#fbbf24" };
const seen = recentlySeen("encore:box-office:seen", RECENTLY_SEEN_LIMIT);

function verdictFor(share: number): string {
  if (share >= 0.8) return "Hollywood should ask you before every release! 🏆";
  if (share >= 0.55) return "Excellent! You clearly never left the cinema. 🍿";
  if (share >= 0.3) return "Solid, but a few more movie nights won't hurt. 🎟️";
  return "Time for a movie marathon! 🎬";
}

/** Most Played for films: which of 10 well-known films made the most money? */
export default function BoxOffice({ filmCount }: { filmCount: number }) {
  const game = useGuessGame<MovieRound>({
    storageKey: "encore:box-office:v1",
    variantId: "world",
    stats: boxOfficeStats,
    sound: false,
  });
  const { screen, round, players } = game;
  const [roundCount, setRoundCount] = useState<number>(DEFAULT_ROUND_COUNT);
  const [dealing, setDealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inGame = screen !== "intro" && screen !== "results";

  const startGame = async (gamePlayers: Player[], count: number) => {
    setDealing(true);
    setError(null);
    try {
      const { sessionId, rounds } = await deal(
        count,
        gamePlayers.length,
        seen.load(),
      );
      seen.add(rounds.flatMap((r) => r.songs.map((m) => m.id)));
      game.start(gamePlayers, rounds, () => Promise.resolve(sessionId));
    } catch {
      setError("Couldn't deal the films. Please try again in a moment.");
      if (screen === "results") game.backToIntro();
    } finally {
      setDealing(false);
    }
  };

  const texts = (r: MovieRound): RoundTexts => ({
    overline: "Box office",
    heading: `Round ${r.key}`,
    topBadge: "👑 Made the most",
    secondBadge: "🥈 #2",
    soloPick: "This one!",
    revealTitle: "The biggest film of this round",
    closeCall: "So close — that's the #2 film!",
    next: game.isLast ? "Results" : `Round ${r.key + 1} →`,
    songNote: (m) => money((m as Movie).revenue),
  });

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      {/* the dark cinema hall, faint while playing */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-0 bg-cover bg-center transition-opacity duration-700 ${inGame ? "opacity-25" : "opacity-60"}`}
        style={{ backgroundImage: "url(/images/landing-cinema.webp)" }}
      />
      <GlowBackdrop a={null} b={THEME.b} />

      {inGame && (
        <>
          <GameBar
            title="Box Office"
            accent={THEME.accent}
            players={players}
            results={game.results}
            currentPlayerId={game.currentPlayer?.id ?? null}
            onHome={game.backToIntro}
          />
          <Timeline
            rounds={game.rounds}
            index={game.index}
            results={game.results}
            accent={THEME.accent}
            marker={() => null}
          />
        </>
      )}

      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            filmCount={filmCount}
            saved={game.saved}
            players={game.setupPlayers}
            onPlayersChange={game.setSetupPlayers}
            roundCount={roundCount}
            onRoundCountChange={setRoundCount}
            dealing={dealing}
            error={error}
            onStart={() => startGame(game.setupPlayers, roundCount)}
            onResume={game.resume}
          />
        )}

        {screen === "transition" && round && (
          <RoundTransition
            key={`transition-${round.key}`}
            round={round.key}
            total={game.rounds.length}
            theme={THEME}
            question="Which film made the most money?"
            standings={
              !game.solo && game.results.length > 0
                ? standings(players, game.results)
                : undefined
            }
            onDone={game.showRound}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <MovieRoundScreen
            key={`round-${round.key}`}
            round={round}
            theme={THEME}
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
              tops: "biggest films",
              seconds: "runners-up",
              topsShort: "#1s",
              overline: "The end",
            }}
            disc={<FilmReel size={140} spinning />}
            onPlayAgain={() => startGame(players, game.rounds.length)}
            onNewPlayers={game.backToIntro}
          >
            <RoundWinners
              title="The biggest film of each round"
              players={players}
              rounds={game.rounds}
              results={game.results}
              subtitleOf={(m) => `${m.year} · ${m.artist}`}
              valueOf={(r) =>
                money(r.songs.find((m) => m.id === r.topId)!.revenue)
              }
            />
          </ResultsScreen>
        )}
      </AnimatePresence>
    </div>
  );
}
