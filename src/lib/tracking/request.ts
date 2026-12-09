import "server-only";

/** Client IP as seen through a proxy (first X-Forwarded-For entry). Used only inside the visitor hash. */
export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

const BOT_PATTERN =
  /bot|crawl|spider|slurp|headless|lighthouse|preview|fetch|monitor|curl|wget|python|axios|node/i;

/** Crawlers, link previews, uptime monitors and test browsers don't count as visitors. */
export function isBot(req: Request): boolean {
  const ua = req.headers.get("user-agent") ?? "";
  return ua === "" || BOT_PATTERN.test(ua);
}

/** Today's date (UTC) as YYYY-MM-DD: the unit of all daily stats. */
export const today = () => new Date().toISOString().slice(0, 10);
