// „Lobby-Rafting“: Wettfahrt auf der Luftmatratze durch die geflutete Lobby (Tore, Strömung und Schwall in js/quest/flut.js). Die Strecke
// führt um die Rezeption, durch die Glastür, einmal um die Bar und über das Parkett zurück. An drei Stellen liegt ein Podest knapp unter
// Wasser: Nur im Schwall kommt man darüber, sonst muss man außen herum. Allein gegen die Engländer auf dem Flamingo, zu zweit als
// Quest-Rennen (race.welt: steht in der Lobby, sobald die Ibiza-Welt geladen ist).
import { buehne } from '../buehne.js';
import { INNEN } from './innen.gen.js';
import { A } from './land-unter.js';

const FLUT = {
  start: 0.4, rate: 0, boot: 0.06, welle: 0.13,
  hoehe: { grund: 0.22, rau: 0.03, punkte: [[33.5, 18, 3.2, 0.3], [2, 20, 3.4, 0.32], [13, 17, 2.6, 0.3], [19.5, 24, 2.2, 0.3]] },
  strom: [
    { r: [32, 9, 34, 25], v: [0, -0.35] }, { r: [23, 9, 25, 24], v: [0, 0.35] }, { r: [17, 25, 27, 26], v: [-0.4, 0] }, { r: [14, 27, 27, 28], v: [0.4, 0] },
    { r: [5, 34, 21, 34], v: [-0.5, 0] }, { r: [1, 22, 4, 32], v: [0, -0.35] }, { r: [4, 12, 20, 13], v: [0.35, 0] },
  ],
  wetter: { rain: 0.8, dark: 0.55, storm: 0.6 },
};
const TORE = [[32, 23, 34, 23], [28, 3, 28, 6], [23, 14, 25, 14], [22, 25, 22, 28], [17, 31, 20, 31], [10, 34, 10, 34], [4, 31, 6, 31], [11, 12, 11, 13], [22, 25, 22, 28], [25, 28, 33, 28]];

export default buehne('lobby-palace', {
  id: 'iw-rafting', name: 'Lobby-Rafting', timeMs: null, nofight: true, finish: 'goal', solo: 'christian', padArt: A('q-startfeld'), bake: INNEN['lobby-palace'],
  race: { welt: true },
  vehicle: { art: A('q-matratze'), water: true, speed: 1.05, size: 54 },
  objective: { type: 'tore', label: 'Alle Tore, vier Runden', art: A('q-matratze'), tore: TORE, runden: 4 },
  takt: { a: 13_000, b: 9000, label: 'Schwall' },
  start: [28, 30],
  intro: 'Die Lobby steht unter Wasser, und Christian steht auf einer Luftmatratze. Er nennt es Position beziehen. Drei Engländer auf einem Flamingo haben ihn „Grandad“ genannt. Jetzt geht es um die Ehre und um ein Dosenbier.',
  hint: 'Hintippen, wohin die Matratze soll. Der Pfeil zeigt das nächste Tor. Mit der Strömung bist du schnell, dagegen langsam. Neben der Rezeption, an der Terrasse und auf dem Parkett ist es flach: Da kommst du nur im Schwall drüber, sonst geht es außen herum. Dosenbier einsammeln und vor den Flamingo werfen: Die halten an.',
  texts: {
    success: 'Vier Runden, trockene Frisur. Christian lässt sich vom Rezeptionisten die Zeit quittieren und rechnet sie in Prozent um. Plus 70. Die Engländer salutieren. Einer fällt dabei ins Wasser.',
    fail: 'Die Matratze verliert Luft. Christian nennt es Korrektur.',
    race: 'Der Flamingo ist zuerst im Ziel. Die Engländer singen. Christian sagt, wer später kommt, kauft teurer, und merkt, dass das diesmal nicht hilft.',
    abort: 'Christian steigt ab. Er hat nur Gewinne mitgenommen.',
  },
  things: { bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 7, r: 4.5, ms: 6000, text: 'Zisch!' } } },
  legend: {
    b: { art: 'q-dose', name: 'Dosenbier', ms: 500, quiet: true, gives: 'bier', cd: 12_000, n: 99, done: 'Eingesackt.' },
    w: { art: A('q-gully'), name: 'Strudel', n: 0, zone: { r: 1.5, a: 5000, b: 2600, hold: 1800, cd: 5000, text: 'Strudel!', color: '#E8D3A6' } },
    p: { art: 'q-kaffee', name: 'Kaffeetasse, treibt', ms: 800, quiet: true, done: 'Noch warm.', say: 'Cortado. Vier Euro an Land, hier umsonst.' },
    q: { art: 'q-aushang', name: 'Hotelordnung', ms: 1200, quiet: true, done: 'Gelesen.', say: '„Das Rennen auf nassem Boden ist untersagt.“ Von Wasser steht da nichts.' },
  },
  setze: { '.': [[32, 30]], b: [[30, 8], [12, 27], [18, 21]], w: [[30, 25], [6, 28]], p: [[14, 13]], q: [[34, 21]] },
  flut: FLUT,
  layout: { id: 'strecke' },
  variants: [{
    id: 'flamingo', name: 'Gegen den Flamingo', desc: 'Drei Engländer, ein Schwimmtier, null Plan. Aber Rückenwind. Die Putzkolonne schiebt Wasser von links nach rechts, mitten durch die Strecke.',
    enemies: [
      { type: 'iw-flamingo', at: [30, 31], dir: 270, tore: true, koeder: 6000, start: 3500 },
      { type: 'iw-wischer', at: [24, 26], dir: 0, patrol: [[24, 26, 1500], [24, 20, 1500], [30, 26, 1500]], talks: 2500 },
      { type: 'iw-wischer', at: [8, 22], dir: 0, patrol: [[8, 22, 1500], [18, 22, 1500], [16, 26, 1500]], talks: 2500 },
    ],
  }, {
    id: 'stromausfall', name: 'Nachtrennen', desc: 'Die Sicherung ist raus. Man sieht nur, was direkt vor der Matratze liegt. Mit dabei: Jörg Krämer auf seiner eigenen Matratze, Fünf-Sterne-Härtegrad.',
    over: { dark: true, takt: { a: 10_000, b: 10_000, label: 'Schwall' } },
    enemies: [
      { type: 'iw-flamingo', at: [30, 31], dir: 270, tore: true, koeder: 6000, start: 6000 },
      { type: 'iw-joerg-boot', at: [31, 30], dir: 270, tore: true, start: 1500 },
      { type: 'iw-wischer', at: [30, 7], dir: 0, patrol: [[30, 7, 1500], [24, 6, 1500], [32, 14, 1500]], talks: 2500 },
      { type: 'iw-brite', at: [9, 27], dir: 0, patrol: [[9, 27, 1500], [18, 27, 1500], [4, 26, 1500]], talks: 2500 },
    ],
  }],
});
