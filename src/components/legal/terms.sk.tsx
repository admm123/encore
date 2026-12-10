import Link from "next/link";

export function TermsSk() {
  return (
    <>
      <p className="text-sm text-white/50">
        Toto je slovenský preklad. Právne záväzné je anglické znenie.
      </p>
      <h2>1. Služba</h2>
      <p>
        Encore je súkromný hobby projekt: bezplatná zbierka minihier o
        pesničkách a filmoch, ktorá slúži výlučne na zábavu. Je nekomerčný: nemá
        reklamy ani platené funkcie a nezarába žiadne peniaze. Účet
        nepotrebuješ. Používaním stránky súhlasíš s týmito podmienkami.
      </p>
      <h2>2. Hudba, filmy a obrázky</h2>
      <p>
        Ukážky pesničiek hrajú cez oficiálny prehrávač Deezer; obaly albumov a
        fotky interpretov sú z Deezera. Všetka hudba, nahrávky, obrázky a názvy
        patria spoločnosti Deezer a príslušným držiteľom práv a používajú sa iba
        na hranie hier. Na používanie prehrávača sa vzťahujú aj podmienky
        spoločnosti Deezer. Počty prehratí, umiestnenia v hitparádach a roky
        vydania pochádzajú z verejných zdrojov (Deezer, ListenBrainz,
        MusicBrainz, Wikipedia) a môžu obsahovať chyby.
      </p>
      <p>
        Názvy filmov, plagáty a mená patria príslušným držiteľom práv a
        používajú sa iba na hranie hier. Tržby a údaje o filmoch pochádzajú z
        Wikipedie a Wikidata, plagáty a slovenské názvy filmov z TMDB. This
        website uses TMDB and the TMDB APIs but is not endorsed, certified, or
        otherwise approved by TMDB.
      </p>
      <h2>3. Férové používanie</h2>
      <p>
        Prosíme, nenarúšaj chod stránky, nezaťažuj ju automatizovanými
        požiadavkami a nekopíruj z nej údaje o pesničkách vo veľkom.
      </p>
      <h2>4. Bez záruky</h2>
      <p>
        Stránku poskytujeme takú, aká je, bez záruky, že bude dostupná, úplná
        alebo bezchybná. Hry, výbery pesničiek a funkcie sa môžu kedykoľvek
        zmeniť alebo skončiť. Zodpovedáme len za úmysel a hrubú nedbanlivosť; to
        neplatí pri ujme na živote, tele alebo zdraví.
      </p>
      <h2>5. Súkromie</h2>
      <p>
        Ako zaobchádzame s údajmi, opisuje dokument{" "}
        <Link href="/privacy">Ochrana súkromia</Link>.
      </p>
      <h2>6. Rozhodné právo</h2>
      <p>
        Platí nemecké právo. Záväzné predpisy na ochranu spotrebiteľa v tvojej
        krajine tým nie sú dotknuté.
      </p>
    </>
  );
}
