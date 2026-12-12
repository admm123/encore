import type { siteOwner } from "@/config/legal";
import { Owner } from "./LegalPage";
import { WithdrawConsent } from "./WithdrawConsent";

export function PrivacySk({ owner }: { owner: ReturnType<typeof siteOwner> }) {
  return (
    <>
      <p className="text-sm text-white/50">
        Toto je slovenský preklad. Právne záväzné je anglické znenie.
      </p>
      <h2>V skratke</h2>
      <ul>
        <li>
          Žiadne účty, žiadne prihlasovanie, žiadne reklamy, žiadne sledovacie
          ani analytické nástroje.
        </li>
        <li>
          Encore sám neukladá cookies, okrem jednej, ktorá si pamätá jazyk, ak
          si ho zvolíš.
        </li>
        <li>
          Mená hráčov, ktoré napíšeš, zostávajú v tvojom prehliadači a nikdy sa
          nám neposielajú.
        </li>
        <li>
          Návštevy a hry počítame anonymne; podľa toho, čo ukladáme, ťa nemožno
          identifikovať.
        </li>
        <li>
          Pesničky hrajú cez prehrávač Deezer, ktorý sa načíta až po tvojom
          súhlase.
        </li>
      </ul>

      <h2>1. Kto je zodpovedný</h2>
      <p>
        Prevádzkovateľ v zmysle všeobecného nariadenia o ochrane údajov (GDPR):
      </p>
      <Owner owner={owner} />

      <h2>2. Hosting (Vercel)</h2>
      <p>
        Stránka beží na serveroch spoločnosti Vercel Inc., 440 N Barranca Ave
        #4133, Covina, CA 91723, USA. Keď otvoríš stránku, prehliadač pošle
        technické údaje, ktoré servery potrebujú na jej zobrazenie: tvoju IP
        adresu, dátum a čas, vyžiadanú stránku, prehliadač a operačný systém a
        stránku, z ktorej prichádzaš. Vercel tieto údaje spracúva v serverových
        záznamoch, aby služba fungovala a bola bezpečná. Naše serverové funkcie
        bežia vo Frankfurte (Nemecko); Vercel môže údaje spracúvať aj v USA, a
        to na základe štandardných zmluvných doložiek EÚ a svojej účasti v rámci
        ochrany údajov medzi EÚ a USA (Data Privacy Framework). Právny základ:
        čl. 6 ods. 1 písm. f) GDPR (náš oprávnený záujem na bezpečnej
        prevádzke). Zásady ochrany údajov spoločnosti Vercel:{" "}
        <a
          href="https://vercel.com/legal/privacy-policy"
          target="_blank"
          rel="noopener noreferrer"
        >
          vercel.com/legal/privacy-policy
        </a>
        .
      </p>

      <h2>3. Anonymná štatistika</h2>
      <p>
        Aby sme videli, ako sa Encore používa, ukladáme tieto údaje bez
        akýchkoľvek osobných údajov:
      </p>
      <ul>
        <li>
          <strong>Počet návštevníkov:</strong> kód vypočítaný z náhodnej hodnoty
          daného dňa, tvojej IP adresy a označenia prehliadača (jednosmerný
          hash). Náhodná hodnota sa na ďalší deň vymaže; potom sa kód už nedá
          znova vypočítať ani s tebou spojiť. Samotnú IP adresu nikdy
          neukladáme.
        </li>
        <li>
          <strong>Zobrazenia stránok:</strong> ktorá stránka sa otvorila a v
          ktorý deň.
        </li>
        <li>
          <strong>Hry:</strong> ktorá hra a výber sa hrali, počet hráčov a kôl,
          tipy a body. Mená hráčov sa neukladajú.
        </li>
        <li>
          <strong>The Heist:</strong> filmy napísané ako odpovede, kedy sa
          zobrazila každá otázka (pre 30-sekundové odpočítavanie) a ako lúpež
          skončila. Z týchto výsledkov sa počíta denné poradie; ukazuje len,
          koľko hráčov dosiahlo aký podiel trezoru, nikdy nie kto.
        </li>
        <li>
          <strong>Nefunkčné ukážky:</strong> číslo pesničky na Deezeri, ktorej
          ukážka sa nedala prehrať.
        </li>
      </ul>
      <p>
        Na ochranu pred zneužitím počítame v pamäti servera počet požiadaviek na
        kód návštevníka, a to jednu minútu; potom sa údaj zahodí. Štatistika je
        uložená v databáze spoločnosti Neon Inc. (USA), ktorá sa nachádza vo
        Frankfurte (Nemecko). Právny základ: čl. 6 ods. 1 písm. f) GDPR (náš
        oprávnený záujem zlepšovať stránku a brániť zneužitiu).
      </p>

      <h2>4. Prehrávač Deezer, ukážky a obrázky</h2>
      <p>
        Ukážky pesničiek hrajú cez oficiálny prehrávač (widget) spoločnosti
        Deezer S.A., 24 rue de Calais, 75009 Paríž, Francúzsko; aj obaly albumov
        a fotky interpretov sa načítavajú zo serverov Deezer. Tvoj prehliadač sa
        pritom spojí s Deezerom, ktorý dostane tvoju IP adresu a údaje o
        prehliadači a môže do tvojho zariadenia uložiť cookies alebo podobné
        údaje. Prehrávač a obrázky načítame až vtedy, keď s tým pri spustení hry
        súhlasíš. Právny základ: tvoj súhlas, čl. 6 ods. 1 písm. a) GDPR a § 25
        ods. 1 TDDDG. Súhlas môžeš kedykoľvek do budúcna odvolať:
      </p>
      <WithdrawConsent />
      <p>
        Zásady ochrany údajov spoločnosti Deezer:{" "}
        <a
          href="https://www.deezer.com/legal/personal-datas"
          target="_blank"
          rel="noopener noreferrer"
        >
          deezer.com/legal/personal-datas
        </a>
        . Keď klikneš na odkaz „Na Deezeri“, opustíš Encore a platia podmienky a
        zásady ochrany údajov spoločnosti Deezer.
      </p>

      <h2>5. Údaje uložené v tvojom prehliadači</h2>
      <p>
        Encore si v lokálnom úložisku prehliadača pamätá niekoľko vecí, aby
        stránka fungovala tak, ako ju necháš: zadané mená hráčov, rozohranú hru,
        nedávno hrané pesničky a filmy (aby ďalšia hra priniesla nové), či je
        zapnutá hudba na úvodnej stránke, tvoj súhlas s Deezerom a pri hre The
        Heist: ktorú lúpež si dnes hral a či je už skončená (jeden trezor denne;
        úvodná stránka ukáže, či ešte čaká) a či je zvuk hry vypnutý, ako aj
        nedávno zobrazené cvičné otázky (aby cvičenie prinieslo nové). Tieto
        údaje zostávajú v tvojom zariadení. Iba zoznam nedávno hraných pesničiek
        alebo filmov a videných cvičných otázok sa pošle pri rozdávaní novej
        hry; neukladáme ho. Sú technicky nevyhnutné pre funkcie, ktoré používaš
        (§ 25 ods. 2 č. 2 TDDDG). Kedykoľvek ich môžeš vymazať v nastaveniach
        prehliadača.
      </p>
      <p>
        Ak si jazyk zvolíš prepínačom EN / SK, uložíme tvoju voľbu („en“ alebo
        „sk“) do cookie <em>encore-language</em> na jeden rok. Nič iné
        neobsahuje, neslúži na tvoje rozpoznanie a je technicky nevyhnutná pre
        tvoju voľbu (§ 25 ods. 2 č. 2 TDDDG). Ak si jazyk nezvolíš, použijeme
        ten, ktorý žiada tvoj prehliadač, a nič neukladáme.
      </p>

      <h2>6. Všetko ostatné na stránke</h2>
      <p>
        Písma, obrázky, filmové plagáty a všetky ostatné súbory pochádzajú z
        nášho vlastného hostingu; hudba na úvodnej stránke vzniká priamo v
        tvojom prehliadači. Žiadne ďalšie služby tretích strán sa nenačítavajú.
      </p>

      <h2>7. Tvoje práva</h2>
      <p>
        Máš právo na prístup k údajom (čl. 15 GDPR), opravu (čl. 16), vymazanie
        (čl. 17), obmedzenie spracúvania (čl. 18), prenosnosť údajov (čl. 20) a
        právo namietať proti spracúvaniu na základe čl. 6 ods. 1 písm. f) GDPR
        (čl. 21). Údaje, ktoré ukladáme, sú anonymné, preto ti ich spravidla
        nevieme priradiť. Máš tiež právo podať sťažnosť dozornému orgánu na
        ochranu osobných údajov, napríklad v mieste svojho bydliska.
      </p>
      <p>Neprebieha žiadne automatizované rozhodovanie ani profilovanie.</p>
    </>
  );
}
