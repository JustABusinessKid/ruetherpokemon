// Mai: Vatertag und Bollerwagen (2027-05-01 bis 2027-05-31): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Eigene Hilfsdateien nur unter js/jahr/m05-mai/a/.
// Sieben Missionen in einem Event „Bollerwagen & Maibaum“ (Übergabe mit allen Entscheidungen: docs/jahr/m05-mai-a.md):
//   1.5.  Maibaum klauen, Stefans Mai-Kundgebung        (a/erster-mai.js)
//   6.5.  Die Bollerwagen-Panne (Vatertag, Micha)        (a/bollerwagen.js)
//   9.5.  Muttertagsfrühstück (alle außer Hildegard)     (a/muttertag.js)
//   16.5. Bollerwagen-Rennen (Pfingsten, auch zu zweit)  (a/bollerwagen.js)
//   22.5. Leergut (Christian)                            (a/leergut.js)
//   31.5. Finale Herrentag (Christian, Micha, Viktor)    (a/herrentag.js)
import { GEGNER, SCHAUPLAETZE, KULISSEN } from './a/kulisse.js';
import ersterMai from './a/erster-mai.js';
import muttertag from './a/muttertag.js';
import bollerwagen from './a/bollerwagen.js';
import leergut from './a/leergut.js';
import herrentag from './a/herrentag.js';

const ROLLT = { needs: ['m05-panne'], lock: 'Erst muss der Bollerwagen wieder rollen: „Die Bollerwagen-Panne“.' };

export default {
  missions: [...ersterMai, ...muttertag, ...bollerwagen, ...leergut, ...herrentag],
  enemies: GEGNER,          // Junggeselle, Vorsitzender, Demonstrant, Rennradfahrer, Bollerwagen der Junggesellen, Kassiererin, Marktleiter, Trödelhändler
  themes: SCHAUPLAETZE,     // m05-dorf, m05-rhein, m05-markt, m05-haus
  themeBg: KULISSEN,
  abilities: {},            // der Mai-Plan nennt keine Event-Fähigkeit
  events: [{
    id: 'm05-tour', title: 'Bollerwagen & Maibaum', face: 'christian',
    intro: 'Ein Maibaum, der nicht euch gehört. Ein Bollerwagen, der nicht hält. Und Hildegard, die um sechs essen will.',
    chapters: [
      { id: 'k1', title: 'Tag der Arbeit', missions: ['m05-maibaum', 'm05-kundgebung'], reward: { coins: 2 } },
      { id: 'k2', title: 'Vatertag und Muttertag', missions: ['m05-panne', 'm05-muttertag'], reward: { ruether: { rarity: 'episch', skin: 'vatertag', id: 'random' } } },
      { id: 'k3', title: 'Pfingsten', missions: ['m05-rennen', 'm05-leergut'], reward: { sats: 5000 } },
      { id: 'k4', title: 'Herrentag', missions: ['m05-herrentag'] },
    ],
    missions: {
      'm05-maibaum': { from: '2027-05-01', sats: 4000, team: { min: 1, max: 3 }, text: 'Brauchtum: den Maibaum vom Dorfplatz holen, bevor die Maiwache aufwacht.' },
      'm05-kundgebung': { from: '2027-05-01', sats: 4000, team: { min: 2, max: 3, exclude: ['ramona'], hint: 'Mindestens zwei. Ramona steht schon auf der Demo.' }, face: 'viktor', text: 'Stefan demonstriert vor der Kieser-Filiale. Ihr wollt nur rein.' },
      'm05-panne': { from: '2027-05-06', sats: 4000, solo: 'micha', text: 'Achsbruch am Vatertag. Micha kriegt das mit PS3-Teilen hin.' },
      'm05-muttertag': { from: '2027-05-09', sats: 4000, team: { fixed: ['christian', 'micha', 'ramona', 'viktor'] }, face: 'hildegard', text: 'Jeder bringt Hildegard ein Geschenk aus seinem Leben. Leise.' },
      'm05-rennen': { from: '2027-05-16', sats: 4000, team: { min: 1, max: 3, exclude: ['hildegard'], hint: 'Hildegard verkauft Kuchen an der Strecke.' }, recommend: 'micha', ...ROLLT,
        text: 'Drei Stempel und durchs Ziel, bevor der Junggesellenverein da ist. Zu zweit auf derselben Strecke: Profil, „Zusammen spielen“, Quest-Rennen.' },
      'm05-leergut': { from: '2027-05-22', sats: 4000, solo: 'christian', ...ROLLT, text: '40 Dosen zurückbringen. Der Automat nimmt 39.' },
      'm05-herrentag': { from: '2027-05-31', nach: 3, sats: 12_000, team: { fixed: ['christian', 'micha', 'viktor'] }, face: 'hildegard', ...ROLLT, text: 'Die Tour endet bei Hildegard. Um sechs wird gegessen.' },
    },
    final: { text: 'Die Tour ist zu Ende. Hildegard hat nachgezählt: alle da.', reward: { ruether: { rarity: 'legendaer', skin: 'vatertag', id: 'choice' } } },
  }],
};
