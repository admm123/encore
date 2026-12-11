"use client";
import { useState } from "react";
import type { HeistFilmInfo } from "../types";

export function FilmPoster({
  film,
  className,
}: {
  film: HeistFilmInfo;
  className: string;
}) {
  const [broken, setBroken] = useState(false);
  return (
    <div
      className={`relative aspect-[2/3] shrink-0 overflow-hidden rounded-lg bg-white/10 ${className}`}
    >
      {film.poster && !broken && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/movies/poster${film.poster}`}
          alt=""
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
