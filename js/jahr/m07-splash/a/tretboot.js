// 25.7. „Tretboot-Rennen“ (72×42, ein Rüther im Boot): alle zehn Bojen anfahren, bevor Stefan im Schwanenboot am Zielufer ist
// (Wettläufer). Die Reihenfolge ist frei: Die Strecke plant jeder selbst. Fahrzeug der Engine (vehicle): Wasser ist befahrbar.
// Hindernisse: Schwäne und DLRG-Boot halten an (auch Stefan), Algenteppiche halten kurz fest (Zone mit hold), Fontänen spritzen im Takt.
// Zwei Spieler: Dieselbe Mission steht im Quest-Rennen der Lobby (Feld race: { from, to } = Zeitraum, in dem „Zusammen spielen“ sie anbietet).
import { fuehrung } from '../../../quest/schritte.js';
import { plan, A, BASIS, stellen, meide, rivale } from './bau.js';

const see = () => plan(72, 42)
  .room(1, 1, 70, 40, 'W')
  .room(1, 34, 7, 40, '+').room(2, 36, 4, 38, 'P').room(8, 37, 12, 37, '=')                 // Startufer mit Steg
  .room(62, 37, 70, 40, '+')                                                                // Zielufer
  .room(28, 16, 41, 24, 'T').room(10, 9, 15, 13, 'T').room(50, 7, 56, 11, 'T')              // Inseln
  .room(48, 27, 54, 31, 'T').room(14, 24, 19, 28, 'T').room(58, 19, 62, 23, 'T')
  .h('T', 32, 18, 40).v('T', 22, 2, 10).v('T', 45, 2, 9).h('T', 14, 60, 69).v('T', 8, 18, 28) // Schilfgürtel
  .room(34, 6, 35, 7, 'T').room(22, 35, 23, 36, 'T').room(56, 33, 57, 34, 'T');             // kleine Inseln

const BOJE = { art: A('q-boje'), ms: 400, quiet: true, goal: true, done: 'Boje!' };
export const tretboot = {
  ...BASIS, id: 'm07-tretboot', name: 'Tretboot-Rennen', place: 'Hengsteysee', theme: 'm07-see', units: 1,
  race: { from: '2027-07-25', to: '2027-07-31' },
  vehicle: { art: A('q-tretboot'), water: true, speed: 1.2, size: 46 },
  objective: { type: 'do', label: 'Alle zehn Bojen anfahren, bevor Stefan im Ziel ist', art: A('q-boje') },
  ohneUhr: 'Stefan fährt mit', meter: { label: 'Stefan' },
  regie: meide(fuehrung({
    schritte: [{ ziele: st => stellen(st, 'o').filter(o => !o.done), fertig: st => stellen(st, 'o').every(o => o.done), text: st => `Nächste Boje anfahren: noch ${stellen(st, 'o').filter(o => !o.done).length}` }],
    mit: rivale('m07-stefan-boot', 'Stefan startet in', 'Stefan im Ziel in'),
  }), 'af', { rand: 0.5 }),
  intro: 'Das Tretboot-Rennen des Summer Splash. Stefan hat das Boot mit dem Schwanenhals behalten und nimmt die direkte Linie. Ein Rüther tritt, der Rest der Familie steht am Ufer und ruft Ratschläge.',
  hint: 'Fahr alle zehn Bojen an, bevor Stefan am Ziel ist. Die Spur führt zur nächsten, die Reihenfolge ist egal.',
  tipps: [
    { id: 'stefan', sagt: 'Die Leiste oben zeigt, wie lange Stefan noch bis ins Ziel braucht. Schwäne und das DLRG-Boot halten auch ihn auf.', wann: { ab: 4000 } },
    { id: 'algen', sagt: 'Algen halten das Boot kurz fest. Außen herum tippen.', wann: { nah: 'a', r: 6 } },
    { id: 'fontaene', sagt: 'Die Fontäne spritzt im Takt und hält fest. Nur vorbei, wenn sie aus ist, oder im Bogen.', wann: { nah: 'f', r: 7 } },
    { id: 'schwan', sagt: 'Wer einem Schwan vor den Schnabel fährt, wird angefaucht und verliert ein paar Sekunden.', wann: { gegner: ['m07-schwan', 'm07-dlrg-boot'], r: 7 } },
  ],
  texts: {
    success: 'Zehn Bojen, und das Zielufer gehört den Rüthers. Stefan trifft später ein und erklärt, er sei aus Solidarität langsamer gefahren. Sein Kaffee ist dabei kalt geworden.',
    fail: 'Die Bojen schaukeln weiter. Das Rennen ist gelaufen.',
    race: 'Stefan gleitet im Schwanenboot ans Zielufer, eine Hand am Lenker, eine am Kaffeebecher. „Treten ist auch Kieser“, sagt er. Die Rüther dürfen sein Boot zurück zum Steg ziehen.',
  },
  legend: {
    o: { ...BOJE, name: 'Boje', say: 'Angeschlagen. Weiter!' },
    a: { art: A('q-algen'), name: 'Algenteppich', n: 0, zone: { r: 1.3, hold: 1800, cd: 5000, text: 'Algen!', color: '#5c9a45' } },
    f: { art: A('q-fontaene'), name: 'Fontäne', n: 0, zone: { r: 2.4, a: 4500, b: 2500, hold: 2500, cd: 3000, text: 'Volle Fontäne!', color: '#3F8EF5' } },
    z: { art: A('q-zielflagge'), name: 'Zielflagge', n: 0, tall: true },
    // Fundstücke (zählen nicht zum Ziel)
    p: { art: 'q-zettel', name: 'Flaschenpost', ms: 1500, quiet: true, done: 'Entkorkt.', say: '„Wer das liest, schuldet dem Kollektiv einen Kaffee. Mit Butter. S.“' },
    e: { art: A('q-entenhaus'), name: 'Entenhaus', ms: 1500, quiet: true, done: 'Angeklopft.', say: 'Bewohnt. Miete zahlt keiner, und trotzdem ist es das teuerste Grundstück am See.' },
  },
  layouts: [{
    id: 'see', name: 'Hengsteysee', gate: [5, 34],
    map: see()
      .put('o', [4, 6], [17, 4], [30, 10], [40, 3], [58, 4], [67, 10], [66, 26], [45, 21], [33, 28], [12, 20])
      .put('a', [25, 12], [44, 13], [60, 30], [24, 29], [6, 24]).put('f', [20, 17], [57, 15])
      .put('z', [66, 38]).put('p', [69, 2]).put('e', [3, 14])
      .rows(),
    variants: [{
      id: 'flaute', name: 'Flaute', desc: 'Spiegelglatter See. Vier Schwäne ziehen ihre Bahnen, das DLRG-Boot kreuzt um die große Insel. Stefan startet später vom Nordufer, weil er noch austrinken musste.',
      enemies: [
        { type: 'm07-stefan-boot', at: [2, 2], dir: 0, to: [64, 38], start: 22_000 },
        { type: 'm07-schwan', at: [24, 5], dir: 0, patrol: [[24, 5, 1500], [32, 4, 1500]] },
        { type: 'm07-schwan', at: [60, 7], dir: 0, patrol: [[60, 7, 1500], [68, 6, 1500]] },
        { type: 'm07-schwan', at: [42, 26], dir: 0, patrol: [[42, 26, 1500], [45, 30, 1500]] },
        { type: 'm07-schwan', at: [10, 16], dir: 0, patrol: [[10, 16, 1500], [16, 20, 1500]] },
        { type: 'm07-dlrg-boot', at: [26, 14], dir: 0, patrol: [[26, 14, 1500], [43, 14, 1500], [43, 26, 1500], [26, 26, 1500]] },
      ],
    }, {
      id: 'gegenwind', name: 'Gegenwind', desc: 'Wind aus Osten: Stefan trinkt länger aus und kommt dann vom Westufer. Zwei DLRG-Boote pendeln, eins im Norden, eins vor dem Zielufer, die Schwäne liegen vor den Bojen im Süden. Dafür treiben weniger Algen.',
      patch: [[25, 12, 'W'], [60, 30, 'W']],
      enemies: [
        { type: 'm07-stefan-boot', at: [2, 22], dir: 0, to: [64, 38], start: 30_000 },
        { type: 'm07-schwan', at: [30, 27], dir: 0, patrol: [[30, 27, 2000], [36, 29, 2000]] },
        { type: 'm07-schwan', at: [64, 28], dir: 0, patrol: [[64, 28, 2000], [68, 24, 2000]] },
        { type: 'm07-schwan', at: [10, 22], dir: 0, patrol: [[10, 22, 2000], [12, 17, 2000]] },
        { type: 'm07-dlrg-boot', at: [26, 6], dir: 0, patrol: [[26, 6, 1500], [43, 5, 1500]] },
        { type: 'm07-dlrg-boot', at: [44, 34], dir: 0, patrol: [[44, 34, 1500], [60, 35, 1500]] },
      ],
    }],
  }],
};
