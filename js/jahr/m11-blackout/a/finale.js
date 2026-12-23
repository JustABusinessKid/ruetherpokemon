// Blackout, Agent A: das Finale „Licht an“ am 27.11. im Hauptumspannwerk Hagen (Plan Nummer 11).
// Während die Farm ein letztes Mal hochfährt (Ofen-Uhr der Engine, hier „Last“), müssen die drei Abgänge zugeschaltet und der
// Hauptschalter umgelegt werden. Jeder Lastabwurf-Taster bringt Zeit zurück. Der Hauptschalter steht im Schalthaus hinter einer
// verschlossenen Tür (Schlüssel aus einem der Schlüsselkästen der Leitwarte, Christian kann sie auch so öffnen), und Stefan hat sich
// davorgesetzt (blocker: besetzt). Die Durchsage in der Leitwarte (clears) lockt ihn zum Tor.
import { plan, art, DUNKEL, kamera, melder, batterien, laerm, fund, STEFAN, schilder, leite, suchPlan, TIPP } from './bau.js';

const abgang = (name, say) => ({ art: art('abgang'), name, ms: 5000, quiet: true, goal: true, done: 'Zugeschaltet!', say });
const TASTER = { art: art('lastabwurf'), name: 'Lastabwurf', ms: 2500, quiet: true, oven: true, cd: 25_000, done: 'Ein Strang weniger.', say: 'Christian merkt das. In drei, zwei, eins …' };

const KAESTEN = suchPlan({ ch: 'x', ding: 'schluessel', raeume: [{ feld: [5, 4, 19, 11], hin: 'Schlüssel suchen: Leitwarte', da: 'Schlüsselkästen oben an der Wand öffnen' }] });
// Was jetzt dran ist: zu wenig Zeit → Lastabwurf · Schlüssel und Durchsage (beides Leitwarte) → die Abgänge auf dem Weg → Tür → Hauptschalter
const LICHTPLAN = st => {
  const eins = ch => st.objs.find(o => o.ch === ch && !o.count), u = st.units[0], zu = st.doors.find(d => d.locked), hat = st.units.find(q => q.thing === 'schluessel');
  const taster = st.oven.until - st.time < 80_000 && st.objs.filter(o => o.ch === 'o' && o.cdUntil <= st.time).sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
  if (taster) return { ziel: taster, text: 'Last abwerfen: nächster Taster' };
  if (zu && !hat) return KAESTEN(st);
  if (eins('d')) return { ziel: eins('d'), text: 'Durchsage machen: Mikrofon, Leitwarte' };
  for (const [ch, wo] of [['b', 'Trafohalle West'], ['c', 'Trafohalle Ost'], ['a', 'Schaltfeld Nord']]) if (eins(ch)) return { ziel: eins(ch), text: `Abgang zuschalten: ${wo}` };
  if (zu) return { ziel: { x: zu.x, y: zu.y, art: 'q-key', wer: hat.i }, text: 'Tür aufschließen: Schalthaus' };
  return { ziel: eins('h'), text: 'Hauptschalter umlegen: Schalthaus' };
};

const lichtAn = {
  ...DUNKEL, id: 'm11-licht-an', name: 'Licht an', place: 'Hauptumspannwerk Hagen', theme: 'm11-werk', units: 5, key: 'schluessel',
  oven: { ms: 210_000, add: 60_000, did: 'Last abgeworfen!', labels: ['Farm: fährt hoch', 'Farm: halbe Last', 'Farm: Volllast', 'Farm: ÜBERLAST!'] },
  objective: { type: 'do', label: 'Drei Abgänge zuschalten und den Hauptschalter umlegen', art: art('hauptschalter') },
  things: { schluessel: { art: 'q-key', label: 'Schaltschlüssel' } },
  lines: { stefan: { ...STEFAN, talk: ['Ich sitz hier, bis das System zusammenbricht. Also bis gleich.', 'Der Hauptschalter gehört dem Volk. Ich pass nur drauf auf.', ...STEFAN.talk] } },
  intro: 'Sieben Stadtteile warten, es fehlt nur der Hauptschalter. Ausgerechnet jetzt fährt Christians Farm ein letztes Mal hoch. Und vor dem Hauptschalter sitzt Stefan.',
  hint: 'Schaltet drei Abgänge zu und legt den Hauptschalter um, bevor die Farm das Netz wieder umwirft.',
  labels: schilder({ Leitwarte: [5, 4, 19, 11], 'Schaltfeld Nord': [27, 4, 41, 10], Schalthaus: [47, 7, 55, 19], 'Trafohalle West': [7, 23, 21, 32], 'Trafohalle Ost': [29, 21, 41, 32] }),
  regie: leite(LICHTPLAN),
  tipps: [
    TIPP.team,
    { id: 'last', sagt: 'Oben läuft die Last der Farm hoch. Wird sie rot, führt die Spur zu einem Taster: Der bringt eine Minute.', wann: { ab: 7000 } },
    { id: 'kasten', sagt: 'In einem der Kästen hängt der Schlüssel fürs Schalthaus, aus einem fallen vierzig falsche. Das kostet nur Zeit.', wann: { nah: 'x' } },
    { id: 'durchsage', sagt: 'Stefan sitzt am Hauptschalter und geht nicht. Außer am Tor gibt es Bulletproof Coffee. Behauptet die Durchsage.', wann: { nah: 'd' } },
    TIPP.kegel('m11-wache'), TIPP.hund, TIPP.kamera, TIPP.melder, TIPP.laerm('Die Werkssirene'), TIPP.akku('in der Trafohalle Ost'),
    TIPP.erwischt('Erwischt kostet nur Zeit. Die Last läuft allerdings weiter.'),
  ],
  texts: {
    success: 'Der Hauptschalter rastet ein. Erst passiert nichts. Dann geht eine Laterne an, dann eine Straße, dann Hagen. Aus Hildegards Keller kommt ein letztes, beleidigtes Brummen. Christian schaut aufs Handy: „Hashrate lief aber.“ Hildegard schaut auf Christian. Sie hat einen Stift in der Hand und einen sehr langen Zettel.',
    fail: 'Hagen bleibt dunkel.',
    burnt: 'Die Farm zieht alles, was das Netz hergibt. Im Schalthaus knallt es, und Hagen ist wieder dunkel. Aus dem Keller ruft Christian: „Hashrate lief aber!“',
  },
  legend: {
    a: abgang('Abgang Nord', 'Nord ist drauf. Mitte, Boele und der Rest.'),
    b: abgang('Abgang West', 'West ist drauf. Haspe und Wehringhausen.'),
    c: abgang('Abgang Ost', 'Ost ist drauf. Hohenlimburg, Eilpe und die Leitung nach Worringen.'),
    h: { art: art('hauptschalter'), name: 'Hauptschalter', ms: 8000, quiet: true, goal: true, done: 'LICHT AN!', say: 'Und es ward Licht. Die Rechnung kommt später.' },
    o: TASTER,
    x: { art: 'q-kasten', name: 'Schlüsselkasten', kind: 'search', hits: 1, traps: 1, ms: 2500, quiet: true, gives: 'schluessel', done: 'Der Schaltschlüssel!', empty: 'Nur der Schlüssel fürs Fahrradhäuschen.', trap: 'Vierzig Schlüssel fallen raus. Alle unbeschriftet.', trapMs: 5000, say: 'Rot, groß, mit Anhänger „NICHT VERLIEREN“.' },
    d: { art: 'q-mikro', name: 'Durchsage', ms: 3000, quiet: true, clears: true, clearSay: 'Gratis Bulletproof Coffee am Tor? Bin unterwegs.', done: 'Die Durchsage läuft.', say: '„Am Haupttor wird Bulletproof Coffee ausgeschenkt. Solange der Vorrat reicht.“' },
    v: kamera(), w: kamera({ offset: 4500 }),
    m: melder(), n: melder({ offset: 4500 }),
    e: batterien('Die letzten. Danach muss es das Netz tun.'),
    s: laerm(art('sirene'), 'Werkssirene', 'TRÖÖÖÖT!', 'Einmal noch. Für die Statistik.', 14),
    f: fund(art('stoertafel'), 'Große Störungstafel', 'Alle Lampen rot bis auf eine. Die ist durchgebrannt.'),
    g: fund('q-zettel', 'Hildegards Entwurf', '„Stromrechnung für meinen Sohn Christian.“ Vier Seiten, und sie ist erst bei Dienstag.'),
  },
  layouts: [{
    id: 'hauptwerk', name: 'Hauptumspannwerk', gate: [2, 20],
    map: plan(60, 38)
      .room(1, 1, 58, 36)
      .block(4, 3, 20, 12).room(5, 4, 19, 11)          // Leitwarte
      .block(26, 3, 42, 11).room(27, 4, 41, 10)        // Schaltfeld Nord
      .block(46, 6, 56, 20).room(47, 7, 55, 19)        // Schalthaus mit dem Hauptschalter
      .block(6, 22, 22, 33).room(7, 23, 21, 32)        // Trafohalle West
      .block(28, 20, 42, 33).room(29, 21, 41, 32)      // Trafohalle Ost
      .put('D', [12, 12], [20, 7], [34, 11], [26, 7], [14, 22], [22, 27], [35, 20], [28, 26], [42, 26]).put('L', [46, 13])
      .room(2, 15, 4, 17, 'P')
      .h('x', 4, 7, 13, 2).put('d', [18, 4])
      .put('a', [40, 4]).put('b', [8, 32]).put('c', [40, 32]).put('h', [54, 8])
      .put('o', [23, 2], [25, 35], [57, 28])
      .put('v', [23, 9]).put('w', [44, 23]).put('m', [44, 12]).put('n', [25, 24])
      .put('e', [5, 11], [41, 21]).put('s', [44, 36]).put('f', [19, 11]).put('g', [47, 19])
      .h('T', 15, 8, 20, 4).h('T', 16, 28, 40, 4).v('T', 50, 10, 16, 3).v('T', 53, 11, 17, 3)
      .put('T', [12, 27], [13, 27], [16, 30], [17, 30], [33, 25], [34, 25], [36, 29], [37, 29], [50, 30], [51, 30], [48, 3], [49, 3], [24, 30], [25, 30])
      .put('~', [9, 7], [10, 7], [15, 8], [16, 8], [30, 6], [31, 6], [36, 8], [37, 8], [10, 25], [18, 25], [11, 30], [31, 23], [38, 23], [32, 30], [48, 9], [52, 18], [49, 14],
        [22, 5], [23, 13], [24, 18], [3, 21], [3, 28], [26, 21], [44, 16], [45, 28], [46, 33], [54, 24], [55, 33], [36, 35], [12, 35], [44, 2], [57, 4], [22, 14], [42, 14], [24, 13])
      .rows(),
    variants: [{
      id: 'hochlauf', name: 'Die Farm fährt hoch', desc: 'Stefan sitzt im Schalthaus vor dem Hauptschalter. Sechs Wachleute, zwei Hunde und zwei Monteure sichern das Werk, weil die Stadtwerke heute selbst einschalten wollten. In drei Wochen.',
      enemies: [
        { type: 'stefan', at: [53, 9], dir: 180, look: [180, 90], blocker: true },
        { type: 'm11-hund', at: [24, 16], dir: 0, patrol: [[24, 16, 1200], [44, 18, 1200]] },
        { type: 'm11-hund', at: [24, 35], dir: 0, patrol: [[24, 35, 1200], [56, 34, 1200]] },
        { type: 'm11-wache', at: [14, 8], dir: 180, look: [180, 90, 0] },
        { type: 'm11-wache', at: [33, 7], dir: 90, look: [90, 180, 0] },
        { type: 'm11-wache', at: [14, 28], dir: 0, patrol: [[14, 28, 3000], [19, 24, 3000]] },
        { type: 'm11-wache', at: [35, 27], dir: 180, look: [180, 270, 90] },
        { type: 'm11-wache', at: [23, 3], dir: 90, patrol: [[23, 3, 2500], [24, 19, 2500]] },
        { type: 'm11-wache', at: [44, 4], dir: 90, patrol: [[44, 4, 2500], [44, 20, 2500]] },
        { type: 'm11-monteur', at: [51, 23], dir: 180, patrol: [[51, 23, 5000], [57, 23, 5000]] },
        { type: 'm11-monteur', at: [12, 19], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'volllast', name: 'Volllast', desc: 'Die Wachleute sind nervös und laufen Streife statt zu sitzen, beide Hunde laufen im Nordhof. Stefan hat sich einen Campingstuhl neben den Hauptschalter gestellt. Die Durchsage steht heute am anderen Ende der Leitwarte.',
      patch: [[18, 4, '.'], [6, 11, 'd']],
      enemies: [
        { type: 'stefan', at: [53, 9], dir: 90, look: [90, 180], blocker: true },
        { type: 'm11-hund', at: [22, 2], dir: 0, patrol: [[22, 2, 1200], [44, 2, 1200]] },
        { type: 'm11-hund', at: [25, 14], dir: 0, patrol: [[25, 14, 1200], [43, 13, 1200]] },
        { type: 'm11-wache', at: [13, 9], dir: 0, patrol: [[13, 9, 3000], [17, 6, 3000]] },
        { type: 'm11-wache', at: [30, 8], dir: 0, patrol: [[30, 8, 3000], [35, 8, 3000]] },
        { type: 'm11-wache', at: [18, 29], dir: 180, look: [180, 270] },
        { type: 'm11-wache', at: [31, 28], dir: 0, patrol: [[31, 28, 3000], [39, 24, 3000]] },
        { type: 'm11-wache', at: [24, 20], dir: 90, patrol: [[24, 20, 2500], [26, 34, 2500]] },
        { type: 'm11-wache', at: [44, 22], dir: 90, patrol: [[44, 22, 2500], [45, 35, 2500]] },
        { type: 'm11-monteur', at: [57, 12], dir: 90, patrol: [[57, 12, 5000], [57, 26, 5000]] },
        { type: 'm11-monteur', at: [12, 19], dir: 0, look: [0, 270] },
      ],
    }],
  }],
};

export const FINALE = [lichtAn];
