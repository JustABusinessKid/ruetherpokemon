// Alaaf & Ahoi, Teil 1 Karneval: Kölsch-Nachschub (5.2.), Kamelle-Lager (6.2.), Zoch kapern (8.2.), Nubbelverbrennung (9.2.).
// Datenform: js/quest/missions.js und docs/superpowers/specs/2026-12-10-v18-missions-authoring.md. Termine und Belohnungen: ../missionen.js.
import { plan, EVENT, A, anTuer } from './bau.js';
import { tragen, tuer, genug } from '../../m01-wallstreet/a/fuehrung.js';
import { fuehrung } from '../../../quest/schritte.js';

// ---------- Kölsch-Nachschub (40×26, Christian) ----------
// Drei Kölschkränze, jeder von einer anderen Zapfstelle (Theke, Gewölbekeller, Biergarten), zum Bollerwagen auf der Straße.
// Ein Kranz klirrt, wenn man zu lange am Stück läuft. Köbes mit confiscate sehen nur, wer einen Kranz trägt; Hildegard sieht jeden.
// Wege: durch die Schwemme, hinten durch Küche und Lieferanteneingang, oder (Plus 70 Prozent) durch die Kellerluke L.
const KRANZ = { art: A('q-kranz'), ms: 3500, quiet: true, gives: 'kranz', n: 1 };
export const koelsch = {
  ...EVENT, id: 'm02-koelsch', name: 'Kölsch-Nachschub', place: 'Brauhaus am Zugweg', theme: 'm02-brauhaus', solo: 'christian', timeMs: null, padArt: A('q-bollerwagen'),
  takt: { a: 14_000, b: 7000, at: [18, 13], label: 'Alle schunkeln' },
  objective: { type: 'bring', thing: 'kranz', n: 3, label: 'Drei Kölschkränze zum Zug bringen', art: A('q-kranz') },
  intro: 'Morgen rollt der Zug, und auf dem Familienwagen steht kein einziges Kölsch. Christian holt drei Kränze aus dem Brauhaus. Bezahlt wird später, das regelt der Kurs.',
  hint: 'Bring drei Kölschkränze einzeln zum Bollerwagen auf der Straße.',
  tipps: [
    { id: 'klirren', sagt: 'Der volle Kranz klirrt beim Laufen. Ab und zu kurz stehen bleiben, dann hört ihn keiner.', wann: { hand: 'kranz' } },
    { id: 'koebes', sagt: 'Köbes nehmen dir den Kranz ab, jeder nur einmal. Mit leeren Händen bist du für sie nur ein Gast.', wann: { gegner: 'm02-koebes', ab: 1500 } },
    { id: 'hildegard', sagt: 'Hildegard findet, du hast genug, und nimmt dir den Kranz ab. Nach dem zweiten Mal lässt sie dich.', wann: { gegner: 'hildegard', ab: 1500 } },
    { id: 'schunkeln', sagt: 'Steht oben „Alle schunkeln“, schaut keiner der Jecken hin.', wann: { gegner: 'm02-jeck' }, variante: 'sitzung' },
    { id: 'glocke', sagt: 'Die Glocke läutet zur Lokalrunde. Alle in Hörweite laufen hin.', wann: { nah: 'g' } },
    { id: 'luke', sagt: 'Diese Luke ist zu. „Plus 70 Prozent“ macht sie auf und spart den Weg durchs Brauhaus.', wann: { wenn: anTuer } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [...'abc'].map(q => ({ sache: 'kranz', q, z: 'P' })), holen: (st, o) => `Kölschkranz holen: ${o ? st.legend[o.ch].name : 'nächste Zapfstelle'}`, bringen: 'Kölschkranz einladen: Bollerwagen' })],
    mit: genug({ hildegard: { n: 2, msg: 'Hildegard sagt nichts mehr. Sie macht jetzt Schnittchen für den Zug.' }, 'm02-koebes': { n: 1, msg: 'Der Köbes schreibt es auf den Deckel und lässt dich laufen.' } }),
  }),
  texts: {
    success: 'Drei Kränze auf dem Bollerwagen, dreiunddreißig Kölsch für den Zug. Christian rechnet vor: Pro Kranz ein Plus von 70 Prozent, weil keiner bezahlt ist. Der Köbes schreibt es auf den Deckel. Der Deckel ist jetzt ein Buch.',
    fail: 'Der Bollerwagen bleibt leer. Der Zug fährt mit Leitungswasser.',
  },
  lines: {
    hildegard: { sus: ['Junge? Was schleppst du da?'], talk: ['Junge, du hast genug!', 'Junge, komm mal her! Du hast genug.', 'Setz dich. Iss erst mal was Richtiges.'],
      take: ['Junge, du hast genug! Der Kranz bleibt hier.', 'Elf Kölsch? Junge, du hast genug!'], help: ['Junge, du hast genug! Und zieh dir was über.', 'Junge, komm mal her! Wo willst du denn schon wieder hin?'] },
  },
  things: { kranz: { art: A('q-kranz'), label: 'Kölschkranz', slow: 0.85, clink: { ms: 1800, r: 6, rest: 700 } } },
  legend: {
    a: { ...KRANZ, art: A('q-theke'), name: 'Theke in der Schwemme', done: 'Ein Kranz von der Theke.', say: 'Elf Kölsch. Die zahle ich, sobald der Kurs steigt.' },
    b: { ...KRANZ, art: A('q-fass'), name: 'Fass im Gewölbekeller', done: 'Ein Kranz vom Fass.', say: 'Frisch angeschlagen. Das ist eine Sachanlage.' },
    c: { ...KRANZ, name: 'Ausschank im Biergarten', done: 'Ein Kranz aus dem Biergarten.', say: 'Draußen gezapft, draußen getrunken. Steuerlich ein ganz anderer Vorgang.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-glocke'), name: 'Glocke für die Lokalrunde', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'LOKALRUNDE!' }, done: 'Gleich läutet es.', say: 'Lokalrunde! Geht auf den Vice President. Also auf später.' },
    u: { art: A('q-bierdeckel'), name: 'Hildegards Bierdeckel', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Ein Strich. Seit vier Stunden. Und mir sagt sie, ich hätte genug.' },
    j: { art: 'q-aushang', name: 'Speisekarte', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Halver Hahn: kein Hahn. Kölscher Kaviar: kein Kaviar. Das ist ja wie bei Zertifikaten.' },
  },
  layouts: [{
    id: 'brauhaus', name: 'Brauhaus am Zugweg', gate: [36, 22],
    map: plan(40, 26)
      .room(1, 20, 38, 24).room(10, 8, 26, 18).room(12, 2, 26, 6).room(1, 2, 10, 6).room(1, 8, 8, 18).room(28, 2, 38, 18)
      .put('D', [19, 19], [20, 19], [15, 7], [23, 7], [11, 4], [4, 7], [9, 13], [4, 19], [27, 4], [27, 13]).put('L', [33, 19])
      .room(2, 21, 4, 23, 'P')
      .put('a', [19, 2]).put('b', [37, 5]).put('c', [6, 2]).put('g', [26, 9]).put('u', [10, 18]).put('j', [21, 8])
      .put('~', [13, 10], [17, 10], [22, 11], [13, 14], [17, 15], [23, 15], [14, 17], [24, 17], [4, 4], [7, 3], [8, 5], [14, 5], [24, 3], [3, 10], [6, 14], [3, 16],
        [33, 8], [34, 12], [29, 16], [8, 22], [9, 22], [14, 21], [24, 23], [30, 21], [31, 21], [18, 23])
      .put('T', [10, 8], [26, 18], [7, 9], [30, 6], [31, 6], [32, 6], [35, 10], [36, 10], [37, 10], [30, 14], [31, 14], [36, 16])
      .rows(),
    variants: [{
      id: 'sitzung', name: 'Volle Schwemme', desc: 'Das Brauhaus ist voll, alle paar Sekunden wird geschunkelt. Hildegard hält den Stammtisch an der Tür, zwei Köbes drehen ihre Runden.',
      enemies: [
        { type: 'hildegard', at: [19, 16], dir: 270, confiscate: true, always: true, patrol: [[19, 16, 6000, 270], [15, 12, 4000, 0]] },
        { type: 'm02-koebes', at: [12, 9], dir: 0, confiscate: true, patrol: [[12, 9, 2000], [24, 9, 2000], [24, 17, 2000], [12, 17, 2000]] },
        { type: 'm02-koebes', at: [36, 15], dir: 180, confiscate: true, patrol: [[36, 15, 4000, 180], [30, 9, 3000, 270]] },
        { type: 'm02-jeck', at: [18, 11], dir: 180, look: [180, 270], takt: true },
        { type: 'm02-jeck', at: [22, 14], dir: 180, look: [180, 90], takt: true },
        { type: 'm02-jeck', at: [16, 16], dir: 0, look: [0, 270], takt: true },
        { type: 'm02-ordner', at: [22, 22], dir: 0, patrol: [[22, 22, 3000], [36, 22, 3000]] },
      ],
    }, {
      id: 'kehraus', name: 'Schichtwechsel', desc: 'Die Kapelle macht Pause, keiner schunkelt. Zwei Köbes sind unterwegs, Hildegard pendelt zwischen Theke und Stammtisch und zählt mit, und im Biergarten sitzt die halbe Sitzung.',
      over: { takt: null },
      enemies: [
        { type: 'hildegard', at: [22, 4], dir: 180, confiscate: true, always: true, patrol: [[22, 4, 5000, 180], [21, 12, 6000, 90]] },
        { type: 'm02-koebes', at: [12, 9], dir: 0, confiscate: true, patrol: [[12, 9, 2000], [24, 9, 2000]] },
        { type: 'm02-koebes', at: [36, 15], dir: 180, confiscate: true, patrol: [[36, 15, 4000, 180], [30, 9, 3000, 270]] },
        { type: 'm02-jeck', at: [5, 5], dir: 0, look: [0, 270] },
        { type: 'm02-jeck', at: [8, 3], dir: 180, look: [180, 90] },
        { type: 'm02-jeck', at: [22, 14], dir: 180, look: [180, 90] },
        { type: 'm02-ordner', at: [36, 22], dir: 180, patrol: [[36, 22, 3000], [22, 22, 3000]] },
      ],
    }],
  }],
};

// ---------- Kamelle-Lager (38×24, Micha) ----------
// Es ist 17:55 Uhr: fünf Minuten, dann schließt Ramona ab. In neun Kartons im Lager stecken vier voller Kamelle (suchen), der Rest sind
// Controller oder kippende Raubkopien. Jeder Karton einzeln zum Kombi auf dem Parkplatz.
export const kamelle = {
  ...EVENT, id: 'm02-kamelle', name: 'Kamelle-Lager', place: 'PC Sale, Lager', theme: 'pcsale', solo: 'micha', timeMs: 300_000, padArt: 'q-auto',
  objective: { type: 'bring', thing: 'kamelle', n: 4, label: 'Vier Kartons Kamelle zum Kombi bringen', art: A('q-kamelle') },
  intro: 'Das Lager vom PC Sale ist voller Kamelle, Restposten von 2019. Ramona sagt: gereift. Um Punkt sechs schließt sie ab, egal wer noch drin ist.',
  hint: 'Such vier Kartons Kamelle und trag sie einzeln zum Kombi, bevor es sechs ist.',
  tipps: [
    { id: 'kartons', sagt: 'Nicht in jedem Karton sind Kamelle. Manche sind leer, manche kippen um.', wann: { nah: 'k' } },
    { id: 'ramona', sagt: 'Ramona ruft schon mal Feierabend. Das kostet Zeit, die Kamelle behältst du.', wann: { gegner: 'ramona', ab: 1500 } },
    { id: 'durchsage', sagt: 'Die Durchsage an der Kasse ruft Ramona und den Detektiv nach vorn.', wann: { nah: 'm' } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [{ sache: 'kamelle', q: 'k', z: 'P' }], holen: 'Kamelle suchen: Kartons im Lager', bringen: 'Kamelle einladen: Kombi' })],
    mit: genug({ ramona: { n: 2, msg: 'Ramona zählt jetzt die Kasse. Dabei darf man sie nicht stören.' } }),
  }),
  texts: {
    success: 'Vier Kartons im Kombi, Punkt sechs fällt hinter Micha das Rolltor. Ramona ruft noch: „Die sind noch gut!“ Auf dem Karton steht 2019. Der Zug ist versorgt.',
    fail: 'Die Kamelle bleiben im Lager.',
    time: 'Achtzehn Uhr. Ramona dreht den Schlüssel um: „Feierabend!“ Die Kamelle bleiben bis Aschermittwoch im Lager. Dann sind sie im Sale.',
  },
  lines: {
    ramona: { sus: ['Kunde? Um die Zeit?'], talk: ['Feierabend! Um sechs ist hier Schluss!', 'Die Kamelle sind noch gut. Die sind erst seit 2019 abgelaufen.', 'Alles muss raus! Du auch! Aber erst um sechs.', 'Fass nichts an, das ist für den Sale am Aschermittwoch.'], calm: ['Noch drei Minuten. Ich zähl mit.'] },
  },
  things: { kamelle: { art: A('q-kamelle'), label: 'Karton Kamelle', slow: 0.85 } },
  legend: {
    k: { art: 'q-kiste', name: 'Karton im Lager', kind: 'search', hits: 4, traps: 2, n: 1, ms: 2500, quiet: true, gives: 'kamelle', done: 'Kamelle! Kiloweise.', empty: 'Nur Controller. Ohne Konsole.', trap: 'Ein Stapel Raubkopien kippt!', trapMs: 4000, say: 'Haltbar bis 2019. Die PS3 ist auch von 2006 und läuft noch.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    m: { art: 'q-mikro', name: 'Durchsage an der Kasse', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: '„RAMONA BITTE AN KASSE 3!“' }, done: 'Gleich knackt der Lautsprecher.', say: 'Ramona bitte an Kasse 3. Es gibt keine Kasse 3.' },
    p: { art: 'q-sign', name: 'Preisschild', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Kamelle, lose, 70 Prozent reduziert. Christian würde sagen: plus 70 Prozent.' },
    s: { art: 'q-ps3', name: 'Karton mit PS3-Aufdruck', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Meine PS3! … Nee. Nur der Karton. Da sind auch Kamelle drin.' },
  },
  layouts: [{
    id: 'lager', name: 'Lager und Verkaufsraum', gate: [6, 21],
    map: plan(38, 24)
      .room(1, 19, 10, 22).room(12, 14, 36, 22).room(12, 2, 36, 12).room(1, 2, 10, 17)
      .put('D', [11, 20], [16, 13], [32, 13], [5, 18], [11, 6])
      .room(2, 19, 4, 21, 'P')
      .block(15, 5, 16, 9).block(20, 5, 21, 9).block(25, 5, 26, 9).block(30, 5, 31, 9)
      .put('k', [14, 2], [18, 2], [22, 2], [26, 2], [28, 6], [30, 2], [36, 6], [36, 10], [12, 9])
      .put('m', [24, 22]).put('p', [13, 14]).put('s', [36, 22])
      .put('~', [14, 17], [15, 17], [20, 18], [21, 18], [28, 17], [29, 17], [33, 20], [18, 21], [13, 11], [18, 11], [23, 4], [28, 11], [34, 8], [23, 9], [3, 6], [4, 6], [7, 10], [3, 14], [8, 4], [7, 20])
      .rows(),
    variants: [{
      id: 'ladenschluss', name: 'Kurz vor Ladenschluss', desc: 'Ramona dreht ihre Schließrunde durch Verkaufsraum und Lager. Der Detektiv steht vorn bei den Kostümen, an der Kasse warten die letzten Kunden, auf der Rampe wird gefegt.',
      enemies: [
        { type: 'ramona', at: [14, 16], dir: 0, patrol: [[14, 16, 2000], [34, 16, 2000], [33, 11, 3000], [13, 4, 3000], [14, 11, 2000]] },
        { type: 'detektiv', at: [18, 20], dir: 0, patrol: [[18, 20, 2500], [30, 20, 2500]] },
        { type: 'kunde', at: [22, 21], dir: 90, look: [90, 0] },
        { type: 'kunde', at: [26, 21], dir: 90, look: [90, 180] },
        { type: 'putzkraft', at: [3, 4], dir: 90, patrol: [[3, 4, 2500], [8, 15, 2500]] },
      ],
    }, {
      id: 'inventur', name: 'Inventur', desc: 'Ramona zählt im Lager die Restposten und geht dafür jeden Gang ab. Der Detektiv hat sich die Laderampe vorgenommen, vorn stehen nur noch zwei Jecken ohne Kostüm.',
      enemies: [
        { type: 'ramona', at: [13, 11], dir: 0, patrol: [[13, 11, 4000, 270], [23, 11, 4000, 270], [34, 11, 4000, 270], [23, 3, 3000, 90]] },
        { type: 'detektiv', at: [6, 4], dir: 90, patrol: [[6, 4, 2500], [6, 16, 2500]] },
        { type: 'kunde', at: [22, 21], dir: 90, look: [90, 0] },
        { type: 'm02-jeck', at: [31, 19], dir: 180, look: [180, 270] },
        { type: 'putzkraft', at: [14, 20], dir: 0, patrol: [[14, 20, 2500], [34, 21, 2500]] },
      ],
    }],
  }],
};

// ---------- Zoch kapern (56×34, bis zu drei Rüther, Christian steht als Bauer auf dem Wagen) ----------
// Kette: Wagenschlüssel in einer Kiste am Bagagewagen (suchen) → Wagentür aufschließen → drei Kamelle-Säcke auf dem Wagen sichern und
// die Zugmaschine übernehmen. Dazwischen: die Menge hinter den Gittern (schaut weg, wenn Kamelle fliegen; Viktors Giftgas räumt eine
// Schneise), Zugordner, Pferde vom Reiterkorps, Funkenmariechen. Niemand wird zurückgeworfen, das Dreigestirn gibt nach zweimal auf.
const SACK = { art: A('q-kamelle'), ms: 3000, quiet: true, goal: true, done: 'Gesichert!' };
const MENGE = (y, dir, xs, extra = {}) => xs.map(x => ({ type: 'm02-jeck', at: [x, y], dir, takt: true, ...extra }));
export const zoch = {
  ...EVENT, id: 'm02-zoch', name: 'Zoch kapern', place: 'Rosenmontagszug, Wagen des Dreigestirns', theme: 'm02-zoch', timeMs: null, key: 'schluessel',
  takt: { a: 12_000, b: 6000, at: [28, 16], label: 'Kamelle fliegen' },
  objective: { type: 'do', label: 'Den Wagen des Dreigestirns kapern', art: A('q-traktor') },
  intro: 'Rosenmontag. Der Wagen des Dreigestirns steht mitten auf dem Zugweg, weil Prinz Moshe ein Video dreht. Den Titel hat er gekauft, den Wagen holt sich jetzt die Familie.',
  hint: 'Holt den Wagenschlüssel, sichert die drei Säcke Kamelle und übernehmt die Zugmaschine.',
  tipps: [
    { id: 'menge', sagt: 'Die Menge lässt keinen durch. Steht oben „Kamelle fliegen“, bücken sich alle. Dann durch die Lücke im Gitter.', wann: { gegner: 'm02-jeck', r: 5 } },
    { id: 'gas', sagt: 'Viktors Giftgas räumt jederzeit eine Schneise in die Menge.', wann: { nach: 'menge', gegner: 'm02-jeck', wenn: st => st.units.some(u => u.id === 'viktor') } },
    { id: 'kisten', sagt: 'In einer der vier Kisten liegt der Wagenschlüssel.', wann: { nah: 's', r: 6 } },
    { id: 'prinz', sagt: 'Dreht der Prinz ein Video, sieht er nur sich selbst. Der Bauer wirft im Takt und schaut dann weg.', wann: { gegner: ['moshe', 'christian'], r: 5 } },
    { id: 'kanone', sagt: 'Die Kamelle-Kanone lockt alle in Hörweite an.', wann: { nah: 'g' } },
  ],
  regie: fuehrung({
    schritte: [
      tuer('Wagentür aufschließen: Prinzenwagen', 's', 'Wagenschlüssel suchen: Kisten im Hinterhof'),
      { ch: 'klm', text: 'Kamelle sichern: ' },
      { ch: 't', text: 'Losfahren: Zugmaschine vor dem Wagen' },
    ],
    mit: genug({ moshe: { n: 2, msg: 'Der Kamelle-Code ist ausverkauft. Der Prinz auch.' }, christian: { n: 2, msg: 'Der Bauer rechnet jetzt lieber.' }, viktor: { n: 2, msg: 'Die Jungfrau hat alles ausdiskutiert.' } }),
  }),
  texts: {
    success: 'Der Wagen rollt, am Steuer die Familie. Der Prinz fragt, ob das im Preis für den Titel enthalten war. Der Bauer rechnet aus, was drei Säcke Kamelle in Bitcoin wert sind. Die Jungfrau sagt, das müsse man erst mal ausdiskutieren. Hildegard wirft schon. Bützchen!',
    fail: 'Der Zoch zieht weiter. Ohne euch.',
  },
  lines: {
    moshe: { sus: ['Moment. Haben Sie eine Wagenkarte?'], talk: ['Ich bin der Prinz. Der Titel war im Angebot.', 'Kennen Sie schon den Kamelle-Code? Nur heute, nur für Sie.', 'Als Prinz sage ich: Bestellen Sie jetzt.', 'Über 1.000 Prinzen haben es schon geschafft.'],
      coffee: ['Hallo Jecken, heute zeige ich euch …', 'Drei Tricks, wie man Prinz wird. Nummer zwei: bezahlen.'], buzz: ['Video ist online! Alaaf!'], calm: ['Wahrscheinlich ein Abonnent.'], wake: ['Wo ist mein Zepter?'] },
    christian: { sus: ['Moment, will da einer auf den Wagen?'], talk: ['Als Bauer sage ich: Kamelle plus 70 Prozent.', 'Ich war Vice President. Jetzt bin ich Bauer. Das nennt man Karriere.', 'Wer jetzt keine Kamelle fängt, fängt sie später teurer.', 'Der Dreschflegel ist eine Wertanlage.'], calm: ['Der kommt wieder. Später. Teurer.'] },
    viktor: { sus: ['Moment. Das muss man erst mal ausdiskutieren.'], talk: ['Die Jungfrau ist traditionell ein Mann. Ungeschlagen logisch.', 'Eine Jungfrau duscht nicht. Das ist Brauchtum.', 'Lass uns das mal in Ruhe ausdiskutieren. Ich hab bis Aschermittwoch Zeit.', 'Die Zöpfe sind echt. Also: echt gekauft.'], calm: ['Siehst du. Keine Argumente mehr.'] },
  },
  things: { schluessel: { art: 'q-key', label: 'Wagenschlüssel' } },
  legend: {
    s: { art: 'q-kiste', name: 'Kiste am Bagagewagen', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'schluessel', done: 'Der Wagenschlüssel!', empty: 'Nur Ersatz-Pappnasen.', trap: 'Eine Konfettikanone geht los!', trapMs: 4000, say: 'Mit Anhänger: „Prinzenwagen. Eigentum auf Zeit.“' },
    k: { ...SACK, name: 'Sack am Heck', say: 'Der ist für die Familie. Der Prinz hat genug Follower.' },
    l: { ...SACK, name: 'Sack an der Brüstung', say: 'Den hat der Bauer schon angebrochen. Zum Probieren, sagt er.' },
    m: { ...SACK, name: 'Sack unterm Thron', say: 'Unterm Thron liegt auch eine Quittung für den Titel.' },
    t: { art: A('q-traktor'), name: 'Zugmaschine', ms: 5000, quiet: true, goal: true, done: 'Die Zugmaschine läuft!', say: 'Der Schlüssel steckt. Karneval ist Vertrauenssache.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-kanone'), name: 'Kamelle-Kanone', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'KAMELLE!' }, done: 'Gleich knallt es.', say: 'Wer Kamelle sät, erntet Ordner.' },
    z: { art: 'q-zettel', name: 'Zugprogramm', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Wagen 11: das Dreigestirn. Prinz: M. Hillel. Dahinter in Klammern: Titel käuflich erworben.' },
    b: { art: A('q-struessjer'), name: 'Eimer mit Strüßjer', ms: 2000, quiet: true, done: 'Dran gerochen.', say: 'Strüßjer. Dafür gibt es Bützchen. Die Währung ist stabiler als manche andere.' },
  },
  layouts: [{
    id: 'zugweg', name: 'Zugweg', gate: [52, 29], wagen: [22, 14, 35, 19],
    map: plan(56, 34)
      .room(4, 13, 54, 20)                                               // Zugweg
      .room(4, 8, 54, 11).room(4, 22, 54, 24)                           // Gehwege (Nord, Süd)
      .h('T', 12, 4, 54).h('T', 21, 4, 54)                               // Absperrgitter
      .put('.', [10, 12], [11, 12], [30, 12], [31, 12], [46, 12], [47, 12], [10, 21], [11, 21], [30, 21], [31, 21], [46, 21], [47, 21])
      .room(1, 26, 54, 32)                                               // Seitenstraße
      .room(1, 8, 2, 24).put('D', [3, 10], [3, 23], [2, 25])             // Unterführung ganz links
      .put('D', [8, 25], [27, 25], [46, 25])                             // Durchgänge zur Seitenstraße
      .room(4, 2, 54, 6).put('D', [16, 7], [40, 7])                      // Hinterhöfe im Norden
      .block(22, 14, 35, 19).room(23, 15, 34, 18).put('L', [28, 14])     // Prinzenwagen mit Wagentür
      .room(2, 28, 4, 30, 'P')
      .put('s', [38, 2], [41, 2], [44, 2], [47, 2]).put('k', [23, 18]).put('l', [29, 18]).put('m', [34, 15]).put('t', [37, 16])
      .put('g', [52, 24]).put('z', [13, 24]).put('b', [5, 8])
      .put('~', [26, 16], [27, 16], [31, 17], [32, 17], [24, 15])                                            // Kamelle-Kisten auf dem Wagen
      .put('~', [8, 9], [14, 10], [20, 8], [26, 9], [36, 10], [42, 8], [50, 10], [7, 23], [18, 24], [24, 23], [36, 24], [42, 23],
        [10, 28], [11, 28], [18, 30], [26, 28], [27, 28], [34, 31], [42, 28], [48, 30], [8, 4], [20, 3], [28, 5], [36, 3], [44, 5], [12, 16], [13, 16], [44, 18], [45, 18], [50, 15])
      .rows(),
    variants: [{
      id: 'dreigestirn', name: 'Das ganze Dreigestirn', desc: 'Prinz, Bauer und Jungfrau stehen oben auf dem Wagen. Vor dem Wagen wartet das Reiterkorps, dahinter tanzt ein Funkenmariechen, ein Zugordner läuft den Zugweg ab.',
      enemies: [
        { type: 'moshe', at: [25, 17], dir: 90, patrol: [[25, 17, 5000, 90], [33, 16, 5000, 270]] },
        { type: 'christian', at: [30, 15], dir: 270, takt: { a: 12_000, b: 6000, dir: 270 } },
        { type: 'viktor', at: [33, 18], dir: 180, look: [180, 270] },
        ...MENGE(11, 90, [6, 10, 18, 24, 30, 36, 46, 52]),
        ...MENGE(22, 270, [6, 10, 18, 24, 30, 36, 46, 52]),
        { type: 'm02-ordner', at: [6, 13], dir: 0, patrol: [[6, 13, 2500], [52, 13, 2500]] },
        { type: 'm02-pferd', at: [40, 15], dir: 180, patrol: [[40, 15, 3000, 180], [40, 18, 3000, 180]] },
        { type: 'm02-mariechen', at: [15, 15], dir: 0, patrol: [[15, 15, 1500, 0], [18, 15, 1500, 90], [18, 18, 1500, 180], [15, 18, 1500, 270]] },
        { type: 'm02-ordner', at: [48, 4], dir: 180, patrol: [[48, 4, 4000, 180], [36, 4, 4000, 0]] },
        { type: 'm02-koebes', at: [20, 29], dir: 0, patrol: [[20, 29, 3000], [44, 29, 3000]] },
      ],
    }, {
      id: 'stau', name: 'Die Jungfrau fehlt', desc: 'Der Zoch stockt, und die Jungfrau ist kurz vom Wagen gestiegen. Sagt sie. Oben stehen nur Prinz und Bauer, dafür tanzt ein Funkenmariechen, und am Bagagewagen passt ein Ordner auf.',
      over: { takt: { a: 15_000, b: 6000, at: [28, 16], label: 'Kamelle fliegen' } },
      enemies: [
        { type: 'moshe', at: [25, 17], dir: 90, patrol: [[25, 17, 4000, 90], [33, 17, 4000, 270]] },
        { type: 'christian', at: [30, 15], dir: 270, takt: { a: 15_000, b: 6000, dir: 270 } },
        ...MENGE(11, 90, [6, 10, 18, 24, 30, 36, 46, 52]),
        ...MENGE(22, 270, [6, 10, 18, 24, 30, 36, 46, 52]),
        { type: 'm02-ordner', at: [6, 13], dir: 0, patrol: [[6, 13, 2500], [52, 13, 2500]] },
        { type: 'm02-ordner', at: [42, 4], dir: 0, look: [0, 90, 180] },
        { type: 'm02-pferd', at: [40, 16], dir: 180, patrol: [[40, 16, 4000, 180], [46, 17, 4000, 180]] },
        { type: 'm02-mariechen', at: [15, 15], dir: 0, patrol: [[15, 15, 1500, 0], [18, 15, 1500, 90], [18, 18, 1500, 180], [15, 18, 1500, 270]] },
        { type: 'm02-koebes', at: [44, 29], dir: 180, patrol: [[44, 29, 3000], [20, 29, 3000]] },
      ],
    }],
  }],
};

// ---------- Nubbelverbrennung (44×28, bis zu drei Rüther) ----------
// Wie „Feuer im Bruch“, nur brennt hier die Schuld der Session: fünf Nubbel (B), alle müssen zugleich brennen. Die Brandwache bemerkt
// ein Feuer nach 5 s und löscht es wieder (fire.douse). Die drei Nubbel auf dem Platz stecken sich gegenseitig an (fire.spread),
// Christians Dosenbier daneben beschleunigt das. Um Mitternacht ist Aschermittwoch.
const nubbelAlle = st => st.objs.filter(o => o.kind === 'tree'), KNEIPE = o => o.y === 7;
// Erst die zwei an den Kneipen (die brennen einzeln), dann der Platz (dort springt das Feuer über); woran schon einer zündelt, zählt nicht mehr
const nubbelZiele = st => { const l = nubbelAlle(st).filter(o => !o.done && !st.units.some(u => u.busy?.obj === o.id)), k = l.filter(KNEIPE); return k.length ? k : l; };
export const nubbel = {
  ...EVENT, id: 'm02-nubbel', name: 'Nubbelverbrennung', place: 'Im Veedel, Veilchendienstag kurz vor Mitternacht', theme: 'm02-veedel', timeMs: 300_000, dark: true, sight: 1.5,
  fire: { spread: 9000, r: 3, boost: 0.4, boostR: 2.5, douse: true, art: A('q-nubbel') },
  takt: { a: 12_000, b: 8000, at: [22, 20], label: 'Die Anklage wird verlesen' },
  objective: { type: 'ignite', label: 'Alle fünf Nubbel zugleich brennen lassen', art: A('q-nubbel'), unit: ['Nubbel', 'Nubbel'] },
  intro: 'Wer hat die Kränze nicht bezahlt, das Lager leergeräumt und den Zoch gekapert? Der Nubbel. Heute Nacht brennt er, und mit ihm die Schuld der ganzen Session.',
  hint: 'Alle fünf Nubbel müssen zugleich brennen, bevor es Mitternacht ist.',
  tipps: [
    { id: 'brandwache', sagt: 'Sieht die Brandwache ein Feuer, löscht sie es. Dann den Nubbel noch einmal anzünden.', wann: { wenn: st => st.objective.done > 0 } },
    { id: 'platz', sagt: 'Die drei Nubbel auf dem Platz stecken sich nach ein paar Sekunden gegenseitig an.', wann: { wenn: st => st.units.some(u => Math.hypot(u.x - 22, u.y - 14) < 6) && { x: 22.5, y: 14.5 } } },
    { id: 'anklage', sagt: 'Steht oben „Die Anklage wird verlesen“, schaut die Trauergemeinde nur zum Redner.', wann: { gegner: 'm02-jeck' }, variante: 'trauerzug' },
    { id: 'glocke', sagt: 'Die Kirchenglocke lockt die Brandwache weg.', wann: { nah: 'g', r: 5 } },
  ],
  regie: fuehrung({ schritte: [{ ziele: nubbelZiele, fertig: st => nubbelAlle(st).every(o => o.done), text: (st, o) => `Nubbel anzünden: ${o && KNEIPE(o) ? 'an der Kneipe' : 'auf dem Platz'}` }],
    mit: genug({ 'm02-koebes': { n: 2, msg: 'Der Köbes zuckt mit den Schultern. Dann brennt er halt.' } }) }),
  texts: {
    success: 'Fünf Nubbel brennen, die Trauergemeinde heult, der Redner streicht seine Liste durch. Drei Kränze, ein Lager, ein Zoch: alles dem Nubbel sein Schuld. Die Familie ist unschuldig. Bis zur nächsten Session.',
    fail: 'Die Nubbel hängen noch. Und die Liste auch.',
    spotted: 'Die Brandwache hat das Feuer gesehen und kommt löschen. Weg da!',   // sonst meldet die Ansicht „Ein Ranger …“ (Feuer im Bruch)
    time: 'Mitternacht. Aschermittwoch. Die Nubbel hängen noch, und der Redner liest jetzt die Liste mit Namen vor.',
  },
  legend: {
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-glocke'), name: 'Kirchenglocke', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'BIMM! BAMM!' }, done: 'Gleich läutet es.', say: 'Noch ist nicht Mitternacht. Aber das weiß die Brandwache ja nicht.' },
    a: { art: 'q-zettel', name: 'Anklageschrift', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Punkt 1: drei Kränze. Punkt 2: vier Kartons Kamelle. Punkt 3: ein Prinzenwagen. Angeklagter: der Nubbel. Gott sei Dank.' },
    d: { art: A('q-bierdeckel'), name: 'Deckel vom Köbes', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Dreiunddreißig Striche. Darunter steht: „Zahlt der Nubbel.“' },
  },
  layouts: [{
    id: 'veedel', name: 'Platz im Veedel', gate: [41, 25],
    map: plan(44, 28)
      .room(1, 1, 42, 26)
      .block(4, 4, 11, 9).block(32, 4, 39, 9).block(4, 18, 11, 22).block(32, 18, 39, 23).block(18, 1, 25, 3)
      .room(1, 24, 3, 26, 'P')
      .put('B', [12, 7], [31, 7], [21, 13], [23, 13], [22, 15])
      .h('T', 11, 19, 25).put('T', [16, 5], [27, 5], [15, 22], [28, 22], [2, 13], [41, 13], [13, 16], [30, 16])
      .put('g', [31, 20]).put('a', [22, 10]).put('d', [8, 10])
      .put('~', [14, 9], [15, 9], [29, 9], [28, 9], [13, 12], [30, 12], [17, 17], [26, 17], [14, 20], [29, 21], [6, 13], [7, 13], [36, 13], [37, 13], [6, 24], [20, 24], [21, 24], [34, 25],
        [2, 2], [14, 2], [28, 2], [40, 2], [2, 8], [41, 20], [13, 4], [30, 4], [19, 20], [25, 20])
      .rows(),
    variants: [{
      id: 'trauerzug', name: 'Der Trauerzug', desc: 'Die Trauergemeinde steht um den Platz, der Redner verliest die Anklage. Zwei Mann Brandwache laufen ihre Runden, vor den Kneipen stehen die Köbes und passen auf ihre Nubbel auf.',
      enemies: [
        { type: 'm02-redner', at: [22, 20], dir: 270, look: [270, 225, 315] },
        { type: 'm02-feuerwehr', at: [14, 8], dir: 0, patrol: [[14, 8, 3000, 180], [29, 8, 3000, 0]] },
        { type: 'm02-feuerwehr', at: [28, 19], dir: 180, patrol: [[28, 19, 3000, 270], [16, 19, 3000, 270]] },
        { type: 'm02-koebes', at: [14, 6], dir: 180, look: [180, 90], takt: true },
        { type: 'm02-koebes', at: [29, 6], dir: 0, look: [0, 90], takt: true },
        { type: 'm02-jeck', at: [17, 13], dir: 0, takt: true },
        { type: 'm02-jeck', at: [27, 13], dir: 180, takt: true },
        { type: 'm02-jeck', at: [18, 16], dir: 315, takt: true },
        { type: 'm02-jeck', at: [26, 16], dir: 225, takt: true },
        { type: 'm02-jeck', at: [20, 18], dir: 270, takt: true },
        { type: 'm02-jeck', at: [24, 18], dir: 270, takt: true },
        { type: 'trinker', at: [4, 15], dir: 0, patrol: [[4, 15, 1500], [14, 15, 1500]] },
      ],
    }, {
      id: 'kehraus', name: 'Kehraus', desc: 'Die Trauergemeinde ist schon in der Kneipe, der Redner übt allein. Dafür ist die Brandwache zu dritt und hat den Platz im Blick, und die Köbes drehen Runden um ihre Häuser.',
      over: { takt: null },
      enemies: [
        { type: 'm02-redner', at: [22, 20], dir: 270, patrol: [[22, 20, 5000, 270], [22, 23, 3000, 90]] },
        { type: 'm02-feuerwehr', at: [8, 11], dir: 0, patrol: [[8, 11, 3000], [36, 11, 3000]] },
        { type: 'm02-feuerwehr', at: [30, 24], dir: 180, patrol: [[30, 24, 3000], [14, 24, 3000]] },
        { type: 'm02-feuerwehr', at: [22, 17], dir: 270, look: [270, 0, 180] },
        { type: 'm02-koebes', at: [14, 3], dir: 90, patrol: [[14, 3, 3000, 90], [14, 10, 3000, 270]] },
        { type: 'm02-koebes', at: [29, 10], dir: 270, patrol: [[29, 10, 3000, 270], [29, 3, 3000, 90]] },
        { type: 'trinker', at: [36, 15], dir: 180, patrol: [[36, 15, 1500], [26, 15, 1500]] },
        { type: 'trinker', at: [4, 15], dir: 0, patrol: [[4, 15, 1500], [14, 15, 1500]] },
      ],
    }],
  }],
};

export const KARNEVAL = [koelsch, kamelle, zoch, nubbel];
