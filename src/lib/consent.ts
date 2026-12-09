/**
 * The visitor's consent to load the Deezer player (and Deezer's images): it sends their IP
 * address to Deezer and may set Deezer cookies (§ 25 TDDDG, Art. 6 (1) a GDPR). Kept in the
 * browser only; withdrawn on the privacy page.
 */
const KEY = "encore:deezer-consent";

export function hasDeezerConsent(): boolean {
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

export function setDeezerConsent(given: boolean) {
  try {
    if (given) localStorage.setItem(KEY, "yes");
    else localStorage.removeItem(KEY);
  } catch {}
}
