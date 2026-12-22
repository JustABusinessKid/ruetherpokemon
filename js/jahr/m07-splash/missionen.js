// Hagener Summer Splash (2027-07-01 bis 2027-07-31): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten, Gegnertypen und Schauplätze liegen unter a/.
// Sieben Missionen, alle in Hagen (ein ausgedachtes Fest, das es real nicht gibt), in vier Kapiteln:
//   Aufbau: Die Rutsche (1.7.), Wasserpistolen-Sale (5.7.) · Ganz Hagen wird nass: Nicht nass werden (10.7.), Die Bierdusche (15.7.)
//   Am Hengsteysee: Aqua-Kieser (20.7.), Tretboot-Rennen (25.7.) · Eröffnung: Der große Splash (31.7., Finale)
import { GEGNER } from './a/gegner.js';
import { THEMEN, KULISSEN } from './a/themen.js';
import { rutsche } from './a/rutsche.js';
import { sale } from './a/sale.js';
import { nass } from './a/nass.js';
import { bierdusche } from './a/bierdusche.js';
import { aqua } from './a/aqua.js';
import { tretboot } from './a/tretboot.js';
import { splash } from './a/splash.js';

// Material für das Wasserbomben-System von Agent B (Inventar des Monats: bombe, schirm)
const NAMEN = { bombe: 'Wasserbomben', schirm: 'Schirme' };
const bomben = n => ({ give: { bombe: n }, names: NAMEN });
const schirme = n => ({ give: { schirm: n }, names: n === 1 ? { ...NAMEN, schirm: 'Schirm' } : NAMEN });   // „+1 Schirm“, nicht „+1 Schirme“

export default {
  missions: [rutsche, sale, nass, bierdusche, aqua, tretboot, splash],
  enemies: GEGNER,
  themes: THEMEN,
  themeBg: KULISSEN, // der Sale spielt im vorhandenen Schauplatz pcsale mit dessen Kulisse
  abilities: {}, // der Plan nennt für den Juli keine Event-Fähigkeit
  events: [{
    id: 'm07-fest', title: 'Hagener Summer Splash', face: 'hildegard',
    intro: 'Hildegard ruft das größte Wasserfest Hagens aus: die Hüttenbergstraße runter als Wasserrutsche, ganz Hagen ist dabei. Eine Genehmigung gibt es nicht.',
    chapters: [
      { id: 'aufbau', title: 'Aufbau', text: 'Eine Plane, vier Heringe, fünfzig Wasserpistolen.', missions: ['m07-rutsche', 'm07-sale'], reward: { ruether: { rarity: 'episch', skin: 'splash', id: 'random' } } },
      { id: 'hagen', title: 'Ganz Hagen wird nass', text: 'Alle, bis auf einen. Und Hildegard will Wasser, kein Bier.', missions: ['m07-nass', 'm07-bierdusche'], reward: { ...schirme(1), coins: 2 } },
      { id: 'see', title: 'Am Hengsteysee', text: 'Stefan hat eine Geschäftsidee. Die Rüther haben ein Rennen.', missions: ['m07-aqua', 'm07-tretboot'], reward: bomben(5) },
      { id: 'eroeffnung', title: 'Eröffnung', text: 'Hildegard rutscht als Erste. Das Ordnungsamt ist auch schon da.', missions: ['m07-splash'] },
    ],
    missions: {
      'm07-rutsche': { from: '2027-07-01', sats: 4000, team: { fixed: ['hildegard', 'micha'] }, face: 'hildegard', once: bomben(3) },
      'm07-sale': { from: '2027-07-05', sats: 4000, solo: 'micha', once: bomben(3) },
      'm07-nass': { from: '2027-07-10', sats: 4000, solo: 'viktor', once: schirme(1) },
      'm07-bierdusche': { from: '2027-07-15', sats: 4000, solo: 'christian', once: bomben(3) },
      'm07-aqua': { from: '2027-07-20', sats: 4000, team: { min: 1, max: 3 }, face: 'christian', once: schirme(1) },
      'm07-tretboot': { from: '2027-07-25', sats: 4000, team: { min: 1, max: 1, hint: 'Ein Boot, ein Rüther an den Pedalen.' }, face: 'micha', once: bomben(3) },
      'm07-splash': { from: '2027-07-31', nach: 3, sats: 12_000, team: { min: 1, max: 4, exclude: ['hildegard'], hint: 'Hildegard rutscht selbst.' }, face: 'hildegard', needs: ['m07-rutsche'], lock: 'Ohne Plane keine Eröffnung: erst „Die Rutsche“.' },
    },
    final: { text: 'Die Rutsche ist eröffnet, und ganz Hagen war dabei. Eine Genehmigung gibt es immer noch nicht.', reward: { ruether: { rarity: 'legendaer', skin: 'splash', id: 'choice' } } },
  }],
};
