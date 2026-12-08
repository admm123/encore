import type { Metadata } from "next";
import HitOfTheYear from "@/games/hit-of-the-year/HitOfTheYear";

export const metadata: Metadata = {
  title: "Hit of the Year",
  description: "Music game: guess the biggest Slovak and Czech hit of every year since 1970.",
};

export default function HitOfTheYearPage() {
  return <HitOfTheYear />;
}
