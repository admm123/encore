"use client";
import { useT } from "@/i18n/client";
import { AnimatePresence } from "motion/react";
import { Vinyl } from "@/components/ui/Vinyl";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { GameBar } from "@/games/shared/components/GameBar";
import { useDeezerConsent } from "@/games/shared/components/DeezerConsent";
import { GuessRoundScreen } from "@/games/shared/components/GuessRoundScreen";
import { Timeline } from "@/games/shared/components/Timeline";
import { YearTransition } from "@/games/shared/components/YearTransition";
import { themeFor } from "@/games/shared/lib/decade-theme";
import { standings } from "@/games/shared/lib/scoring";
import type { RoundTexts } from "@/games/shared/texts";
import { useGuessGame } from "@/games/shared/useGuessGame";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { RoundsProvider, useRounds } from "./lib/rounds-context";
import { hitOfTheYearStats, startSession } from "./lib/stats";
import type { EditionOption, YearRound } from "./types";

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
  const { editionId, rounds: editionRounds, firstYear, lastYear } = useRounds();
  const t = useT();
  const consent = useDeezerConsent();
  const game = useGuessGame<YearRound>({
    storageKey: "encore:hit-of-the-year:v3",
    variantId: editionId,
    stats: hitOfTheYearStats,
  });
  const { screen, round, players } = game;

  const year =
    screen === "intro"
      ? firstYear
      : screen === "results"
        ? lastYear
        : (round?.key ?? lastYear);
  const theme = themeFor(year);
  const inGame = screen !== "intro" && screen !== "results";

  const startGame = (gamePlayers = game.players) =>
    game.start(gamePlayers, editionRounds, () =>
      startSession(editionId, gamePlayers.length),
    );

  const texts = (r: YearRound): RoundTexts => ({
    overline: t.decade(Math.floor(r.key / 10) * 10),
    heading: String(r.key),
    topBadge: t.hitOfTheYear.badge,
    secondBadge: "🥈 #2",
    soloPick: t.hitOfTheYear.pick,
    revealTitle: t.hitOfTheYear.reveal(r.key),
    next: game.isLast ? t.round.results : `${r.key + 1} →`,
  });

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      {/* no glow behind the year (top left), only the decade colour in the corner */}
      <GlowBackdrop a={null} b={theme.b} />
      {consent.dialog}

      {inGame && (
        <>
          <GameBar
            title="Hit of the Year"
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
            editions={editions}
            saved={game.saved}
            players={game.setupPlayers}
            onPlayersChange={game.setSetupPlayers}
            onStart={() => consent.ask(() => startGame(game.setupPlayers))}
            onResume={() => consent.ask(game.resume)}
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
            question={t.hitOfTheYear.question}
            disc={<Vinyl size={520} />}
            onDone={game.showRound}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <GuessRoundScreen
            key={`round-${round.key}`}
            round={round}
            theme={themeFor(round.key)}
            texts={texts(round)}
            players={players}
            picks={game.picks}
            currentPlayer={game.currentPlayer}
            revealed={screen === "reveal"}
            player={game.player}
            onPick={game.pick}
            onNext={game.nextRound}
          />
        )}

        {screen === "results" && (
          <Results
            key="results"
            players={players}
            rounds={game.rounds}
            results={game.results}
            onPlayAgain={() => consent.ask(() => startGame())}
            onNewPlayers={game.backToIntro}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
