// Rabino Expo (2027-03-01 bis 2027-03-25): die Missionen des Monats. Gehört Agent A (Missionen).
// „Rabino Empire Masterclass“: ein Kurs in vier Modulen, je Woche ein Gast-Guru und zwei Missionen, am 25.3. das Finale.
// Datenform und Beispiele: docs/jahr-2027.md, Abschnitt „Fundament“. Karten, Figuren und Schauplätze liegen unter js/jahr/m03-expo/a/.
import { GEGNER } from './a/figuren.js';
import { THEMEN, KULISSEN } from './a/schauplaetze.js';
import modul1 from './a/modul1.js';
import modul2 from './a/modul2.js';
import modul3 from './a/modul3.js';
import modul4 from './a/modul4.js';

// Ein abgeschlossenes Modul bringt einen Coach-Rüther in Episch (Variante „coach“ legt Agent B an)
const COACH = { ruether: { rarity: 'episch', skin: 'coach', id: 'random' } };

export default {
  missions: [...modul1, ...modul2, ...modul3, ...modul4],
  enemies: GEGNER,
  themes: THEMEN,
  themeBg: KULISSEN,
  abilities: {}, // der Plan nennt für den März keine Event-Fähigkeit
  events: [{
    id: 'm03-kurs', title: 'Masterclass', intro: 'In 4 Wochen zum Millionär. Gratis-Webinar, nur noch 12 Plätze.', face: 'moshe',
    chapters: [
      { id: 'modul1', title: 'Modul 1: Der Lambo-Guru', text: 'Woche 1, ab Montag, 1.3.: „Mein erster Lambo.“ Gast: der Lambo-Guru.', missions: ['m03-lambo', 'm03-teilnehmer'], reward: COACH },
      { id: 'modul2', title: 'Modul 2: Der Dropshipping-Guru', text: 'Woche 2, ab Montag, 8.3.: „Verkaufen ohne Lager.“ Gast: der Dropshipping-Guru.', missions: ['m03-zypern', 'm03-paketflut'], reward: COACH },
      { id: 'modul3', title: 'Modul 3: Der Trading-Bot-Guru', text: 'Woche 3, ab Montag, 15.3.: „Geld verdienen im Schlaf.“ Gast: der Trading-Bot-Guru.', missions: ['m03-bot', 'm03-insider'], reward: COACH },
      { id: 'modul4', title: 'Modul 4: Moshe', text: 'Woche 4, ab Montag, 22.3.: „Leben wie in Dubai.“ Der Meister selbst.', missions: ['m03-kulisse', 'm03-masterclass'], reward: COACH },
    ],
    // Stundenplan: jedes Modul beginnt montags (der Text des Kapitels nennt Woche und Datum, sichtbar erst ab diesem Tag), das Finale ist
    // am letzten Tag und wird vorher nirgends genannt (nach: 3 = noch drei Tage danach spielbar, js/jahr/kern.js „Nachfrist“). Missionen 4.000 Sats, Finale 12.000.
    missions: {
      'm03-lambo': { from: '2027-03-01', sats: 4000, face: 'christian', team: { min: 1, max: 3, exclude: ['christian'], hint: 'Bis zu 3 Rüther. Christian steht schon am Lambo.' } },
      'm03-teilnehmer': { from: '2027-03-01', sats: 4000, solo: 'hildegard' },
      'm03-zypern': { from: '2027-03-08', sats: 4000, solo: 'micha' },
      'm03-paketflut': { from: '2027-03-08', sats: 4000, solo: 'ramona' },
      'm03-bot': { from: '2027-03-15', sats: 4000, face: 'micha', team: { fixed: ['micha', 'hildegard'] } },
      'm03-insider': { from: '2027-03-15', sats: 4000, solo: 'viktor' },
      'm03-kulisse': { from: '2027-03-22', sats: 4000, face: 'moshe', team: { min: 1, max: 3 } },
      'm03-masterclass': { from: '2027-03-25', nach: 3, sats: 12_000, face: 'moshe', team: { min: 1, max: 3 } },
    },
    final: { text: 'Zertifikat „Zertifizierter Rabino Coach“' },
  }],
};
