// Mai 2027, 9.5. Muttertag: „Muttertagsfrühstück“ (Hildegards Haus, 40×26). Feste Besetzung: Christian, Micha, Ramona und Viktor.
// Jeder bringt Hildegard ein Geschenk aus seinem Leben an den Frühstückstisch (PS3, Bitcoin-Zettel, abgelaufene M&Ms, das
// ungeöffnete Duschgel von Weihnachten), dazu Brötchen, Blumen aus dem eigenen Beet und Kaffee. Hildegard schläft oben, die Tante
// auf dem Sofa: Dielen (k) knarzen, die Weck-Leiste läuft. Hildegards Reaktion auf die Geschenke ist der Text am Ende.
import { plan, MAI, ART, R, lotse } from './bau.js';

const PLATZ = { ms: 2500, quiet: true, goal: true };
export default [{
  ...MAI, id: 'm05-muttertag', name: 'Muttertagsfrühstück', place: 'Bei Hildegard, früh am Morgen', theme: 'm05-haus', units: 4,
  wake: { step: 0.25, decay: 0.02 },
  objective: { type: 'do', label: 'Den Frühstückstisch für Hildegard decken', art: 'q-gedeck' },
  intro: 'Muttertag. Wenn Hildegard runterkommt, soll der Tisch gedeckt sein. Und jeder schenkt etwas aus seinem Leben: eine PS3, einen Bitcoin-Zettel, M&Ms von 2019 und ein Duschgel. Es ist noch zu.',
  hint: 'Bringt sieben Sachen an den Esstisch. Oben steht, wer gerade was holen kann, die Spur zeigt, wo.',
  regie: lotse({ ziele: 'aecbovq', wer: { x: 'micha', g: 'viktor', m: 'ramona', d: 'christian' }, texte: {
    x: 'PS3 suchen, altes Zimmer oben', a: 'PS3 auf Hildegards Teller', g: 'Duschgel holen, Bad oben', e: 'Duschgel auf den Esstisch',
    m: 'M&Ms holen, Handtasche im Flur', c: 'M&Ms zum Eierbecher, Esstisch', d: 'Zettel drucken, oben links', b: 'Zettel an die Tasse, Esstisch',
    h: 'Brötchen holen, Gartentor', o: 'Brötchen in den Korb, Esstisch', f: 'Blumen holen, Beet ganz links', v: 'Blumen in die Vase, Esstisch', q: 'Kaffee kochen, Küche unten',
  } }),
  tipps: [
    R('vier', 'Ihr spielt alle vier. Gesicht antippen, Ziel antippen, dann ist der Nächste dran.', { ab: 1200 }),
    R('tragen', 'Jeder trägt eine Sache. Der Platz auf dem Tisch, der dazugehört, wartet schon.', { hand: true }),
    R('dielen', 'Knarz! Oben füllt sich der Balken „Zzz“. Ist er voll, steht Hildegard in der Tür.', { wenn: st => st.wake > 0.1 }),
    R('weg', 'Hildegard räumt weg, was ihr tragt. Es liegt danach wieder da, wo ihr es geholt habt.', { gegner: 'hildegard', r: 8 }, { variante: 'fruehaufsteherin' }),
    R('tante', 'Die Tante ist nur zu Besuch. Seit Ostern. Sie redet gern, aber nicht lange.', { gegner: 'tante', r: 6 }, { variante: 'ausschlafen' }),
    R('telefon', 'Das Telefon klingelt auf Knopfdruck. Wer wach ist, geht ran.', { nah: 't' }),
  ],
  texts: {
    success: 'Hildegard kommt die Treppe runter und bleibt stehen. Die PS3: „Junge, die hab ich dir 2009 gekauft.“ Der Bitcoin-Zettel: „Ist das ein Gutschein? Wofür?“ Die M&Ms: „Die sind von 2019.“ Ramona: „Die sind noch gut.“ Das Duschgel: „Das hab ich dir doch zu Weihnachten geschenkt. Es ist noch zu.“ Dann setzt sie sich, nimmt ein Brötchen und sagt, das sei der schönste Muttertag seit Jahren. Sie meint das ernst.',
    fail: 'Der Tisch bleibt halb gedeckt.',
    wake: 'Hildegard steht im Nachthemd in der Tür. „Junge, komm mal her! Was wird das hier?“ Auf dem Tisch liegen eine PS3 und kein einziges Brötchen. Das erklärt ihr jetzt mal.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Seid ihr das da unten?'], talk: ['Junge, komm mal her! Was schleicht ihr denn hier rum?', 'Es ist Sonntag. Sonntags wird nicht geschlichen.', 'Habt ihr was ausgefressen? Ihr habt doch was ausgefressen.'],
      take: ['Was ist das denn? Gib her, das räum ich weg.', 'Das liegt hier nur rum. Das kommt in den Keller.'], help: ['Du stehst gerade so schön. Bring mal den Müll raus.', 'Junge, komm mal her! Wer hat die Schuhe nicht ausgezogen?'],
      calm: ['Ich sag ja nix. Aber ich hör alles.'], sleep: ['Zzz … Junge …', 'Zzz … zieh dir was über …'],
    },
    tante: { sus: ['Ist da wer? Hildegard?'], talk: ['Ach, ihr seid das! Bist du groß geworden!', 'Ich bin nur zu Besuch. Seit Ostern.', 'Macht ihr Frühstück? Für mich bitte ohne Kruste.'], sleep: ['Zzz … ohne Kruste …'] },
  },
  things: {
    ps3: { art: 'q-ps3', label: 'PS3' }, zettel: { art: 'q-zettel', label: 'Bitcoin-Zettel' }, mms: { art: `${ART}q-mms`, label: 'M&Ms von 2019' },
    duschgel: { art: `${ART}q-duschgel`, label: 'Duschgel, ungeöffnet' }, broetchen: { art: `${ART}q-broetchen`, label: 'Brötchen' }, blumen: { art: `${ART}q-blumen`, label: 'Blumen' },
  },
  legend: {
    // Quellen
    x: { art: 'q-kiste', name: 'Kiste in Michas altem Zimmer', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'ps3', done: 'Die PS3!', empty: 'Nur alte Kabel.', trap: 'Ein Turm Raubkopien rutscht raus!', trapMs: 5000, say: 'Die gute PS3. Da ist die Wallet drauf. Irgendwo.' },
    d: { art: 'q-pc', name: 'Drucker im Arbeitszimmer', ms: 5000, noise: 5, gives: 'zettel', done: 'Gedruckt.', say: 'Ein Bitcoin-Gutschein. Den Kurs trag ich später ein. Plus 70 Prozent.' },
    m: { art: 'q-sack', name: 'Ramonas Handtasche', ms: 2000, quiet: true, gives: 'mms', done: 'Ganz unten.', say: 'M&Ms von 2019. Die sind noch gut.' },
    g: { art: `${ART}q-duschgel`, name: 'Badezimmerschrank', ms: 2000, quiet: true, gives: 'duschgel', done: 'Noch eingeschweißt.', say: 'Das Duschgel von Weihnachten. Unbenutzt. Also wie neu.' },
    h: { art: `${ART}q-broetchen`, name: 'Brötchentüte am Gartentor', ms: 1500, quiet: true, gives: 'broetchen', say: 'Noch warm. Sechs normale, zwei mit Mohn.' },
    f: { art: `${ART}q-blumen`, name: 'Hildegards Blumenbeet', ms: 4000, quiet: true, gives: 'blumen', say: 'Aus ihrem eigenen Beet. Das merkt sie nie.' },
    // Der Tisch
    a: { ...PLATZ, art: 'q-gedeck', name: 'Hildegards Teller', needs: 'ps3', done: 'Die PS3 liegt auf ihrem Teller.', say: 'Mit Schleife wäre es übertrieben.' },
    b: { ...PLATZ, art: 'q-kaffee', name: 'Hildegards Tasse', needs: 'zettel', done: 'Der Zettel lehnt an der Tasse.', say: 'Das ist kein Zettel. Das ist die Zukunft.' },
    c: { ...PLATZ, art: 'q-gedeck', name: 'Eierbecher', needs: 'mms', done: 'Die M&Ms liegen neben dem Ei.', say: 'Farblich passt das.' },
    e: { ...PLATZ, art: 'q-gedeck', name: 'Platz für das Duschgel', needs: 'duschgel', done: 'Das Duschgel steht da wie ein Pokal.', say: 'Sie soll sehen, dass ich gut drauf aufgepasst habe.' },
    o: { ...PLATZ, art: 'q-schuessel', name: 'Brötchenkorb', needs: 'broetchen', done: 'Brötchen im Korb.', say: 'Die mit Mohn nach oben.' },
    v: { ...PLATZ, art: `${ART}q-blumen`, name: 'Vase', needs: 'blumen', done: 'Blumen in der Vase.', say: 'Sieht aus wie gekauft.' },
    q: { art: 'q-kaffee', name: 'Kaffeemaschine', ms: 6000, goal: true, done: 'Der Kaffee läuft.', say: 'Acht Löffel. Hildegard trinkt ihn so, dass der Löffel steht.' },
    // Ablenkung und Fundstücke
    // Reichweite 20: erreicht den Flur und das Bad, aber weder die schlafende Hildegard noch die Tante auf dem Sofa (sonst weckt es)
    t: { art: 'q-phone', name: 'Telefon im Arbeitszimmer', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 20, text: 'RRRING! RRRING!' }, done: 'Gleich klingelt es.', say: 'Rückruf in drei Sekunden. Das ist bestimmt die andere Tante.' },
    w: { art: 'q-foto', name: 'Familienfoto im Flur', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Alle fünf. Viktor steht mit dem Rücken zur Kamera. Wie immer.' },
    z: { art: 'q-aushang', name: 'Kalender in der Küche', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Heute steht da: „Muttertag (die Kinder haben es vergessen)“. Dreimal unterstrichen.' },
  },
  layouts: [{
    id: 'haus', name: 'Haus und Garten', gate: [6, 3], outdoor: [[0, 0, 8, 25]],
    map: plan(40, 26)
      .room(1, 1, 8, 24)                                                      // Garten
      .room(10, 1, 17, 8).room(19, 1, 25, 8).room(27, 1, 31, 8).room(33, 1, 38, 8) // Arbeitszimmer, Michas Zimmer, Bad, Schlafzimmer
      .room(10, 10, 38, 12)                                                   // Flur
      .room(10, 14, 20, 24).room(22, 14, 38, 24)                              // Küche, Wohn- und Esszimmer
      .put('D', [9, 11], [9, 20], [13, 9], [22, 9], [29, 9], [35, 9], [15, 13], [30, 13], [21, 19])
      .room(2, 2, 4, 4, 'P')
      .room(28, 18, 32, 19, '~')                                              // Esstisch
      .put('a', [27, 18]).put('b', [33, 18]).put('c', [27, 19]).put('e', [33, 19]).put('o', [30, 17]).put('v', [30, 20])
      .h('x', 1, 20, 24).put('d', [16, 1]).put('m', [38, 11]).put('g', [31, 1]).put('h', [6, 24]).put('f', [1, 14]).put('q', [19, 23])
      .put('t', [10, 4]).put('w', [18, 10]).put('z', [10, 15])
      .put('k', [20, 11], [21, 11], [22, 11], [23, 12], [27, 10], [28, 10], [29, 11], [33, 11], [34, 10], [35, 11], [36, 12], [24, 16], [25, 16], [26, 22], [23, 20], [12, 12], [13, 10])
      .put('~', [3, 9], [4, 9], [6, 14], [3, 18], [4, 18], [6, 8], [12, 5], [13, 5], [11, 17], [14, 20], [15, 20], [17, 16], [24, 5], [20, 6], [28, 5], [36, 6], [37, 6], [34, 3],
        [36, 15], [37, 15], [24, 23], [25, 23], [34, 22], [35, 22], [16, 11], [25, 11], [31, 11])
      .rows(),
    variants: [{
      id: 'ausschlafen', name: 'Alle schlafen noch', desc: 'Hildegard schläft oben, die Tante auf dem Sofa. Nur die zweite Tante ist schon wach und wandert im Morgenmantel durch den Flur.',
      enemies: [
        { type: 'hildegard', at: [36, 3], dir: 180, sleeps: true },
        { type: 'tante', at: [24, 22], dir: 0, sleeps: true },
        { type: 'tante', at: [12, 11], dir: 0, patrol: [[12, 11, 5000, 0], [32, 11, 5000, 180]] },
      ],
    }, {
      id: 'fruehaufsteherin', name: 'Hildegard ist schon wach', desc: 'Hildegard ist längst auf und räumt oben auf: Schlafzimmer, Bad, Flur. Was sie in die Finger bekommt, räumt sie weg, und es liegt wieder da, wo ihr es geholt habt. Die Tante schläft auf dem Sofa.',
      enemies: [
        { type: 'hildegard', at: [36, 3], dir: 180, confiscate: true, always: true, patrol: [[36, 3, 5000, 180], [36, 11, 2000, 180], [29, 11, 1500, 270], [29, 4, 5000, 0], [29, 11, 1500, 0], [36, 11, 2000, 0]] },
        { type: 'tante', at: [24, 22], dir: 0, sleeps: true },
      ],
    }],
  }],
}];
