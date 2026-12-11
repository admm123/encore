/** Daily games turn over at midnight in Slovakia, for everyone. */
const ZONE = "Europe/Bratislava";

/** Today's date there ("2026-12-11"). */
export const dailyDay = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(now);

/** Seconds until the next daily games come. */
export function secondsToNextDay(now = new Date()) {
  const [h, m, s] = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONE,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  })
    .format(now)
    .split(":")
    .map(Number);
  return 24 * 3600 - (h * 3600 + m * 60 + s);
}

/** 5:07:09 */
export function clock(seconds: number) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
