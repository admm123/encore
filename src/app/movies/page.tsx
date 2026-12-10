import type { Metadata } from "next";
import { HomeShell, PhotoCredit } from "@/components/landing/HomeShell";
import { FilmReel } from "@/components/ui/FilmReel";

export const metadata: Metadata = {
  title: "Movies",
  description: "Movie minigames on Encore. The first one is on its way.",
};

/** Home page of the movies tenant. No games yet: add them to the registry with tenant "movies". */
export default function MoviesHome() {
  return (
    <HomeShell
      image="/images/landing-cinema.webp"
      credits={
        <>
          Photo: <PhotoCredit photo="cinema" />
        </>
      }
    >
      <div aria-hidden className="projector-beam absolute inset-0 -z-10" />
      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-[26dvh] pt-6 text-center">
        <div className="short:-my-[30px] short:scale-[0.7]">
          <FilmReel size={200} spinning />
        </div>
        <h1 className="font-display mt-8 text-7xl font-extrabold leading-none tracking-tight sm:text-8xl short:mt-5 short:sm:text-7xl">
          Movies
          <span className="bg-gradient-to-r from-amber-300 to-red-500 bg-clip-text text-transparent">
            .
          </span>
        </h1>
        <p className="mt-4 text-sm font-semibold uppercase tracking-[0.3em] text-white/50">
          Coming soon to this screen
        </p>
      </div>
    </HomeShell>
  );
}
