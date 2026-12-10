import type { siteOwner } from "@/config/legal";
import { Owner } from "./LegalPage";

export function ImpressumSk({
  owner,
}: {
  owner: ReturnType<typeof siteOwner>;
}) {
  return (
    <>
      <p className="text-sm text-white/50">
        Toto je slovenský preklad. Právne záväzné je anglické znenie.
      </p>
      <h2>Údaje podľa § 5 DDG a § 18 MStV (nemecké právo)</h2>
      <Owner owner={owner} />
      <h2>Zodpovedná osoba za obsah</h2>
      <p>{owner.name ?? "Prevádzkovateľ stránky"} (adresa uvedená vyššie).</p>
      <h2>O tejto stránke</h2>
      <p>
        Encore je bezplatný, súkromný a nekomerčný projekt bez reklám. Ukážky
        pesničiek, obaly albumov a fotky interpretov poskytuje Deezer cez svoj
        oficiálny prehrávač a zostávajú vlastníctvom spoločnosti Deezer a
        príslušných držiteľov práv.
      </p>
      <h2>Zodpovednosť za odkazy</h2>
      <p>
        Táto stránka odkazuje na cudzie stránky (napríklad Deezer). Za ich obsah
        zodpovedajú ich prevádzkovatelia; v čase vloženia odkazu sme na nich
        nezistili žiadny protiprávny obsah. Ak sa dozvieme o porušení práva,
        odkaz okamžite odstránime.
      </p>
      <h2>Riešenie spotrebiteľských sporov</h2>
      <p>
        Nie sme povinní ani ochotní zúčastňovať sa na konaní pred orgánom
        alternatívneho riešenia spotrebiteľských sporov.
      </p>
    </>
  );
}
