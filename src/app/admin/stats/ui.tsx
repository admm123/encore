import Link from "next/link";
import { GAMES } from "@/games/registry";

export const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});

/** Overview + one link per game, on top of every stats page. */
export function StatsNav({ active }: { active?: string }) {
  const links = [
    { href: "/admin/stats", label: "Overview", on: !active },
    ...GAMES.map((g) => ({
      href: `/admin/stats/${g.slug}`,
      label: g.title,
      on: active === g.slug,
    })),
  ];
  return (
    <nav className="mt-6 flex flex-wrap gap-2">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          aria-current={l.on ? "page" : undefined}
          className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${l.on ? "bg-white text-black" : "bg-white/5 text-white/70 hover:bg-white/10 hover:text-white"}`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}

export function Tile({
  label,
  value,
  note,
}: {
  label: string;
  value: number;
  note?: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
      <p className="text-sm text-white/60">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums">
        {compact.format(value)}
      </p>
      {note && <p className="mt-1 text-xs text-white/40">{note}</p>}
    </div>
  );
}

export function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-6 rounded-2xl border border-white/10 bg-[#101018] p-5">
      <h2 className="mb-6 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export function Table({
  head,
  rows,
  empty = "Nothing yet.",
}: {
  head: string[];
  rows: (string | number)[][];
  empty?: string;
}) {
  if (rows.length === 0)
    return <p className="text-sm text-white/40">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="text-white/40">
          <tr>
            {head.map((h, i) => (
              <th
                key={h}
                className={`pb-2 font-medium ${i > 0 ? "text-right" : ""}`}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-white/5">
              {r.map((cell, j) => (
                <td
                  key={j}
                  className={`py-1.5 ${j > 0 ? "text-right" : ""} ${j === 1 && head.length === 4 && typeof cell === "string" ? "max-w-[14rem] truncate" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
