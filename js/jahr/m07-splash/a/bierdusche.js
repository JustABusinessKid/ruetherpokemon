// 15.7. „Die Bierdusche“ (40×28, Christian solo): 70 Dosenbier in die Schaumkanone füllen, sieben Zehnerpacks.
// An der Kanone gilt Stehenbleiben mit Gefahr (hold): pumpen, bis der Druck stimmt, dann weg; zu lange = Überdruck, das Pack ist hin
// und alle hören es. Hildegard will Wasser, kein Bier: Sie nimmt jedes Pack ab, das sie sieht (confiscate). Ramona, Micha und Viktor
// stehen als Partygäste im Weg, alle mit echtem Gesicht.
import { fuehrung } from '../../../quest/schritte.js';
import { plan, A, BASIS, stellen, holBring } from './bau.js';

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
  ...BASIS, id: 'm07-bierdusche', name: 'Die Bierdusche', place: 'Hüttenbergstraße 55, Hof und Garten', theme: 'm07-garten', solo: 'christian', padArt: 'q-auto',
  objective: { type: 'do', label: '70 Dosenbier in die Schaumkanone füllen (7 Zehnerpacks)', art: A('q-bierpack') },
  regie: fuehrung({ schritte: [{
    ziele: holBring('uqv', 'bier', 'x'), fertig: st => stellen(st, 'x')[0].done,
    text(st, z) {
      const b = st.units[0].busy;
      if (b?.hold) return b.ready ? 'Druck steht: sofort weggehen!' : 'Pumpen: stehen bleiben, bis es zischt';
      return z?.ch === 'x' ? 'Bier einfüllen: Kanone auf der Terrasse' : `Bier holen: ${{ v: 'Kellerschacht am Haus', q: 'Kühlschrank in der Garage' }[z?.ch] || 'Kofferraum, oben links'}`;
    },
  }], mit: {
    // Was Hildegard abnimmt, trägt sie in den Keller: Es liegt danach im Kellerschacht, dem kürzesten Weg zur Kanone
    gestellt(st, e, u) { const v = stellen(st, 'v')[0]; if (e.opt.confiscate && u.thing && v.count) u.thingFrom = v.id; },
  } }),
  intro: 'Christian baut eine Schaumkanone für die Party: 70 Dosenbier, ein Kompressor, plus 70 Prozent Schaum. Hildegard will Wasser. Jedes Bier, das sie sieht, wandert zurück in den Keller.',
  hint: 'Trag sieben Zehnerpacks einzeln zur Kanone auf der Terrasse, und halt sie aus Hildegards Blick.',
  tipps: [
    { id: 'hildegard', sagt: 'Hildegard interessiert nur Bier. Ohne Pack kommst du an ihr vorbei, mit Pack nimmt sie es dir ab.', wann: { hand: 'bier', gegner: 'hildegard', r: 9 } },
    { id: 'pumpen', sagt: 'An der Kanone stehen bleiben, bis der Druck steht. Dann sofort weg, sonst fliegt dir das Pack um die Ohren.', wann: { hand: 'bier', nah: 'x', r: 6 } },
    { id: 'gaeste', sagt: 'Die Familie steht im Weg und hat Redebedarf. Wer um die Blickkegel herumgeht, spart sich das.', wann: { gegner: ['ramona', 'micha', 'viktor'], r: 5 } },
    { id: 'radio', sagt: 'Das Radio am Gartenhaus lockt alle in Hörweite an, auch Hildegard.', wann: { erwischt: 2 }, an: [3, 18] },
  ],
  texts: {
    success: 'Die siebzigste Dose zischt, der Kompressor hustet, und über Hildegards Terrasse geht eine Wand aus Schaum nieder. „Plus 70 Prozent!“, ruft Christian. Hildegard steht mittendrin, den Gartenschlauch in der Hand, und sagt nur: „Junge. Das wischst du auf.“',
    fail: 'Die Kanone bleibt trocken. Hildegard füllt sie mit Leitungswasser.',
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
    q: { art: A('q-kuehlschrank'), name: 'Kühlschrank in der Garage', n: 2, ms: 1500, quiet: true, gives: 'bier', say: 'Eiskalt. Das ist eine Wertanlage.' },
    v: { art: 'q-kiste', name: 'Kellerschacht', n: 3, ms: 2000, quiet: true, gives: 'bier', say: 'Mamas Keller. Hier lagert, was sie mir schon mal abgenommen hat.' },
    x: { art: A('q-schaumkanone'), name: 'Schaumkanone', ms: 3000, needs: 'bier', goal: true, n: 7, tall: true, hold: { over: 5000, noise: 9, text: 'ÜBERDRUCK!' }, done: 'Zehn Dosen drin!', say: 'Druck steht. Plus 70 Prozent Schaum.' },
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
        { type: 'hildegard', at: [23, 12], dir: 90, confiscate: true, patrol: [[23, 12, 4000, 90], [35, 14, 4000, 180], [35, 22, 3000, 270], [29, 25, 2000, 180], [12, 25, 3000, 0], [12, 15, 3000, 90]] },
        { type: 'ramona', at: [24, 18], dir: 0, look: [0, 315] },
        { type: 'micha', at: [10, 21], dir: 0, look: [0, 90] },
        { type: 'viktor', at: [36, 5], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'kaffeezeit', name: 'Kaffeezeit', desc: 'Hildegard pendelt zwischen Garage und Hofecke: Sie ahnt, wo das Bier liegt, und redet hinten lange über den Zaun. Viktor sitzt dort im Schatten, Micha liegt am Radio, Ramona zählt in der Einfahrt Getränkekisten.',
      enemies: [
        { type: 'hildegard', at: [37, 6], dir: 180, confiscate: true, talks: 5000, patrol: [[37, 6, 9000, 270], [10, 9, 2500, 270]] },
        { type: 'viktor', at: [34, 18], dir: 180, look: [180, 270] },
        { type: 'micha', at: [5, 17], dir: 90, look: [90, 0] },
        { type: 'ramona', at: [2, 12], dir: 0, look: [0, 270] },
      ],
    }],
  }],
};
