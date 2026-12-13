// The countries of Hranice, with the Slovak forms the question texts need (Wikidata only has the
// plain name): sk = name, gen = "hlavné mesto Slovenska", loc = "na Slovensku", from = "zo Slovenska".
// en: the name as used inside a sentence ("the Netherlands").
export const COUNTRIES = [
  ["IS", "Q189", "Iceland", "Island", "Islandu", "na Islande", "z Islandu"],
  ["NO", "Q20", "Norway", "Nórsko", "Nórska", "v Nórsku", "z Nórska"],
  ["SE", "Q34", "Sweden", "Švédsko", "Švédska", "vo Švédsku", "zo Švédska"],
  ["FI", "Q33", "Finland", "Fínsko", "Fínska", "vo Fínsku", "z Fínska"],
  ["DK", "Q35", "Denmark", "Dánsko", "Dánska", "v Dánsku", "z Dánska"],
  ["GB", "Q145", "the United Kingdom", "Spojené kráľovstvo", "Spojeného kráľovstva", "v Spojenom kráľovstve", "zo Spojeného kráľovstva"],
  ["IE", "Q27", "Ireland", "Írsko", "Írska", "v Írsku", "z Írska"],
  ["PT", "Q45", "Portugal", "Portugalsko", "Portugalska", "v Portugalsku", "z Portugalska"],
  ["ES", "Q29", "Spain", "Španielsko", "Španielska", "v Španielsku", "zo Španielska"],
  ["FR", "Q142", "France", "Francúzsko", "Francúzska", "vo Francúzsku", "z Francúzska"],
  ["BE", "Q31", "Belgium", "Belgicko", "Belgicka", "v Belgicku", "z Belgicka"],
  ["NL", "Q55", "the Netherlands", "Holandsko", "Holandska", "v Holandsku", "z Holandska"],
  ["LU", "Q32", "Luxembourg", "Luxembursko", "Luxemburska", "v Luxembursku", "z Luxemburska"],
  ["DE", "Q183", "Germany", "Nemecko", "Nemecka", "v Nemecku", "z Nemecka"],
  ["CH", "Q39", "Switzerland", "Švajčiarsko", "Švajčiarska", "vo Švajčiarsku", "zo Švajčiarska"],
  ["AT", "Q40", "Austria", "Rakúsko", "Rakúska", "v Rakúsku", "z Rakúska"],
  ["IT", "Q38", "Italy", "Taliansko", "Talianska", "v Taliansku", "z Talianska"],
  ["MT", "Q233", "Malta", "Malta", "Malty", "na Malte", "z Malty"],
  ["CZ", "Q213", "Czechia", "Česko", "Česka", "v Česku", "z Česka"],
  ["SK", "Q214", "Slovakia", "Slovensko", "Slovenska", "na Slovensku", "zo Slovenska"],
  ["PL", "Q36", "Poland", "Poľsko", "Poľska", "v Poľsku", "z Poľska"],
  ["HU", "Q28", "Hungary", "Maďarsko", "Maďarska", "v Maďarsku", "z Maďarska"],
  ["SI", "Q215", "Slovenia", "Slovinsko", "Slovinska", "v Slovinsku", "zo Slovinska"],
  ["HR", "Q224", "Croatia", "Chorvátsko", "Chorvátska", "v Chorvátsku", "z Chorvátska"],
  ["BA", "Q225", "Bosnia and Herzegovina", "Bosna a Hercegovina", "Bosny a Hercegoviny", "v Bosne a Hercegovine", "z Bosny a Hercegoviny"],
  ["RS", "Q403", "Serbia", "Srbsko", "Srbska", "v Srbsku", "zo Srbska"],
  ["ME", "Q236", "Montenegro", "Čierna Hora", "Čiernej Hory", "v Čiernej Hore", "z Čiernej Hory"],
  ["AL", "Q222", "Albania", "Albánsko", "Albánska", "v Albánsku", "z Albánska"],
  ["MK", "Q221", "North Macedonia", "Severné Macedónsko", "Severného Macedónska", "v Severnom Macedónsku", "zo Severného Macedónska"],
  ["GR", "Q41", "Greece", "Grécko", "Grécka", "v Grécku", "z Grécka"],
  ["BG", "Q219", "Bulgaria", "Bulharsko", "Bulharska", "v Bulharsku", "z Bulharska"],
  ["RO", "Q218", "Romania", "Rumunsko", "Rumunska", "v Rumunsku", "z Rumunska"],
  ["MD", "Q217", "Moldova", "Moldavsko", "Moldavska", "v Moldavsku", "z Moldavska"],
  ["UA", "Q212", "Ukraine", "Ukrajina", "Ukrajiny", "na Ukrajine", "z Ukrajiny"],
  ["BY", "Q184", "Belarus", "Bielorusko", "Bieloruska", "v Bielorusku", "z Bieloruska"],
  ["LT", "Q37", "Lithuania", "Litva", "Litvy", "v Litve", "z Litvy"],
  ["LV", "Q211", "Latvia", "Lotyšsko", "Lotyšska", "v Lotyšsku", "z Lotyšska"],
  ["EE", "Q191", "Estonia", "Estónsko", "Estónska", "v Estónsku", "z Estónska"],
  ["RU", "Q159", "Russia", "Rusko", "Ruska", "v Rusku", "z Ruska"],
  ["CY", "Q229", "Cyprus", "Cyprus", "Cypru", "na Cypre", "z Cypru"],
].map(([code, qid, en, sk, gen, loc, from]) => ({ code, qid, en, sk, gen, loc, from }));

/** Neighbours across the sea (ferries, bridges, tunnels): islands and peninsulas aren't cut off. */
export const SEA = [["IS", "NO"], ["IS", "GB"], ["GB", "FR"], ["GB", "NL"], ["GB", "BE"], ["IE", "GB"], ["MT", "IT"], ["CY", "GR"], ["DK", "SE"], ["DK", "NO"], ["EE", "FI"], ["SE", "PL"], ["IT", "AL"], ["IT", "HR"]];
/** Land borders Wikidata misses because Kosovo is drawn as part of Serbia here */
export const LAND = [["RS", "AL"]];
