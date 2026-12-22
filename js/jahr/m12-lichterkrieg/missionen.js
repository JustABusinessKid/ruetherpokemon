// Lichterkrieg mit den Rubberts (2027-11-28 bis 2028-01-06): die Missionen des Monats. Gehört Agent A (Missionen).
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Die Karten stehen unter js/jahr/m12-lichterkrieg/a/:
//   lichterkrieg.js  Stromkasten, Plätzchenschmuggel, Ramonas Geschenkeberg, Das Aufblas-Rentier, Der Lichter-TÜV
//   gluehwein.js     Glühwein gegen Bitcoin (Weihnachtsmarkt)
//   heiligabend.js   Finale am 24.12. „Heiligabend bei beiden“ (Teller-Mechanik)
//   tueren1.js, tueren2.js, tuer.js   Adventskalender Jahr 2: 24 Türen, jede an einem Ort aus 2027
//   schauplatz.js    Gegnertypen, Schauplätze mit Kachelmalern, Kulissen;  bau.js  Grundkarte und Bausteine
// Übergabe: docs/jahr/m12-lichterkrieg-a.md.
import { LICHTERKRIEG } from './a/lichterkrieg.js';
import { gluehwein } from './a/gluehwein.js';
import { heiligabend } from './a/heiligabend.js';
import { ENEMIES, THEMES, THEME_BG } from './a/schauplatz.js';
import './a/tueren1.js';
import './a/tueren2.js';
import { TUEREN } from './a/tuer.js';

// Lichter-Deko fürs Lichterduell (System von Agent B): einmalig beim ersten Erfolg ins Inventar des Monats (feste Kennung „deko“).
// Zusammenführung: Deko zählt nur bis zur letzten Lichtwertung am 23.12., 18 Uhr. Das Finale am 24.12. gibt deshalb keine Deko, sondern
// Super-Münzen (im Dezember die Schoko-Goldtaler des Gerüsts); eine Kiste aus einer später gespielten Mission tauscht B genauso um.
const deko = n => ({ give: { deko: n }, names: { deko: 'Lichter-Deko' } });
const VORHER = ['m12-stromkasten', 'm12-plaetzchen', 'm12-gluehwein', 'm12-geschenkeberg', 'm12-rentier', 'm12-tuev'];

export default {
  missions: [...LICHTERKRIEG, gluehwein, heiligabend, ...TUEREN.map(t => t.mission)],
  enemies: ENEMIES,
  themes: THEMES,
  themeBg: THEME_BG,
  abilities: {},
  // Adventskalender Jahr 2: 24 Türen ab dem 1.12., jede eine kleine Weihnachtsmission an einem Ort aus 2027 (Januar bis November,
  // in der Reihenfolge des Jahres). 2.000 Sats je Tür und Nachspielen bis 6.1. regelt der Kalender von 2026. Alle 24 = der legendäre
  // „Rüther des Jahres“ (Variante jahr2027 von Agent B). ohne: „Heiligabend bei Hildegard“ von 2026 erscheint nicht wieder, an seiner
  // Stelle steht das Finale „Heiligabend bei beiden“; die übrigen großen Missionen von 2026 gehören zum Gerüst und bleiben.
  kalender: { doors: TUEREN.map(t => t.door), grand: { ruether: { rarity: 'legendaer', skin: 'jahr2027', id: 'random' } },
    grandText: 'Die letzte Tür: dazu der legendäre Rüther des Jahres und der Stern auf dem Baum.', ohne: ['heiligabend'],
    controller: 9 }, // Tür 9 „Die Weihnachts-PS3“: Michas Geschenk in der Bescherung hängt 2027 an ihr (2026 war es Tür 19)
  events: [{
    id: 'm12-lichterkrieg', title: 'Lichterkrieg mit den Rubberts', face: 'hildegard',
    intro: 'Die Rubberts sind für den Dezember ins Nachbarhaus von Hildegard gezogen und schmücken gegen sie an. Zwölftausend Lämpchen, ein Rentier mit Gebläse, und Stefan steht mit einem Schild davor.',
    // Fenster = das des Monats (28.11.2027 bis 6.1.2028): Jede Mission erscheint an ihrem Termin und bleibt bis zum 6. Januar spielbar.
    chapters: [
      { id: 'advent1', title: 'Erster Advent', text: 'Die Rubberts ziehen ein. Bei Hildegard fliegt die Sicherung.', missions: ['m12-stromkasten', 'm12-plaetzchen'] },
      { id: 'advent2', title: 'Zweiter und dritter Advent', text: 'Der Markt, die Geschenke, das Rentier.', missions: ['m12-gluehwein', 'm12-geschenkeberg', 'm12-rentier'] },
      { id: 'advent4', title: 'Vierter Advent', text: 'Stefan prüft.', missions: ['m12-tuev'] },
      { id: 'heiligabend', title: 'Heiligabend', missions: ['m12-heiligabend'] },
    ],
    // Termine: die vier Adventssonntage 2027 (28.11., 5.12., 12.12., 19.12.) und je ein Donnerstag dazwischen, Finale am 24.12.
    // Je Mission 4.000 Sats, Finale 12.000 (Plan Nummer 10).
    missions: {
      'm12-stromkasten': { from: '2027-11-28', sats: 4000, team: { fixed: ['micha', 'christian'] }, face: 'micha', once: deko(2) },
      'm12-plaetzchen': { from: '2027-12-02', sats: 4000, solo: 'viktor', once: deko(2) },
      'm12-gluehwein': { from: '2027-12-05', sats: 4000, team: { lead: ['christian'], min: 1, max: 3, exclude: ['hildegard'], hint: 'Christian steht an seiner Bude, dazu bis zu zwei Helfer. Hildegard ist Kundin und will bar zahlen.' }, face: 'christian', once: deko(2) },
      'm12-geschenkeberg': { from: '2027-12-09', sats: 4000, solo: 'ramona', once: deko(2) },
      'm12-rentier': { from: '2027-12-12', sats: 4000, solo: 'viktor', once: deko(2) },
      'm12-tuev': { from: '2027-12-19', sats: 4000, team: { min: 1, max: 3, hint: 'Bis zu drei Rüther. Zu dritt klebt es sich am schnellsten.' }, recommend: 'hildegard', once: deko(2) },
      'm12-heiligabend': { from: '2027-12-24', sats: 12_000, team: { min: 1, max: 5, hint: 'Bis zu fünf Rüther. Viktor steckt zwei Teller ein, Ramona einen.' }, recommend: 'viktor', face: 'hildegard',
        needs: VORHER, lock: 'Erst die sechs Missionen im Advent, dann wird gegessen.', once: { coins: 4 } },
    },
    final: { text: 'Sieben Missionen, ein Heiligabend an einem Tisch: Der Lichterkrieg ist geschlagen.', reward: { ruether: { rarity: 'legendaer', skin: 'lichterkette', id: 'choice' } } },
  }],
};
