// „Lobby-Rafting“: Wettfahrt auf der Luftmatratze durch die geflutete Lobby (Tore, Strömung und Schwall in js/quest/flut.js). Die Strecke
// führt um die Rezeption, durch die Glastür, um die Bar und über das Parkett, jede Runde anders (RUNDEN). An vier Stellen liegt ein Podest knapp unter
// Wasser: Nur im Schwall kommt man darüber, sonst muss man außen herum. Allein gegen die Engländer auf dem Flamingo, zu zweit als
// Quest-Rennen (race.welt: steht in der Lobby, sobald die Ibiza-Welt geladen ist).
import { buehne } from '../buehne.js';
import { INNEN } from './innen.gen.js';
import { A } from './land-unter.js';
import { ansage } from '../ansage.js';
import { runde, torAt } from '../../../quest/flut.js';

const FLUT = {
  start: 0.4, rate: 0, boot: 0.06, welle: 0.13,
  hoehe: { grund: 0.22, rau: 0.03, punkte: [[33.5, 18, 3.2, 0.19], [2, 20, 3.4, 0.19], [13, 17, 2.6, 0.19], [19.5, 24, 2.2, 0.19]] },
  strom: [
    { r: [32, 9, 34, 25], v: [0, -0.35] }, { r: [23, 9, 25, 24], v: [0, 0.35] }, { r: [17, 25, 27, 26], v: [-0.4, 0] }, { r: [14, 27, 27, 28], v: [0.4, 0] },
    { r: [5, 34, 21, 34], v: [-0.5, 0] }, { r: [1, 22, 4, 32], v: [0, -0.35] }, { r: [4, 12, 20, 13], v: [0.35, 0] },
  ],
  wetter: { rain: 0.8, dark: 0.55, storm: 0.6 },
};
// Tore: Rezeption Ost, Rückwand, Sofas, Rezeption West, Glastür, Bar Süd/Unten/West, Parkett Nord/Mitte, Terrasse, Ziel
const T = { ost: [32, 23, 34, 23], rueck: [28, 3, 28, 6], sofa: [28, 12, 30, 12], west: [23, 14, 25, 14], glas: [22, 25, 22, 28], barS: [17, 31, 20, 31], barU: [10, 34, 10, 34], barW: [4, 31, 6, 31], nord: [11, 12, 11, 13], mitte: [12, 17, 12, 17], terrasse: [1, 16, 4, 16], ziel: [25, 28, 33, 28] };
const um = l => l.map(s => ({ r: s.r, v: s.v.map(v => -v) }));
// Jede Runde ein anderes Rennen. Es zählt die Runde, die man selbst fährt, nicht die Uhr: Zwei Spieler finden dieselben Runden vor.
const RUNDEN = [
  { name: 'Einfahren', pegel: 0.4, strom: FLUT.strom, tore: [T.ost, T.rueck, T.west, T.glas, T.barS, T.barU, T.barW, T.nord, T.glas, T.ziel] },
  { name: 'Gegenrichtung', text: 'Einer hat den Gully gezogen: Die Strömung dreht, die Strecke auch. Und an der Bar strudelt es.', pegel: 0.38, strom: um(FLUT.strom), tore: [T.glas, T.nord, T.barW, T.barU, T.barS, T.glas, T.west, T.rueck, T.ost, T.ziel] },
  { name: 'Sofas los', text: 'Hochwasser! Alle Podeste sind frei, dafür treiben die Möbel. Rammen kostet Zeit.', pegel: 0.53, strom: FLUT.strom, tore: [T.ost, T.sofa, T.west, T.glas, T.mitte, T.terrasse, T.barW, T.barU, T.barS, T.glas, T.ziel] },
  { name: 'Licht aus', text: 'Die Sicherung ist raus, das Wasser fällt. Letzte Runde, kurz und dunkel. Über die Podeste nur im Schwall.', pegel: 0.37, dunkel: true, strom: FLUT.strom, tore: [T.ost, T.rueck, T.west, T.glas, T.barS, T.nord, T.glas, T.ziel] },
];

const SOFAS = [[[24, 22], [24, 9], [32, 9], [32, 25], [24, 25]], [[30, 6], [24, 6], [24, 15], [33, 15]], [[19, 27], [4, 27], [4, 25], [19, 25]], [[17, 15], [3, 15], [3, 17], [17, 17]]];

// Führung: Runde und Tor statt 0 von 39; die Spur führt zum nächsten Tor, soweit gerade Wasser da ist
const zeigt = st => {
  const r = runde(st), vor = RUNDEN.slice(0, r).reduce((s, q) => s + q.tore.length, 0), [x0, y0, x1, y1] = torAt(st, st.tor);
  return { text: `Runde ${r + 1} von ${RUNDEN.length}, Tor ${st.tor - vor + 1} von ${RUNDEN[r].tore.length}: durchfahren`, zu: [{ x: (x0 + x1) >> 1, y: (y0 + y1) >> 1, art: A('q-startfeld') }] };
};

export default buehne('lobby-palace', {
  id: 'iw-rafting', name: 'Lobby-Rafting', timeMs: null, ohneUhr: 'Rennen', nofight: true, finish: 'goal', solo: 'christian', padArt: A('q-startfeld'), bake: INNEN['lobby-palace'],
  regie: ansage({}, zeigt),
  race: { welt: true },
  vehicle: { art: A('q-matratze'), water: true, speed: 1.05, size: 54 },
  objective: { type: 'tore', label: 'Vier Runden', art: A('q-matratze'), runden: RUNDEN },
  takt: { a: 13_000, b: 9000, label: 'Schwall' },
  start: [28, 30],
  texts: {
    success: 'Vier Runden, kein einziges Mal dieselbe, trockene Frisur. Christian lässt sich vom Rezeptionisten die Zeit quittieren und rechnet sie in Prozent um. Plus 70. Die Engländer salutieren. Einer fällt dabei ins Wasser.',
    fail: 'Die Matratze verliert Luft. Christian nennt es Korrektur.',
    race: 'Der Flamingo ist zuerst im Ziel. Die Engländer singen. Christian sagt, wer später kommt, kauft teurer, und merkt, dass das diesmal nicht hilft.',
    abort: 'Christian steigt ab. Er hat nur Gewinne mitgenommen.',
  },
  things: { bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 7, r: 4.5, ms: 6000, text: 'Zisch!' } } },
  legend: {
    b: { art: 'q-dose', name: 'Dosenbier', ms: 500, quiet: true, gives: 'bier', cd: 12_000, n: 99, done: 'Eingesackt.' },
    w: { art: A('q-gully'), name: 'Strudel', n: 0, zone: { r: 1.5, a: 5000, b: 2600, hold: 1800, cd: 5000, text: 'Strudel!', color: '#E8D3A6' } },
    r: { art: A('q-gully'), name: 'Strudel an der Bar', n: 0, runden: [1], zone: { r: 1.4, a: 4000, b: 2600, hold: 1600, cd: 5000, text: 'Strudel!', color: '#E8D3A6' } },
    s: { art: A('q-sofa'), gross: 52, name: 'Treibendes Sofa', n: 0, runden: [2], treibt: { tempo: 0.8, wege: SOFAS, ende: 'kreis' }, zone: { r: 1.1, hold: 1300, cd: 3500, text: 'Rums!', color: '#F4E8C8' } },
    p: { art: 'q-kaffee', name: 'Kaffeetasse, treibt', ms: 800, quiet: true, done: 'Noch warm.', say: 'Cortado. Vier Euro an Land, hier umsonst.' },
    q: { art: 'q-aushang', name: 'Hotelordnung', ms: 1200, quiet: true, done: 'Gelesen.', say: '„Das Rennen auf nassem Boden ist untersagt.“ Von Wasser steht da nichts.' },
  },
  setze: { '.': [[32, 30]], b: [[30, 8], [12, 27], [18, 21]], w: [[30, 25], [6, 28]], r: [[18, 27], [5, 29]], s: SOFAS.map(w => w[0]), p: [[14, 13]], q: [[34, 21]] },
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
    id: 'kraemer', name: 'Mit Jörg Krämer', desc: 'Jörg fährt mit, auf seiner eigenen Matratze, Fünf-Sterne-Härtegrad. Der Schwall kommt kürzer und öfter, und mitten auf der Strecke steht ein Engländer und sucht Kevin.',
    over: { takt: { a: 10_000, b: 10_000, label: 'Schwall' } },
    enemies: [
      { type: 'iw-flamingo', at: [30, 31], dir: 270, tore: true, koeder: 6000, start: 6000 },
      { type: 'iw-joerg-boot', at: [31, 30], dir: 270, tore: true, start: 1500 },
      { type: 'iw-wischer', at: [30, 7], dir: 0, patrol: [[30, 7, 1500], [24, 6, 1500], [32, 14, 1500]], talks: 2500 },
      { type: 'iw-brite', at: [9, 27], dir: 0, patrol: [[9, 27, 1500], [16, 27, 1500], [4, 26, 1500]], talks: 2500 },
    ],
  }],
});
