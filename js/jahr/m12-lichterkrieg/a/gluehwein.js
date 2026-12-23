// 5.12. „Glühwein gegen Bitcoin“: Christians Bude auf dem Weihnachtsmarkt nimmt nur Lightning. Vier Kunden an vier Stehtischen
// wollen Glühwein, und jeder muss per Lightning zahlen: Becher hinbringen, QR-Code hinhalten, bis die Zahlung durch ist, dann sofort
// weg (Engine-Baustein hold: zu lange hingehalten = doppelt bezahlt, Geschrei, zählt nicht). Das Ordnungsamt nimmt jeden Becher ab,
// der ohne Kassenbon unterwegs ist; Hildegard will bar zahlen.
import { plan, BASIS, art, fremd, laerm, fund } from './bau.js';
import { fuehre, alle, offen, fuer } from './fuehren.js';

const markt = () => plan(40, 24).room(1, 1, 38, 22)
  .block(17, 2, 22, 4)                                                              // Christians Bude
  .block(4, 4, 8, 6).block(30, 4, 35, 6).block(4, 14, 8, 16).block(31, 14, 35, 16)  // vier Buden der Konkurrenz
  .block(17, 11, 22, 13)                                                            // Kinderkarussell
  .room(2, 19, 4, 21, 'P');
const KUNDE = { art: art('lightning'), ms: 3500, needs: 'gluehwein', goal: true, quiet: true, hold: { over: 6000, noise: 9, text: 'DOPPELT BEZAHLT! Der Kunde will sein Geld zurück.' }, done: 'Zahlung bestätigt.' };

export const gluehwein = {
  ...BASIS, id: 'm12-gluehwein', name: 'Glühwein gegen Bitcoin', place: 'Weihnachtsmarkt, Christians Bude', theme: 'markt',
  objective: { type: 'do', label: 'Vier Glühwein per Lightning kassieren', art: art('lightning') },
  intro: 'Christians Bude auf dem Weihnachtsmarkt nimmt nur Lightning. „Kein Bargeld, keine Karte, keine Diskussion.“ Vier Kunden stehen ratlos mit ihren Handys an den Stehtischen und warten auf ihren Glühwein.',
  hint: 'Becher an der Bude holen, zum Kunden bringen und stehen bleiben, bis bezahlt ist. Dann sofort weg, sonst bucht es doppelt ab.',
  regie: fuehre({
    warte: 'Stehen bleiben, bis bezahlt ist',
    ziele: st => { const mit = fuer(st, 'gluehwein', offen(st, 'abcd')); return mit.length ? mit : alle(st, 'g'); },
    text: (st, z) => (z.ch === 'g' ? 'Glühwein holen: Christians Bude' : `Kassieren: ${st.legend[z.ch].name.replace('Stehtisch: ', '')}`),
  }),
  tipps: [
    { id: 'm12-zahlung', wann: { nah: 'abcd', r: 3 }, sagt: 'Stehen bleiben, bis die Zahlung bestätigt ist. Dann sofort weg: Wer den Code zu lange hinhält, kassiert doppelt.' },
    { id: 'm12-amt', wann: { gegner: 'ordnungsamt' }, sagt: 'Das Ordnungsamt nimmt jeden Becher ab, den es sieht. Ist der Blickkegel weg, schreibt es gerade etwas auf.' },
    { id: 'm12-los', wann: { nah: 'l', r: 5 }, sagt: 'Die Lostrommel lockt alle in Hörweite an.' },
  ],
  texts: {
    success: 'Vier Zahlungen, zusammen 8.400 Sats, bestätigt in unter einer Sekunde. Christian rechnet den Umsatz sofort in Euro um, dann in Prozent, dann hoch aufs Jahr. Das Ordnungsamt fragt nach dem Kassenbuch. Christian zeigt auf die Blockchain.',
    fail: 'Die Kunden gehen zur Bude nebenan. Die nimmt Bargeld.',
  },
  lines: {
    hildegard: { sus: ['Junge? Ist das dein Stand?'], talk: ['Junge, komm mal her! Ich hab es passend. Drei Euro fünfzig. Nimm doch.', 'Was soll ich scannen? Ich hab ein Portemonnaie, kein Scanner.', 'Der Glühwein bei den Rubberts kostet nichts. Sag ich nur.'] },
    ordnungsamt: { take: ['Ausschank ohne Kassenbon. Der Becher wird sichergestellt.', 'Lightning? Ist das angemeldet? Den Becher, bitte.'], help: ['Gewerbeschein, bitte. Und die Hände aus den Taschen.'], talk: ['Wo ist hier die Kasse? Ein Schild ist keine Kasse.'] },
    budenmann: { talk: ['Bei mir zahlt man mit Geld. Mit echtem. Kommen Sie rüber.', 'Bitcoin. Mein Schwager hat das auch. Der wohnt jetzt wieder bei seiner Mutter.'] },
    tante: { talk: ['Der Christian hat eine Bude? Ich dachte, der hat was mit Computern.', 'Ich nehm einen Kinderpunsch. Kann man den auch scannen?'] },
  },
  things: { gluehwein: { art: 'q-gluehwein', label: 'Glühwein', slow: 0.9 } },
  legend: {
    g: { art: 'q-gluehwein', name: 'Christians Bude', ms: 1500, gives: 'gluehwein', quiet: true, say: 'Mit Schuss. Der Schuss kostet 300 Sats extra.' },
    a: { ...KUNDE, name: 'Stehtisch: Herr mit Klapphandy', say: 'Das Klapphandy kann kein Lightning. Seine Enkelin hat überwiesen.' },
    b: { ...KUNDE, name: 'Stehtisch: Pärchen', say: 'Die beiden haben sich um die Wallet gestritten. Bezahlt hat sie.' },
    c: { ...KUNDE, name: 'Stehtisch: Kegelverein', say: 'Sechs Mann, ein Becher. Jeder hat einen Sat gegeben.' },
    d: { ...KUNDE, name: 'Stehtisch: Dame mit Hund', say: 'Sie wollte dem Hund auch eine Wallet einrichten.' },
    l: laerm('q-lostrommel', 'Lostrommel', 'HAUPTGEWINN! Die Sirene der Lostrommel heult.', 'Jedes Los gewinnt. Meistens einen Kugelschreiber.', 13),
    f: fund('q-btc-sign', 'Schild an der Bude', '„Nur Lightning. Kein Bargeld, keine Karte, keine Diskussion.“ Darunter mit Kuli: „Auch keine Oma-Ausnahme.“'),
    h: fund(fremd('m01-wallstreet', 'q-kasse'), 'Kasse der Bude nebenan', 'Bargeld. Scheine, Münzen, alles. Christian fasst so etwas nicht an.'),
  },
  layouts: [{
    id: 'markt', name: 'Budengasse', gate: [6, 20],
    map: markt()
      .put('g', [19, 5]).put('a', [11, 9]).put('b', [28, 9]).put('c', [12, 20]).put('d', [27, 19]).put('l', [36, 21]).put('f', [22, 5]).put('h', [9, 6])
      .put('~', [14, 7], [24, 7], [10, 12], [29, 12], [14, 16], [25, 16], [20, 17], [8, 10], [33, 10], [19, 20], [34, 19], [6, 9], [15, 3], [25, 3], [13, 13], [26, 13], [2, 12], [37, 12])
      .put('T', [2, 2], [37, 2], [12, 4], [27, 4], [16, 15], [23, 15], [2, 16], [37, 17], [9, 21], [30, 21])
      .rows(),
    variants: [{
      id: 'feierabend', name: 'Nach Feierabend', desc: 'Das Ordnungsamt dreht eine große Runde über den ganzen Markt. Hildegard steht mit gezücktem Portemonnaie mitten in der Gasse, der Mann von der Bude nebenan lauert auf Kundschaft, ein Glühwein-Trinker torkelt zwischen den Tischen.',
      enemies: [
        { type: 'ordnungsamt', at: [10, 14], dir: 0, patrol: [[10, 14, 2500], [29, 14, 2500], [29, 21, 2500], [10, 18, 2500]], always: false, takt: { a: 4000, b: 6000 } },
        { type: 'hildegard', at: [20, 9], dir: 90, takt: { a: 3000, b: 7000, dir: 90 } },
        { type: 'budenmann', at: [32, 8], dir: 180, takt: { a: 3000, b: 6000, dir: 270 } },
        { type: 'trinker', at: [14, 10], dir: 0, patrol: [[14, 10, 1000], [26, 18, 1000]] },
      ],
    }, {
      id: 'lichterglanz', name: 'Lichterglanz', desc: 'Der Markt ist voll. Das Ordnungsamt kontrolliert heute oben an den Buden entlang, Hildegard hat sich an den Tisch vom Kegelverein gestellt. Der Mann von der Bude nebenan läuft Werbung, zwei Trinker schwanken durch die Gasse, und eine Tante der Rubberts sucht den Kinderpunsch.',
      enemies: [
        { type: 'ordnungsamt', at: [10, 7], dir: 0, patrol: [[10, 7, 2500], [29, 7, 2500], [36, 10, 2500], [26, 10, 2500], [13, 10, 2500]], always: false, takt: { a: 4000, b: 6000 } },
        { type: 'hildegard', at: [15, 19], dir: 180, takt: { a: 3000, b: 7000, dir: 0 } },
        { type: 'budenmann', at: [24, 17], dir: 0, patrol: [[24, 17, 3000], [36, 18, 3000]], takt: { a: 3000, b: 6000 } },
        { type: 'trinker', at: [9, 12], dir: 0, patrol: [[9, 12, 1000], [15, 17, 1000]] },
        { type: 'trinker', at: [24, 12], dir: 0, patrol: [[24, 12, 1000], [31, 10, 1000]] },
        { type: 'tante', at: [36, 4], dir: 90, look: [90, 180] },
      ],
    }],
  }],
};
