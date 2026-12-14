"use client";
import { useEffect, useState } from "react";
import { useT } from "@/i18n/client";

/** The time now, updated every `ms` (null before the page runs in the browser: no mismatch). */
export function useNow(ms: number) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

/** "3 min ago", "yesterday", … */
export function useAgo() {
  const { arcade: t } = useT();
  const now = useNow(30_000);
  return (iso: string) => {
    if (now === null) return "";
    const min = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
    if (min < 1) return t.ago.now;
    if (min < 60) return t.ago.minutes(min);
    if (min < 24 * 60) return t.ago.hours(Math.floor(min / 60));
    return t.ago.days(Math.floor(min / (24 * 60)));
  };
}

/** Time left until midnight in Slovakia, when the daily games turn over: "05:12:44". */
export function Countdown() {
  const now = useNow(1000);
  if (now === null) return <span className="tabular-nums">--:--:--</span>;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Bratislava",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) =>
    Number(parts.find((p) => p.type === type)?.value ?? 0);
  const left =
    24 * 3600 - (get("hour") * 3600 + get("minute") * 60 + get("second"));
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <span className="tabular-nums">
      {pad(Math.floor(left / 3600))}:{pad(Math.floor((left % 3600) / 60))}:
      {pad(left % 60)}
    </span>
  );
}
