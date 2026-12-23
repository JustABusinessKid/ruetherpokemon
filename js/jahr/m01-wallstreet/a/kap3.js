// Rüther GO × Wall Street, Kapitel 3 „Börsenparkett“ (ab 21.1.2027): Sicherheitskontrolle (Viktor solo) und Um sechs wird gegessen
// (Hildegard + 1).
import { plan } from './karte.js';
import { tragen, genug } from './fuehrung.js';
import { fuehrung } from '../../../quest/schritte.js';

const A = 'jahr/m01-wallstreet/a/';

// ---------- Sicherheitskontrolle ----------
// Drei Kontrollpunkte hintereinander: Metalldetektor (a), Röntgengerät (x, braucht eine Wanne vom Stapel w), Ausweisleser (e, braucht einen
// Besucherausweis aus einer Jackentasche j, suchen). Die Spürhunde riechen rundum (Typ m01-spuerhund,
// angle 360), je Schleuse höchstens einer; nur wer im Nebel eines Deo-Spenders steht (Deckung ~), ist für sie nicht da. Die Dose mit Leckerli (l)
// lockt sie an (fuse). Zurückgeworfen wird niemand.
const besucher = plan(46, 22)
  .room(1, 8, 5, 14).room(2, 10, 4, 12, 'P')                                // Vorraum
  .room(7, 2, 18, 19).room(20, 2, 31, 19).room(33, 2, 44, 19)               // Schleuse 1, 2, 3
  .put('D', [6, 11], [19, 5], [19, 16], [32, 5], [32, 16])
  .put('a', [12, 10]).put('w', [21, 2]).put('x', [30, 10]).h('T', 10, 23, 29).put('e', [38, 10]).put('j', [44, 7], [44, 11], [44, 16])
  .put('l', [7, 19], [33, 2]).put('v', [1, 8]).put('u', [20, 19])
  .put('~', [9, 5], [9, 15], [10, 10], [14, 7], [14, 13], [17, 4], [17, 17], [15, 10], [12, 17], [12, 3],
    [22, 5], [22, 15], [25, 7], [25, 13], [28, 4], [28, 16], [30, 7], [30, 13], [23, 18], [27, 2],
    [34, 8], [34, 14], [36, 4], [36, 17], [39, 7], [39, 13], [42, 6], [42, 14], [41, 10], [37, 12])
  .rows();
const personal = plan(40, 26)
  .room(1, 19, 38, 24).room(2, 20, 4, 22, 'P')                              // Schleuse 1 (unten)
  .room(1, 10, 38, 17)                                                      // Schleuse 2 (Mitte)
  .room(1, 1, 38, 8)                                                        // Schleuse 3 (oben)
  .put('D', [36, 18], [26, 18], [3, 9], [13, 9])
  .put('a', [20, 21]).put('w', [38, 10]).put('x', [9, 13]).h('T', 13, 11, 21).put('e', [22, 4]).put('j', [38, 5], [38, 8], [30, 1])
  .put('l', [1, 24], [1, 1]).put('v', [6, 19]).put('u', [38, 17])
  .put('~', [8, 20], [8, 23], [12, 22], [16, 20], [16, 23], [24, 20], [24, 23], [28, 21], [32, 20], [32, 23], [36, 22],
    [35, 12], [35, 15], [31, 11], [31, 16], [27, 13], [24, 11], [24, 16], [18, 11], [14, 16], [10, 11], [6, 12], [6, 15], [3, 13],
    [5, 3], [5, 6], [9, 4], [13, 2], [13, 7], [17, 5], [20, 2], [20, 7], [25, 4], [28, 2], [28, 7], [33, 4], [36, 5])
  .rows();

const HANDLER = { talk: ['Der Hund hat angeschlagen. Zum dritten Mal heute, immer bei Ihnen.', 'Haben Sie etwas dabei? Der Hund sagt: ja. Alles.', 'Bitte einmal durch die Schleuse zurück. Und dann noch mal.'], sus: ['Moment. Der Hund wird unruhig.'], calm: ['Fehlalarm. Sagt der Hund aber nicht.'] };
export const kontrolle = {
  id: 'm01-kontrolle', name: 'Sicherheitskontrolle', place: 'New Yorker Börse, Eingang', theme: 'm01-kontrolle', solo: 'viktor', timeMs: null, nofight: true, finish: 'goal',
  objective: { type: 'do', label: 'Durch alle 3 Kontrollpunkte', art: `${A}q-scanner` },
  intro: 'Damals stand Viktor nur vor der Börse. Heute will er rein, und davor liegen drei Schleusen. Metall hat er keins dabei, das Problem sind die Spürhunde.',
  hint: 'Bring Viktor durch Metalldetektor, Röntgengerät und Ausweisleser.',
  tipps: [
    { id: 'nebel', sagt: 'Die Hunde riechen Viktor rundum. Im Nebel der Deo-Spender riechen sie ihn nicht: dort warten, bis der Hund abdreht.', wann: { gegner: 'm01-spuerhund', r: 9 } },
    { id: 'leckerli', sagt: 'Dose schütteln: Drei Sekunden später rennen die Hunde in der Nähe dorthin.', wann: { nah: 'l' } },
    { id: 'jacken', sagt: 'In einer der drei Jacken steckt ein Besucherausweis.', wann: { nah: 'j', r: 6 } },
  ],
  regie: fuehrung({ schritte: [
    { ch: 'a', text: 'Durchgehen: Metalldetektor' },
    tragen({ paare: [{ sache: 'wanne', q: 'w', z: 'x' }], holen: 'Wanne holen: Wannenstapel', bringen: 'Wanne aufs Band stellen: Röntgengerät' }),
    tragen({ paare: [{ sache: 'ausweis', q: 'j', z: 'e' }], holen: 'Besucherausweis suchen: Jacken am Haken', bringen: 'Ausweis vorzeigen: Ausweisleser' }),
  ] }),
  texts: {
    success: 'Der letzte Leser piept grün. Hinter Viktor liegen drei Kontrollpunkte und ein paar Hunde, die in ihre Decken niesen. Vor ihm liegt das Parkett. „Ich stand schon mal davor“, sagt er zum Wachmann. „Jetzt steh ich drin.“',
    fail: 'Viktor steht wieder vor der Börse. Wie damals.',
  },
  things: {
    wanne: { art: `${A}q-wanne`, label: 'Wanne' }, ausweis: { art: `${A}q-ausweis`, label: 'Besucherausweis' },
  },
  legend: {
    a: { art: `${A}q-scanner`, name: 'Metalldetektor', ms: 3500, quiet: true, goal: true, done: 'Kontrollpunkt 1!', say: 'Kein Piepen. Ich hab ja nicht mal Kleingeld dabei.' },
    w: { art: `${A}q-wanne`, name: 'Wannenstapel', ms: 1500, quiet: true, gives: 'wanne', say: 'Schuhe ausziehen? Das will hier keiner. Glaubt mir.' },
    x: { art: `${A}q-roentgen`, name: 'Röntgengerät', ms: 3500, quiet: true, needs: 'wanne', goal: true, done: 'Kontrollpunkt 2!', say: 'In der Wanne liegt nichts. Kein Shampoo, kein Duschgel. Vorbildlich.' },
    j: { art: 'q-kittel', name: 'Jacke am Haken', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'ausweis', done: 'Ein Besucherausweis!', empty: 'Nur Kaugummi. Pfefferminz.', trap: 'Ein Deo fällt raus und geht los!', trapMs: 5000, say: 'Besucher: „Dr. Frisch“. Das bin ab jetzt ich.' },
    e: { art: `${A}q-leser`, name: 'Ausweisleser', ms: 3500, quiet: true, needs: 'ausweis', goal: true, done: 'Kontrollpunkt 3!', say: 'Grün. Das muss man gar nicht ausdiskutieren.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    l: { art: `${A}q-leckerli`, name: 'Dose mit Leckerli', ms: 1500, quiet: true, n: 99, cd: 20_000, fuse: { ms: 3000, r: 14, text: 'KLAPPER! KLAPPER!' }, done: 'Gleich kommen sie.', say: 'Riecht streng. Sagt der Richtige, ich weiß.' },
    v: { art: 'q-aushang', name: 'Verbotsschild', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Keine Flüssigkeiten über 100 Milliliter. Kein Problem. Seit Jahren nicht.' },
    u: { art: 'q-kiste', name: 'Fundkiste', ms: 2000, quiet: true, done: 'Durchgesehen.', say: 'Ein Deo, ungeöffnet. Gehört mir nicht. Könnte aber.' },
  },
  lines: { 'm01-security': HANDLER },
  layouts: [{
    id: 'besucher', name: 'Besuchereingang', gate: [3, 9], map: besucher,
    variants: [{
      id: 'morgen', name: 'Vor Handelsbeginn', desc: 'In jeder Schleuse dreht ein Spürhund seine Runde. Die Hundeführer stehen an den Durchgängen.',
      enemies: [
        { type: 'm01-spuerhund', at: [9, 3], dir: 0, patrol: [[9, 3, 1500], [16, 3, 1500], [16, 18, 1500], [9, 18, 1500]] },
        { type: 'm01-security', at: [18, 10], dir: 180, look: [180, 90, 270] },
        { type: 'm01-spuerhund', at: [22, 7], dir: 0, patrol: [[22, 7, 1500], [29, 7, 1500], [29, 13, 1500], [22, 13, 1500]] },
        { type: 'm01-spuerhund', at: [35, 3], dir: 90, patrol: [[35, 3, 1500], [35, 18, 1500]] },
        { type: 'm01-security', at: [40, 2], dir: 90, look: [90, 180] },
      ],
    }, {
      id: 'mittag', name: 'Mittagspause', desc: 'Nur noch drei Hunde, die dafür quer durch die Schleusen laufen. Ein Hundeführer geht den ganzen Eingang ab.',
      enemies: [
        { type: 'm01-spuerhund', at: [8, 10], dir: 0, patrol: [[8, 10, 2000], [17, 5, 2000], [17, 16, 2000]] },
        { type: 'm01-spuerhund', at: [21, 4], dir: 90, patrol: [[21, 4, 2000], [21, 17, 2000], [30, 17, 2000], [30, 4, 2000]] },
        { type: 'm01-spuerhund', at: [34, 11], dir: 0, patrol: [[34, 11, 2000], [43, 11, 2000], [40, 17, 2000], [40, 4, 2000]] },
        { type: 'm01-security', at: [8, 17], dir: 0, patrol: [[8, 17, 3000], [18, 16], [21, 16, 3000], [31, 16], [34, 16, 3000], [31, 16], [21, 16], [18, 16]] },
        { type: 'm01-security', at: [43, 2], dir: 90, look: [90, 180] },
      ],
    }],
  }, {
    id: 'personal', name: 'Personaleingang', gate: [3, 23], map: personal,
    variants: [{
      id: 'morgen', name: 'Vor Handelsbeginn', desc: 'Drei lange Gänge, in jedem läuft ein Spürhund hin und her. Die Hundeführer stehen an den Durchgängen.',
      enemies: [
        { type: 'm01-spuerhund', at: [10, 21], dir: 0, patrol: [[10, 21, 1500], [34, 22, 1500]] },
        { type: 'm01-security', at: [30, 23], dir: 180, look: [180, 270] },
        { type: 'm01-spuerhund', at: [33, 13], dir: 180, patrol: [[33, 13, 1500], [4, 14, 1500]] },
        { type: 'm01-spuerhund', at: [7, 4], dir: 0, patrol: [[7, 4, 1500], [19, 5, 1500]] },
        { type: 'm01-security', at: [16, 2], dir: 90, look: [90, 0] },
      ],
    }, {
      id: 'mittag', name: 'Mittagspause', desc: 'Nur noch drei Hunde, aber sie laufen schneller ihre Runden. Ein Hundeführer pendelt zwischen den Gängen.',
      enemies: [
        { type: 'm01-spuerhund', at: [10, 20], dir: 0, patrol: [[10, 20, 1000], [34, 20, 1000], [34, 23, 1000], [10, 23, 1000]] },
        { type: 'm01-spuerhund', at: [4, 11], dir: 0, patrol: [[4, 11, 1000], [34, 11, 1000], [34, 16, 1000], [4, 16, 1000]] },
        { type: 'm01-spuerhund', at: [34, 2], dir: 180, patrol: [[34, 2, 1000], [8, 2, 1000], [8, 7, 1000], [34, 7, 1000]] },
        { type: 'm01-security', at: [36, 21], dir: 270, patrol: [[36, 21, 3000], [36, 15, 3000]] },
        { type: 'm01-security', at: [3, 12], dir: 270, patrol: [[3, 12, 3000], [3, 6, 3000]] },
      ],
    }],
  }],
};

// ---------- Um sechs wird gegessen ----------
// Hildegard (und wer hilft) sammelt Micha (m), Viktor (v) und Christian (c: telefoniert in einer von vier Ecken, suchen) ein und setzt
// jeden auf seinen Platz (1, 2, 3). Getragen wird je einer. Ein Broker bzw. Page je Variante (confiscate) nimmt ihn ab: Er läuft zurück an
// seinen Ort. Nach dem zweiten Gespräch hat jeder von ihnen genug (genug).
// Christian telefoniert beim Laufen weiter (clink): Wer ihn ohne Pause zieht, lockt alle in der Nähe an.
const PLATZ = { ort: 'sein Platz im Taxi', ms: 2500, quiet: true, goal: true };
const parkett = plan(44, 28)
  .room(1, 11, 6, 17).room(2, 13, 4, 15, 'P')                               // Seiteneingang, davor wartet das Taxi
  .room(8, 1, 42, 26)                                                       // Parkett
  .put('D', [7, 14], [7, 12], [7, 16])
  .block(13, 5, 18, 8).block(24, 5, 29, 8).block(35, 5, 39, 8)               // Handelsstände
  .block(13, 19, 18, 22).block(24, 19, 29, 22).block(35, 19, 39, 22)
  .block(19, 12, 23, 15).block(30, 12, 34, 15)
  .put('1', [1, 11]).put('2', [6, 11]).put('3', [1, 17])
  .put('m', [42, 6]).put('v', [42, 25]).put('c', [8, 1], [26, 1], [26, 26], [42, 13])
  .put('g', [27, 13]).put('t', [8, 26]).put('b', [21, 11])
  .put('~', [11, 10], [11, 17], [15, 12], [15, 15], [21, 3], [21, 24], [31, 3], [31, 24], [26, 10], [26, 17], [37, 11], [37, 16], [40, 4], [40, 23],
    [10, 3], [10, 24], [20, 9], [20, 18], [33, 9], [33, 18], [27, 15], [38, 13], [39, 13], [16, 14])
  .rows();
const hotel = plan(40, 28)
  .room(1, 1, 12, 8).room(2, 2, 4, 4, 'P')                                  // Speisesaal
  .room(1, 10, 12, 26)                                                      // Lobby
  .room(14, 1, 38, 4).room(14, 16, 38, 19)                                  // Flur Nord, Flur Süd
  .room(14, 6, 24, 14).room(26, 6, 38, 14)                                  // Bar, Businesscenter
  .room(14, 21, 24, 26).room(26, 21, 38, 26)                                // Zimmer 1204, Spa
  .put('D', [6, 9], [13, 3], [13, 12], [13, 17], [19, 5], [32, 5], [19, 15], [32, 15], [19, 20], [32, 20], [25, 10])
  .put('1', [7, 1]).put('2', [9, 1]).put('3', [11, 1]).h('~', 3, 7, 11)       // Tisch im Speisesaal
  .put('m', [24, 26]).put('v', [38, 26]).put('c', [1, 26], [24, 6], [38, 6], [30, 1])
  .put('g', [1, 10]).put('t', [14, 14]).put('b', [26, 26])
  .put('~', [4, 13], [5, 13], [8, 16], [9, 16], [4, 20], [5, 20], [8, 23], [9, 23], [11, 11], [2, 17], [17, 9], [18, 9], [21, 12], [22, 12], [16, 12], [22, 8],
    [28, 9], [29, 9], [34, 9], [35, 9], [28, 12], [34, 12], [36, 12], [22, 2], [28, 3], [35, 2], [16, 17], [24, 18], [30, 17], [36, 18],
    [16, 23], [17, 23], [21, 22], [22, 25], [28, 23], [29, 23], [34, 22], [35, 25], [31, 25], [5, 6], [10, 6])
  .rows();

export const essen = {
  id: 'm01-essen', name: 'Um sechs wird gegessen', place: 'Börsenparkett und Hotel', theme: 'm01-parkett', timeMs: 360_000, nofight: true, finish: 'goal',
  objective: { type: 'do', label: '3 Rüther einsammeln', art: 'q-stuhl' },
  intro: 'Es ist sechs vor sechs, und um sechs wird gegessen, auch in New York. Micha, Viktor und Christian sind nicht am Tisch. Hildegard holt sie, einzeln, am Ärmel.',
  hint: 'Bring alle drei an ihren Platz, bevor es sechs ist.',
  tipps: [
    { id: 'einer', sagt: 'Jeder führt nur einen am Ärmel. Wen du holst, der sitzt auf seinem eigenen Platz.', wann: { hand: ['micha', 'viktor', 'christian'] } },
    { id: 'telefon', sagt: 'Christian telefoniert unterwegs weiter. Zwischendurch kurz stehen bleiben, sonst hören ihn alle.', wann: { hand: 'christian' } },
    { id: 'abnehmen', sagt: 'Der hier greift sich jeden, der am Ärmel hängt. Dann läuft der Junge zurück, und du holst ihn noch mal.', wann: { hand: ['micha', 'viktor', 'christian'], wenn: st => st.enemies.find(e => e.opt.confiscate && st.units.some(u => u.thing && Math.hypot(u.x - e.x, u.y - e.y) < 8)) } },
    { id: 'gong', sagt: 'Der Gong lockt alle in der Nähe an.', wann: { nah: 'g' } },
  ],
  regie: fuehrung({
    schritte: [tragen({
      paare: [{ sache: 'micha', q: 'm', z: '1' }, { sache: 'viktor', q: 'v', z: '2' }, { sache: 'christian', q: 'c', z: '3' }],
      holen: (st, o) => (o?.ch === 'c' ? 'Christian suchen: Telefonecke' : o ? `${st.things[st.legend[o.ch].gives].label} holen: ${st.legend[o.ch].ort}` : 'Die Nächsten holen'),
      bringen: (st, o) => (o ? `${st.things[st.legend[o.ch].needs].label} hinsetzen: ${st.legend[o.ch].ort}` : 'Hinsetzen'),
    })],
    mit: genug({ 'm01-broker': { n: 2, msg: 'Der Broker ist alle Zettel los. Er sieht dich nicht mehr.' }, 'm01-page': { n: 2, msg: 'Der Page hat genug Trinkgeld. Für heute.' } }),
  }),
  texts: {
    success: 'Zwei Minuten vor sechs sitzen alle. Micha hat den Controller abgegeben, Christians Handy liegt im Brotkorb, Viktor sitzt am offenen Fenster. Hildegard verteilt Suppe. „Geht doch. Und morgen macht ihr das von allein.“',
    fail: 'Am Tisch sind noch Plätze frei.',
    time: 'Punkt sechs. Das Essen steht auf dem Tisch, die Familie nicht davor. Hildegard isst allein und merkt sich das. Für immer.',
  },
  things: {
    micha: { art: `${A}q-micha`, label: 'Micha', slow: 0.85 }, viktor: { art: `${A}q-viktor`, label: 'Viktor', slow: 0.85 },
    christian: { art: `${A}q-christian`, label: 'Christian', slow: 0.85, clink: { ms: 2500, r: 6, rest: 700 } },
  },
  legend: {
    m: { art: `${A}q-micha`, name: 'Micha am Handelsterminal', ort: 'am Handelsterminal', ms: 3000, quiet: true, gives: 'micha', n: 1, done: 'Micha kommt mit.', say: 'Das ist kein Spiel, Junge. Das ist eine Börse. Abmarsch.' },
    v: { art: `${A}q-viktor`, name: 'Viktor vor der Glocke', ort: 'vor der Glocke', ms: 3000, quiet: true, gives: 'viktor', n: 1, done: 'Viktor kommt mit.', say: 'Ausdiskutieren kannst du das beim Essen. Mit vollem Mund.' },
    c: { art: 'q-phone', name: 'Telefonecke', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'christian', done: 'Christian! Kommt mit.', empty: 'Eben war er noch hier. Der Hörer ist noch warm.', trap: 'Ein Broker drückt dir zweihundert Verkaufszettel in die Hand!', trapMs: 5000, say: 'Auflegen. Der Kunde kauft auch nach dem Nachtisch noch.' },
    1: { ...PLATZ, art: `${A}q-taxi`, name: 'Michas Platz im Taxi', needs: 'micha', done: 'Micha sitzt!', say: 'Anschnallen. Hände dahin, wo ich sie sehe.' },
    2: { ...PLATZ, art: `${A}q-taxi`, name: 'Viktors Platz im Taxi', needs: 'viktor', done: 'Viktor sitzt!', say: 'Du sitzt am Fenster. Das Fenster bleibt auf.' },
    3: { ...PLATZ, art: `${A}q-taxi`, name: 'Christians Platz im Taxi', needs: 'christian', done: 'Christian sitzt!', say: 'Das Handy bekommt der Fahrer. Bis nach dem Nachtisch.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: `${A}q-gong`, name: 'Gong', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 10, text: 'GONG! GONG!' }, done: 'Gleich gongt es.', say: 'Früher hat man zum Essen geläutet. Da kamen alle.' },
    t: { art: `${A}q-ticker`, name: 'Kurstafel', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Alles rot, alles grün, alles blinkt. Bei uns hieß das Kirmes.' },
    b: { art: 'q-zettel', name: 'Verkaufszettel', ms: 2000, quiet: true, done: 'Aufgehoben.', say: 'Hier liegt alles voller Zettel. Räumt hier denn keiner auf?' },
  },
  lines: {
    'm01-broker': { take: ['Den nehm ich. Der Junge ist überbewertet.', 'Leerverkauft! Der ist erst mal weg.', 'Unterschreib hier. Und lass den Jungen los, der hält die Zettel.'] },
    'm01-page': { take: ['Der Herr gehört auf sein Zimmer. Ich bringe ihn. Zwanzig Dollar.', 'Gäste bitte nicht am Ärmel durch die Lobby ziehen.'], sus: ['Gnädige Frau? Kann ich Ihnen den Herrn abnehmen?'] },
  },
  layouts: [{
    id: 'parkett', name: 'Börsenparkett', gate: [3, 12], map: parkett,
    variants: [{
      id: 'handel', name: 'Voller Handel', desc: 'Zwischen den Handelsständen rennen Broker mit Verkaufszetteln. Einer greift sich jeden, der am Ärmel hängt. Christian telefoniert irgendwo am Rand.',
      enemies: [
        { type: 'm01-broker', at: [10, 3], dir: 0, patrol: [[10, 3, 1500], [22, 3, 1500], [22, 9, 1500]] },
        { type: 'm01-broker', at: [21, 10], dir: 0, confiscate: true, patrol: [[21, 10, 1500], [33, 10, 1500], [33, 17, 1500], [21, 17, 1500]] },
        { type: 'm01-broker', at: [41, 8], dir: 90, patrol: [[41, 8, 1500], [41, 20, 1500]] },
        { type: 'm01-broker', at: [33, 24], dir: 180, patrol: [[33, 24, 1500], [20, 24, 1500]] },
        { type: 'm01-security', at: [10, 21], dir: 270, look: [270, 0] },
      ],
    }, {
      id: 'schluss', name: 'Kurz vor Handelsschluss', desc: 'Alle wollen noch schnell verkaufen. Einer greift zu, der steht mitten im Parkett, und die Security läuft hinten auf und ab.',
      enemies: [
        { type: 'm01-broker', at: [26, 3], dir: 180, patrol: [[26, 3, 1500], [10, 3, 1500], [10, 9, 1500]] },
        { type: 'm01-broker', at: [26, 24], dir: 180, patrol: [[26, 24, 1500], [10, 24, 1500], [10, 18, 1500]] },
        { type: 'm01-broker', at: [25, 13], dir: 90, confiscate: true, look: [90, 270] },
        { type: 'm01-broker', at: [36, 13], dir: 0, patrol: [[36, 13, 1500], [36, 10, 1500], [41, 10, 1500], [41, 17, 1500], [36, 17, 1500]] },
        { type: 'm01-security', at: [9, 2], dir: 0, patrol: [[9, 2, 2500], [33, 2, 2500]] },
      ],
    }],
  }, {
    id: 'hotel', name: 'Hotel', gate: [8, 6], map: hotel,
    over: { theme: 'm01-hotel' },
    legend: {
      m: { art: `${A}q-micha`, name: 'Micha in Zimmer 1204', ort: 'in Zimmer 1204', ms: 3000, quiet: true, gives: 'micha', n: 1, done: 'Micha kommt mit.', say: 'Die Konsole gehört dem Hotel, Junge. Und es ist nicht mal eine PS3.' },
      v: { art: `${A}q-viktor`, name: 'Viktor im Spa', ort: 'im Spa', ms: 3000, quiet: true, gives: 'viktor', n: 1, done: 'Viktor kommt mit.', say: 'Im Spa, in Straßenkleidung, neben der Dusche. Abmarsch.' },
      1: { ...PLATZ, ort: 'sein Platz am Tisch', art: 'q-stuhl', name: 'Michas Platz am Tisch', needs: 'micha', done: 'Micha sitzt!', say: 'Hinsetzen. Hände auf den Tisch.' },
      2: { ...PLATZ, ort: 'sein Platz am Tisch', art: 'q-stuhl', name: 'Viktors Platz am Tisch', needs: 'viktor', done: 'Viktor sitzt!', say: 'Du sitzt am Fenster. Das Fenster bleibt auf.' },
      3: { ...PLATZ, ort: 'sein Platz am Tisch', art: 'q-stuhl', name: 'Christians Platz am Tisch', needs: 'christian', done: 'Christian sitzt!', say: 'Das Handy kommt in den Brotkorb.' },
      t: { art: 'q-aushang', name: 'Speisekarte der Bar', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Erdnüsse: vierzehn Dollar. Ich hab Stullen in der Handtasche.' },
      b: { art: 'q-foto', name: 'Bild im Spa', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Ein Wasserfall. Näher kommt Viktor an keine Dusche.' },
    },
    variants: [{
      id: 'handel', name: 'Früher Abend', desc: 'In der Bar sitzt ein Broker nach Feierabend und greift sich jeden, der am Ärmel hängt. Die Pagen laufen die Flure ab und halten jeden auf, der kein Trinkgeld gibt.',
      enemies: [
        { type: 'm01-broker', at: [23, 13], dir: 180, confiscate: true, look: [180, 270] },
        { type: 'm01-page', at: [16, 2], dir: 0, patrol: [[16, 2, 2500], [36, 3, 2500]] },
        { type: 'm01-page', at: [36, 17], dir: 180, patrol: [[36, 17, 2500], [15, 18, 2500]] },
        { type: 'm01-page', at: [6, 18], dir: 270, look: [270, 0, 90] },
        { type: 'm01-tourist', at: [8, 12], dir: 90, look: [90, 180] },
      ],
    }, {
      id: 'schluss', name: 'Kurz vor sechs', desc: 'Die Broker stehen jetzt in der Lobby. Die Pagen sind überall, und der im Nordflur nimmt dir jeden ab, der am Ärmel hängt.',
      enemies: [
        { type: 'm01-broker', at: [3, 12], dir: 0, patrol: [[3, 12, 2000], [10, 12, 2000], [10, 19, 2000], [3, 19, 2000]] },
        { type: 'm01-page', at: [36, 2], dir: 180, confiscate: true, patrol: [[36, 2, 2500], [16, 3, 2500]] },
        { type: 'm01-page', at: [15, 17], dir: 0, patrol: [[15, 17, 2500], [36, 18, 2500]] },
        { type: 'm01-page', at: [20, 10], dir: 0, patrol: [[20, 10, 3000], [30, 11, 3000]] },
        { type: 'm01-tourist', at: [32, 23], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};
