// Rüther GO × Wall Street, Kapitel 2 „Hotel und Times Square“ (ab 14.1.2027): Vice President, wieder (Christian + 1) und
// Hardware-Wallet für den Hedgefonds (Micha + 1).
import { plan } from './karte.js';
import { tragen, genug } from './fuehrung.js';
import { fuehrung } from '../../../quest/schritte.js';

const A = 'jahr/m01-wallstreet/a/';

// ---------- Vice President, wieder ----------
// Kette: Plus-70-Prozent-Chart am Drucker holen (d) → an drei Stellen gegen die echte Folie tauschen (a, b, c). Viktor will mit
// ins Meeting und läuft dem nächsten Rüther nach (stalks); nach dem zweiten Gespräch wartet er vor der Tür (genug).
const etage = plan(42, 26)
  .room(1, 10, 6, 16).room(2, 12, 4, 14, 'P')                               // Aufzugslobby
  .room(1, 1, 6, 8)                                                         // Treppenhaus
  .room(8, 1, 17, 6).room(8, 8, 17, 18).room(8, 20, 17, 24)                 // Kopierraum, Empfang, Garderobe
  .room(19, 1, 21, 24)                                                      // Flur
  .room(23, 1, 40, 4).room(23, 6, 40, 19).room(23, 21, 40, 24)              // Regie, Konferenzsaal, Teeküche
  .put('D', [3, 9], [7, 3], [7, 13], [18, 3], [18, 10], [18, 16], [18, 22], [22, 2], [22, 9], [22, 16], [22, 23], [33, 20], [12, 19])
  .put('L', [30, 5])
  .room(27, 11, 36, 14, '~')                                                // Konferenztisch
  .put('d', [8, 4]).put('a', [40, 12]).put('b', [35, 1]).put('c', [31, 19]).put('e', [24, 24]).put('u', [20, 1]).put('n', [9, 9])
  .put('~', [9, 17], [10, 17], [15, 9], [16, 9], [16, 17], [12, 4], [13, 4], [15, 2], [20, 7], [20, 13], [20, 19], [26, 3], [27, 3], [33, 2], [36, 22], [37, 22],
    [28, 22], [29, 22], [24, 8], [24, 17], [38, 8], [38, 17], [3, 4], [4, 4], [10, 22], [11, 22], [15, 21])
  .put('T', [1, 10], [6, 16], [8, 8], [17, 18], [23, 6], [23, 19])
  .rows();
const raeume = plan(40, 28)
  .room(1, 11, 5, 17).room(2, 13, 4, 15, 'P')                               // Aufzugslobby
  .room(7, 12, 38, 15)                                                      // Hauptflur
  .room(7, 2, 16, 10).room(18, 2, 27, 10).room(29, 2, 38, 10)               // Raum Rhein, Kopierzentrum, Raum Main
  .room(7, 17, 16, 25).room(18, 17, 27, 25).room(29, 17, 38, 25)            // Teeküche, Raum Hudson, Archiv
  .put('D', [6, 14], [11, 11], [22, 11], [33, 11], [17, 6], [28, 6], [11, 16], [22, 16], [33, 16], [17, 21])
  .put('L', [28, 21])
  .room(20, 20, 25, 22, '~')                                                // Tisch im Raum Hudson
  .put('d', [22, 2]).put('a', [7, 2]).put('b', [33, 2]).put('c', [27, 25]).put('e', [7, 25]).put('u', [38, 13]).put('n', [29, 25])
  .put('~', [10, 5], [11, 5], [12, 5], [13, 7], [32, 5], [33, 5], [34, 5], [31, 8], [20, 6], [25, 6], [24, 4], [14, 13], [15, 13], [26, 14], [27, 14], [20, 12], [32, 13],
    [10, 20], [11, 20], [13, 23], [32, 20], [33, 20], [35, 23], [31, 23], [9, 9], [36, 9])
  .put('T', [1, 11], [5, 17], [7, 12], [38, 15], [18, 17], [27, 17])
  .rows();

const VIKTOR_MIT = {
  sus: ['Christian? Wartet mal auf mich!'],
  talk: ['Ich komm mit ins Meeting. Das muss man doch ausdiskutieren können.', 'Ich stand schon mal vor der Börse. Da ist ein Meeting ja wohl drin.', 'Nimm mich mit. Ich sag auch nichts. Fast nichts.', 'Rein argumentationslogisch gehöre ich in dieses Meeting.'],
  calm: ['Gut. Ich warte hier. Direkt hinter dir.'],
};
const MIT = { stalks: true, talks: 6000 };
export const meeting = {
  id: 'm01-meeting', name: 'Vice President, wieder', place: 'Deutsche Bank, New York', theme: 'm01-bank', timeMs: 300_000, nofight: true, finish: 'goal',
  takt: { a: 12_000, b: 8000, at: [40, 12], label: 'Alle schauen auf die Leinwand' },
  objective: { type: 'do', label: '3 Folien gegen Plus 70 Prozent tauschen', art: `${A}q-chart` },
  intro: 'Um neun zeigt die Deutsche Bank ihre Jahreszahlen, und auf den Folien steht ein Minus. Christian war hier einmal Vice President, sagt er. Den Drucker kennt er noch.',
  hint: 'Druckt Charts mit Plus 70 Prozent und tauscht sie gegen die drei Folien, bevor es neun ist.',
  tipps: [
    { id: 'drucker', sagt: 'Jeder trägt einen Chart. Unten auf „Alle“ tippen, dann kommen beide mit.', wann: { ab: 1500 } },
    { id: 'leinwand', sagt: 'Steht oben „Alle schauen auf die Leinwand“, sieht am Tisch keiner zur Seite. Dann rein.', wann: { gegner: 'm01-banker', r: 9 }, variante: 'neun' },
    { id: 'viktor', sagt: 'Viktor will mit ins Meeting. Ausdiskutieren lassen: Nach dem zweiten Mal wartet er vor der Tür.', wann: { gegner: 'viktor', ab: 30_000 } },
    { id: 'espresso', sagt: 'Die Espressomaschine zischt und lockt den Vorstand an.', wann: { nah: 'e' } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [...'abc'].map(z => ({ sache: 'chart', q: 'd', z })), holen: 'Chart holen: am Drucker', bringen: (st, o) => `Chart tauschen: ${o ? st.legend[o.ch].name : 'nächste Folie'}` })],
    mit: genug({ viktor: { n: 2, msg: 'Viktor wartet jetzt vor der Tür. Davorstehen kann er.' } }),
  }),
  texts: {
    success: 'Punkt neun. Der Vorstand klickt weiter, und auf der Leinwand steht: Plus 70 Prozent. Niemand widerspricht, zwei applaudieren. Christian rückt die Krawatte zurecht, die er nicht trägt. „Vice President. Hab ich doch gesagt.“',
    fail: 'Auf der Leinwand steht ein Minus.',
    time: 'Punkt neun. Die alten Folien laufen, in Rot. Christian sagt, der Markt habe das falsch verstanden.',
  },
  things: { chart: { art: `${A}q-chart`, label: 'Chart' } },
  legend: {
    d: { art: 'q-kopierer', name: 'Drucker', ms: 3000, gives: 'chart', say: 'Plus 70 Prozent, in Farbe. Der Toner reicht für die Wahrheit.' },
    a: { art: `${A}q-leinwand`, name: 'Laptop an der Leinwand', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 4: Jahresergebnis. Jetzt stimmt es.' },
    b: { art: `${A}q-leinwand`, name: 'Beamer in der Regie', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 9: Ausblick. Nach oben, wohin sonst.' },
    c: { art: `${A}q-leinwand`, name: 'Handouts für den Vorstand', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 12: Boni. Die Zahl lasse ich offen.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    e: { art: 'q-kaffee', name: 'Espressomaschine', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'ZISCH! BRRRRR!' }, done: 'Gleich zischt sie.', say: 'Doppelter Espresso für alle. Geht aufs Haus. Auf welches, ist egal.' },
    u: { art: 'q-aushang', name: 'Mitarbeiter des Monats', ms: 2000, quiet: true, done: 'Gesucht.', say: 'Mein Bild hing hier. Da, wo jetzt der Feuerlöscher hängt.' },
    n: { art: 'q-tuerschild', name: 'Besucherliste', ms: 2000, quiet: true, done: 'Eingetragen.', say: 'Rüther, Vice President. Grund des Besuchs: Richtigstellung.' },
  },
  lines: { viktor: VIKTOR_MIT },
  layouts: [{
    id: 'etage', name: '34. Stock, Konferenzsaal', gate: [3, 2], map: etage,
    variants: [{
      id: 'neun', name: 'Kurz vor neun', desc: 'Der Vorstand sitzt schon am Tisch. Am Empfang klingelt das Telefon, ein Assistent pendelt zwischen Teeküche und Saal, und nach einer halben Minute kommt Viktor aus dem Aufzug.',
      enemies: [
        { type: 'm01-empfang', at: [13, 13], dir: 180, look: [180, 135, 225], takt: { a: 10_000, b: 5000, dir: 0 } },
        { type: 'm01-banker', at: [26, 9], dir: 90, takt: true },
        { type: 'm01-banker', at: [36, 9], dir: 90, takt: true },
        { type: 'm01-banker', at: [29, 16], dir: 270, takt: true },
        { type: 'm01-banker', at: [35, 16], dir: 270, takt: true },
        { type: 'm01-assistent', at: [26, 23], dir: 0, patrol: [[26, 23, 4000], [32, 18, 3000], [38, 23, 4000]] },
        { type: 'm01-assistent', at: [20, 3], dir: 90, patrol: [[20, 3, 2500], [20, 22, 2500]] },
        { type: 'viktor', at: [5, 11], dir: 0, start: 30_000, ...MIT },
      ],
    }, {
      id: 'pause', name: 'Kaffeepause', desc: 'Der Vorstand steht in der Teeküche und im Flur, der Saal ist fast leer. Dafür räumt dort ein Assistent auf, und Viktor wartet schon am Empfang.',
      over: { takt: null },
      enemies: [
        { type: 'm01-empfang', at: [10, 12], dir: 0, patrol: [[10, 12, 6000, 180], [14, 5, 5000, 180]] },
        { type: 'm01-banker', at: [30, 23], dir: 180, look: [180, 0] },
        { type: 'm01-banker', at: [34, 22], dir: 0, look: [0, 270] },
        { type: 'm01-banker', at: [20, 10], dir: 90, patrol: [[20, 10, 5000], [20, 17, 5000]] },
        { type: 'm01-assistent', at: [38, 10], dir: 90, patrol: [[38, 10, 3000], [39, 13, 3000], [25, 16, 3000], [25, 8, 3000]] },
        { type: 'm01-assistent', at: [12, 22], dir: 0, look: [0, 270] },
        { type: 'viktor', at: [15, 15], dir: 180, start: 30_000, ...MIT },
      ],
    }],
  }, {
    id: 'raeume', name: '35. Stock, Besprechungsräume', gate: [3, 12], map: raeume,
    legend: {
      a: { art: `${A}q-leinwand`, name: 'Bildschirm im Raum Rhein', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 4: Jahresergebnis. Jetzt stimmt es.' },
      b: { art: `${A}q-leinwand`, name: 'Bildschirm im Raum Main', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 9: Ausblick. Nach oben, wohin sonst.' },
      c: { art: `${A}q-leinwand`, name: 'Leinwand im Raum Hudson', ms: 3500, quiet: true, needs: 'chart', goal: true, done: 'Getauscht!', say: 'Folie 12: Boni. Die Zahl lasse ich offen.' },
    },
    over: { takt: { a: 12_000, b: 8000, at: [27, 25], label: 'Alle schauen auf die Leinwand' } },
    variants: [{
      id: 'neun', name: 'Kurz vor neun', desc: 'Der Vorstand sitzt im Raum Hudson. Auf dem Flur läuft ein Assistent auf und ab, der Empfang steht an den Aufzügen, und nach einer halben Minute kommt Viktor.',
      enemies: [
        { type: 'm01-empfang', at: [9, 13], dir: 180, look: [180, 90, 0], takt: { a: 10_000, b: 5000, dir: 270 } },
        { type: 'm01-banker', at: [19, 19], dir: 90, takt: true },
        { type: 'm01-banker', at: [23, 19], dir: 90, takt: true },
        { type: 'm01-banker', at: [21, 23], dir: 270, takt: true },
        { type: 'm01-assistent', at: [12, 14], dir: 0, patrol: [[12, 14, 2500], [36, 13, 2500]] },
        { type: 'm01-assistent', at: [26, 19], dir: 90, patrol: [[26, 19, 4000], [26, 24, 3000], [19, 24, 4000]] },
        { type: 'm01-assistent', at: [35, 7], dir: 180, look: [180, 90] },
        { type: 'm01-assistent', at: [12, 8], dir: 270, patrol: [[12, 8, 4000], [9, 4, 4000]] },
        { type: 'viktor', at: [5, 12], dir: 0, start: 30_000, ...MIT },
      ],
    }, {
      id: 'pause', name: 'Kaffeepause', desc: 'Der Vorstand steht in der Teeküche, im Raum Hudson lüftet ein Assistent. Im Raum Rhein räumt jemand auf. Viktor wartet schon auf dem Flur.',
      over: { takt: null },
      enemies: [
        { type: 'm01-empfang', at: [34, 13], dir: 180, look: [180, 90] },
        { type: 'm01-banker', at: [10, 22], dir: 0, look: [0, 270] },
        { type: 'm01-banker', at: [14, 20], dir: 180, look: [180, 90] },
        { type: 'm01-banker', at: [12, 18], dir: 90, patrol: [[12, 18, 5000], [12, 14, 5000]] },
        { type: 'm01-assistent', at: [9, 7], dir: 270, patrol: [[9, 7, 3000], [14, 4, 5000, 0]] },
        { type: 'm01-assistent', at: [24, 18], dir: 0, look: [0, 90, 180] },
        { type: 'm01-assistent', at: [36, 14], dir: 180, patrol: [[36, 14, 2500], [18, 13, 2500]] },
        { type: 'viktor', at: [30, 14], dir: 180, start: 30_000, ...MIT },
      ],
    }],
  }],
};

// ---------- Hardware-Wallet für den Hedgefonds ----------
// Kette: PS3-Karton von der Sackkarre (q) → Chefbüro (x), Serverraum (y), Handelstisch (z). Die Zugangskarte aus der Garderobe (g, suchen)
// öffnet die Abkürzung in den Serverraum. Ramona räumt auf: Sie nimmt Kartons ab (Variante 1) bzw. trägt den vom Handelstisch zurück (Variante 2),
// zweimal, dann macht sie Feierabend (genug). Zurückgeworfen wird niemand.
const KARTON = { art: `${A}q-ablage`, ms: 3500, quiet: true, needs: 'karton', goal: true, done: 'Geliefert!' };
const turm = plan(44, 26)
  .room(1, 18, 8, 24).room(2, 20, 4, 22, 'P')                               // Lieferzone mit Lastenaufzug
  .room(1, 1, 8, 16)                                                        // Poststelle und Garderobe
  .room(10, 14, 20, 24)                                                     // Lobby mit Aufzügen
  .room(10, 1, 30, 12)                                                      // Großraumbüro
  .room(22, 14, 30, 24)                                                     // Handelsraum
  .room(32, 1, 42, 9).room(32, 11, 42, 24)                                  // Chefbüro, Serverraum
  .put('D', [9, 21], [4, 17], [9, 8], [15, 13], [21, 19], [26, 13], [31, 5], [37, 10])
  .put('L', [31, 18])
  .put('q', [7, 23]).put('x', [42, 6]).put('y', [42, 20]).put('z', [26, 19])
  .put('g', [1, 3], [1, 7], [1, 11]).put('b', [20, 1]).put('p', [33, 1]).put('f', [22, 24])
  .h('~', 4, 12, 28, 4).h('~', 5, 12, 28, 4).h('~', 8, 14, 26, 4).h('~', 9, 14, 26, 4) // Schreibtischreihen
  .put('~', [4, 5], [5, 5], [4, 12], [5, 12], [12, 16], [13, 16], [17, 22], [18, 22], [11, 23], [24, 16], [28, 16], [24, 22], [28, 22], [35, 5], [36, 5], [39, 7], [34, 3],
    [34, 14], [34, 15], [38, 14], [38, 15], [34, 21], [34, 22], [38, 21], [38, 22], [6, 19], [6, 15])
  .put('T', [10, 14], [20, 14], [10, 24], [20, 24], [32, 9], [42, 9])
  .rows();
const chefetage = plan(42, 28)
  .room(1, 1, 7, 7).room(2, 3, 4, 5, 'P')                                   // Lieferzone mit Lastenaufzug
  .room(1, 9, 7, 26)                                                        // Poststelle und Garderobe
  .room(9, 1, 40, 5)                                                        // Galerie
  .room(9, 7, 22, 17).room(24, 7, 40, 17)                                   // Handelsraum, Großraumbüro
  .room(9, 19, 19, 26).room(21, 19, 30, 26).room(32, 19, 40, 26)            // Serverraum, Lobby, Chefbüro
  .put('D', [8, 4], [4, 8], [8, 13], [15, 6], [32, 6], [23, 12], [25, 18], [36, 18], [31, 22])
  .put('L', [14, 18]).put('D', [20, 22])
  .put('q', [7, 1]).put('x', [40, 25]).put('y', [9, 25]).put('z', [16, 12])
  .put('g', [1, 12], [1, 17], [1, 22]).put('b', [40, 7]).put('p', [32, 26]).put('f', [9, 7])
  .h('~', 10, 27, 37, 5).h('~', 11, 27, 37, 5).h('~', 14, 27, 37, 5).h('~', 15, 27, 37, 5)
  .put('~', [12, 3], [13, 3], [20, 2], [21, 2], [28, 3], [29, 3], [36, 2], [12, 9], [13, 9], [19, 9], [12, 15], [19, 15], [20, 15], [4, 14], [5, 14], [4, 20], [5, 20], [5, 24],
    [12, 21], [12, 22], [16, 21], [16, 22], [16, 25], [23, 21], [28, 24], [28, 20], [34, 21], [35, 21], [38, 23], [35, 24])
  .put('T', [9, 1], [40, 1], [21, 19], [30, 19], [21, 26], [30, 26])
  .rows();

const RAMONA_RAEUMT = {
  sus: ['Was wird das? Hier wird nichts mehr geliefert.'],
  take: ['Feierabend! Der Karton geht zurück.', 'Alles muss raus. Das hier auch.', 'Nach fünf nimmt hier keiner mehr was an. Ich schon gar nicht.'],
  reset: ['Feierabend! Das steht hier nur rum.', 'Wer stellt das hier ab? Zurück damit.'],
  talk: ['Feierabend! Hast du die Uhr nicht gesehen?', 'Ich arbeite hier nicht. Ich räume nur auf. Aus Prinzip.'], calm: ['Dann eben morgen. Morgen ist auch Feierabend.'],
};
export const wallet = {
  id: 'm01-wallet', name: 'Hardware-Wallet für den Hedgefonds', place: 'Hedgefonds-Turm, 48. Stock', theme: 'm01-turm', timeMs: null, nofight: true, finish: 'goal', key: 'zugang',
  objective: { type: 'do', label: '3 PS3-Kartons ausliefern', art: `${A}q-karton` },
  intro: 'Micha hat einem Hedgefonds drei Hardware-Wallets verkauft. Geliefert werden drei PS3 im Originalkarton. Ramona räumt heute im Turm auf, aus Prinzip.',
  hint: 'Bringt je einen Karton ins Chefbüro, in den Serverraum und auf den Handelstisch.',
  tipps: [
    { id: 'karton', sagt: 'Jeder trägt einen Karton. Mit Karton ist man langsamer.', wann: { ab: 1500 } },
    { id: 'ramona', sagt: 'Ramona räumt Kartons zurück auf die Sackkarre. Nach dem zweiten macht sie selbst Feierabend.', wann: { gegner: 'ramona' } },
    { id: 'spind', sagt: 'In einem der Spinde hängt eine Zugangskarte. Sie öffnet die Seitentür zum Serverraum. Es geht auch ohne.', wann: { nah: 'g' } },
    { id: 'alarm', sagt: 'Kursalarm am Terminal: Danach rennen alle Analysten dorthin.', wann: { nah: 'b' } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [...'zxy'].map(z => ({ sache: 'karton', q: 'q', z })), holen: 'PS3-Karton holen: Sackkarre', bringen: (st, o) => `Karton liefern: ${o ? st.legend[o.ch].name : 'nächster Kunde'}` })],
    mit: genug({ ramona: { n: 2, msg: 'Ramona macht Feierabend. Sie hat es ja oft genug gesagt.' } }),
  }),
  texts: {
    success: 'Drei Kartons, drei Unterschriften. Der Fondsmanager hält die PS3 ans Ohr und nickt: „Cold Storage. Man hört gar nichts.“ Micha sagt, das Blu-ray-Laufwerk sei ein Sicherheitsmerkmal.',
    fail: 'Die Hardware-Wallets stehen noch auf der Sackkarre.',
  },
  things: { karton: { art: `${A}q-karton`, label: 'PS3-Karton', slow: 0.75 }, zugang: { art: `${A}q-ausweis`, label: 'Zugangskarte' } },
  legend: {
    q: { art: `${A}q-karton`, name: 'Sackkarre mit Kartons', ms: 2000, quiet: true, gives: 'karton', say: 'Originalverpackt. Also wieder zugeklebt.' },
    x: { ...KARTON, name: 'Schreibtisch im Chefbüro', say: 'Hardware-Wallet. Mit Blu-ray-Laufwerk. Hat sonst keiner.' },
    y: { ...KARTON, name: 'Rack im Serverraum', say: 'Cold Storage. Die wird nie wieder warm, der Lüfter ist hin.' },
    z: { ...KARTON, name: 'Handelstisch', say: 'Der Controller ist für die Zwei-Faktor-Authentifizierung.' },
    g: { art: 'q-spind', name: 'Garderobe', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'zugang', done: 'Eine Zugangskarte!', empty: 'Nur eine Weste. Dieselbe wie in den anderen Spinden.', trap: 'Ein Stapel Fleece-Westen kippt raus!', trapMs: 5000, say: 'Auf dem Foto ist einer mit Weste. Passt also zu jedem.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    b: { art: 'q-pc', name: 'Terminal mit Kursalarm', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'PIEP! PIEP! KURSALARM!' }, done: 'Gleich piept es.', say: 'Alarm bei minus 0,01 Prozent. Die rennen alle.' },
    p: { art: `${A}q-pokal`, name: 'Pokal im Chefbüro', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Hedgefonds des Jahres 2008“. Mutiges Jahr für einen Pokal.' },
    f: { art: 'q-aushang', name: 'Flipchart', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Strategie: „Günstig kaufen, teuer verkaufen.“ Dafür haben die studiert.' },
  },
  lines: { ramona: RAMONA_RAEUMT },
  layouts: [{
    id: 'turm', name: '48. Stock, Handelsetage', gate: [3, 19], map: turm,
    variants: [{
      id: 'feierabend', name: 'Kurz vor Feierabend', desc: 'Im Großraum starren die Analysten auf ihre Bildschirme und schauen nur ab und zu auf. An den Aufzügen steht die Security. Ramona dreht ihre Runde und nimmt jedem den Karton ab, den sie damit sieht.',
      enemies: [
        { type: 'm01-security', at: [15, 19], dir: 270, look: [270, 0] },
        { type: 'm01-analyst', at: [13, 6], dir: 90, takt: { a: 6000, b: 9000, dir: 270 } },
        { type: 'm01-analyst', at: [21, 6], dir: 90, takt: { a: 6000, b: 9000, dir: 270, offset: 5000 } },
        { type: 'm01-analyst', at: [25, 10], dir: 90, takt: { a: 6000, b: 9000, dir: 270, offset: 10_000 } },
        { type: 'm01-analyst', at: [38, 4], dir: 180, look: [180, 90] },
        { type: 'ramona', at: [12, 20], dir: 0, confiscate: true, talks: 5000, patrol: [[12, 20, 3000], [15, 11, 2000], [28, 11, 3000], [27, 17, 3000], [19, 21, 2000]] },
      ],
    }, {
      id: 'ueberstunden', name: 'Überstunden', desc: 'Die Analysten bleiben länger und laufen herum. Ramona hat sich den Handelsraum vorgenommen: Was auf dem Handelstisch steht, trägt sie zurück, sobald sie vorbeikommt.',
      enemies: [
        { type: 'm01-security', at: [13, 22], dir: 0, patrol: [[13, 22, 2500], [18, 16, 2500]] },
        { type: 'm01-security', at: [34, 3], dir: 180, look: [180, 270] },
        { type: 'm01-analyst', at: [12, 2], dir: 0, patrol: [[12, 2, 3000], [28, 2, 3000]] },
        { type: 'm01-analyst', at: [28, 7], dir: 180, patrol: [[28, 7, 3000], [11, 7, 3000]] },
        { type: 'm01-analyst', at: [21, 10], dir: 90, takt: { a: 6000, b: 9000, dir: 270 } },
        { type: 'm01-analyst', at: [36, 17], dir: 90, patrol: [[36, 17, 4000], [40, 23, 4000]] },
        { type: 'm01-analyst', at: [5, 9], dir: 270, look: [270, 180] },
        { type: 'ramona', at: [23, 15], dir: 0, resets: 'z', talks: 5000, patrol: [[23, 15, 3000], [29, 15, 3000], [27, 20, 2000], [29, 23, 3000], [23, 23, 3000]] },
      ],
    }],
  }, {
    id: 'chefetage', name: '49. Stock, Chefetage', gate: [3, 2], map: chefetage,
    variants: [{
      id: 'feierabend', name: 'Kurz vor Feierabend', desc: 'Auf der Galerie läuft die Security, im Großraum sitzen die Analysten. Ramona dreht ihre Runde durch Handelsraum und Lobby und nimmt jedem den Karton ab, den sie damit sieht.',
      enemies: [
        { type: 'm01-security', at: [11, 4], dir: 0, patrol: [[11, 4, 2500], [38, 4, 2500]] },
        { type: 'm01-security', at: [25, 23], dir: 180, look: [180, 270, 0] },
        { type: 'm01-analyst', at: [28, 12], dir: 90, takt: { a: 6000, b: 9000, dir: 270 } },
        { type: 'm01-analyst', at: [33, 12], dir: 90, takt: { a: 6000, b: 9000, dir: 270, offset: 5000 } },
        { type: 'm01-analyst', at: [38, 13], dir: 180, takt: { a: 6000, b: 9000, dir: 0, offset: 10_000 } },
        { type: 'm01-analyst', at: [34, 23], dir: 180, look: [180, 270] },
        { type: 'm01-analyst', at: [4, 16], dir: 90, patrol: [[4, 16, 4000], [4, 23, 4000]] },
        { type: 'ramona', at: [11, 12], dir: 0, confiscate: true, talks: 5000, patrol: [[11, 12, 3000], [21, 12, 2000], [26, 12, 3000], [25, 20, 3000], [26, 8, 2000], [21, 8, 2000]] },
      ],
    }, {
      id: 'ueberstunden', name: 'Überstunden', desc: 'Die Analysten laufen zwischen Großraum und Lobby hin und her. Ramona hat sich den Handelsraum vorgenommen: Was auf dem Handelstisch steht, trägt sie zurück, sobald sie vorbeikommt.',
      enemies: [
        { type: 'm01-security', at: [38, 3], dir: 180, patrol: [[38, 3, 2500], [22, 3, 2500]] },
        { type: 'm01-security', at: [23, 24], dir: 0, look: [0, 270] },
        { type: 'm01-analyst', at: [26, 9], dir: 0, patrol: [[26, 9, 3000], [39, 9, 3000]] },
        { type: 'm01-analyst', at: [39, 13], dir: 180, patrol: [[39, 13, 3000], [25, 16, 3000], [25, 21, 3000]] },
        { type: 'm01-analyst', at: [35, 22], dir: 180, look: [180, 90] },
        { type: 'm01-analyst', at: [13, 23], dir: 0, look: [0, 270] },
        { type: 'm01-analyst', at: [5, 11], dir: 90, look: [90, 0] },
        { type: 'ramona', at: [11, 9], dir: 0, resets: 'z', talks: 5000, patrol: [[11, 9, 3000], [20, 10, 3000], [17, 13, 2000], [20, 16, 3000], [11, 16, 3000]] },
      ],
    }],
  }],
};
