// 10.7. „Nicht nass werden“ (73×51, Viktor solo): trocken vom Hauptbahnhof quer durch die Innenstadt zum PC Sale.
// Nass-Leiste (meter): Banden an den Kreuzungen und Rasensprenger im Volkspark spritzen im Takt (Zonen); wer in ihrem Umkreis steht,
// wird nass, voll = gescheitert. Die Banden stehen im Schachbrett an jeder zweiten Kreuzung: Kein Weg kommt ohne mehrere aus, aber
// jeder wählt seine eigenen. Dazu Kinder auf Streife und zwei Verfolger (stalks): drei Treffer, und es geht zurück zum letzten
// Unterstand (Speicherpunkt). Abkürzungen: quer durch den Volkspark (Sprenger), über den Markt oder den Schulhof (Kinder).
import { plan, A, BASIS } from './bau.js';

const SPALTEN = [[1, 6], [10, 19], [23, 32], [36, 45], [49, 58], [62, 71]], ZEILEN = [[1, 8], [12, 19], [23, 30], [34, 41], [45, 49]];
const KX = [8, 21, 34, 47, 60], KY = [43, 32, 21, 10];   // Mitten der Kreuzungen, von links und von unten gezählt
function stadt() {
  const S = plan(73, 51).room(1, 1, 71, 49, '.');
  for (const [x0, x1] of SPALTEN) for (const [y0, y1] of ZEILEN) S.block(x0, y0, x1, y1);
  return S
    .room(1, 9, 71, 9, ':').room(1, 11, 71, 11, ':').room(1, 31, 71, 31, ':').room(1, 33, 71, 33, ':')   // Gehwege an den Fahrstraßen
    .room(1, 10, 71, 10, '_').room(1, 32, 71, 32, '_').room(21, 1, 21, 49, '_').room(47, 1, 47, 49, '_') // Fahrbahnen
    .room(1, 45, 6, 49, ':').room(2, 46, 4, 48, 'P')                                                     // Bahnhofsvorplatz
    .room(63, 4, 70, 8, ':').room(65, 5, 68, 6, 'Z')                                                     // Hof vor dem PC Sale
    .room(23, 12, 32, 19, ',').put('T', [24, 13], [31, 13], [27, 15], [24, 18], [31, 18], [28, 12])      // Volkspark
    .room(36, 23, 45, 30).put('~', [37, 24], [39, 24], [42, 24], [44, 24], [37, 29], [44, 29], [41, 28]) // Marktplatz mit Ständen
    .room(10, 34, 19, 41).put('~', [11, 35], [18, 40], [12, 40], [17, 35]).put('T', [10, 38], [19, 37])  // Schulhof
    .put('~', [12, 10], [13, 10], [26, 10], [27, 10], [40, 10], [41, 10], [53, 10], [54, 10], [14, 32], [15, 32], [28, 32], [29, 32], [52, 32], [53, 32], [66, 32], [67, 32]) // parkende Autos
    .put('~', [20, 15], [22, 26], [46, 27], [48, 15], [7, 26], [35, 14], [9, 16], [33, 38], [61, 15], [59, 38], [22, 37], [46, 38], [7, 38], [61, 27]); // Stände am Straßenrand
}
// Die Banden: zehn Stück, Legenden-Zeichen 0 bis 9, jede mit eigenem Takt. Variante „mittag“: Kreuzungen mit ungerader Summe aus Spalte
// und Zeile; Variante „ferien“: die anderen zehn (alle sind eine Kreuzung weitergezogen).
const KREUZ = gerade => KX.flatMap((x, i) => KY.map((y, j) => [x, y, (i + j) % 2])).filter(k => !k[2] === gerade).map(([x, y]) => [x, y]);
export const MITTAG = KREUZ(false), FERIEN = KREUZ(true);
const strasse = (x, y) => (x === 21 || x === 47 || y === 10 || y === 32 ? '_' : '.');   // was unter einer Bande liegt
const bande = k => ({ art: A('q-bande'), name: 'Wasserpistolen-Bande', n: 0, tall: true, zone: { r: 2.4, a: 4000, b: 3500, offset: (k * 2900) % 7500, meter: 0.5, color: '#3F8EF5' } });
const sprenger = offset => ({ art: A('q-sprenger'), name: 'Rasensprenger', n: 0, zone: { r: 1.8, a: 3500, b: 2500, offset, meter: 0.4, color: '#3F8EF5' } });

export const nass = {
  ...BASIS, id: 'm07-nass', name: 'Nicht nass werden', place: 'Hagen, Innenstadt', theme: 'm07-stadt', solo: 'viktor', strikes: 3,
  meter: { label: 'Nass', decay: 0.012 },
  objective: { type: 'reach', label: 'Trocken zum PC Sale kommen' },
  intro: 'Ganz Hagen hat seit dem Sale eine Wasserpistole, und ganz Hagen hat dasselbe Ziel: Viktor endlich nass machen. An jeder zweiten Kreuzung wartet eine Bande, im Volkspark laufen die Rasensprenger. Viktor muss vom Hauptbahnhof quer durch die Stadt zu Michas PC Sale, dem einzigen Ort in Hagen, an dem Wasser verboten ist. Trocken, versteht sich. Aus Prinzip.',
  hint: 'Oben läuft die Nass-Leiste: Voll heißt geduscht, also gescheitert. Sie trocknet nur langsam. Die Banden pumpen vier Sekunden und spritzen dann dreieinhalb: durch den blauen Kreis nur, solange gepumpt wird. Kinder auf Streife stellen Viktor und halten ihn fest, nach einer Weile kommen ihm zwei vom Bahnhof hinterher. Drei Treffer, und er rettet sich zurück zum letzten Unterstand: Jede Bushaltestelle merkt sich den Weg. Der Eiswagen am Markt lockt alle Kinder in Hörweite an.',
  texts: {
    success: 'Viktor steht im PC Sale, staubtrocken, zwischen Rohlingen und Wasserpistolen-Restposten. „Statistisch gesehen“, sagt er, „war das unvermeidlich.“ Micha macht vorsichtshalber ein Fenster auf.',
    fail: 'Viktor tropft. Er will darüber diskutieren.',
    meter: 'Klatschnass. Ganz Hagen jubelt, eine Bande macht ein Erinnerungsfoto. Viktor erklärt, das zähle nicht als Duschen, weil keine Seife im Spiel war.',
    thrown: 'Volle Ladung. Viktor rettet sich zurück unter das Dach.',
  },
  legend: {
    u: { art: A('q-haltestelle'), name: 'Bushaltestelle', ms: 1200, quiet: true, cp: true, n: 99, cd: 5000, tall: true, done: 'Hier ist es trocken.', say: 'Überdacht. Der Bus kommt nie, aber das Dach ist ehrlich.' },
    ...Object.fromEntries(MITTAG.map((_, k) => [String(k), bande(k)])),
    s: sprenger(0), t: sprenger(4500), v: sprenger(1500), w: sprenger(2500), x: sprenger(3000),
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    e: { art: A('q-eiswagen'), name: 'Eiswagen', ms: 1500, quiet: true, n: 99, cd: 30_000, tall: true, fuse: { ms: 3000, r: 13, text: 'BIMMELIMM! EIS!' }, done: 'Gleich bimmelt er.', say: 'Eis für alle. Auf wessen Rechnung, wird ausdiskutiert.' },
    f: { art: A('q-brunnen'), name: 'Trinkbrunnen auf dem Schulhof', ms: 2000, quiet: true, done: 'Abstand gehalten.', say: 'Ein Brunnen. Öffentliches Duschen, mitten in der Stadt. Und keiner sagt was.' },
    d: { art: 'q-aushang', name: 'Schaufenster der Drogerie', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Duschgel, drei zum Preis von zwei. Ich nehm null zum Preis von null. Bestes Angebot.' },
  },
  layouts: [{
    id: 'innenstadt', name: 'Innenstadt', gate: [8, 47],
    map: MITTAG.reduce((S, [x, y], k) => S.put(String(k), [x, y]), stadt())
      .put('s', [26, 13]).put('x', [30, 14]).put('v', [24, 16]).put('t', [27, 17]).put('w', [31, 16])
      .put('u', [14, 42], [27, 31], [40, 20], [59, 26]).put('e', [41, 31])
      .put('f', [14, 37]).put('d', [53, 20])
      .rows(),
    variants: [{
      id: 'mittag', name: 'Mittagshitze', desc: 'Zehn Banden an zehn Kreuzungen, die letzte gleich vor dem PC Sale. Im Volkspark drehen fünf Rasensprenger. Auf den Straßen, dem Markt und dem Schulhof laufen einzelne Kinder Streife, und nach einer halben Minute nehmen zwei vom Bahnhof die Verfolgung auf.',
      enemies: [
        { type: 'm07-kid', at: [8, 13], dir: 90, patrol: [[8, 13, 1500], [8, 18, 1500]] },
        { type: 'm07-kid', at: [24, 10], dir: 0, patrol: [[24, 10, 1500], [44, 10, 1500]] },
        { type: 'm07-kid', at: [34, 24], dir: 90, patrol: [[34, 24, 1500], [34, 30, 1500]] },
        { type: 'm07-kid', at: [38, 26], dir: 0, patrol: [[38, 26, 2000], [43, 26, 2000], [43, 29, 1000], [38, 29, 1000]] },
        { type: 'm07-kid', at: [50, 21], dir: 0, patrol: [[50, 21, 2000], [57, 21, 2000]] },
        { type: 'm07-kid', at: [12, 36], dir: 0, patrol: [[12, 36, 2000], [17, 36, 2000], [17, 39, 1000], [12, 39, 1000]] },
        { type: 'm07-kid', at: [60, 35], dir: 90, patrol: [[60, 35, 1500], [60, 41, 1500]] },
        { type: 'm07-kid', at: [49, 43], dir: 0, patrol: [[49, 43, 1500], [57, 43, 1500]] },
        { type: 'm07-kid', at: [3, 44], dir: 0, stalks: true, start: 30_000, lines: { talk: ['Wir sind vom Bahnhof hinter dir her! Volltreffer!'] } },
        { type: 'm07-kid', at: [5, 44], dir: 0, stalks: true, start: 55_000 },
      ],
    }, {
      id: 'ferien', name: 'Erster Ferientag', desc: 'Schulfrei: Alle Banden sind eine Kreuzung weitergezogen, die erste steht gleich am Bahnhof, dafür ist die Kreuzung vor dem PC Sale frei. Im Volkspark laufen nur noch drei Rasensprenger. Die Verfolger kommen früher.',
      patch: [...MITTAG.map(([x, y]) => [x, y, strasse(x, y)]), ...FERIEN.map(([x, y], k) => [x, y, String(k)]), [30, 14, ','], [27, 17, ',']],
      enemies: [
        { type: 'm07-kid', at: [8, 24], dir: 90, patrol: [[8, 24, 1500], [8, 30, 1500]] },
        { type: 'm07-kid', at: [10, 32], dir: 0, patrol: [[10, 32, 1500], [19, 32, 1500]] },
        { type: 'm07-kid', at: [34, 2], dir: 90, patrol: [[34, 2, 1500], [34, 7, 1500]] },
        { type: 'm07-kid', at: [38, 21], dir: 0, patrol: [[38, 21, 2000], [45, 21, 2000]] },
        { type: 'm07-kid', at: [63, 10], dir: 0, patrol: [[63, 10, 2000], [70, 10, 2000]] },
        { type: 'm07-kid', at: [23, 43], dir: 0, patrol: [[23, 43, 1500], [32, 43, 1500]] },
        { type: 'm07-kid', at: [60, 13], dir: 90, patrol: [[60, 13, 1500], [60, 19, 1500]] },
        { type: 'm07-kid', at: [12, 36], dir: 0, patrol: [[12, 36, 2000], [17, 36, 2000], [17, 39, 1000], [12, 39, 1000]] },
        { type: 'm07-kid', at: [3, 44], dir: 0, stalks: true, start: 20_000, lines: { talk: ['Ferien! Wir haben den ganzen Tag Zeit für dich!'] } },
        { type: 'm07-kid', at: [5, 44], dir: 0, stalks: true, start: 45_000 },
      ],
    }],
  }],
};
