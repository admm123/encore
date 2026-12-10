import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/legal/LegalPage";
import { LEGAL_UPDATED } from "@/config/legal";

export const metadata: Metadata = { title: "Terms of use" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated={LEGAL_UPDATED}>
      <h2>1. The service</h2>
      <p>
        Encore is a private hobby project: a free collection of song and movie
        minigames made purely for entertainment. It is non-commercial: there are
        no ads, no paid features, and it earns no money. You don&apos;t need an
        account. By using the site you accept these terms.
      </p>
      <h2>2. Music, films and images</h2>
      <p>
        Song previews play through the official Deezer player; covers and artist
        pictures come from Deezer. All music, recordings, images and names
        belong to Deezer and the respective rights holders and are used only to
        play the games. Use of the Deezer player is also subject to
        Deezer&apos;s terms. Play counts, chart positions and release years come
        from public sources (Deezer, ListenBrainz, MusicBrainz, Wikipedia) and
        may contain mistakes.
      </p>
      <p>
        Film titles, posters and names belong to their respective rights holders
        and are used only to play the games. Box office numbers and film details
        come from Wikipedia and Wikidata, posters (where shown) from TMDB; this
        website uses TMDB and the TMDB APIs but is not endorsed, certified, or
        otherwise approved by TMDB.
      </p>
      <h2>3. Fair use</h2>
      <p>
        Please don&apos;t try to disrupt the site, overload it with automated
        requests, or copy its song data on a large scale.
      </p>
      <h2>4. No guarantee</h2>
      <p>
        The site is provided as it is, without any guarantee that it is
        available, complete or free of errors. Games, song sets and features may
        change or be discontinued at any time. Liability is limited to intent
        and gross negligence, except for injury to life, body or health.
      </p>
      <h2>5. Privacy</h2>
      <p>
        How data is handled is described in the{" "}
        <Link href="/privacy">privacy policy</Link>.
      </p>
      <h2>6. Law</h2>
      <p>
        German law applies, without prejudice to mandatory consumer protection
        rules of your country.
      </p>
    </LegalPage>
  );
}
