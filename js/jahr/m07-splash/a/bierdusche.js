// 15.7. „Die Bierdusche“ (40×28, Christian solo): 70 Dosenbier in die Schaumkanone füllen, sieben Zehnerpacks.
// An der Kanone gilt Stehenbleiben mit Gefahr (hold): pumpen, bis der Druck stimmt, dann weg; zu lange = Überdruck, das Pack ist hin
// und alle hören es. Hildegard will Wasser, kein Bier: Sie nimmt jedes Pack ab, das sie sieht (confiscate). Ramona, Micha und Viktor
// stehen als Partygäste im Weg, alle mit echtem Gesicht.
import { plan, A, BASIS } from './bau.js';

const hof = () => plan(40, 28)
  .room(1, 1, 38, 26)
  .room(1, 1, 11, 12, ':').room(22, 11, 36, 20, ':').room(11, 10, 21, 11, ':')            // Einfahrt, Terrasse, Weg am Haus
  .block(2, 7, 7, 11).block(13, 1, 26, 9)                                                 // Garage, Haus
  .room(2, 2, 4, 4, 'P')
  .h('T', 13, 1, 18).put('.', [6, 13], [12, 13])                                          // Hecke zwischen Einfahrt und Garten, zwei Lücken
  .v('T', 20, 14, 25).put('.', [20, 19])                                                  // Hecke vor der Terrasse, eine Lücke
  .h('T', 23, 22, 37).put('.', [29, 23])                                                  // Hecke am Südrand, eine Lücke
  .put('T', [37, 2], [30, 3], [8, 22], [15, 17], [34, 25])
  .put('~', [10, 6], [12, 16], [16, 21], [25, 22], [33, 21], [27, 12], [34, 13], [9, 18], [5, 20], [16, 25], [37, 16], [24, 16], [25, 16], [31, 7], [35, 8]);

export const bierdusche = {
  ...BASIS, id: 'm07-bierdusche', name: 'Die Bierdusche', place: 'Hüttenbergstraße 55, Hof und Garten', theme: 'm07-garten', solo: 'christian', strikes: 3, padArt: 'q-auto',
  objective: { type: 'do', label: '70 Dosenbier in die Schaumkanone füllen (7 Zehnerpacks)', art: A('q-bierpack') },
  intro: 'Für die Party nach dem Splash baut Christian eine Schaumkanone: 70 Dosenbier, ein Kompressor, plus 70 Prozent Schaum. Hildegard hat andere Pläne. Auf ihrem Fest wird mit Wasser gespritzt, und jedes Bier, das sie sieht, wandert zurück in den Keller. Christian hat vorgesorgt: Bier liegt im Kofferraum, im Kühlschrank in der Garage und im Kellerschacht.',
  hint: 'Jedes Zehnerpack einzeln zur Kanone auf der Terrasse tragen. Dort stehen bleiben, bis der Druck stimmt, dann sofort weggehen: Wer zu lange pumpt, dem fliegt das Pack um die Ohren, und Hildegard hört es bis in die Küche. Sie dreht ihre Runde und nimmt jedem das Bier ab, den sie sieht. Das Radio im Garten lockt alle in Hörweite an. Nach drei Verwarnungen geht es zurück zur Kanone, vor der ersten Füllung zum Auto.',
  texts: {
    success: 'Die siebzigste Dose zischt, der Kompressor hustet, und über Hildegards Terrasse geht eine Wand aus Schaum nieder. „Plus 70 Prozent!“, ruft Christian. Hildegard steht mittendrin, den Gartenschlauch in der Hand, und sagt nur: „Junge. Das wischst du auf.“',
    fail: 'Die Kanone bleibt trocken. Hildegard füllt sie mit Leitungswasser.',
    thrown: 'Hildegard bringt Christian eigenhändig weg vom Bier: „Junge, das bleibt im Keller!“',
  },
  lines: {
    hildegard: { sus: ['Junge? Was trägst du da?'], talk: ['Auf meinem Fest wird mit Wasser gespritzt. Mit Wasser!', 'Siebzig Dosen? Und wer bringt die alle weg?', 'Junge, komm mal her! Hauch mich mal an.'], take: ['Bier? Das kommt zurück in den Keller.', 'Gib her. Wasser ist auch nass.'], help: ['Zeig mal deine Hände. Leer? Dann trag die Stühle raus.'], calm: ['Ich muss nach dem Kartoffelsalat sehen.'] },
    ramona: { talk: ['Dosenbier? Was kostet die Palette? Ich nehm alle.', 'Das Buffet ist noch gut. Das ist erst nächstes Jahr abgelaufen.', 'Feierabend ist erst, wenn der Tisch gedeckt ist.'] },
    micha: { talk: ['Warte kurz, ich bin im Endgegner.', 'Die Musik hab ich schon gebrannt. Alle Sommerhits seit 2003.', 'Leg das Bier nicht auf die PS3.'] },
    viktor: { talk: ['Schaum ist auch nur Wasser mit Meinung. Das diskutieren wir jetzt aus.', 'Ich steh hier hinten, weil hier keiner spritzt.', 'Rein rechnerisch reichen 69 Dosen. Eine trink ich.'] },
  },
  things: { bier: { art: A('q-bierpack'), label: 'Zehnerpack Dosenbier', slow: 0.9 } },
  legend: {
    u: { art: 'q-auto', name: 'Kofferraum', ms: 1500, quiet: true, gives: 'bier', say: 'Im Kofferraum ist es kühler als im Depot. Gefühlt.' },
    q: { art: A('q-kuehlschrank'), name: 'Kühlschrank in der Garage', ms: 1500, quiet: true, gives: 'bier', say: 'Eiskalt. Das ist eine Wertanlage.' },
    v: { art: 'q-kiste', name: 'Kellerschacht', ms: 2000, quiet: true, gives: 'bier', say: 'Mamas Keller. Hier lagert, was sie mir schon mal abgenommen hat.' },
    x: { art: A('q-schaumkanone'), name: 'Schaumkanone', ms: 3000, needs: 'bier', goal: true, n: 7, cp: true, tall: true, hold: { over: 3000, noise: 9, text: 'ÜBERDRUCK!' }, done: 'Zehn Dosen drin!', say: 'Druck steht. Plus 70 Prozent Schaum.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    r: { art: A('q-radio'), name: 'Radio am Gartenhaus', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'ATEMLOS! VOLLE LAUTSTÄRKE!' }, done: 'Gleich läuft der Schlager.', say: 'Der Regler geht bis zehn. Ich nehm elf.' },
    g: { art: A('q-grill'), name: 'Grill', ms: 2000, quiet: true, done: 'Vorgeheizt.', say: 'Läuft seit elf Uhr. Die Kohle ist im Plus.' },
    z: { art: 'q-zettel', name: 'Hildegards Einkaufszettel', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Wasser, Wasser, Sprudel, Wasser. Das ist kein Einkaufszettel, das ist ein Fehlinvestment.' },
  },
  layouts: [{
    id: 'hof', name: 'Einfahrt, Garten und Terrasse', gate: [9, 2],
    map: hof().put('u', [5, 3]).put('q', [8, 9]).put('v', [17, 10]).put('x', [30, 15]).put('r', [3, 18]).put('g', [35, 12]).put('z', [22, 10]).rows(),
    variants: [{
      id: 'vormittag', name: 'Vormittag, alles wird aufgebaut', desc: 'Hildegard läuft die große Runde: Terrasse, Südhecke, Garten und zurück. Ramona deckt das Buffet, Micha sitzt mit dem Handy auf dem Rasen, Viktor steht hinter dem Haus, wo keiner spritzt.',
      enemies: [
        { type: 'hildegard', at: [23, 12], dir: 90, confiscate: true, always: true, talks: 5000, patrol: [[23, 12, 4000, 90], [35, 14, 4000, 180], [35, 22, 3000, 270], [29, 25, 2000, 180], [12, 25, 3000, 0], [12, 15, 3000, 90]] },
        { type: 'ramona', at: [24, 18], dir: 0, look: [0, 315] },
        { type: 'micha', at: [10, 21], dir: 0, look: [0, 90] },
        { type: 'viktor', at: [36, 5], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'kaffeezeit', name: 'Kaffeezeit', desc: 'Hildegard pendelt zwischen Garage, Kellerschacht und Küchenfenster: Sie ahnt, wo das Bier liegt. Dafür ist die Terrasse freier. Viktor sitzt dort im Schatten, Micha liegt am Radio, Ramona zählt in der Einfahrt Getränkekisten.',
      enemies: [
        { type: 'hildegard', at: [10, 9], dir: 180, confiscate: true, always: true, talks: 5000, patrol: [[10, 9, 3500, 180], [16, 11, 3500, 0], [27, 10, 3500, 90], [16, 11, 0]] },
        { type: 'viktor', at: [34, 18], dir: 180, look: [180, 270] },
        { type: 'micha', at: [5, 17], dir: 90, look: [90, 0] },
        { type: 'ramona', at: [9, 5], dir: 0, look: [0, 90] },
      ],
    }],
  }],
};
