import type { Messages } from "./en";

const compact = new Intl.NumberFormat("sk", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const full = new Intl.NumberFormat("sk");
const decimal = (n: number, digits: number) =>
  n.toLocaleString("sk", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
/** 1 bod, 2–4 body, 0 and 5+ bodov */
const plural = (n: number, one: string, few: string, many: string) =>
  n === 1 ? one : n >= 2 && n <= 4 ? few : many;
/** after a shortened number ("4,1 tis.") always the last form */
const plays = (n: number) => plural(n, "prehratie", "prehratia", "prehratí");

/** Všetky texty stránky po slovensky. */
export const sk: Messages = {
  site: {
    tagline: "Minihry o pesničkách a filmoch. Ešte jedno kolo.",
    description:
      "Encore sú krátke minihry o pesničkách a filmoch. Uhádni hity, poraz kamarátov a daj si ešte jedno kolo.",
  },
  number: (n) => full.format(n),
  compact: (n) => compact.format(n),
  money: (dollars) =>
    dollars === 0
      ? "0 $"
      : dollars >= 1e9
        ? `${decimal(dollars / 1e9, 2)} mld. $`
        : `${decimal(dollars / 1e6, 1)} mil. $`,
  pts: (n) => plural(n, "bod", "body", "bodov"),
  date: (d) => d.toLocaleDateString("sk", { dateStyle: "long" }),

  nav: {
    games: "Hry",
    comingSoon: "Už čoskoro",
    language: "Jazyk",
  },
  footer: {
    nonCommercial: "Bezplatný nekomerčný projekt. Bez reklám, bez zisku.",
    legal: "Právne informácie",
    impressum: "Impressum",
    privacy: "Súkromie",
    terms: "Podmienky",
    photo: "Foto",
    photos: "Foto",
  },
  music: {
    on: "Hudba hrá",
    play: "Pustiť hudbu",
    off: "Hudba vypnutá",
    turnOn: "Zapnúť hudbu na pozadí",
    turnOff: "Vypnúť hudbu na pozadí",
  },
  fullscreen: {
    enter: "Na celú obrazovku",
    exit: "Ukončiť celú obrazovku",
    exitHint: "Ukončiť celú obrazovku (Esc)",
  },
  unavailable: {
    title: "Krátka prestávka",
    text: "Niečo sa u nás pokazilo. Skús to znova o minútu.",
  },

  start: { title: "Čo si zahráme?" },
  arcade: {
    all: "Všetko",
    todaysChallenge: "Dnešná výzva",
    newIn: "Ďalšia za",
    play: "Hrať",
    playersToday: (n: number) =>
      `dnes ${full.format(n)} ${plural(n, "hráč", "hráči", "hráčov")}`,
    escaped: (p: number) => `útek sa podaril: ${p} %`,
    bestHaul: (p: number) => `najväčší lup: ${p} % trezoru`,
    beFirst: "Dnešnú výzvu ešte nikto nehral",
    playedToday: (n: number) =>
      `dnes ${full.format(n)} ${plural(n, "odohraná hra", "odohrané hry", "odohraných hier")}`,
    quiet: "Nový deň – dnes sa ešte nehralo",
    live: "Naživo",
    lastPlayed: (ago: string) => `hrané ${ago}`,
    today: (n: number) => `dnes ${full.format(n)}`,
    ago: {
      now: "práve teraz",
      minutes: (n: number) => `pred ${n} min`,
      hours: (n: number) => `pred ${n} h`,
      days: (n: number) => (n === 1 ? "včera" : `pred ${n} dňami`),
    },
    streak: (n: number) => `séria ${n}`,
    escapedWith: (p: number) => `útek s lupom ${p} % trezoru`,
    caught: "polícia zasiahla",
    multi: (players: number, top: number) =>
      `${players} ${plural(players, "hráč", "hráči", "hráčov")} · víťaz: ${full.format(top)} b.`,
    scored: (n: number) =>
      `${full.format(n)} ${plural(n, "bod", "body", "bodov")}`,
    finished: "dohraná hra",
  },
  daily: {
    label: "Denná hra",
  },
  tenants: {
    songs: {
      name: "Hudba",
      tagline: "Uhádni hity a poraz kamarátov",
      slogan: "Hudobné minihry. Ešte jedno kolo.",
      description:
        "Krátke hudobné minihry. Uhádni hity, poraz kamarátov a daj si ešte jedno kolo.",
      credits:
        "Ukážky a popularita skladieb: Deezer · Roky vydania: MusicBrainz · Počty prehratí: ListenBrainz",
    },
    movies: {
      name: "Filmy",
      tagline: "Uhádni kasové trháky a poraz kamarátov",
      slogan: "Filmové minihry. Ešte jedno kolo.",
      description:
        "Krátke filmové minihry. Uhádni kasové trháky, poraz kamarátov a daj si ešte jedno kolo.",
      credits: "Tržby a údaje o filmoch: Wikipedia a Wikidata · Plagáty: TMDB",
    },
    world: {
      name: "Svet",
      tagline: "Dobi Európu tým, čo vieš",
      slogan: "Vedomostné minihry. Ešte jedno kolo.",
      description:
        "Krátke vedomostné minihry. Dobíjaj krajiny, poraz kamarátov a daj si ešte jedno kolo.",
      credits: "Údaje o krajinách: Wikidata",
    },
  },
  cards: {
    plays: (n) => `Hrané ${full.format(n)}×`,
    more: "Pripravujeme",
    moreText: "Ďalšie hry sú na ceste",
  },
  games: {
    "hit-of-the-year": {
      tagline: "Uhádni najväčší hit každého roka",
      description:
        "Hudobná hra: uhádni najväčší hit každého roka od roku 1970. Hraj samostatne alebo s kamarátmi.",
    },
    "most-played": {
      tagline: "Ktorá z 10 pesničiek sa hrá najviac?",
      description:
        "Hudobná hra: vyber si žáner a uhádni, ktorá z 10 pesničiek má najviac prehratí. V každej hre nové pesničky.",
    },
    "higher-lower": {
      tagline: "Viac prehratí alebo menej? Udrž si sériu",
      description:
        "Hudobná hra: má ďalšia pesnička viac prehratí alebo menej? Udrž si svoju sériu.",
    },
    "box-office": {
      tagline: "Ktorý z 10 filmov zarobil najviac?",
      description:
        "Filmová hra: uhádni, ktorý z 10 známych filmov zarobil na celom svete najviac. V každej hre nové filmy, samostatne alebo s kamarátmi.",
    },
    heist: {
      tagline: "Menuj filmy, naplň tašku a nespusti alarm",
      description:
        "Denná filmová hra: vymenuj päť filmov. Koľko zarobili, toľko si dáš do tašky. Dostaň sa čo najbližšie k sume v trezore, ale nikdy nie nad ňu.",
    },
    hranice: {
      tagline: "Dobi Európu otázku po otázke",
      description:
        "Vedomostná hra pre 2 – 4 hráčov pri jednom počítači: vyber si hlavné mesto, obsadzuj krajiny a vyhrávaj bitky otázkami o území, o ktoré sa bojuje.",
    },
  },

  consent: {
    title: "Pesničky hrajú cez Deezer",
    text: (policy) => (
      <>
        Ukážky pesničiek, obaly a fotky interpretov sú z Deezera a načítavajú sa
        z jeho serverov. Deezer pritom dostane tvoju IP adresu a môže do tvojho
        zariadenia uložiť cookies. Viac v dokumente {policy}.
      </>
    ),
    policy: "Ochrana súkromia",
    cancel: "Zrušiť",
    agree: "Súhlasím, hrajme",
    given: "V tomto prehliadači máš prehrávač Deezer povolený.",
    withdraw: "Odvolať súhlas",
    notGiven:
      "V tomto prehliadači nie je prehrávač Deezer povolený. Opýtame sa ťa pred začiatkom ďalšej hry.",
  },
  player: {
    tap: "Ťukni na pesničku a načíta sa",
    click: "Klikni na pesničku a zahrá",
    tapInside: "👆 Ťukni na ▶ v prehrávači Deezer a pesnička zahrá",
    title: "Prehrávač Deezer",
    pause: "Pozastaviť",
    resume: "Pokračovať",
    preview: "Prehrať ukážku",
    unavailable: "ukážka nie je dostupná",
    listen: "Na Deezeri ↗",
  },
  intro: {
    rounds: "Počet kôl",
    genre: "Žáner",
    songsFrom: "Výber pesničiek",
    soon: "čoskoro",
    newGame: "Nová hra",
    startRounds: (n) => `Štart — ${n} ${plural(n, "kolo", "kolá", "kôl")}`,
    startYear: (year) => `Štart — ${year}`,
    continueRound: (n, total) => `Pokračovať — ${n}. kolo z ${total}`,
    continueYear: (year) => `Pokračovať od roku ${year}`,
    saved: (names) => `Uložená hra: ${names}`,
    sameName: "Dvaja hráči majú rovnaké meno.",
  },
  players: {
    title: "Kto hrá?",
    name: (n) => `Hráč ${n}`,
    nickname: (n) => `Prezývka hráča ${n}`,
    remove: (n) => `Odstrániť hráča ${n}`,
    add: "+ Pridať hráča",
    alone: "Nechceš hrať len pre seba? Pridaj kamarátov a súťažte.",
    turns: {
      song: "V každom kole si hráči postupne tipnú pesničku.",
      film: "V každom kole si hráči postupne tipnú film.",
    },
  },
  round: {
    round: "Kolo",
    last: "Posledné kolo",
    number: (n) => `${n}. kolo`,
    next: (n) => `${n}. kolo →`,
    results: "Výsledky",
    inARow: (n) => `${n} po sebe`,
    turnOf: (name) => `Na ťahu: ${name}`,
    pickOf: (n, total) => `${n}. tip z ${total}`,
    pick: "Tipujem",
    yourPick: "Tvoj tip",
    songOf: (n, total) => `Pesnička ${n} / ${total}`,
    nextSong: "Ďalšia →",
    skipAll: "Preskočiť ⏭",
    playAgain: "↻ Prehrať všetky znova",
    showAll: "Ukázať všetky ⏭",
    hintRevealed: "Klikni na pesničku a vypočuj si ju znova.",
    hintListening:
      "Počúvaj… pesničky prichádzajú jedna po druhej. Kliknutím vedľa kariet pesničku preskočíš.",
    hintSolo: (button) =>
      `Klikni na kartu a vypočuj si ju znova. Keď máš jasno, stlač „${button}“`,
    hintGroup:
      "Klikni na kartu a vypočuj si ju znova. Tipy vidia všetci — vyberaj múdro.",
    correct: (points) => `Správne! +${points} 🎉`,
    closeSong: "Tesne vedľa — táto je na 2. mieste!",
    closeFilm: "Tesne vedľa — tento je na 2. mieste!",
    miss: "Tentoraz nie!",
  },
  results: {
    playAgain: "Hrať znova",
    addPlayers: "Pridať hráčov",
    changePlayers: "Zmeniť hráčov",
    tie: "Remíza! 🤝",
    wins: (name) => `🏆 Vyhráva ${name}!`,
    player: "Hráč",
    points: "Body",
    seconds: "2. miesta",
    gotIt: (n, total) => `uhádli ${n}/${total}`,
    over: "Koniec hry",
    runnersUp: (n) => `${n}× druhé miesto`,
  },
  decade: (decade) =>
    ({ 2000: "Nulté roky", 2010: "Desiate roky", 2020: "Dvadsiate roky" })[
      decade
    ] ?? `${decade % 100}. roky`,

  hitOfTheYear: {
    editions: { "cz-sk": "Česko a Slovensko", world: "Svet" },
    hits: { "cz-sk": "České a slovenské hity", world: "Svetové hity" },
    anyHits: "Hity",
    intro:
      "Cestuj časom, rok za rokom. V každom roku zahrá 10 pesničiek — uhádni, ktorá bola najväčší hit.",
    rules: (top, second) =>
      `Hit roka = ${top} bodov, druhá najväčšia pesnička = ${second}.`,
    question: "Ktorá pesnička vládla tomuto roku?",
    badge: "👑 Hit roka",
    pick: "Toto je hit!",
    reveal: (year) => `Najväčší hit roku ${year}`,
    tops: (n) => `${n} ${plural(n, "hit", "hity", "hitov")}`,
    seconds: (n) => `${n}× druhé miesto`,
    topsShort: "Hity",
    over: "Koniec cesty",
    verdicts: [
      "Si chodiaca hitparáda! 🏆",
      "Výborne! Zobrali by ťa do každého rádia. 📻",
      "Slušné, ale pusti si ešte pár platní. 🎧",
      "Je čas na maratón hitov! 💿",
    ],
  },
  mostPlayed: {
    intro: (songs) =>
      `10 pesničiek, jedna otázka: ktorá má najviac prehratí? V každej hre dostaneš nové pesničky${songs ? `, vyberáme z ${full.format(songs)}` : ""}.`,
    rules: (top, second) =>
      `Najhranejšia pesnička = ${top} bodov, druhá najhranejšia = ${second}.`,
    sources:
      "Počty prehratí: ListenBrainz (ak ich majú všetky pesničky v kole, inak rozhoduje popularita na Deezeri).",
    dealing: "Vyberáme pesničky…",
    error: "Pesničky sa nepodarilo načítať. Skús to o chvíľu znova.",
    question: "Ktorá pesnička má najviac prehratí?",
    badge: "🔥 Najhranejšia",
    pick: "Najhranejšia!",
    revealPlays: "Najhranejšia pesnička",
    revealPopular: "Najpopulárnejšia pesnička",
    plays: (n) => `${compact.format(n)} ${plays(n)}`,
    score: (n) => `Deezer skóre ${compact.format(n)}`,
    tops: (n) => `${n}× najhranejšia`,
    winners: "Najhranejšia pesnička každého kola",
    verdicts: [
      "Túto scénu poznáš naspamäť! 🏆",
      "Silný výkon! Patríš na hlavné pódium. 🔥",
      "Nie zlé — ešte pár festivalov a si tam. 🎧",
      "Je čas poriadne rozbehnúť playlisty! 🔊",
    ],
  },
  higherLower: {
    intro: (
      <>
        Vidíš, koľkokrát sa jedna pesnička prehrala. Má tá ďalšia{" "}
        <strong className="text-white">viac</strong> prehratí alebo{" "}
        <strong className="text-white">menej</strong>? Jeden zlý tip a séria sa
        končí.
      </>
    ),
    bestStreak: "Tvoja najlepšia séria:",
    start: "Štart ▶",
    loading: "Načítavame pesničky…",
    error: "Pesničky sa nepodarilo načítať. Skús to znova.",
    sources: "Počty prehratí: ListenBrainz, všetky verzie pesničky spolu.",
    best: "Rekord",
    streak: "Séria",
    beatAll: "Všetky máš za sebou! 🏆",
    changeGenre: "Zmeniť žáner",
    known: "Táto pesnička má",
    unknown: "A táto?",
    higher: "Viac",
    lower: "Menej",
    right: "Správne! +1",
    wrongMore: "Zle — má viac prehratí",
    wrongFewer: "Zle — má menej prehratí",
    keyboard: "Klávesnica: ↑ viac · ↓ menej",
    plays,
    onDeezer: (title) => `${title} na Deezeri ↗`,
  },
  boxOffice: {
    intro: (films) =>
      `10 známych filmov, jedna otázka: ktorý zarobil najviac? V každej hre dostaneš nové filmy, vyberáme z ${films}.`,
    rules: (top, second) =>
      `Film, ktorý zarobil najviac = ${top} bodov, druhý v poradí = ${second}.`,
    sources:
      "Počítame celosvetové tržby kín za všetky uvedenia spolu, bez prepočtu na infláciu.",
    dealing: "Vyberáme filmy…",
    error: "Filmy sa nepodarilo načítať. Skús to o chvíľu znova.",
    question: "Ktorý film zarobil najviac?",
    worldwide: (
      <>
        Ktorý film zarobil najviac{" "}
        <strong className="text-white">na celom svete</strong>?
      </>
    ),
    hint: "Vyber film, ktorý podľa teba zarobil najviac.",
    badge: "👑 Zarobil najviac",
    pick: "Tento!",
    reveal: "Najväčší film tohto kola",
    tops: (n) => `${n}× najväčší film`,
    winners: "Najväčší film každého kola",
    by: (director) => `réžia: ${director}`,
    pickLabel: (title) => `Tipovať ${title}`,
    resultLabel: (title, rank, money) => `${title}: ${rank}. miesto, ${money}`,
    over: "Koniec",
    verdicts: [
      "Hollywood by sa ťa mal pýtať pred každou premiérou! 🏆",
      "Výborne! Z kina zjavne nevychádzaš. 🍿",
      "Slušné, ale pár filmových večerov by neuškodilo. 🎟️",
      "Je čas na filmový maratón! 🎬",
    ],
  },
  heist: {
    daily: (date) => `Trezor na ${date}`,
    practice: "Cvičná lúpež",
    inVault: "V trezore je",
    rules: (seconds) => [
      "Päť otázok. Na každú odpovedz filmom.",
      "Koľko film zarobil v kinách, toľko si dáš do tašky.",
      "Dostaň sa čo najbližšie k sume v trezore. Ak ju prekročíš, spustí sa alarm a prídeš o všetko.",
      `Na otázku máš ${seconds} sekúnd a s peniazmi môžeš kedykoľvek utiecť.`,
    ],
    start: "Otvoriť trezor",
    startPractice: "Cvičná lúpež",
    resume: "Pokračovať v lúpeži",
    once: "Jeden trezor denne, pre všetkých rovnaký. Cvičiť môžeš, koľko chceš.",
    loading: "Otvárame zámok…",
    error: "Nepodarilo sa. Skús to o chvíľu znova.",
    question: (n, total) => `${n}. otázka z ${total}`,
    placeholder: "Napíš film (slovenský alebo anglický názov)…",
    label: "Názov filmu",
    unknown: "Taký film nepoznáme.",
    didYouMean: "Myslel si",
    enterYes: "Enter = áno",
    sound: "Zvuk",
    ranks: [
      "Drobné",
      "Vreckár",
      "Lezec",
      "Kasár",
      "Bankový lupič",
      "Mozog gangu",
      "Lúpež storočia",
    ],
    rankOf: (place, of) =>
      of === 1
        ? "Jediný film, ktorý sedí"
        : `${place}. z ${of} filmov, ktoré sedia`,
    getaway: "Auto na útek je tu!",
    zones: [
      "Centrum",
      "Mestský park",
      "Most cez rieku",
      "Predmestie",
      "Prístav",
    ],
    credits: {
      photos: "Fotky",
      edited: "upravená",
      robber: "Lupič",
      sounds: "Hudba a zvuky",
      films: "Plagáty a údaje o filmoch",
    },
    rejected: {
      wrong: (film) => `${film} – tento film nesedí. Skús iný!`,
      used: (film) => `${film} – tento film už v taške máš.`,
      "no-earnings": (film) =>
        `${film} – sedí, ale nevieme, koľko zarobil v kinách. Skús iný!`,
      choose: (film) => `Sedí viac filmov s názvom ${film}. Ktorý myslíš?`,
    },
    inBag: "V taške",
    left: (money) => `Chýba ${money}`,
    over: (money) => `O ${money} viac`,
    timeUp: "Čas vypršal! Do tašky nejde nič.",
    next: (n) => `${n}. otázka →`,
    run: (percent) => `Utiecť s ${percent} %`,
    lastOne: "Ostáva jedna otázka. Riskneš to, alebo utečieš?",
    escaped: "Podarilo sa ti utiecť!",
    empty: "Odchádzaš s prázdnou taškou.",
    caught: "Alarm! Chytili ťa.",
    ofVault: (percent) => `${percent} % trezora`,
    lost: (money) => `V taške bolo ${money}. Všetko je preč.`,
    verdicts: [
      "Dokonalý zločin. Nikto sa to nikdy nedozvie. 💎",
      "Profesionálna práca! 🕶️",
      "Nie zlé, ale v trezore toho ešte veľa ostalo. 💰",
      "To sotva zaplatí únikové auto. 🚗",
    ],
    yourFilms: "Tvoje filmy",
    noAnswer: "žiadny film",
    ranking: {
      title: "Dnešná partia",
      first:
        "Si prvý, kto dnes dokončil tento trezor. Vráť sa neskôr a uvidíš, ako dopadli ostatní!",
      place: (place, players) => `${place}. miesto z ${players} dnes`,
      better: (percent) => `Lepší ako ${percent} % dnešných hráčov`,
      players: (n) => `${n} ${plural(n, "hráč", "hráči", "hráčov")}`,
      you: "Ty",
      percent: (n) => `${n} %`,
      axis: "Koľko z trezoru si odniesli",
      caughtNote: "Chytení hráči sa rátajú ako 0 %.",
      step: (from, to) => `${from}–${to} %`,
      chart: (players, mine) =>
        `Výsledky dnešných hráčov (${players}) podľa toho, koľko z trezoru si odniesli. Tvoj výsledok: ${mine} %.`,
    },
    tomorrow: "Ďalší trezor sa otvorí o polnoci.",
  },
  hranice: {
    tagline: "Dobi Európu otázku po otázke",
    rules: [
      "2 – 4 hráči pri jednom počítači. Každý si vyberie hlavné mesto.",
      "Na ťahu si vyber krajinu, ktorá susedí s tvojím územím. Voľná: odpovedz na jednu otázku a je tvoja. Raz odpoveď vyberáš, inokedy ju napíšeš.",
      "Krajina súpera (hneď ako sa vaše územia dotýkajú): bitka na 3 kolá. V každom kole dostane otázku útočník, potom obranca inú. Správna odpoveď poráža nesprávnu; ak odpovedia správne obaja, vyhráva rýchlejší. Pri remíze si krajinu drží obranca.",
      "Väčšina otázok je o histórii. Nikto ťa nenaháňa, ale v bitke vyhráva rýchlejšia správna odpoveď.",
      "Hlavné mesto má 3 veže: každá prehratá bitka jednu zborí. Keď padne, jeho hráč vypadáva a celé jeho územie mení majiteľa.",
      "Kto zostane posledný, vládne Európe.",
    ],
    players: "Hráči",
    playersNote: "2 – 4 hráči sa striedajú pri tomto počítači.",
    start: "Začať hru",
    resume: "Pokračovať v hre",
    newGame: "Nová hra",
    confirmNew: "Začať novú hru? Rozohraná sa stratí.",
    pickCapital: (name) => `${name}, vyber si hlavné mesto`,
    pickCapitalHint: "Nie vedľa hlavného mesta iného hráča.",
    yourTurn: (name) => `${name}, si na ťahu`,
    hintFree: "Vyber si voľnú krajinu vedľa svojho územia.",
    hintAttack: "Obsaď voľnú krajinu alebo zaútoč na suseda!",
    territories: (n) => `${n} ${plural(n, "krajina", "krajiny", "krajín")}`,
    towers: (n) => `${n} ${plural(n, "veža", "veže", "veží")}`,
    capital: "Hlavné mesto",
    out: "Mimo hry",
    free: "Voľná",
    ownedBy: (name) => `Patrí: ${name}`,
    loading: "Načítavam otázky…",
    loadFailed: "Otázky sa nenačítali. Skontroluj pripojenie a skús to znova.",
    retry: "Skúsiť znova",
    claimTitle: (country) => `Obsadiť: ${country}`,
    battleTitle: (country) => `Bitka o územie: ${country}`,
    attacker: "Útočník",
    defender: "Obranca",
    round: (n, of) => `Kolo ${n} z ${of}`,
    questionFor: (name) => `Otázka pre: ${name}`,
    ready: "Ukáž moju otázku",
    readyNote:
      "Čas sa počíta od kliknutia. Rozhoduje, len ak odpoviete správne obaja.",
    otherLooks: "Teraz odpovedá len jeden z vás.",
    right: "Správne!",
    wrong: "Nesprávne",
    rightWas: (answer) => `Správna odpoveď: ${answer}`,
    seconds: (s) => `${decimal(s, 1)} s`,
    noAnswer: "bez odpovede",
    typeCountry: "Napíš krajinu",
    typeCapital: "Napíš mesto",
    typeYear: "Napíš rok",
    answer: "Odpovedať",
    dontKnow: "Neviem",
    funFact: "Zaujímavosť",
    music: "Hudba",
    sounds: "Zvuky",
    didYouMean: (name) => `Myslíš ${name}? Enter = áno`,
    unknownCountry: "Takú krajinu nepoznáme. Skontroluj pravopis.",
    unknownCapital: "Také mesto nepoznáme. Skontroluj pravopis.",
    notAYear: "Napíš rok, napr. 1848.",
    yearTolerance: (n) =>
      `Uznáme aj odpoveď vedľa o ${n} ${plural(n, "rok", "roky", "rokov")}.`,
    closeEnough: (answer) => `Takmer presne! Bolo to ${answer}.`,
    roundWonBy: (name) => `Kolo vyhráva ${name}`,
    roundFaster: "Obaja správne: vyhráva rýchlejší.",
    roundNobody: "Kolo bez víťaza",
    nextRound: "Ďalšie kolo →",
    toResult: "Výsledok →",
    battleWonBy: (name) => `Bitku vyhráva ${name}!`,
    battleDraw: "Remíza: obranca sa udrží.",
    continue: "Pokračovať",
    events: {
      claimed: "Obsadené!",
      claimFailed: "Nesprávna odpoveď",
      stillFree: (country) => `${country} – zostáva bez vlastníka`,
      conquered: "Dobyté!",
      defended: "Ubránené!",
      towerHit: "Zásah hlavného mesta!",
      towersLeft: (country, n) =>
        `${country}: ${plural(n, "zostáva", "zostávajú", "zostáva")} ${n} ${plural(n, "veža", "veže", "veží")}`,
      capitalFell: "Hlavné mesto padlo!",
      isOut: (loser, winner) =>
        `${loser} vypadáva. Celé územie preberá ${winner}.`,
      skipped: (name) => `${name} nemá ťah: hrá ďalší.`,
      claimedBy: (name, country) => `${name} obsadzuje: ${country}`,
      conqueredBy: (name, country, from) =>
        `${name} dobýja: ${country} (doteraz: ${from})`,
      defendedBy: (name, country) => `${name} si drží: ${country}`,
      nextTurn: (name) => `Na ťahu: ${name}`,
    },
    winner: (name) => `${name} vládne Európe!`,
    playAgain: "Hrať znova",
    credits:
      "Mapa: Natural Earth · Fakty: Wikidata · Vlajky: Wikimedia Commons · Zaujímavosti: sčasti Wikipédia (CC BY-SA 4.0)",
  },
  legal: {
    updated: (date) => `Naposledy aktualizované: ${date}`,
    noOwner: "Údaje o prevádzkovateľovi ešte nie sú nastavené.",
    email: "E-mail",
  },
};
