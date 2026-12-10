import "server-only";

/**
 * The site owner's details for the Impressum and the privacy policy. They come from environment
 * variables (set them in Vercel → Settings → Environment Variables, and in .env locally), so
 * personal details never end up in the repository:
 *   IMPRESSUM_NAME     full name
 *   IMPRESSUM_ADDRESS  postal address, lines separated by "|" (e.g. "Musterstraße 1|12345 Berlin|Germany")
 *   IMPRESSUM_EMAIL    contact email
 */
export function siteOwner() {
  const name = process.env.IMPRESSUM_NAME?.trim() || null;
  const address =
    process.env.IMPRESSUM_ADDRESS?.split("|")
      .map((l) => l.trim())
      .filter(Boolean) ?? [];
  const email = process.env.IMPRESSUM_EMAIL?.trim() || null;
  return {
    name,
    address,
    email,
    complete: !!(name && address.length && email),
  };
}

export const LEGAL_UPDATED = new Date("2026-12-10");
