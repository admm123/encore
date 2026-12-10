"use client";
import { useT } from "@/i18n/client";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { GlowBackdrop } from "@/components/ui/GlowBackdrop";
import { GameBar } from "@/games/shared/components/GameBar";
import { useDeezerConsent } from "@/games/shared/components/DeezerConsent";
import { GuessRoundScreen } from "@/games/shared/components/GuessRoundScreen";
import { RoundTransition } from "@/games/shared/components/RoundTransition";
import { Timeline } from "@/games/shared/components/Timeline";
import { DEFAULT_ROUND_COUNT } from "@/games/shared/config";
import { standings } from "@/games/shared/lib/scoring";
import type { Player } from "@/games/shared/types";
import type { RoundTexts } from "@/games/shared/texts";
import { useGuessGame } from "@/games/shared/useGuessGame";
import { Intro } from "./components/Intro";
import { Results } from "./components/Results";
import { formatValue } from "./lib/format";
import { addRecentlySeen, loadRecentlySeen } from "./lib/recently-seen";
import { deal, mostPlayedStats } from "./lib/stats";
import { themeForGenre } from "./lib/theme";
import type { GenreOption, MostPlayedRound } from "./types";

/** Most Played in one genre. Every new game asks the server for a fresh random deal of songs. */
export default function MostPlayed({
  genres,
  genreId,
}: {
  genres: GenreOption[];
  genreId: string;
}) {
  const genre = genres.find((g) => g.id === genreId)!;
  const t = useT();
  const consent = useDeezerConsent();
  const game = useGuessGame<MostPlayedRound>({
    storageKey: "encore:most-played:v1",
    variantId: genreId,
    stats: mostPlayedStats,
  });
  const { screen, round, players } = game;
  const [roundCount, setRoundCount] = useState(DEFAULT_ROUND_COUNT);
  const [dealing, setDealing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const theme = themeForGenre(genreId);
  const inGame = screen !== "intro" && screen !== "results";

  const startGame = async (gamePlayers: Player[], count: number) => {
    setDealing(true);
    setError(null);
    try {
      const { sessionId, rounds } = await deal(
        genreId,
        count,
        gamePlayers.length,
        loadRecentlySeen(genreId),
      );
      addRecentlySeen(
        genreId,
        rounds.flatMap((r) => r.songs.map((s) => s.id)),
      );
      game.start(gamePlayers, rounds, () => Promise.resolve(sessionId));
    } catch {
      setError(t.mostPlayed.error);
      if (screen === "results") game.backToIntro();
    } finally {
      setDealing(false);
    }
  };

  const texts = (r: MostPlayedRound): RoundTexts => ({
    overline: `${genre.emoji} ${genre.name}`,
    heading: t.round.number(r.key),
    topBadge: t.mostPlayed.badge,
    secondBadge: "🥈 #2",
    soloPick: t.mostPlayed.pick,
    revealTitle:
      r.measure === "listenbrainz"
        ? t.mostPlayed.revealPlays
        : t.mostPlayed.revealPopular,
    next: game.isLast ? t.round.results : t.round.next(r.key + 1),
    songNote: (s) => formatValue(t, r.measure, r.values[s.id]),
  });

  return (
    <div className="relative min-h-[calc(100dvh-var(--nav-h))] overflow-hidden">
      <GlowBackdrop a={theme.a} b={theme.b} />
      {consent.dialog}

      {inGame && (
        <>
          <GameBar
            title="Most Played"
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
            marker={() => null}
          />
        </>
      )}

      <AnimatePresence mode="wait">
        {screen === "intro" && (
          <Intro
            key="intro"
            genres={genres}
            genre={genre}
            saved={game.saved}
            players={game.setupPlayers}
            onPlayersChange={game.setSetupPlayers}
            roundCount={roundCount}
            onRoundCountChange={setRoundCount}
            dealing={dealing}
            error={error}
            onStart={() =>
              consent.ask(() => startGame(game.setupPlayers, roundCount))
            }
            onResume={() => consent.ask(game.resume)}
          />
        )}

        {screen === "transition" && round && (
          <RoundTransition
            key={`transition-${round.key}`}
            round={round.key}
            total={game.rounds.length}
            theme={theme}
            question={t.mostPlayed.question}
            standings={
              !game.solo && game.results.length > 0
                ? standings(players, game.results)
                : undefined
            }
            onDone={game.showRound}
          />
        )}

        {(screen === "round" || screen === "reveal") && round && (
          <GuessRoundScreen
            key={`round-${round.key}`}
            round={round}
            theme={theme}
            texts={texts(round)}
            players={players}
            picks={game.picks}
            currentPlayer={game.currentPlayer}
            revealed={screen === "reveal"}
            player={game.player}
            onPick={game.pick}
            onNext={game.nextRound}
            // every song plays its whole preview from the start; "Next song" or a click beside skips
            intro={{ startAt: 0 }}
          />
        )}

        {screen === "results" && (
          <Results
            key="results"
            players={players}
            rounds={game.rounds}
            results={game.results}
            onPlayAgain={() =>
              consent.ask(() => startGame(players, game.rounds.length))
            }
            onNewPlayers={game.backToIntro}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
