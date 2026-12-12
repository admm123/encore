import { WithdrawConsent } from "./WithdrawConsent";
import type { siteOwner } from "@/config/legal";
import { Owner } from "./LegalPage";

export function PrivacyEn({ owner }: { owner: ReturnType<typeof siteOwner> }) {
  return (
    <>
      <h2>In short</h2>
      <ul>
        <li>
          No accounts, no logins, no advertising, no tracking or analytics
          tools.
        </li>
        <li>
          Encore itself sets no cookies, except one that remembers the language
          if you choose it yourself.
        </li>
        <li>
          Player names you type stay in your browser and are never sent to us.
        </li>
        <li>
          We count visits and games anonymously; nothing we store can identify
          you.
        </li>
        <li>
          Songs play through the Deezer player, which is loaded only after you
          agree.
        </li>
      </ul>

      <h2>1. Who is responsible</h2>
      <p>
        Controller within the meaning of the General Data Protection Regulation
        (GDPR):
      </p>
      <Owner owner={owner} />

      <h2>2. Hosting (Vercel)</h2>
      <p>
        This website is hosted by Vercel Inc., 440 N Barranca Ave #4133, Covina,
        CA 91723, USA. When you open a page, your browser sends technical data
        that the hosting servers need to deliver it: your IP address, the date
        and time, the page requested, your browser and operating system and the
        referring page. Vercel processes this data in its server logs to run and
        secure the service. Our server functions run in Frankfurt (Germany);
        Vercel may still process data in the USA, on the basis of the EU
        Standard Contractual Clauses and Vercel&apos;s participation in the
        EU–U.S. Data Privacy Framework. Legal basis: Art. 6 (1) f GDPR (our
        legitimate interest in delivering a secure website). See Vercel&apos;s
        privacy policy:{" "}
        <a
          href="https://vercel.com/legal/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          vercel.com/legal/privacy-policy
        </a>
        .
      </p>

      <h2>3. Anonymous statistics</h2>
      <p>
        To see how Encore is used, we store the following without any personal
        data:
      </p>
      <ul>
        <li>
          <strong>Visitor count:</strong> a code computed from a random value of
          the day, your IP address and your browser identification (a one-way
          hash). The random value is deleted the next day, after which the code
          can no longer be recomputed or linked to you. Your IP address itself
          is never stored.
        </li>
        <li>
          <strong>Page views:</strong> which page was opened and on which day.
        </li>
        <li>
          <strong>Games:</strong> which game and song set was played, the number
          of players and rounds, the songs picked and the points. Player names
          are not stored.
        </li>
        <li>
          <strong>The Heist:</strong> the films typed as answers, when each
          question was shown (for the 30-second clock) and how the heist ended.
          The day&apos;s ranking is computed from these results; it only shows
          how many players reached which share of the vault, never who.
        </li>
        <li>
          <strong>Broken previews:</strong> the Deezer id of a song whose
          preview could not be played.
        </li>
      </ul>
      <p>
        To protect the site against abuse, the number of requests per visitor
        code is counted in the server&apos;s memory for one minute and then
        discarded. The statistics are stored in a database of Neon Inc. (USA)
        located in Frankfurt (Germany). Legal basis: Art. 6 (1) f GDPR (our
        legitimate interest in improving the site and preventing abuse).
      </p>

      <h2>4. Deezer player, previews and images</h2>
      <p>
        Song previews play through the official player (widget) of Deezer S.A.,
        24 rue de Calais, 75009 Paris, France; cover images and artist pictures
        are loaded from Deezer&apos;s servers as well. In doing so, your browser
        connects to Deezer, which receives your IP address and browser
        information and may store cookies or similar data on your device. We
        load the Deezer player and images only after you have agreed when
        starting a game. Legal basis: your consent, Art. 6 (1) a GDPR and § 25
        (1) TDDDG. You can withdraw it at any time with effect for the future:
      </p>
      <WithdrawConsent />
      <p>
        Deezer&apos;s privacy policy:{" "}
        <a
          href="https://www.deezer.com/legal/personal-datas"
          target="_blank"
          rel="noopener noreferrer"
        >
          deezer.com/legal/personal-datas
        </a>
        . When you follow a &quot;Listen on Deezer&quot; link, you leave Encore
        and Deezer&apos;s terms and privacy policy apply.
      </p>

      <h2>5. Data stored in your browser</h2>
      <p>
        Encore saves a few things in your browser&apos;s local storage so the
        site works the way you left it: the player names you entered, a game in
        progress, recently played songs and films (so new games bring new
        songs), whether the home page music is on, your Deezer consent, and for
        The Heist: which heist you played today and whether it is over (one
        vault a day; the home page shows if it is still waiting) and whether the
        game&apos;s sound is muted, plus the practice questions you were shown
        lately (so practice brings new ones). This data stays on your device.
        Only the list of recently played songs or films, and of seen practice
        questions, is sent along when a new game is dealt; we don&apos;t store
        it. It is technically necessary for the functions you use (§ 25 (2) no.
        2 TDDDG). You can delete it at any time in your browser settings.
      </p>
      <p>
        If you pick a language with the EN / SK switch, we store your choice
        (&quot;en&quot; or &quot;sk&quot;) in the cookie{" "}
        <em>encore-language</em> for one year. It contains nothing else, is not
        used to recognise you, and is technically necessary for the choice you
        made (§ 25 (2) no. 2 TDDDG). Without a choice we use the language your
        browser asks for and store nothing.
      </p>

      <h2>6. Everything else on the page</h2>
      <p>
        Fonts, pictures, film posters and all other files are served from our
        own hosting; the home page music is generated in your browser. No other
        third-party services are loaded.
      </p>

      <h2>7. Your rights</h2>
      <p>
        You have the right to access (Art. 15 GDPR), rectification (Art. 16),
        erasure (Art. 17), restriction of processing (Art. 18), data portability
        (Art. 20) and to object to processing based on Art. 6 (1) f GDPR (Art.
        21). Please note that the data we store is anonymous, so we generally
        cannot assign it to you. You also have the right to lodge a complaint
        with a data protection supervisory authority, for example the one in
        your place of residence.
      </p>
      <p>There is no automated decision-making or profiling.</p>
    </>
  );
}
