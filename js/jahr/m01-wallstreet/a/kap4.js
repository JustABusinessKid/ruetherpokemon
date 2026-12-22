// Rüther GO × Wall Street, Kapitel 4 „Die Glocke“ (ab 28.1.2027): Der Schichtplan (bis 3 Rüther) und das Finale Die Glocke (Viktor + 2).
// Vor der Börse steht Stefans „Occupy Wall Street“-Camp: Im Takt der Sprechchöre schauen die Wachen am Eingang nicht hin (mission.takt),
// das Megafon lockt alle in Hörweite ins Camp (fuse).
import { plan } from './karte.js';
import { STEFAN_OCCUPY } from './typen.js';

const A = 'jahr/m01-wallstreet/a/';
const MEGAFON = { art: `${A}q-megafon`, name: 'Megafon im Camp', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 12, text: 'WIR SIND DIE 99 PROZENT!' }, done: 'Gleich geht es los.', say: 'Test, Test. Wir sind die 99 Prozent. Glaub ich.' };
const PLAKAT = { art: `${A}q-plakat`, name: 'Plakat im Camp', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Enteignet die Glocke!“ Das ist Stefans Handschrift.' };
const KANNE = { art: 'q-kaffee', name: 'Stefans Thermoskanne', ms: 2000, quiet: true, done: 'Aufgeschraubt.', say: 'Bulletproof Coffee, zwei Liter. Die Butter schwimmt oben.' };

// ---------- Der Schichtplan ----------
// Zwei Ziele in beliebiger Reihenfolge: Schichtplan aus der Wachstube (s; die Seitentür ist verschlossen, der Schlüssel hängt in einem
// Spind g, sonst führt der Weg durch die Umkleide) und Kamera am Glockenbalkon abklemmen (c, mit der Zange aus der Werkzeugkiste z).
const haupt = plan(46, 30)
  .room(1, 21, 44, 28).room(2, 24, 4, 26, 'P')                              // Wall Street
  .room(16, 14, 30, 19)                                                     // Eingangshalle
  .room(1, 14, 14, 19).room(32, 14, 44, 19)                                 // Wachstube, Hausmeisterei
  .room(1, 1, 14, 12).room(16, 8, 30, 12).room(32, 1, 44, 12)               // Umkleide, Galerie, Technik
  .room(16, 1, 30, 6)                                                       // Glockenbalkon
  .put('D', [22, 20], [24, 20], [8, 13], [31, 17], [38, 20], [15, 10], [23, 13], [31, 10], [38, 13], [23, 7], [31, 4])
  .put('L', [15, 16])
  .put('s', [1, 16]).put('g', [3, 1], [7, 1], [11, 1]).put('z', [44, 16]).put('c', [23, 1]).put('f', [23, 25]).put('p', [27, 24]).put('t', [19, 26])
  .put('~', [20, 23], [21, 23], [25, 23], [26, 23], [20, 27], [21, 27], [25, 27], [26, 27], [18, 25], [28, 25],
    [8, 22], [9, 22], [12, 26], [13, 26], [33, 23], [34, 23], [38, 26], [39, 26], [41, 22], [18, 15], [18, 18], [28, 15], [28, 18], [23, 16],
    [5, 15], [6, 15], [10, 18], [11, 18], [4, 18], [35, 15], [36, 15], [40, 18], [34, 18], [4, 6], [5, 6], [9, 6], [10, 6], [4, 10], [10, 10], [13, 3],
    [19, 10], [20, 10], [26, 10], [27, 10], [35, 4], [36, 4], [40, 8], [41, 8], [35, 10], [42, 3], [18, 3], [19, 3], [27, 3], [28, 3], [20, 5], [26, 5])
  .put('T', [18, 21], [20, 21], [26, 21], [28, 21])
  .rows();
const hof = plan(44, 30)
  .room(1, 1, 14, 28).room(2, 13, 4, 15, 'P')                               // Wall Street
  .room(16, 1, 28, 9).room(16, 11, 28, 19).room(16, 21, 28, 28)             // Lieferhof, Eingangshalle, Wachstube
  .room(30, 1, 42, 9).room(30, 11, 42, 19).room(30, 21, 42, 28)             // Hausmeisterei, Galerie, Glockenbalkon
  .put('D', [15, 5], [15, 14], [15, 16], [22, 20], [29, 5], [29, 15], [36, 10], [36, 20], [22, 10])
  .put('L', [15, 25])
  .put('s', [28, 25]).put('g', [18, 1], [22, 1], [26, 1]).put('z', [42, 2]).put('c', [42, 25]).put('f', [8, 7]).put('p', [11, 4]).put('t', [5, 9])
  .put('~', [6, 5], [7, 5], [10, 5], [11, 6], [6, 9], [7, 9], [10, 9], [11, 9], [4, 7], [12, 7],
    [8, 13], [9, 13], [6, 18], [7, 18], [11, 21], [12, 21], [5, 24], [6, 24], [10, 26], [2, 20], [18, 4], [19, 4], [24, 6], [25, 6], [21, 8], [18, 13], [18, 17], [26, 13], [26, 17], [22, 15],
    [19, 23], [20, 23], [24, 26], [25, 26], [18, 26], [33, 4], [34, 4], [38, 7], [39, 7], [33, 8], [32, 13], [33, 13], [39, 17], [40, 17], [36, 15],
    [32, 23], [33, 23], [38, 23], [39, 23], [35, 26], [40, 27])
  .put('T', [14, 12], [14, 18], [14, 8], [14, 22])
  .rows();

export const schichtplan = {
  id: 'm01-schichtplan', name: 'Der Schichtplan', place: 'New Yorker Börse, Wall Street', theme: 'm01-wallstreet', timeMs: null, nofight: true, finish: 'goal', strikes: 3, key: 'schluessel',
  takt: { a: 14_000, b: 7000, at: [23, 25], label: 'Sprechchor im Camp' },
  objective: { type: 'do', label: 'Schichtplan stehlen, Kamera abklemmen', art: 'q-plan' },
  intro: 'Bevor Viktor die Glocke läutet, muss klar sein, wann auf dem Balkon niemand steht. Das steht im Schichtplan der Security, und der hängt in der Wachstube. Außerdem filmt eine Kamera den Glockenbalkon. Die braucht keinen Schichtplan, die braucht eine Zange. Vor dem Eingang hat Stefan ein Camp aufgeschlagen: „Occupy Wall Street“, seit heute früh.',
  hint: 'Wenn im Camp der Sprechchor läuft, schauen die Wachen am Haupteingang nur dorthin. Das Megafon lockt alle in Hörweite ins Camp. Der Schlüssel für die Seitentür der Wachstube hängt in einem der Spinde, die Zange liegt in der Hausmeisterei. Stefan und seine Leute halten jeden fest, der durchs Plenum läuft. Nach drei Verwarnungen geht es zurück zum letzten Speicherpunkt.',
  texts: {
    success: 'Der Schichtplan steckt in der Jacke: am 31. um halb zehn Kaffeepause, Balkon unbesetzt. Die Kamera filmt nur noch Schnee. Draußen ruft Stefan ins Megafon, die Börse sei besetzt. Er meint den Gehweg davor.',
    fail: 'Der Schichtplan hängt noch, die Kamera läuft noch.',
    thrown: 'Die Security bringt euch vor die Tür. Stefan klatscht: „Willkommen im Widerstand!“',
  },
  things: { schluessel: { art: 'q-key', label: 'Schlüssel' }, zange: { art: 'q-bolzenschneider', label: 'Zange' } },
  legend: {
    g: { art: 'q-spind', name: 'Spind', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'schluessel', cp: true, done: 'Der Schlüssel zur Wachstube!', empty: 'Nur eine Uniform. Größe XXL.', trap: 'Ein Funkgerät fällt raus und rauscht!', trapMs: 5000, say: 'Hing am Haken mit dem Schild „Nicht verlieren“.' },
    s: { art: 'q-plan', name: 'Schichtplan', ms: 4000, quiet: true, goal: true, cp: true, done: 'Schichtplan eingesteckt!', say: 'Am 31. um halb zehn: Kaffeepause. Alle gleichzeitig. Profis.' },
    z: { art: 'q-kiste', name: 'Werkzeugkiste', ms: 2500, quiet: true, gives: 'zange', cp: true, say: 'Die Zange leih ich mir. Auf unbestimmte Zeit.' },
    c: { art: 'q-kamera', name: 'Kamera am Glockenbalkon', ms: 4000, quiet: true, needs: 'zange', goal: true, done: 'Abgeklemmt!', say: 'Das rote Kabel. Oder das andere rote Kabel. Beide.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    f: MEGAFON, p: PLAKAT, t: KANNE,
  },
  lines: { stefan: STEFAN_OCCUPY },
  layouts: [{
    id: 'haupt', name: 'Haupteingang', gate: [3, 22], map: haupt, outdoor: [[1, 21, 44, 28]],
    variants: [{
      id: 'vormittag', name: 'Vormittag', desc: 'Zwei Wachen stehen am Haupteingang, einer geht den Platz vor dem Lieferanteneingang ab. In der Wachstube schaut jemand auf die Monitore, auf dem Balkon steht ein Posten. Im Camp tagt das Plenum.',
      enemies: [
        { type: 'm01-security', at: [21, 21], dir: 90, look: [90, 135, 45], takt: true },
        { type: 'm01-security', at: [25, 21], dir: 90, look: [90, 45, 135], takt: true },
        { type: 'm01-security', at: [33, 22], dir: 0, patrol: [[33, 22, 2500], [43, 27, 2500]] },
        { type: 'm01-security', at: [18, 16], dir: 0, patrol: [[18, 16, 2500], [28, 17, 2500]] },
        { type: 'm01-security', at: [11, 16], dir: 180, look: [180, 270], takt: { a: 9000, b: 6000, dir: 0 } },
        { type: 'm01-security', at: [17, 10], dir: 0, patrol: [[17, 10, 2000], [29, 10, 2000]] },
        { type: 'm01-security', at: [29, 3], dir: 180, look: [180, 90] },
        { type: 'putzkraft', at: [37, 17], dir: 0, look: [0, 180] },
        { type: 'stefan', at: [23, 24], dir: 270, look: [270, 180, 0] },
        { type: 'm01-demonstrant', at: [19, 24], dir: 180, look: [180, 90] },
        { type: 'm01-demonstrant', at: [27, 26], dir: 0, look: [0, 270] },
      ],
    }, {
      id: 'schichtwechsel', name: 'Schichtwechsel', desc: 'In der Umkleide ziehen sich zwei Wachen um, die Wachstube ist dafür fast leer. Am Haupteingang steht nur noch einer, zwei laufen über Galerie und Balkon. Stefan dreht mit dem Megafon seine Runde ums Camp.',
      enemies: [
        { type: 'm01-security', at: [23, 21], dir: 90, look: [90, 135, 45], takt: true },
        { type: 'm01-security', at: [5, 4], dir: 0, look: [0, 90] },
        { type: 'm01-security', at: [11, 9], dir: 180, look: [180, 270] },
        { type: 'm01-security', at: [20, 17], dir: 0, patrol: [[20, 17, 2500], [28, 15, 2500], [36, 22, 2500]] },
        { type: 'm01-security', at: [18, 9], dir: 0, patrol: [[18, 9, 2000], [28, 9, 2000], [28, 4, 2000], [18, 4, 2000]] },
        { type: 'm01-security', at: [38, 6], dir: 90, patrol: [[38, 6, 3000], [38, 11, 3000]] },
        { type: 'putzkraft', at: [8, 17], dir: 180, look: [180, 0] },
        { type: 'stefan', at: [17, 23], dir: 0, patrol: [[17, 23, 3000], [29, 23, 3000], [29, 27, 3000], [17, 27, 3000]] },
        { type: 'm01-demonstrant', at: [22, 25], dir: 180, look: [180, 90] },
        { type: 'm01-demonstrant', at: [24, 26], dir: 0, look: [0, 270] },
      ],
    }],
  }, {
    id: 'hof', name: 'Seiteneingang und Lieferhof', gate: [3, 10], map: hof, outdoor: [[1, 1, 14, 28]],
    over: { takt: { a: 14_000, b: 7000, at: [8, 7], label: 'Sprechchor im Camp' } },
    variants: [{
      id: 'vormittag', name: 'Vormittag', desc: 'Am Seiteneingang stehen zwei Wachen, im Lieferhof wird abgeladen. In der Wachstube schaut jemand auf die Monitore, auf dem Balkon steht ein Posten. Im Camp tagt das Plenum.',
      enemies: [
        { type: 'm01-security', at: [14, 13], dir: 180, look: [180, 225, 135], takt: true },
        { type: 'm01-security', at: [14, 17], dir: 180, look: [180, 135, 225], takt: true },
        { type: 'm01-security', at: [18, 6], dir: 0, patrol: [[18, 6, 2500], [27, 3, 2500]] },
        { type: 'm01-security', at: [20, 15], dir: 0, patrol: [[20, 15, 2500], [27, 12, 2500], [27, 18, 2500]] },
        { type: 'm01-security', at: [20, 26], dir: 0, look: [0, 270], takt: { a: 9000, b: 6000, dir: 180 } },
        { type: 'm01-security', at: [34, 16], dir: 0, patrol: [[34, 16, 2000], [41, 12, 2000]] },
        { type: 'm01-security', at: [33, 26], dir: 0, look: [0, 270] },
        { type: 'putzkraft', at: [36, 6], dir: 180, look: [180, 0] },
        { type: 'stefan', at: [9, 6], dir: 90, look: [90, 0, 180] },
        { type: 'm01-demonstrant', at: [6, 7], dir: 0, look: [0, 90] },
        { type: 'm01-demonstrant', at: [10, 10], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'schichtwechsel', name: 'Schichtwechsel', desc: 'Am Seiteneingang steht nur noch einer, dafür laufen zwei Wachen durch Halle und Galerie. Im Lieferhof ziehen sich die Fahrer um. Stefan dreht mit dem Megafon seine Runde auf der Straße.',
      enemies: [
        { type: 'm01-security', at: [14, 15], dir: 180, look: [180, 225, 135], takt: true },
        { type: 'm01-security', at: [20, 3], dir: 180, look: [180, 90] },
        { type: 'm01-security', at: [26, 7], dir: 180, look: [180, 270] },
        { type: 'm01-security', at: [17, 12], dir: 0, patrol: [[17, 12, 2500], [27, 18, 2500], [21, 22, 2500]] },
        { type: 'm01-security', at: [32, 12], dir: 0, patrol: [[32, 12, 2000], [41, 18, 2000], [36, 22, 2000]] },
        { type: 'm01-security', at: [40, 26], dir: 180, patrol: [[40, 26, 3000], [32, 26, 3000]] },
        { type: 'putzkraft', at: [38, 3], dir: 180, look: [180, 90] },
        { type: 'stefan', at: [3, 4], dir: 90, patrol: [[3, 3, 3000], [13, 3, 3000], [13, 10, 3000], [3, 10, 3000]] },
        { type: 'm01-demonstrant', at: [8, 6], dir: 0, look: [0, 90] },
        { type: 'm01-demonstrant', at: [9, 8], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};

// ---------- Die Glocke (Finale) ----------
// Regiepult (r): Übertragung starten, dort hängt der Schlüssel zum Balkon. Aktienzertifikate (z) in die Konfettikanone (n) laden. Die Glocke
// (b) läutet nur Viktor (only). Der Wolf vom Parkett patrouilliert und dreht Penny-Stocks an (kostet Sats), Hildegard kommt nach anderthalb
// Minuten und ruft zum Essen (stalks), vor der Tür steht Stefans Camp.
const boerse = plan(56, 34)
  .room(1, 26, 54, 32).room(2, 28, 4, 30, 'P')                              // Wall Street
  .room(20, 19, 34, 24)                                                     // Eingangshalle
  .room(1, 19, 18, 24).room(36, 19, 54, 24)                                 // Besucherzentrum, Security-Zentrale
  .room(1, 6, 40, 17)                                                       // Parkett
  .room(42, 6, 54, 17)                                                      // Regie
  .room(1, 1, 54, 4)                                                        // Glockenbalkon
  .put('D', [26, 25], [28, 25], [10, 25], [45, 25], [19, 21], [35, 22], [27, 18], [9, 18], [38, 18], [48, 18], [41, 11])
  .put('L', [47, 5])
  .block(6, 9, 11, 11).block(16, 9, 21, 11).block(26, 9, 31, 11)             // Handelsstände
  .block(6, 14, 11, 15).block(16, 14, 21, 15).block(26, 14, 31, 15)
  .put('r', [54, 8]).put('z', [1, 6]).put('n', [10, 1]).put('b', [27, 1]).put('f', [17, 29]).put('p', [21, 28]).put('t', [13, 30]).put('h', [1, 12])
  .put('~', [14, 27], [15, 27], [19, 27], [20, 27], [14, 31], [15, 31], [19, 31], [20, 31], [12, 29], [22, 29],
    [7, 28], [8, 28], [30, 28], [31, 28], [36, 30], [37, 30], [42, 28], [43, 28], [48, 30], [49, 30], [52, 27],
    [22, 20], [22, 23], [32, 20], [32, 23], [27, 21], [4, 21], [5, 21], [9, 22], [14, 20], [15, 23], [39, 20], [40, 20], [44, 23], [50, 21], [51, 21],
    [3, 8], [3, 13], [13, 7], [13, 12], [13, 16], [23, 7], [23, 12], [23, 16], [33, 7], [33, 12], [33, 16], [36, 9], [37, 14], [8, 12], [18, 12], [28, 12], [8, 17], [18, 17],
    [44, 8], [45, 8], [50, 12], [51, 12], [44, 15], [48, 10], [52, 15],
    [5, 3], [6, 3], [15, 2], [16, 2], [21, 3], [33, 3], [34, 3], [40, 2], [41, 2], [45, 3], [51, 2])
  .put('T', [24, 26], [30, 26], [8, 26], [12, 26], [43, 26], [47, 26])
  .rows();
const galerie = plan(56, 34)
  .room(1, 1, 10, 32).room(2, 27, 4, 29, 'P')                               // Wall Street (im Westen)
  .room(12, 12, 20, 21)                                                     // Eingangshalle
  .room(12, 1, 20, 10).room(12, 23, 20, 32)                                 // Besucherzentrum, Security-Zentrale
  .room(22, 7, 44, 26)                                                      // Parkett
  .room(22, 1, 44, 5).room(22, 28, 44, 32)                                  // Regie, Archiv
  .room(46, 1, 54, 32)                                                      // Glockenbalkon (im Osten)
  .put('D', [11, 15], [11, 17], [11, 5], [11, 28], [16, 11], [16, 22], [21, 16], [21, 8], [21, 25], [30, 6], [30, 27], [21, 3], [21, 30])
  .put('L', [45, 3])
  .block(26, 10, 28, 14).block(32, 10, 34, 14).block(38, 10, 40, 14)         // Handelsstände
  .block(26, 19, 28, 23).block(32, 19, 34, 23).block(38, 19, 40, 23)
  .put('r', [44, 1]).put('z', [44, 32]).put('n', [54, 28]).put('b', [54, 16]).put('f', [6, 8]).put('p', [3, 6]).put('t', [8, 11]).put('h', [44, 16])
  .put('~', [4, 6], [5, 6], [8, 6], [4, 10], [5, 10], [8, 10], [3, 8], [9, 8],
    [6, 13], [7, 19], [3, 21], [4, 21], [8, 23], [6, 25], [7, 25], [7, 30], [8, 30], [2, 2], [8, 3],
    [14, 14], [14, 19], [18, 14], [18, 19], [16, 17], [14, 3], [15, 3], [18, 7], [14, 8], [14, 25], [15, 25], [18, 29], [14, 30],
    [24, 8], [24, 12], [24, 16], [24, 21], [24, 25], [30, 8], [30, 12], [30, 16], [30, 21], [30, 25], [36, 8], [36, 12], [36, 17], [36, 21], [36, 25], [42, 9], [42, 13], [42, 20], [42, 24], [29, 17], [35, 16],
    [25, 3], [26, 3], [34, 2], [35, 2], [40, 4], [25, 30], [26, 30], [34, 31], [35, 31], [40, 29],
    [48, 5], [49, 5], [52, 9], [48, 12], [49, 20], [52, 23], [48, 26], [49, 26], [52, 30], [50, 15])
  .put('T', [10, 13], [10, 19], [10, 3], [10, 30])
  .rows();

const WACHE_TAKT = { takt: true };
const HILDE_RUFT = { stalks: true, start: 90_000, talks: 6000 };
export const glocke = {
  id: 'm01-glocke', name: 'Die Glocke', place: 'New Yorker Börse', theme: 'm01-parkett', timeMs: null, nofight: true, finish: 'goal', strikes: 3, key: 'schluessel',
  takt: { a: 14_000, b: 7000, at: [17, 29], label: 'Sprechchor im Camp' },
  objective: { type: 'do', label: 'Viktor läutet die Glocke', art: `${A}q-glocke` },
  intro: 'Viktor hat einmal vor der New Yorker Börse gestanden. Heute geht er rein, und zwar bis ganz nach oben. In der Regie muss die Übertragung laufen, die Konfettikanone braucht Munition, und dann läutet Viktor die Eröffnungsglocke. Er und kein anderer. Dafür ist die ganze Familie nach New York geflogen.',
  hint: 'Am Regiepult hängt der Schlüssel zum Glockenbalkon. Die Konfettikanone auf dem Balkon wird mit Aktienzertifikaten geladen. Die Glocke läutet nur Viktor. Der Wolf vom Parkett hält jeden neun Sekunden am Telefon fest, und es kostet Sats. Der Sprechchor lenkt die Wachen am Eingang ab, das Megafon lockt sie ins Camp. Nach anderthalb Minuten kommt Hildegard und ruft zum Essen. Nach drei Verwarnungen geht es zurück zum letzten Speicherpunkt.',
  texts: {
    success: 'BIMM. BIMM. BIMM. Viktor läutet die Glocke der New Yorker Börse, und unten auf dem Parkett bleibt alles stehen. Konfetti aus Aktienzertifikaten regnet auf die Broker. Hildegard ruft von der Tür: „Junge! Schön gemacht. Jetzt wird gegessen.“ Der Handel beginnt eine Minute zu spät. Zum ersten Mal riecht es hier nach etwas anderem als Geld.',
    fail: 'Die Glocke schweigt. Viktor steht wieder nur davor.',
    cost: 'Penny-Stocks vom Wolf',   // Zeile im Ergebnis für die 500 Sats je Gespräch mit dem Wolf
    thrown: 'Die Security bringt euch hinaus. Viktor ruft: „Ich komme wieder! Ich stand hier schon mal!“',
  },
  things: { schluessel: { art: 'q-key', label: 'Balkonschlüssel' }, zertifikate: { art: `${A}q-zertifikat`, label: 'Zertifikate' } },
  legend: {
    r: { art: `${A}q-regie`, name: 'Regiepult', ms: 4000, quiet: true, goal: true, gives: 'schluessel', n: 1, cp: true, done: 'Die Übertragung läuft!', say: 'Kamera eins auf den Balkon, Ton an. Der Schlüssel hängt gleich daneben.' },
    z: { art: `${A}q-zertifikat`, name: 'Stapel Aktienzertifikate', ms: 2500, quiet: true, gives: 'zertifikate', say: 'Zweihundert Stück. Nichts wert, aber schön bunt.' },
    n: { art: `${A}q-kanone`, name: 'Konfettikanone', ms: 3500, quiet: true, needs: 'zertifikate', goal: true, cp: true, done: 'Geladen!', say: 'Konfetti aus Aktien. So hat wenigstens einer was davon.' },
    b: { art: `${A}q-glocke`, name: 'Die Eröffnungsglocke', ms: 5000, quiet: true, goal: true, only: 'viktor', onlyText: 'Die Glocke läutet Viktor. Dafür ist er hier.', done: 'BIMM! BIMM! BIMM!', say: 'Ich stand schon mal davor. Jetzt läute ich sie.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    f: MEGAFON, p: PLAKAT, t: KANNE,
    h: { art: 'q-foto', name: 'Ahnengalerie der Glocke', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Lauter Männer im Anzug an der Glocke. Keiner aus Worringen. Noch nicht.' },
  },
  lines: {
    stefan: STEFAN_OCCUPY,
    hildegard: { sus: ['Junge? Wo wollt ihr denn hin?'], talk: ['Junge, komm mal her! Erst wird gegessen, dann geläutet.', 'Die Glocke läuft nicht weg. Die Suppe wird kalt.', 'Ihr habt alle noch nichts im Magen. So läutet man nicht.'], calm: ['Fünf Minuten. Dann steht das Essen auf dem Tisch.'] },
  },
  layouts: [{
    id: 'boerse', name: 'Durch den Haupteingang', gate: [3, 27], map: boerse, outdoor: [[1, 26, 54, 32]],
    variants: [{
      id: 'eroeffnung', name: 'Kurz vor der Eröffnung', desc: 'Zwei Wachen am Haupteingang, eine in der Halle, eine in der Regie, zwei auf dem Balkon. Der Wolf vom Parkett dreht seine Runde um die Handelsstände, die Broker rennen dazwischen. Nach anderthalb Minuten kommt Hildegard.',
      enemies: [
        { type: 'm01-security', at: [25, 26], dir: 90, look: [90, 135, 45], ...WACHE_TAKT },
        { type: 'm01-security', at: [29, 26], dir: 90, look: [90, 45, 135], ...WACHE_TAKT },
        { type: 'm01-security', at: [22, 21], dir: 0, patrol: [[22, 21, 2500], [32, 22, 2500]] },
        { type: 'm01-security', at: [46, 22], dir: 180, look: [180, 90, 270] },
        { type: 'm01-security', at: [46, 13], dir: 0, patrol: [[46, 13, 3000], [52, 9, 3000]] },
        { type: 'm01-security', at: [20, 2], dir: 0, patrol: [[20, 2, 2500], [44, 3, 2500]] },
        { type: 'm01-security', at: [4, 2], dir: 0, look: [0, 90] },
        { type: 'm01-wolf', at: [4, 7], dir: 0, patrol: [[4, 7, 3000], [35, 7, 3000], [35, 16, 3000], [4, 16, 3000]] },
        { type: 'm01-broker', at: [14, 9], dir: 90, patrol: [[14, 9, 1500], [14, 15, 1500]] },
        { type: 'm01-broker', at: [24, 15], dir: 270, patrol: [[24, 15, 1500], [24, 9, 1500]] },
        { type: 'm01-broker', at: [38, 8], dir: 90, patrol: [[38, 8, 1500], [38, 16, 1500]] },
        { type: 'm01-page', at: [8, 21], dir: 0, patrol: [[8, 21, 3000], [16, 22, 3000]] },
        { type: 'stefan', at: [17, 28], dir: 270, look: [270, 180, 0] },
        { type: 'm01-demonstrant', at: [13, 29], dir: 180, look: [180, 90] },
        { type: 'm01-demonstrant', at: [21, 30], dir: 0, look: [0, 270] },
        { type: 'hildegard', at: [3, 20], dir: 0, ...HILDE_RUFT },
      ],
    }, {
      id: 'handel', name: 'Mitten im Handel', desc: 'Am Haupteingang steht nur eine Wache, dafür sind fünf Broker unterwegs, und der Wolf läuft quer durchs Parkett. In der Zentrale sitzen zwei vor den Monitoren. Nach anderthalb Minuten kommt Hildegard.',
      enemies: [
        { type: 'm01-security', at: [27, 26], dir: 90, look: [90, 135, 45], ...WACHE_TAKT },
        { type: 'm01-security', at: [40, 21], dir: 0, look: [0, 180], takt: { a: 9000, b: 6000, dir: 270 } },
        { type: 'm01-security', at: [50, 23], dir: 180, look: [180, 270], takt: { a: 9000, b: 6000, dir: 270, offset: 7000 } },
        { type: 'm01-security', at: [44, 10], dir: 90, look: [90, 0, 180] },
        { type: 'm01-security', at: [30, 3], dir: 0, patrol: [[30, 3, 2500], [52, 2, 2500]] },
        { type: 'm01-security', at: [14, 3], dir: 180, patrol: [[14, 3, 2500], [3, 2, 2500]] },
        { type: 'm01-wolf', at: [12, 13], dir: 0, patrol: [[12, 13, 3000], [22, 13, 2000], [32, 13, 3000], [39, 7, 3000], [22, 8, 2000], [2, 8, 3000]] },
        { type: 'm01-broker', at: [4, 10], dir: 90, patrol: [[4, 10, 1500], [4, 16, 1500]] },
        { type: 'm01-broker', at: [14, 16], dir: 270, patrol: [[14, 16, 1500], [14, 7, 1500]] },
        { type: 'm01-broker', at: [24, 7], dir: 90, patrol: [[24, 7, 1500], [24, 16, 1500]] },
        { type: 'm01-broker', at: [34, 16], dir: 270, patrol: [[34, 16, 1500], [34, 8, 1500]] },
        { type: 'm01-broker', at: [38, 12], dir: 180, look: [180, 90, 270] },
        { type: 'stefan', at: [11, 27], dir: 0, patrol: [[11, 27, 3000], [23, 27, 3000], [23, 31, 3000], [11, 31, 3000]] },
        { type: 'm01-demonstrant', at: [16, 29], dir: 180, look: [180, 90] },
        { type: 'm01-demonstrant', at: [18, 30], dir: 0, look: [0, 270] },
        { type: 'hildegard', at: [3, 20], dir: 0, ...HILDE_RUFT },
      ],
    }],
  }, {
    id: 'galerie', name: 'Über die Besuchergalerie', gate: [3, 24], map: galerie, outdoor: [[1, 1, 10, 32]],
    over: { takt: { a: 14_000, b: 7000, at: [6, 8], label: 'Sprechchor im Camp' } },
    variants: [{
      id: 'eroeffnung', name: 'Kurz vor der Eröffnung', desc: 'Zwei Wachen am Haupteingang, eine in der Halle, eine in der Regie, zwei auf dem Balkon. Der Wolf vom Parkett dreht seine Runde um die Handelsstände, die Broker rennen dazwischen. Nach anderthalb Minuten kommt Hildegard.',
      enemies: [
        { type: 'm01-security', at: [10, 14], dir: 180, look: [180, 225, 135], ...WACHE_TAKT },
        { type: 'm01-security', at: [10, 18], dir: 180, look: [180, 135, 225], ...WACHE_TAKT },
        { type: 'm01-security', at: [14, 13], dir: 90, patrol: [[14, 13, 2500], [18, 20, 2500]] },
        { type: 'm01-security', at: [16, 28], dir: 270, look: [270, 0, 180] },
        { type: 'm01-security', at: [28, 3], dir: 0, patrol: [[28, 3, 3000], [42, 4, 3000]] },
        { type: 'm01-security', at: [50, 6], dir: 90, patrol: [[50, 6, 2500], [51, 24, 2500]] },
        { type: 'm01-security', at: [52, 31], dir: 270, look: [270, 180] },
        { type: 'm01-wolf', at: [23, 8], dir: 0, patrol: [[23, 8, 3000], [43, 8, 3000], [43, 25, 3000], [23, 25, 3000]] },
        { type: 'm01-broker', at: [30, 10], dir: 90, patrol: [[30, 10, 1500], [30, 23, 1500]] },
        { type: 'm01-broker', at: [36, 23], dir: 270, patrol: [[36, 23, 1500], [36, 10, 1500]] },
        { type: 'm01-broker', at: [25, 17], dir: 0, patrol: [[25, 17, 1500], [41, 16, 1500]] },
        { type: 'm01-page', at: [14, 5], dir: 0, patrol: [[14, 5, 3000], [19, 9, 3000]] },
        { type: 'stefan', at: [6, 7], dir: 90, look: [90, 0, 180] },
        { type: 'm01-demonstrant', at: [3, 9], dir: 0, look: [0, 90] },
        { type: 'm01-demonstrant', at: [7, 11], dir: 270, look: [270, 180] },
        { type: 'hildegard', at: [15, 6], dir: 180, ...HILDE_RUFT },
      ],
    }, {
      id: 'handel', name: 'Mitten im Handel', desc: 'Am Haupteingang steht nur eine Wache, dafür sind fünf Broker unterwegs, und der Wolf läuft quer durchs Parkett. Im Archiv sitzt jemand über den Zertifikaten. Nach anderthalb Minuten kommt Hildegard.',
      enemies: [
        { type: 'm01-security', at: [10, 16], dir: 180, look: [180, 225, 135], ...WACHE_TAKT },
        { type: 'm01-security', at: [38, 30], dir: 0, look: [0, 180], takt: { a: 9000, b: 6000, dir: 90 } },
        { type: 'm01-security', at: [38, 3], dir: 0, look: [0, 180, 90] },
        { type: 'm01-security', at: [14, 27], dir: 0, patrol: [[14, 27, 2500], [19, 31, 2500]] },
        { type: 'm01-security', at: [48, 3], dir: 90, patrol: [[48, 3, 2500], [48, 14, 2500]] },
        { type: 'm01-security', at: [52, 30], dir: 270, patrol: [[52, 30, 2500], [52, 19, 2500]] },
        { type: 'm01-wolf', at: [23, 16], dir: 0, patrol: [[23, 16, 3000], [31, 17, 2000], [43, 16, 3000], [37, 24, 3000], [31, 8, 2000]] },
        { type: 'm01-broker', at: [24, 9], dir: 90, patrol: [[24, 9, 1500], [24, 24, 1500]] },
        { type: 'm01-broker', at: [30, 24], dir: 270, patrol: [[30, 24, 1500], [30, 9, 1500]] },
        { type: 'm01-broker', at: [36, 9], dir: 90, patrol: [[36, 9, 1500], [36, 24, 1500]] },
        { type: 'm01-broker', at: [42, 24], dir: 270, patrol: [[42, 24, 1500], [42, 10, 1500]] },
        { type: 'm01-broker', at: [35, 17], dir: 180, look: [180, 0] },
        { type: 'stefan', at: [2, 4], dir: 0, patrol: [[2, 4, 3000], [9, 4, 3000], [9, 12, 3000], [2, 12, 3000]] },
        { type: 'm01-demonstrant', at: [5, 8], dir: 0, look: [0, 90] },
        { type: 'm01-demonstrant', at: [7, 9], dir: 180, look: [180, 270] },
        { type: 'hildegard', at: [15, 6], dir: 180, ...HILDE_RUFT },
      ],
    }],
  }],
};
