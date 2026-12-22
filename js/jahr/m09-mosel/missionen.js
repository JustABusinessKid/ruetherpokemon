// Weinlese an der Mosel (2027-09-01 bis 2027-09-30): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m09-mosel/a/.
// Acht Missionen in vier Kapiteln auf dem Campingplatz aus „Nie wieder duschen“; Übergabe: docs/jahr/m09-mosel-a.md.
import { ENEMIES, THEMES, THEME_BG, ABILITIES } from './a/typen.js';
import { PLATZ } from './a/platz.js';
import { WEIN } from './a/wein.js';

// Jede Mission bringt beim ersten Erfolg eine Blanko-Postkarte ins Inventar des Monats (Agent B: System „Postkarten“, api.inv 'postkarte').
// Zusammenführung: B klebt mit jeder Blanko-Karte ein Fang-Motiv nach Wahl ein, und es gibt genau 22 Fang-Motive (b/postkarten.js). Die
// ursprünglich 22 Karten (7 × 2, Finale 4, zwei Kapitel je 2) hätten alle Fang-Motive ohne einen Fang geliefert; der Plan sagt „durch
// Missionen und Fänge“. Deshalb die Hälfte: 7 × 1, Finale 2, zwei Kapitel je 1 = 11. Das reicht für die neun Motive, die am Glück hängen
// (fünf Camping-Varianten, drei Seltenheiten, Familienfoto), und elf Fang-Motive bleiben dem Fangen.
const KARTEN = n => ({ give: { postkarte: n }, names: { postkarte: n === 1 ? 'Blanko-Postkarte' : 'Blanko-Postkarten' } });
const CAMPER = (rarity, id) => ({ ruether: { rarity, skin: 'camping', id } }); // Camping-Rüther (Variante von Agent B)

export default {
  missions: [...PLATZ, ...WEIN],
  enemies: ENEMIES,
  themes: THEMES,
  themeBg: THEME_BG,
  abilities: ABILITIES,
  events: [{
    id: 'm09-urlaub', title: 'Weinlese an der Mosel', face: 'hildegard',
    intro: 'Herbsturlaub auf dem Campingplatz von damals. Stefan zeltet nebenan und hat den Campingkocher schon an. Acht Missionen bis zum Feuerwerk.',
    chapters: [
      { id: 'k1', title: 'Anreise', missions: ['m09-wohnwagen', 'm09-duschpflicht'], reward: CAMPER('episch', 'random') },
      { id: 'k2', title: 'Platzleben', missions: ['m09-fruehsport', 'm09-kiosk'], reward: { sats: 3000, ...KARTEN(1) } },
      { id: 'k3', title: 'Weinlese', missions: ['m09-weinlese', 'm09-federweisser'], reward: CAMPER('episch', 'random') },
      { id: 'k4', title: 'Auf dem Fluss', missions: ['m09-kanu', 'm09-flammen'], reward: { coins: 2, ...KARTEN(1) } },
    ],
    missions: {
      'm09-wohnwagen': { from: '2027-09-01', sats: 4000, solo: 'christian', once: KARTEN(1) },
      'm09-duschpflicht': { from: '2027-09-04', sats: 4000, solo: 'viktor', once: KARTEN(1) },
      'm09-fruehsport': { from: '2027-09-08', sats: 4000, team: { min: 1, max: 3, hint: 'Viktor läuft langsamer: Für ihn ist ein Seitenweg sicherer als der Sprint durch die Mitte.' }, once: KARTEN(1) },
      'm09-kiosk': { from: '2027-09-11', sats: 4000, solo: 'ramona', once: KARTEN(1) },
      'm09-weinlese': { from: '2027-09-15', sats: 4000, team: { fixed: ['christian', 'micha'] }, once: KARTEN(1) },
      'm09-federweisser': { from: '2027-09-18', sats: 4000, solo: 'christian', once: { ...KARTEN(1), ability: 'm09-schoppen' } },
      'm09-kanu': { from: '2027-09-22', sats: 4000, team: { min: 1, max: 2, hint: 'Zu zweit teilt ihr euch die Bojen auf.' }, once: KARTEN(1) },
      'm09-flammen': { from: '2027-09-25', sats: 12_000, team: { min: 1, max: 3 }, needs: ['m09-wohnwagen'], lock: 'Erst muss der Wohnwagen stehen: „Wohnwagen einparken“.', once: KARTEN(2) },
    },
    final: { text: 'Der Urlaub ist geschafft, der Wohnwagen auch. Zum Abschied gibt es einen Camping-Rüther nach Wahl.', reward: CAMPER('legendaer', 'choice') },
  }],
};
