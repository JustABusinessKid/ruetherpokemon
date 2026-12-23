// Rüther GO × Wall Street, Kapitel 1 „Anreise“ (ab 7.1.2027): Landeplatz Dach (bis 3 Rüther) und Fifth Avenue (Ramona solo).
// Datenform: docs/superpowers/specs/2026-12-10-v18-missions-authoring.md. Je Mission zwei Karten mit je zwei Varianten, gespiegelt möglich.
import { plan } from './karte.js';
import { tragen, genug } from './fuehrung.js';
import { fuehrung } from '../../../quest/schritte.js';

const A = 'jahr/m01-wallstreet/a/';

// ---------- Landeplatz Dach ----------
// Kette: Plane aus dem Technikraum holen (w) → an einer der drei Ösen (o) rund um die Haunebu festzurren. Jeder trägt eine Plane.
// Hildegard ruft zum Essen und hält auf; nach dem zweiten Mal hat sie genug und lässt alle in Ruhe (genug). Zurückgeworfen wird niemand.
const dachOst = plan(40, 26)
  .room(1, 1, 38, 24)
  .block(1, 1, 8, 6).room(2, 2, 7, 5).put('D', [8, 4], [5, 6])              // Treppenhaus
  .block(28, 16, 38, 24).room(29, 17, 37, 23).put('D', [28, 20], [33, 16])  // Technikraum
  .block(18, 2, 23, 5)                                                      // Aufzugsmaschinenraum
  .room(27, 4, 35, 8, 'W')                                                  // Pool
  .room(13, 11, 15, 13, 'P')
  .put('o', [11, 12], [17, 12], [14, 15]).put('w', [37, 20]).put('f', [20, 6]).put('t', [37, 2]).put('m', [26, 10])
  .put('~', [12, 8], [13, 8], [16, 8], [17, 8], [20, 12], [21, 12], [20, 13], [24, 15], [25, 15], [21, 18], [22, 18], [26, 22], [26, 23],
    [31, 13], [32, 13], [35, 13], [9, 16], [10, 16], [6, 19], [7, 19], [15, 20], [16, 20], [10, 9], [24, 7], [24, 8], [31, 20], [32, 20], [34, 22])
  .put('T', [4, 10], [3, 22], [19, 23], [37, 11], [23, 10])
  .rows();
const dachWest = plan(38, 28)
  .room(1, 1, 36, 26)
  .block(27, 1, 36, 7).room(28, 2, 35, 6).put('D', [27, 4], [31, 7])        // Treppenhaus
  .block(1, 19, 10, 26).room(2, 20, 9, 25).put('D', [10, 22], [5, 19])      // Technikraum
  .block(14, 10, 22, 16).room(15, 11, 21, 15).put('D', [18, 10], [18, 16], [14, 13], [22, 13]) // Dachbar
  .room(3, 3, 5, 5, 'P')
  .put('o', [7, 4], [4, 7], [8, 8]).put('w', [2, 23]).put('f', [21, 15]).put('t', [35, 25]).put('m', [15, 11])
  .put('~', [2, 9], [3, 9], [10, 3], [10, 4], [12, 7], [13, 7], [6, 11], [7, 11], [3, 13], [4, 13], [10, 14], [10, 15], [7, 16], [8, 16], [12, 19], [13, 19],
    [17, 5], [18, 5], [23, 4], [24, 8], [25, 8], [25, 12], [26, 12], [24, 18], [25, 18], [16, 21], [17, 21], [29, 14], [30, 14], [32, 20], [33, 20], [20, 24], [21, 24], [17, 13], [19, 13])
  .put('T', [1, 9], [13, 2], [34, 10], [28, 24], [12, 25])
  .rows();

const HILDE_ESSEN = { talks: 7000, lines: { talk: ['Junge, komm mal her! Es gibt Essen.', 'Um sechs wird gegessen. Auch in New York.', 'Du kommst jetzt mit runter. Die Suppe wird kalt.', 'Auf dem Dach rumturnen, aber keinen Hunger haben!'], sus: ['Junge? Bist du das da oben?'], calm: ['Ich halte es warm. Aber nicht ewig.'] } };
export const dach = {
  id: 'm01-dach', name: 'Landeplatz Dach', place: 'Hoteldach, Midtown Manhattan', theme: 'm01-dach', timeMs: null, nofight: true, finish: 'goal', padArt: 'q-saucer',
  objective: { type: 'do', label: 'Haunebu mit 3 Planen tarnen', art: `${A}q-plane` },
  intro: 'Die Haunebu steht auf dem Hoteldach, und das Hotel weiß nichts davon. Mit drei Planen drüber geht sie als Klimaanlage durch. Als sehr runde Klimaanlage.',
  hint: 'Holt Planen aus dem Technikraum und zurrt sie an den drei Ösen rund um die Haunebu fest.',
  tipps: [
    { id: 'plane', sagt: 'Jeder trägt eine Plane. Unten auf „Alle“ tippen, dann kommen alle mit.', wann: { ab: 1500 } },
    { id: 'security', sagt: 'Wer im Lichtkegel steht, wird festgequatscht. Das kostet ein paar Sekunden, sonst nichts.', wann: { gegner: ['m01-security', 'm01-page'], r: 9 } },
    { id: 'lueftung', sagt: 'Die Lüftung scheppert, wenn man sie anwirft. Das lockt die Security hin.', wann: { nah: 'f' } },
    { id: 'hildegard', sagt: 'Hildegard ruft zum Essen. Nach dem zweiten Nachschlag lässt sie euch in Ruhe.', wann: { gegner: 'hildegard' } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [{ sache: 'plane', q: 'w', z: 'o' }], holen: 'Plane holen: Technikraum', bringen: 'Plane festzurren: Öse an der Haunebu' })],
    mit: genug({ hildegard: { n: 2, msg: 'Hildegard hat aufgegeben. Sie stellt euch die Suppe warm.' } }),
  }),
  texts: {
    success: 'Drei Planen, kein Stück Haunebu mehr zu sehen. Der Hausmeister notiert: „Neue Klimaanlage auf dem Dach. Sehr rund. Brummt nicht.“ Viktor schaut über die Brüstung Richtung Süden. Da unten ist die Börse.',
    fail: 'Die Haunebu steht unverhüllt auf dem Dach. Die ersten Hubschrauber kreisen schon.',
  },
  things: { plane: { art: `${A}q-plane`, label: 'Plane', slow: 0.8 } },
  legend: {
    w: { art: `${A}q-plane`, name: 'Planenlager', ms: 2500, quiet: true, gives: 'plane', say: 'Tarnfarbe Grau. Wie das Wetter.' },
    o: { art: `${A}q-oese`, name: 'Öse am Dachrand', ms: 3500, quiet: true, needs: 'plane', goal: true, done: 'Festgezurrt!', say: 'Doppelter Knoten. Hält bis zum 31.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    f: { art: `${A}q-lueftung`, name: 'Lüftung', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'RRRRUMMS! KLAPPER!' }, done: 'Gleich läuft sie an.', say: 'Stufe 3. Das hört man bis New Jersey.' },
    t: { art: `${A}q-teleskop`, name: 'Münzfernrohr', ms: 2000, quiet: true, done: 'Durchgeschaut.', say: 'Da hinten ist die Börse. Viktor stand schon mal davor. Hat er erwähnt.' },
    m: { art: 'q-zettel', name: 'Karte der Dachbar', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Leitungswasser: neun Dollar. Hildegard hat Stullen dabei.' },
  },
  lines: { hildegard: HILDE_ESSEN.lines },
  layouts: [{
    id: 'ost', name: 'Dach, Ostflügel', gate: [5, 3], map: dachOst,
    variants: [{
      id: 'essen', name: 'Essenszeit', desc: 'Am Pool dreht die Security ihre Runde, vor dem Technikraum steht ein Posten. Nach einer halben Minute kommt Hildegard die Treppe hoch und läuft jedem nach, den sie findet.',
      enemies: [
        { type: 'm01-security', at: [25, 3], dir: 0, patrol: [[25, 3, 1500], [37, 3, 1500], [37, 10, 1500], [25, 10, 1500]] },
        { type: 'm01-security', at: [3, 23], dir: 0, patrol: [[3, 23, 2500], [26, 20, 2500]] },
        { type: 'm01-security', at: [25, 18], dir: 0, look: [0, 90, 180] },
        { type: 'hildegard', at: [4, 3], dir: 0, stalks: true, start: 30_000, talks: HILDE_ESSEN.talks },
      ],
    }, {
      id: 'nacht', name: 'Nachtschicht', desc: 'Es ist dunkel, alle sehen nur halb so weit. Dafür sind drei Wachleute unterwegs, und Hildegard steht an der Treppenhaustür und ruft.',
      over: { dark: true },
      enemies: [
        { type: 'm01-security', at: [25, 10], dir: 0, patrol: [[25, 10, 1500], [37, 10, 1500], [37, 14, 1500], [25, 14, 1500]] },
        { type: 'm01-security', at: [3, 23], dir: 0, patrol: [[3, 23, 2000], [18, 22, 2000], [18, 17, 2000], [4, 15, 2000]] },
        { type: 'm01-security', at: [27, 21], dir: 180, look: [180, 270] },
        { type: 'hildegard', at: [9, 5], dir: 0, look: [0, 45, 90], talks: HILDE_ESSEN.talks },
      ],
    }],
  }, {
    id: 'west', name: 'Dach, Westflügel', gate: [31, 4], map: dachWest,
    variants: [{
      id: 'essen', name: 'Essenszeit', desc: 'Um die Dachbar läuft die Security, am Technikraum steht ein Posten. Nach einer halben Minute kommt Hildegard die Treppe hoch und läuft jedem nach, den sie findet.',
      enemies: [
        { type: 'm01-security', at: [12, 9], dir: 0, patrol: [[12, 9, 1500], [24, 9, 1500], [24, 17, 1500], [12, 17, 1500]] },
        { type: 'm01-security', at: [2, 18], dir: 270, patrol: [[2, 18, 2500], [2, 12, 2500]] },
        { type: 'm01-security', at: [30, 22], dir: 180, patrol: [[30, 22, 2000], [14, 23, 2000]] },
        { type: 'm01-security', at: [8, 18], dir: 180, look: [180, 270, 0] },
        { type: 'hildegard', at: [31, 4], dir: 180, stalks: true, start: 30_000, talks: HILDE_ESSEN.talks },
      ],
    }, {
      id: 'nacht', name: 'Nachtschicht', desc: 'Es ist dunkel, alle sehen nur halb so weit. Ein Wachmann geht den Westrand ab, zwei laufen im Norden und im Süden, einer steht am Technikraum. Hildegard ruft von der Dachbar aus.',
      over: { dark: true },
      enemies: [
        { type: 'm01-security', at: [2, 9], dir: 90, patrol: [[2, 9, 1500], [2, 17, 1500], [11, 17, 1500], [11, 9, 1500]] },
        { type: 'm01-security', at: [12, 23], dir: 0, patrol: [[12, 23, 2000], [26, 22, 2000]] },
        { type: 'm01-security', at: [7, 18], dir: 180, look: [180, 270, 0] },
        { type: 'm01-security', at: [25, 5], dir: 180, patrol: [[25, 5, 2500], [14, 4, 2500]] },
        { type: 'hildegard', at: [13, 13], dir: 180, look: [180, 225, 135], talks: HILDE_ESSEN.talks },
      ],
    }],
  }],
};

// ---------- Fifth Avenue ----------
// Ramona allein: 5 Tüten aus 6 Läden (je Laden eine) zum Hoteleingang (P) tragen. Detektive halten jeden auf. Christian beachtet Ramona nur
// mit Tüte: Dann sperrt er die Karte (Tüte zurück in den Laden, 400 Sats Rückbuchung). summary.cost > 0 heißt also: Karte wurde gesperrt.
const TUETE = { art: `${A}q-kasse`, ms: 3500, quiet: true, gives: 'tuete', n: 1, done: 'Eingepackt!' };
const SHOPS = {
  j: { ...TUETE, name: 'Juwelier', say: 'Die Kette. Und die andere Kette. Unlimited Credits.' },
  h: { ...TUETE, name: 'Handtaschen', say: 'Reduziert? Dann nehm ich zwei. Alles muss raus.' },
  s: { ...TUETE, name: 'Schuhe', say: 'Größe egal. Die Tüte zählt.' },
  m: { ...TUETE, name: 'Bonbonladen', say: 'M&Ms in 22 Farben. Keine einzige abgelaufen. Ich nehm sie trotzdem.' },
  p: { ...TUETE, name: 'Parfümerie', say: 'Für Viktor. Die große Flasche. Nein, die ganz große.' },
  e: { ...TUETE, name: 'Elektronik', say: 'PS3 führen die seit 2013 nicht mehr. Dann halt das Teuerste.' },
};
const avenue = plan(46, 24)
  .room(1, 9, 44, 14)                                                       // Fifth Avenue
  .room(6, 3, 13, 7).room(16, 3, 23, 7).room(26, 3, 33, 7).room(36, 3, 43, 7) // Läden Nordseite
  .put('D', [9, 8], [19, 8], [29, 8], [39, 8])
  .room(4, 1, 44, 1).room(4, 2, 4, 8).room(44, 2, 44, 8)                     // Lieferantengasse hinter den Läden
  .put('D', [12, 2], [22, 2], [32, 2], [42, 2])
  .room(8, 16, 17, 21).room(21, 16, 30, 21).room(34, 16, 43, 21)             // Läden Südseite
  .put('D', [12, 15], [25, 15], [38, 15])
  .room(1, 10, 3, 12, 'P')
  .put('j', [6, 5]).put('h', [23, 5]).put('m', [26, 5]).put('p', [43, 5]).put('s', [17, 19]).put('e', [43, 19])
  .put('q', [20, 9]).put('w', [31, 9]).put('g', [14, 14])
  .put('~', [10, 11], [11, 11], [16, 12], [17, 12], [23, 11], [24, 11], [29, 12], [30, 12], [35, 11], [36, 11], [41, 12], [42, 12],
    [9, 5], [18, 4], [29, 4], [39, 5], [11, 18], [12, 18], [24, 19], [25, 19], [27, 17], [37, 18], [38, 18], [23, 17], [36, 20])
  .put('T', [7, 9], [14, 9], [26, 14], [33, 14], [40, 9], [20, 14])
  .rows();
const kaufhaus = plan(40, 26)
  .room(1, 1, 18, 24).room(21, 1, 38, 24)                                    // Erdgeschoss, Obergeschoss
  .room(19, 5, 20, 6).room(19, 19, 20, 20)                                   // zwei Rolltreppen
  .room(1, 11, 3, 13, 'P')
  .block(6, 4, 7, 9).block(11, 4, 12, 9).block(6, 16, 7, 21).block(11, 16, 12, 21).block(15, 10, 16, 15) // Regale Erdgeschoss
  .block(25, 4, 26, 9).block(30, 4, 31, 9).block(25, 16, 26, 21).block(30, 16, 31, 21).block(22, 11, 23, 14).block(34, 10, 35, 15) // Regale Obergeschoss
  .put('j', [9, 1]).put('s', [9, 24]).put('m', [18, 12]).put('h', [28, 1]).put('p', [28, 24]).put('e', [38, 12])
  .put('q', [14, 1]).put('w', [21, 12]).put('g', [3, 23])
  .put('~', [9, 6], [9, 7], [9, 18], [9, 19], [13, 12], [13, 13], [4, 7], [4, 18], [16, 3], [16, 22], [28, 6], [28, 7], [28, 18], [28, 19],
    [32, 12], [32, 13], [36, 4], [36, 21], [23, 8], [23, 17], [33, 2], [33, 23])
  .put('T', [5, 1], [5, 24], [24, 1], [24, 24], [37, 1], [37, 24])
  .rows();

const CHRISTIAN_KARTE = {
  sus: ['Ramona? Was hast du da in der Hand?'],
  take: ['Das Konto ist für Bitcoin. Karte gesperrt, Tüte zurück.', 'Schuhe? Dafür gäbe es 0,0004 Bitcoin. Karte gesperrt.', 'Unlimited Credits heißt nicht Unlimited Ramona. Gesperrt.'],
  talk: ['Das Konto ist für Bitcoin.', 'Jede Tüte ist ein Bitcoin weniger. Ungefähr.'], calm: ['Ich ruf die Hotline an. Die sperren auch vorsorglich.'],
};
const KARTE = { confiscate: true, cost: 400, talks: 7000 };
export const fifth = {
  id: 'm01-fifth', name: 'Fifth Avenue', place: 'Fifth Avenue, Manhattan', theme: 'm01-avenue', solo: 'ramona', timeMs: 390_000, nofight: true, finish: 'goal',
  objective: { type: 'bring', thing: 'tuete', n: 5, label: '5 Tüten ins Hotel bringen', art: `${A}q-tuete` },
  intro: 'Ramona hat Unlimited Credits und einen freien Nachmittag. In jedem Laden wartet eine Tüte. Christian hat die Kontoauszüge gefunden und telefoniert schon mit der Bank.',
  hint: 'Trag fünf Tüten ins Hotel, immer eine auf einmal, bevor die Läden schließen.',
  tipps: [
    { id: 'laeden', sagt: 'Sechs Läden, jeder hat eine Tüte, fünf reichen. Die Reihenfolge ist egal.', wann: { ab: 1500 } },
    { id: 'hotel', sagt: 'Mit der Tüte zurück ins Hotel: auf den Holzboden, wo du losgelaufen bist.', wann: { hand: 'tuete' } },
    { id: 'christian', sagt: 'Christian! Sieht er die Tüte, sperrt er die Karte: 400 Sats weg, Tüte zurück im Laden. Nach dem zweiten Anruf ist sein Akku leer.', wann: { hand: 'tuete', gegner: 'christian', r: 9 } },
    { id: 'detektiv', sagt: 'Detektive wollen Kassenbons sehen. Außen um den Lichtkegel herum.', wann: { gegner: 'm01-detektiv' } },
    { id: 'sale', sagt: 'Das Sale-Schild lockt alle in der Nähe an. Aufstellen und weg.', wann: { nah: 'q' } },
  ],
  regie: fuehrung({ schritte: [tragen({ paare: [...'jhsmpe'].map(q => ({ sache: 'tuete', q, z: 'P' })), holen: (st, o) => `Tüte holen: ${o ? st.legend[o.ch].name : 'nächster Laden'}`, bringen: 'Tüte ins Hotel: auf den Holzboden' })],
    mit: genug({ christian: { n: 2, msg: 'Christians Akku ist leer. Die Bank hat auch aufgelegt.' } }) }),
  texts: {
    success: 'Fünf Tüten stehen im Hotelzimmer, ausgepackt wird keine davon. Ramona legt sich aufs Bett: „Feierabend.“ Christian rechnet auf dem Flur aus, wie viele Bitcoin das gewesen wären. Er braucht dafür den Taschenrechner und einen Stuhl.',
    fail: 'Im Hotelzimmer stehen zu wenige Tüten.',
    cost: 'Karte gesperrt',   // Zeile im Ergebnis für die 400 Sats je Kartensperre (sonst „Upgrade gekauft“)
    time: 'Die Läden machen zu. „Feierabend!“, ruft der Verkäufer. Ramona hasst es, wenn andere das sagen.',
  },
  things: { tuete: { art: `${A}q-tuete`, label: 'Tüte', slow: 0.85 } },
  legend: {
    ...SHOPS,
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    q: { art: 'q-sign', name: 'Sale-Schild', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'SALE! PLUS 70 PROZENT RABATT!' }, done: 'Das Schild steht.', say: 'Alles muss raus! Das zieht bei mir auch immer.' },
    w: { art: `${A}q-schaufenster`, name: 'Schaufenster', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Handtasche: 4.000 Dollar. Mit Unlimited Credits sind das null.' },
    g: { art: `${A}q-hotdog`, name: 'Hot-Dog-Stand', ms: 2000, quiet: true, done: 'Probiert.', say: 'Der Mann steht hier bis Mitternacht. Ohne Feierabend. Der Arme.' },
  },
  lines: { christian: CHRISTIAN_KARTE },
  layouts: [{
    id: 'avenue', name: 'Fifth Avenue', gate: [5, 11], map: avenue, outdoor: [[1, 9, 44, 14], [4, 1, 44, 1], [4, 2, 4, 8], [44, 2, 44, 8]],
    variants: [{
      id: 'nachmittag', name: 'Nachmittag', desc: 'Christian läuft die Straße auf und ab und telefoniert mit der Bank. Ein Detektiv geht die Gasse hinter den Läden ab, einer den Gehweg im Süden, und ein Tourist sucht jemanden zum Fotografieren.',
      enemies: [
        { type: 'christian', at: [9, 12], dir: 0, patrol: [[9, 12, 3000], [40, 12, 3000]], ...KARTE },
        { type: 'm01-detektiv', at: [8, 1], dir: 0, patrol: [[8, 1, 2000], [40, 1, 2000]] },
        { type: 'm01-detektiv', at: [40, 14], dir: 180, patrol: [[40, 14, 2000], [10, 14, 2000]] },
        { type: 'm01-detektiv', at: [10, 6], dir: 180, look: [180, 90] },
        { type: 'm01-tourist', at: [33, 13], dir: 270, look: [270, 0] },
        { type: 'm01-detektiv', at: [27, 20], dir: 0, look: [0, 270] },
      ],
    }, {
      id: 'schluss', name: 'Kurz vor Ladenschluss', desc: 'Christian hat sich mitten auf der Straße aufgebaut und schaut abwechselnd nach links und rechts. Ein Detektiv ist aus der Gasse auf die Straße gewechselt.',
      enemies: [
        { type: 'christian', at: [22, 12], dir: 0, look: [0, 180], ...KARTE },
        { type: 'm01-detektiv', at: [42, 13], dir: 180, patrol: [[42, 13, 2000], [12, 13, 2000]] },
        { type: 'm01-detektiv', at: [38, 6], dir: 90, look: [90, 180] },
        { type: 'm01-tourist', at: [18, 1], dir: 0, look: [0, 180] },
        { type: 'm01-tourist', at: [30, 1], dir: 180, look: [180, 0] },
        { type: 'm01-detektiv', at: [14, 20], dir: 180, look: [180, 270] },
      ],
    }],
  }, {
    id: 'kaufhaus', name: 'Kaufhaus an der Fifth Avenue', gate: [4, 12], map: kaufhaus,
    variants: [{
      id: 'nachmittag', name: 'Nachmittag', desc: 'Christian geht im Erdgeschoss den Mittelgang ab und telefoniert mit der Bank. Oben stehen die Detektive zwischen den Regalen.',
      enemies: [
        { type: 'christian', at: [9, 11], dir: 90, patrol: [[9, 11, 3000], [9, 14, 3000], [17, 17, 3000], [17, 8, 3000]], ...KARTE },
        { type: 'm01-detektiv', at: [28, 10], dir: 0, patrol: [[28, 10, 2000], [28, 15, 2000]] },
        { type: 'm01-detektiv', at: [36, 7], dir: 90, patrol: [[36, 7, 2500], [36, 18, 2500]] },
        { type: 'm01-detektiv', at: [14, 22], dir: 180, look: [180, 270] },
        { type: 'm01-tourist', at: [24, 14], dir: 0, look: [0, 270] },
        { type: 'm01-tourist', at: [4, 4], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'schluss', name: 'Kurz vor Ladenschluss', desc: 'Christian wartet oben an den Rolltreppen und pendelt zwischen beiden. Unten räumen die Detektive die Gänge.',
      enemies: [
        { type: 'christian', at: [22, 6], dir: 90, patrol: [[22, 6, 4000, 180], [22, 19, 4000, 180]], ...KARTE },
        { type: 'm01-detektiv', at: [14, 3], dir: 90, patrol: [[14, 3, 2000], [14, 9, 2000]] },
        { type: 'm01-detektiv', at: [9, 22], dir: 0, patrol: [[9, 22, 2000], [14, 22, 2000], [14, 16, 2000], [9, 15, 2000]] },
        { type: 'm01-detektiv', at: [33, 12], dir: 180, look: [180, 90, 270] },
        { type: 'm01-tourist', at: [28, 12], dir: 0, look: [0, 180] },
        { type: 'm01-tourist', at: [17, 23], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};
