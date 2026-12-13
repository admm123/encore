import { getT } from "@/i18n/server";
import Link from "next/link";
import { FilmReel } from "@/components/ui/FilmReel";
import { Globe } from "@/components/ui/Globe";
import { Vinyl } from "@/components/ui/Vinyl";
import type { TenantInfo } from "@/config/tenants";
import { dailyGames } from "@/games/registry";
import { DailyBadge } from "./DailyBadge";

const DOT = {
  songs: "from-fuchsia-400 to-cyan-300",
  movies: "from-amber-300 to-red-500",
  world: "from-sky-300 to-emerald-400",
};
const EQ_BARS = [0.5, 0.9, 0.65, 1, 0.45, 0.8, 0.6, 0.95, 0.5, 0.75, 0.4, 0.85];

/**
 * A big card on the start page. On hover (or keyboard focus) it grows while its neighbour steps
 * back, the picture zooms in and its own extra appears: an equalizer for songs, the projector's
 * beam for movies, a turning globe for the world. Styles: .tenant-* in globals.css.
 */
export async function TenantCard({ tenant }: { tenant: TenantInfo }) {
  const t = (await getT()).tenants[tenant.id];
  const songs = tenant.id === "songs";
  return (
    <Link
      href={tenant.href}
      className={`tenant-card tenant-${tenant.id} group relative isolate flex min-h-[15rem] flex-1 flex-col justify-end overflow-hidden rounded-[2rem] border border-white/10 p-6 outline-none sm:p-9`}
    >
      <div
        aria-hidden
        className="tenant-picture absolute inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${tenant.card})` }}
      />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/25 to-black/10"
      />
      {tenant.id === "movies" && (
        <div aria-hidden className="tenant-beam absolute inset-0 -z-10" />
      )}

      <div
        aria-hidden
        className="tenant-disc absolute right-6 top-6 sm:right-9 sm:top-9"
      >
        {songs ? (
          <Vinyl size={96} />
        ) : tenant.id === "movies" ? (
          <FilmReel size={96} />
        ) : (
          <Globe size={96} />
        )}
      </div>

      {songs && (
        <div aria-hidden className="tenant-eq mb-4 flex h-12 items-end gap-1.5">
          {EQ_BARS.map((height, i) => (
            <span
              key={i}
              className="w-1.5 rounded-full bg-gradient-to-t from-fuchsia-500 to-cyan-300"
              style={{
                height: `${height * 100}%`,
                animationDelay: `${-i * 0.17}s`,
              }}
            />
          ))}
        </div>
      )}

      <h2 className="font-display text-5xl font-extrabold leading-none tracking-tight sm:text-7xl">
        {t.name}
        <span
          className={`bg-gradient-to-r bg-clip-text text-transparent ${DOT[tenant.id]}`}
        >
          .
        </span>
      </h2>
      <DailyBadge games={dailyGames(tenant.id)} />
      <div className="mt-4 flex items-center justify-between gap-4">
        <p className="text-sm text-white/70 sm:text-base">{t.tagline}</p>
        <span className="tenant-arrow flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/30 text-xl">
          →
        </span>
      </div>
    </Link>
  );
}
