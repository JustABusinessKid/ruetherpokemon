// 10.7. „Nicht nass werden“ (73×51, Viktor solo): trocken vom Hauptbahnhof quer durch die Innenstadt zum PC Sale.
// Nass-Leiste (meter): Banden an den Kreuzungen und Rasensprenger im Volkspark spritzen im Takt (Zonen); wer in ihrem Umkreis steht,
// wird nass, voll = gescheitert. Die Banden stehen im Schachbrett an jeder zweiten Kreuzung: Kein Weg kommt ohne mehrere aus, aber
// jeder wählt seine eigenen. Dazu Kinder auf Streife und ein Verfolger (stalks): Ein Treffer hält kurz auf und macht etwas nass.
// Unter jeder Bushaltestelle trocknet Viktor ganz ab, die Führung geht deshalb von Dach zu Dach und sagt an jeder Bande, wann er durchkann.
import { fuehrung } from '../../../quest/schritte.js';
import { plan, A, BASIS, stellen } from './bau.js';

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
const bande = k => ({ art: A('q-bande'), name: 'Wasserpistolen-Bande', n: 0, tall: true, zone: { r: 2.4, a: 5000, b: 3000, offset: (k * 2900) % 8000, meter: 0.35, color: '#3F8EF5' } });
const sprenger = offset => ({ art: A('q-sprenger'), name: 'Rasensprenger', n: 0, zone: { r: 1.8, a: 3500, b: 2500, offset, meter: 0.25, color: '#3F8EF5' } });

// Welcher Kreis liegt auf den nächsten Metern der Spur? { o, Z, weg = Felder, bis Viktor hindurch ist, drin }
const TEMPO = 2.6;
export function voraus(st) {
  const u = st.units[0], P = [u, ...st.regie.spur.map(p => ({ x: p.x + 0.5, y: p.y + 0.5 }))], kreise = st.objs.filter(o => st.legend[o.ch]?.zone?.meter);
  let weg = 0, t = null;
  for (let i = 1; i < P.length && weg < 11; i++) for (let l = Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y), d = 0; d < l; d += 0.5, weg += 0.5) {
    const x = P[i - 1].x + (P[i].x - P[i - 1].x) * d / l, y = P[i - 1].y + (P[i].y - P[i - 1].y) * d / l;
    const o = (t ? [t.o] : weg < 5 ? kreise : []).find(k => Math.hypot(k.x + 0.5 - x, k.y + 0.5 - y) <= st.legend[k.ch].zone.r + 0.2);
    if (o) t = { o, Z: st.legend[o.ch].zone, weg: weg + 0.5, drin: t ? t.drin : weg === 0 }; else if (t) return t;
  }
  return t;
}
function strecke(st, ziel) {
  const v = voraus(st);
  if (!v) return ziel;
  const ph = (st.time + v.Z.offset) % (v.Z.a + v.Z.b), was = /\d/.test(v.o.ch) ? 'die Bande' : 'der Sprenger';
  if (v.drin) return ph < v.Z.a ? 'Schnell durch, gleich spritzt es' : 'Raus hier: Viktor wird nass';
  return ph < v.Z.a && v.Z.a - ph > v.weg / TEMPO * 1000 ? `Jetzt durch: ${was} pumpt` : `Vor dem Kreis warten: ${was} spritzt`;
}
const DACH = { 14: 'am Schulhof', 27: 'am Volkspark', 40: 'am Markt', 59: 'an der Drogerie' };
const daecher = st => stellen(st, 'u').filter(o => !o.count && o.x > st.units[0].x - 5);   // wer schon weiter ist, muss nicht zurück

export const nass = {
  ...BASIS, id: 'm07-nass', name: 'Nicht nass werden', place: 'Hagen, Innenstadt', theme: 'm07-stadt', solo: 'viktor',
  meter: { label: 'Nass', decay: 0.02 },
  objective: { type: 'reach', label: 'Trocken zum PC Sale kommen' },
  regie: fuehrung({
    schritte: [
      { ziele: daecher, fertig: st => !daecher(st).length, text: (st, z) => strecke(st, `Abtrocknen: Haltestelle ${DACH[z?.x] || 'suchen'}`) },
      { ziele: () => [{ x: 66, y: 6, art: 'q-pc' }], fertig: () => false, text: st => strecke(st, 'Ins Trockene: PC Sale, oben rechts') },
    ],
    mit: {
      start(st) { st.regie = { kreise: new Set(stellen(st, '0123456789stvwx').flatMap(o => { const l = [], r = st.legend[o.ch].zone.r; for (let y = o.y - 3; y <= o.y + 3; y++) for (let x = o.x - 3; x <= o.x + 3; x++) if (Math.hypot(x - o.x, y - o.y) <= r) l.push(y * st.w + x); return l; })) }; },
      fertig(st, u, o) { if (o.ch === 'u') st.meter = 0; },                                              // unter dem Dach trocknet er ab
      gestellt(st) { st.meter = Math.max(st.meter, Math.min(0.9, st.meter + 0.15)); },                     // ein Treffer allein lässt nie scheitern
    },
  }),
  intro: 'Ganz Hagen hat eine Wasserpistole, und ganz Hagen hat dasselbe Ziel: Viktor endlich nass machen. Er muss vom Bahnhof zu Michas PC Sale, dem einzigen Ort in Hagen, an dem Wasser verboten ist.',
  hint: 'Lauf von Haltestelle zu Haltestelle, dort trocknet Viktor ab. Ist die Leiste „Nass“ voll, hat er geduscht.',
  tipps: [
    { id: 'bande', sagt: 'Eine Bande. Lauf bis an den blauen Kreis und warte, bis sie wieder pumpt. Dann durch, oben steht, wann.', wann: { wenn: st => voraus(st)?.o } },
    { id: 'nass', sagt: 'Viktor wird nass. Raus aus dem Kreis! Unter dem Dach einer Haltestelle trocknet er ganz ab.', wann: { leiste: 0.12 } },
    { id: 'kind', sagt: 'Volltreffer. Kinder halten Viktor kurz fest und machen ihn etwas nass. Ihre Blickkegel kann man umgehen.', wann: { erwischt: 1 } },
    { id: 'eis', sagt: 'Der Eiswagen lockt alle Kinder in Hörweite an. Antippen, und sie laufen zu ihm statt zu Viktor.', wann: { nah: 'e', r: 5 } },
  ],
  texts: {
    success: 'Viktor steht im PC Sale, staubtrocken, zwischen Rohlingen und Wasserpistolen-Restposten. „Statistisch gesehen“, sagt er, „war das unvermeidlich.“ Micha macht vorsichtshalber ein Fenster auf.',
    fail: 'Viktor tropft. Er will darüber diskutieren.',
    meter: 'Klatschnass. Ganz Hagen jubelt, eine Bande macht ein Erinnerungsfoto. Viktor erklärt, das zähle nicht als Duschen, weil keine Seife im Spiel war.',
  },
  legend: {
    u: { art: A('q-haltestelle'), name: 'Bushaltestelle', ms: 1200, quiet: true, n: 99, cd: 5000, tall: true, done: 'Hier ist es trocken.', say: 'Überdacht. Der Bus kommt nie, aber das Dach ist ehrlich.' },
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
      id: 'mittag', name: 'Mittagshitze', desc: 'Zehn Banden an zehn Kreuzungen, die letzte gleich vor dem PC Sale. Im Volkspark drehen fünf Rasensprenger. Auf den Straßen, dem Markt und dem Schulhof laufen einzelne Kinder Streife, und nach einer Weile nimmt einer vom Bahnhof die Verfolgung auf.',
      enemies: [
        { type: 'm07-kid', at: [8, 13], dir: 90, patrol: [[8, 13, 1500], [8, 18, 1500]] },
        { type: 'm07-kid', at: [24, 10], dir: 0, patrol: [[24, 10, 1500], [44, 10, 1500]] },
        { type: 'm07-kid', at: [34, 24], dir: 90, patrol: [[34, 24, 1500], [34, 30, 1500]] },
        { type: 'm07-kid', at: [38, 26], dir: 0, patrol: [[38, 26, 2000], [43, 26, 2000], [43, 29, 1000], [38, 29, 1000]] },
        { type: 'm07-kid', at: [50, 21], dir: 0, patrol: [[50, 21, 2000], [57, 21, 2000]] },
        { type: 'm07-kid', at: [12, 36], dir: 0, patrol: [[12, 36, 2000], [17, 36, 2000], [17, 39, 1000], [12, 39, 1000]] },
        { type: 'm07-kid', at: [60, 35], dir: 90, patrol: [[60, 35, 1500], [60, 41, 1500]] },
        { type: 'm07-kid', at: [49, 43], dir: 0, patrol: [[49, 43, 1500], [57, 43, 1500]] },
        { type: 'm07-kid', at: [3, 44], dir: 0, stalks: true, start: 45_000, lines: { talk: ['Wir sind vom Bahnhof hinter dir her! Volltreffer!'] } },
      ],
    }, {
      id: 'ferien', name: 'Erster Ferientag', desc: 'Schulfrei: Alle Banden sind eine Kreuzung weitergezogen, die erste steht gleich am Bahnhof, dafür ist die Kreuzung vor dem PC Sale frei. Im Volkspark laufen nur noch drei Rasensprenger. Der Verfolger kommt früher.',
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
        { type: 'm07-kid', at: [3, 44], dir: 0, stalks: true, start: 40_000, lines: { talk: ['Ferien! Wir haben den ganzen Tag Zeit für dich!'] } },
      ],
    }],
  }],
};
