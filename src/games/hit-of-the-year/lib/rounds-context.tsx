"use client";
import { createContext, useContext, useMemo } from "react";
import { POINTS } from "@/games/shared/config";
import type { YearRound } from "../types";

type RoundsData = {
  editionId: string;
  rounds: YearRound[];
  firstYear: number;
  lastYear: number;
  maxPoints: number;
};

const RoundsContext = createContext<RoundsData | null>(null);

/** Makes the rounds of the chosen edition (loaded from the database on the server) available to every screen. */
export function RoundsProvider({
  editionId,
  rounds,
  children,
}: {
  editionId: string;
  rounds: YearRound[];
  children: React.ReactNode;
}) {
  const value = useMemo(
    () => ({
      editionId,
      rounds,
      firstYear: rounds[0].key,
      lastYear: rounds[rounds.length - 1].key,
      maxPoints: rounds.length * POINTS.top,
    }),
    [editionId, rounds],
  );
  return (
    <RoundsContext.Provider value={value}>{children}</RoundsContext.Provider>
  );
}

export function useRounds(): RoundsData {
  const value = useContext(RoundsContext);
  if (!value) throw new Error("useRounds must be used inside <RoundsProvider>");
  return value;
}
