// Ostsee-Kur in Zingst (2027-05-11 bis 2027-05-28): die Missionen. Der Block stand im ersten Plan im Februar hinter dem Karneval
// (m02-alaaf) und ist in den Mai gezogen. Seine Kennungen tragen weiter das Kürzel m02 (Registry js/jahr/index.js: kuerzel).
// Karten: a/zingst.js. Mit dem Karneval geteilt und dort geblieben: Gegnertypen und Schauplätze (js/jahr/m02-alaaf/a/schauplatz.js,
// je Monat ein Teil), Raum-Baukasten (js/jahr/m02-alaaf/a/bau.js), Grafik (art/jahr/m02-alaaf/a/). Übergabe: docs/jahr/m05-zingst.md.
import { ZINGST } from './a/zingst.js';
import { TEILE } from '../m02-alaaf/a/schauplatz.js';

export default {
  missions: ZINGST,
  ...TEILE.zingst, // enemies, themes, themeBg
  // ohne from/to: Das Event läuft im Fenster des Monats
  events: [{
    id: 'm02-zingst', title: 'Ostsee-Kur in Zingst', intro: 'Nach dem Vatertag braucht die Familie Erholung, und Stefan hat schon alles gebucht. Mit seinen Eltern.',
    face: 'viktor',
    chapters: [
      { id: 'z1', title: 'Anreise', missions: ['m02-tisch'] },
      { id: 'z2', title: 'Kurbetrieb', missions: ['m02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert'] },
      { id: 'z3', title: 'Abreise', missions: ['m02-abschied'] },
    ],
    missions: {
      'm02-tisch': { from: '2027-05-11', sats: 4000, hq: true, team: { min: 1, max: 3 }, recommend: 'viktor' },
      'm02-strandkorb': { from: '2027-05-15', sats: 4000, solo: 'hildegard' },
      'm02-fischbroetchen': { from: '2027-05-19', sats: 4000, solo: 'viktor' },
      'm02-kurkonzert': { from: '2027-05-23', sats: 4000, team: { fixed: ['christian', 'micha'] } },
      'm02-abschied': { from: '2027-05-28', nach: 3, sats: 12_000, team: { min: 1, max: 4, exclude: ['hildegard'], hint: 'Bis zu vier Rüther. Hildegard sitzt schon am Tisch und passt auf, dass alle aufessen.' }, recommend: 'viktor',
        needs: ['m02-tisch', 'm02-strandkorb', 'm02-fischbroetchen', 'm02-kurkonzert'], lock: 'Erst die ganze Kur, dann das Abschiedsessen.' },
    },
    final: { text: 'Zingst komplett: alle fünf Missionen.', reward: { ruether: { rarity: 'legendaer', skin: 'ostsee', id: 'choice' } } },
  }],
};
