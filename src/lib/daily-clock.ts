/** Daily games turn over at midnight in Slovakia, for everyone. */
const ZONE = "Europe/Bratislava";

/** Today's date there ("2026-12-11"). */
export const dailyDay = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: ZONE }).format(now);
