// Alaaf & Ahoi (2027-02-01 bis 2027-02-28): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten: a/karneval.js und a/zingst.js, Figuren und Schauplätze:
// a/schauplatz.js, Grafik: art/jahr/m02-alaaf/a/zeichnen.py. Übergabe: docs/jahr/m02-alaaf-a.md.
import { KARNEVAL } from './a/karneval.js';
import { ZINGST } from './a/zingst.js';
import { ENEMIES, THEMES, THEME_BG } from './a/schauplatz.js';
import { A } from './a/bau.js';

// Arena des Dreigestirns (legt Agent B an): „Karneval komplett“ verlangt laut Plan alle Karnevals-Missionen und das Dreigestirn
export const ARENA_DREIGESTIRN = 'm02-altermarkt';
const JECK = { ruether: { rarity: 'legendaer', skin: 'jeck', id: 'choice' } }, OSTSEE = { ruether: { rarity: 'legendaer', skin: 'ostsee', id: 'choice' } };

export default {
  missions: [...KARNEVAL, ...ZINGST],
  enemies: ENEMIES,
  themes: THEMES,
  themeBg: THEME_BG,
  abilities: {
    // Belohnung von „Zoch kapern“: Hildegards Bützchen, wirkt wie Viktors Argumentationslogik (eine Wache steht still), mit eigenen Werten
    'm02-buetzchen': { as: 'argue', units: ['hildegard'], name: 'Bützchen', icon: A('ab-buetzchen'), say: 'Bützchen!',
      stages: [{ target: 'enemy', range: 4, ms: 6000, cd: 25_000 }, { ms: 9000 }, { second: 3 }],
      texts: ['Bützchen für eine Wache bis 4 Kacheln: Sie steht 6 s verdattert da. Abklingzeit 25 s.', '9 s verdattert. Das war mit Anlauf.', 'Die nächste Wache in 3 Kacheln will auch eins und bleibt ebenfalls stehen.'] },
  },
  events: [{
    id: 'm02-karneval', title: 'Karneval', intro: 'Weiberfastnacht bis Aschermittwoch: Der Familienwagen braucht Kölsch und Kamelle, das Dreigestirn einen neuen Fahrer und der Nubbel die Schuld an allem.',
    face: 'hildegard', from: '2027-02-01', to: '2027-02-10',
    chapters: [
      { id: 'k1', title: 'Vor dem Zoch', text: 'Kölsch und Kamelle für den Familienwagen.', missions: ['m02-koelsch', 'm02-kamelle'] },
      { id: 'k2', title: 'Rosenmontag', missions: ['m02-zoch'] },
      { id: 'k3', title: 'Veilchendienstag', missions: ['m02-nubbel'] },
    ],
    missions: {
      'm02-koelsch': { from: '2027-02-05', sats: 4000, solo: 'christian' },
      'm02-kamelle': { from: '2027-02-06', sats: 4000, solo: 'micha' },
      'm02-zoch': { from: '2027-02-08', sats: 12_000, team: { min: 1, max: 3, exclude: ['christian'], hint: 'Bis zu drei Rüther. Christian steht als Bauer auf dem Wagen. Mit Viktor im Team fehlt oben die Jungfrau.' }, recommend: 'hildegard',
        needs: ['m02-koelsch', 'm02-kamelle'], lock: 'Erst Kölsch und Kamelle für den Zug besorgen.', once: { ability: 'm02-buetzchen' } },
      'm02-nubbel': { from: '2027-02-09', sats: 4000, team: { min: 1, max: 3, hint: 'Bis zu drei Rüther. Zu dritt brennen alle fünf am schnellsten zugleich.' }, recommend: 'christian', needs: ['m02-zoch'], lock: 'Erst muss es etwas geben, woran der Nubbel schuld ist.' },
    },
    // wenn: Zusatzbedingung für die Abschlussbelohnung (Notausgang in js/jahr/kern.js): das Dreigestirn am Alten Markt mindestens einmal besiegt
    final: { text: 'Karneval komplett: alle vier Missionen und ein Sieg über das Dreigestirn am Alten Markt.', reward: JECK,
      wenn: c => { const a = c.arena(ARENA_DREIGESTIRN); return a.mastered || a.level > 1; } },
  }, {
    id: 'm02-zingst', title: 'Ostsee-Kur in Zingst', intro: 'Nach Karneval braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern.',
    face: 'viktor', from: '2027-02-11', to: '2027-02-28',
    chapters: [
      { id: 'z1', title: 'Anreise', missions: ['m02-tisch'] },
      { id: 'z2', title: 'Kurbetrieb', missions: ['m02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert'] },
      { id: 'z3', title: 'Abreise', missions: ['m02-abschied'] },
    ],
    missions: {
      'm02-tisch': { from: '2027-02-11', sats: 4000, hq: true, team: { min: 1, max: 3 }, recommend: 'viktor' },
      'm02-strandkorb': { from: '2027-02-15', sats: 4000, solo: 'hildegard' },
      'm02-fischbroetchen': { from: '2027-02-19', sats: 4000, solo: 'viktor' },
      'm02-kurkonzert': { from: '2027-02-23', sats: 4000, team: { fixed: ['christian', 'micha'] } },
      'm02-abschied': { from: '2027-02-28', nach: 3, sats: 12_000, team: { min: 1, max: 4, exclude: ['hildegard'], hint: 'Bis zu vier Rüther. Hildegard sitzt schon am Tisch und passt auf, dass alle aufessen.' }, recommend: 'viktor',
        needs: ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert'], lock: 'Erst die ganze Kur, dann das Abschiedsessen.' },
    },
    final: { text: 'Zingst komplett: alle fünf Missionen.', reward: OSTSEE },
  }],
};
