"use client";
import { useState } from "react";

const BAR = "#338ced"; // validated against the dark surface (dataviz palette, dark blue)
const shortDate = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

export type ChartDay = {
  day: string;
  value: number;
  /** more about the day, in the tooltip and the table */
  more?: { label: string; value: number }[];
};

/** One number per day: one series, bars with a hover tooltip, table view below. */
export function DayChart({ days, unit }: { days: ChartDay[]; unit: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.value));
  const extra = days[0]?.more?.map((m) => m.label) ?? [];
  const active = hover !== null ? days[hover] : null;

  return (
    <figure>
      <div className="relative">
        <div
          className="flex h-44 items-end gap-[2px] border-b border-white/20"
          onMouseLeave={() => setHover(null)}
        >
          {days.map((d, i) => (
            <div
              key={d.day}
              className="flex h-full flex-1 cursor-default items-end"
              onMouseEnter={() => setHover(i)}
              aria-label={`${shortDate(d.day)}: ${d.value} ${unit}`}
            >
              <div
                className="w-full rounded-t-[4px] transition-opacity"
                style={{
                  height: `${(d.value / max) * 100}%`,
                  minHeight: d.value > 0 ? 2 : 0,
                  backgroundColor: BAR,
                  opacity: hover === null || hover === i ? 1 : 0.45,
                }}
              />
            </div>
          ))}
        </div>
        <span className="absolute -top-5 left-0 text-xs text-white/40">
          {max} max
        </span>
        {active && hover !== null && (
          <div
            className="pointer-events-none absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-[#1b1b26] px-3 py-2 text-xs shadow-xl"
            style={{
              left: `${((hover + 0.5) / days.length) * 100}%`,
              // keep the tooltip inside the chart near its edges
              transform: `translate(${hover < days.length * 0.2 ? "-10%" : hover > days.length * 0.8 ? "-90%" : "-50%"}, -100%)`,
            }}
          >
            <p className="font-semibold">{shortDate(active.day)}</p>
            <p className="text-white/70">
              <span className="font-semibold text-white">{active.value}</span>{" "}
              {unit}
            </p>
            {active.more && (
              <p className="text-white/70">
                {active.more.map((m) => `${m.value} ${m.label}`).join(" · ")}
              </p>
            )}
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-between text-xs text-white/40">
        <span>{shortDate(days[0].day)}</span>
        <span>{shortDate(days[Math.floor(days.length / 2)].day)}</span>
        <span>today</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-white/50 hover:text-white">
          Show as table
        </summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-white/40">
            <tr>
              <th className="py-1 font-medium">Day</th>
              <th className="text-right font-medium capitalize">{unit}</th>
              {extra.map((label) => (
                <th key={label} className="text-right font-medium capitalize">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {[...days].reverse().map((d) => (
              <tr key={d.day} className="border-t border-white/5">
                <td className="py-1">{d.day}</td>
                <td className="text-right">{d.value}</td>
                {d.more?.map((m) => (
                  <td key={m.label} className="text-right">
                    {m.value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
