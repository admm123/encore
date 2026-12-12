import type { Locale } from "@/i18n/config";

/**
 * Everything The Heist can ask about. A film carries tags ("genre:comedy", "decade:1990",
 * "actor:31"); a question is one or two tags, and a film is a right answer when it has them all.
 * The tags are set by pipeline/heist/03-build.ts; the phrases here turn a question into a sentence.
 */

/** What kind of film: the start of the sentence ("A comedy …" / "Komédia …"). */
export const NOUNS = {
  film: { en: "film", sk: "film", form: "m" },
  "genre:comedy": { en: "comedy", sk: "komédia", form: "f" },
  "genre:action": { en: "action film", sk: "akčný film", form: "m" },
  "genre:horror": { en: "horror film", sk: "horor", form: "m" },
  "genre:animated": { en: "animated film", sk: "animovaný film", form: "m" },
  "genre:scifi": { en: "science fiction film", sk: "sci-fi film", form: "m" },
  "genre:romance": { en: "romantic film", sk: "romantický film", form: "m" },
  "genre:fantasy": { en: "fantasy film", sk: "fantasy film", form: "m" },
  "genre:war": { en: "war film", sk: "vojnový film", form: "m" },
  "genre:western": { en: "western", sk: "western", form: "m" },
  "genre:crime": { en: "crime film", sk: "kriminálny film", form: "m" },
  "genre:family": { en: "family film", sk: "rodinný film", form: "m" },
  "kind:sequel": { en: "sequel", sk: "pokračovanie", form: "n" },
} as const satisfies Record<
  string,
  Record<Locale, string> & { form: "m" | "f" | "n" }
>;

type Phrase = Record<Locale, string>;

export const DECADES: Record<string, Phrase> = {
  "decade:1970": { en: "from the 70s", sk: "zo 70. rokov" },
  "decade:1980": { en: "from the 80s", sk: "z 80. rokov" },
  "decade:1990": { en: "from the 90s", sk: "z 90. rokov" },
  "decade:2000": {
    en: "from 2000\u2060–\u20602009",
    sk: "z rokov 2000\u00a0–\u00a02009",
  },
  "decade:2010": {
    en: "from 2010\u2060–\u20602019",
    sk: "z rokov 2010\u00a0–\u00a02019",
  },
  "decade:2020": { en: "from 2020 or later", sk: "z roku 2020 alebo neskôr" },
};

/** Wider times, for questions that a single decade would make too hard. */
export const ERAS: Record<string, Phrase> = {
  "era:before-1990": { en: "from before 1990", sk: "spred roku 1990" },
  "era:before-2000": { en: "from before 2000", sk: "spred roku 2000" },
  "era:since-2000": {
    en: "from 2000 or later",
    sk: "z roku 2000 alebo neskôr",
  },
  "era:since-2015": {
    en: "from 2015 or later",
    sk: "z roku 2015 alebo neskôr",
  },
};
export const YEARS = Array.from({ length: 47 }, (_, i) => `year:${1980 + i}`);

/** A second genre: "a comedy that is also a horror film". */
export const ALSO: Record<string, Phrase> = {
  "also:comedy": { en: "that is also a comedy", sk: "a zároveň komédiu" },
  "also:action": {
    en: "that is also an action film",
    sk: "a zároveň akčný film",
  },
  "also:horror": { en: "that is also a horror film", sk: "a zároveň horor" },
  "also:scifi": { en: "that is also science fiction", sk: "a zároveň sci-fi" },
  "also:romance": {
    en: "that is also a love story",
    sk: "a zároveň romantický príbeh",
  },
  "also:fantasy": {
    en: "that is also a fantasy film",
    sk: "a zároveň fantasy",
  },
  "also:crime": { en: "that is also a crime film", sk: "a zároveň krimi" },
  "also:family": {
    en: "that is also a family film",
    sk: "a zároveň rodinný film",
  },
};

export const TOPICS: Record<string, Phrase> = {
  "topic:vampires": { en: "with vampires", sk: "s upírmi" },
  "topic:zombies": { en: "with zombies", sk: "so zombíkmi" },
  "topic:dinosaurs": { en: "with dinosaurs", sk: "s dinosaurami" },
  "topic:space": { en: "set in space", sk: "z vesmíru" },
  "topic:aliens": { en: "with aliens", sk: "s mimozemšťanmi" },
  "topic:robots": { en: "with robots", sk: "s robotmi" },
  "topic:superheroes": { en: "with superheroes", sk: "so superhrdinami" },
  "topic:time-travel": { en: "about time travel", sk: "o cestovaní v čase" },
  "topic:christmas": { en: "set at Christmas", sk: "z obdobia Vianoc" },
  "topic:magic": {
    en: "with witches or wizards",
    sk: "s čarodejníkmi alebo čarodejnicami",
  },
  "topic:pirates": { en: "with pirates", sk: "s pirátmi" },
  "topic:spies": { en: "about spies", sk: "o špiónoch" },
  "topic:robbery": { en: "about a robbery", sk: "o lúpeži" },
  "topic:serial-killer": {
    en: "about a serial killer",
    sk: "o sériovom vrahovi",
  },
  "topic:ww2": { en: "about World War II", sk: "o druhej svetovej vojne" },
  "topic:sport": { en: "about sport", sk: "o športe" },
  "topic:ghosts": { en: "with ghosts", sk: "s duchmi" },
  "topic:sharks": { en: "with sharks", sk: "so žralokmi" },
  "topic:gangsters": { en: "about gangsters", sk: "o gangstroch" },
  "topic:prison": { en: "set in a prison", sk: "z väzenia" },
  "topic:apocalypse": {
    en: "set after the end of the world",
    sk: "zo sveta po katastrofe",
  },
  "topic:wedding": { en: "about a wedding", sk: "o svadbe" },
  "topic:dragons": { en: "with dragons", sk: "s drakmi" },
  "topic:martial-arts": { en: "with martial arts", sk: "s bojovými umeniami" },
  "topic:hitman": { en: "about a hitman", sk: "o nájomnom vrahovi" },
  "topic:true-story": {
    en: "based on a true story",
    sk: "podľa skutočnej udalosti",
  },
  "topic:comic": { en: "based on a comic", sk: "podľa komiksu" },
  "topic:video-game": { en: "based on a video game", sk: "podľa videohry" },
  "topic:bond": { en: "with James Bond", sk: "s Jamesom Bondom" },
  "topic:marvel": {
    en: "from the Marvel Cinematic Universe",
    sk: "z filmového sveta Marvel",
  },
};

/** Title, length, studio and language questions. */
export const EXTRAS: Record<string, Phrase> = {
  "title:one-word": {
    en: "with a one-word title",
    sk: "s jednoslovným názvom",
  },
  "title:two-words": {
    en: "with a two-word title",
    sk: "s dvojslovným názvom",
  },
  "title:long": {
    en: "with five or more words in the title",
    sk: "s piatimi alebo viac slovami v názve",
  },
  "title:colour": { en: "with a colour in the title", sk: "s farbou v názve" },
  "title:animal": {
    en: "with an animal in the title",
    sk: "so zvieraťom v názve",
  },
  "title:number": { en: "with a number in the title", sk: "s číslom v názve" },
  "length:long": { en: "longer than 2½ hours", sk: "s dĺžkou nad 2,5 hodiny" },
  "length:short": {
    en: "shorter than 90 minutes",
    sk: "s dĺžkou pod 90 minút",
  },
  "studio:pixar": { en: "by Pixar", sk: "od štúdia Pixar" },
  "studio:disney": { en: "by Disney", sk: "od štúdia Disney" },
  "studio:dreamworks": { en: "by DreamWorks", sk: "od štúdia DreamWorks" },
  "studio:ghibli": { en: "by Studio Ghibli", sk: "od štúdia Ghibli" },
  "studio:a24": { en: "by A24", sk: "od štúdia A24" },
  "studio:blumhouse": { en: "by Blumhouse", sk: "od štúdia Blumhouse" },
  "language:not-english": {
    en: "not made in English",
    sk: "v inom jazyku ako angličtina",
  },
  "language:fr": { en: "made in French", sk: "vo francúzštine" },
  "language:ja": { en: "made in Japanese", sk: "v japončine" },
};
/**
 * The only actors asked about: stars nearly everyone knows (a film count alone would pick
 * supporting and voice actors). They also need enough well-known films in our list.
 */
export const STARS = new Set([
  "Tom Hanks",
  "Brad Pitt",
  "Leonardo DiCaprio",
  "Johnny Depp",
  "Tom Cruise",
  "Will Smith",
  "Scarlett Johansson",
  "Angelina Jolie",
  "Julia Roberts",
  "Jim Carrey",
  "Adam Sandler",
  "Robert Downey Jr.",
  "Morgan Freeman",
  "Harrison Ford",
  "Keanu Reeves",
  "Arnold Schwarzenegger",
  "Sylvester Stallone",
  "Bruce Willis",
  "Dwayne Johnson",
  "Vin Diesel",
  "Jason Statham",
  "Matt Damon",
  "George Clooney",
  "Denzel Washington",
  "Samuel L. Jackson",
  "Hugh Jackman",
  "Chris Hemsworth",
  "Chris Evans",
  "Chris Pratt",
  "Ryan Reynolds",
  "Ryan Gosling",
  "Emma Watson",
  "Daniel Radcliffe",
  "Jennifer Lawrence",
  "Emma Stone",
  "Margot Robbie",
  "Anne Hathaway",
  "Sandra Bullock",
  "Cameron Diaz",
  "Nicole Kidman",
  "Meryl Streep",
  "Robin Williams",
  "Eddie Murphy",
  "Ben Stiller",
  "Owen Wilson",
  "Jack Black",
  "Nicolas Cage",
  "Mel Gibson",
  "Liam Neeson",
  "Mark Wahlberg",
  "Christian Bale",
  "Robert De Niro",
  "Al Pacino",
  "Cate Blanchett",
  "Natalie Portman",
  "Tom Holland",
  "Jennifer Aniston",
  "Matthew McConaughey",
  "Kristen Stewart",
  "Orlando Bloom",
  "Ian McKellen",
  "Jack Nicholson",
  "Clint Eastwood",
  "Russell Crowe",
  "Ben Affleck",
  "Kate Winslet",
  "Daniel Craig",
]);

/** The film's English or Slovak title starts with this letter ("The", "A" may be left out). */
export const LETTERS = [..."ABCDEFGHIJKLMNOPRSTUVWZ"].map((l) => `letter:${l}`);

export type Question = {
  tags: string[];
  /** the name when a tag is a person ("actor:31", "director:488") */
  person?: string;
};

/** One name per question, whatever the order of its labels: "decade:1990+genre:comedy". */
export const questionKey = (q: Question) => [...q.tags].sort().join("+");

/** Title questions accept the English and the Slovak title; this tag says it's true in one language. */
export const tagIn = (tag: string, locale: Locale) =>
  /^(title|letter):/.test(tag) ? `${locale}/${tag}` : tag;

/** How a question starts. The same question always starts the same way. */
const ASK = {
  en: ["Name", "Type", "Think of", "Pick"],
  sk: ["Napíš", "Uveď", "Spomeň si na", "Zadaj"],
};
/** Slovak words that change after "Napíš …" (accusative) */
const ACCUSATIVE: Record<string, string> = { komédia: "komédiu" };

/**
 * The question as the player reads it, a whole sentence that trails off:
 * "Name a comedy from the 90s starring Jim Carrey…" / "Napíš komédiu z 90. rokov, v ktorej hrá Jim Carrey…"
 */
export const questionText = (q: Question, locale: Locale) =>
  `${sentence(q, locale)}…`;

function sentence(q: Question, locale: Locale): string {
  let noun: (typeof NOUNS)[keyof typeof NOUNS] = NOUNS.film;
  const parts: string[] = [];
  let person = "";
  for (const tag of q.tags) {
    const phrase =
      DECADES[tag] ?? ERAS[tag] ?? ALSO[tag] ?? TOPICS[tag] ?? EXTRAS[tag];
    const [kind, value] = tag.split(":");
    if (tag in NOUNS) noun = NOUNS[tag as keyof typeof NOUNS];
    else if (phrase) parts.push(phrase[locale]);
    else if (kind === "year")
      parts.push(locale === "sk" ? `z roku ${value}` : `from ${value}`);
    else if (kind === "letter")
      parts.push(
        locale === "sk"
          ? `s názvom na písmeno ${value}`
          : `with a title starting with ${value}`,
      );
    else person = kind;
  }
  const seed = [...q.tags.join("+")].reduce((h, c) => h + c.charCodeAt(0), 0);
  const ask = ASK[locale][seed % ASK[locale].length];
  if (locale === "sk") {
    const { form } = noun;
    const which =
      person === "actor"
        ? form === "f"
          ? "v ktorej hrá"
          : "v ktorom hrá"
        : { m: "ktorý", f: "ktorú", n: "ktoré" }[form] + " režíruje";
    return (
      [ask, ACCUSATIVE[noun.sk] ?? noun.sk, ...parts].join(" ") +
      (person ? `, ${which} ${q.person}` : "")
    );
  }
  const article = /^[aeiou]/.test(noun.en) ? "an" : "a";
  return [
    ask,
    article,
    noun.en,
    ...parts,
    person && `${person === "actor" ? "starring" : "directed by"} ${q.person}`,
  ]
    .filter(Boolean)
    .join(" ");
}
