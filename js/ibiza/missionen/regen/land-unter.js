// „Land unter in der Lobby“: Hochwasser in der echten Lobby (Flut-Bausteine in js/quest/flut.js). Das Wasser steigt, das Gepäck des Busses
// treibt mit der Strömung durch die Salinas-Halle zur Terrassentür hinaus. Koffer aus dem Wasser fischen und trocken abstellen, dazu
// Hildegards Handtasche. Nebenher entscheidet man, ob man das Wasser bremst: Sandsäcke an der Tür, der Haupthahn, die Gullys. Die
// Terrassentür dicht machen heißt: kein Koffer geht mehr verloren, aber es läuft auch nichts mehr ab.
import { buehne } from '../buehne.js';
import { INNEN } from './innen.gen.js';
import { ansage, nah, reihum, satt } from '../ansage.js';

export const A = n => `ibiza-welt/missionen/regen/${n}`;
export const felder = o => Object.entries(o).flatMap(([ch, l]) => l.map(([x, y]) => [x, y, ch]));
const RAUS = [[22, 26], [5, 26], [2, 23], [1, 20]];                                        // durch die Salinas-Halle zur Terrasse
const ab = (x, y, ...ueber) => [[x, y], ...ueber, ...RAUS];
const VORN = [ab(31, 29), ab(27, 28), ab(33, 26), ab(26, 33, [27, 28]), ab(33, 32, [31, 28]), ab(24, 27), ab(29, 26), ab(32, 23, [32, 26]), ab(28, 34, [28, 30]), ab(33, 21, [33, 26]), ab(24, 29, [24, 26]), ab(31, 25)];
const HINTEN = [ab(25, 6, [25, 15]), ab(32, 10, [33, 16], [33, 26]), ab(30, 15, [24, 16], [24, 24]), ab(27, 15, [24, 16], [24, 24]), ab(33, 7, [33, 16], [33, 26]), ab(24, 14, [24, 24]), ab(33, 15, [33, 26]), ab(31, 5, [33, 7], [33, 26]), ab(25, 9, [25, 15], [24, 24]), ab(28, 6, [25, 6], [25, 15], [24, 24]), ab(33, 12, [33, 26]), ab(24, 6, [25, 15], [24, 24])];
const SALINAS = [[[17, 27], [5, 26], [2, 23], [1, 20]], [[11, 26], [5, 26], [2, 23], [1, 20]]];

export const FLUT = {
  start: 0.15, rate: 0.055, ende: 0.74, tief: 0.32, tempo: { viktor: 0.75 },
  hoehe: { grund: 0.17, rau: 0.05, punkte: [[29, 3, 9, 0.5], [29, 33, 9, -0.13], [22, 26, 6, -0.05], [2, 20, 6, -0.1], [13, 13, 5, 0.1], [9, 19, 7, -0.04]] },
  strom: [{ r: [16, 25, 27, 27], v: [-0.45, 0] }, { r: [4, 25, 15, 27], v: [-0.3, 0] }],
  stufen: [
    { ab: 0.28, text: 'Das Wasser steht im Teppich. Der Teppich schwimmt.' },
    { ab: 0.42, text: 'Es reicht bis an den Tresen. Die Rezeption bittet um etwas Geduld.' },
    { ab: 0.54, text: 'Klack. Die Sicherung ist raus.', dunkel: true },
  ],
  rest: { ch: 'c', wohin: 'w' }, wetter: { rain: 0.7, dark: 0.8, storm: 0.7 },
};

// Führung: Einer holt die Handtasche, alle anderen Koffer; Krämers Schrankkoffer zuletzt und zu zweit
const zeigt = st => {
  const alle = ch => st.objs.filter(o => ch.includes(o.ch) && o.kind === 'obj' && !o.verloren), hat = n => st.units.filter(u => u.thing === n).length, [w] = alle('w'), offen = alle('hv').some(o => !o.count) && !hat('tasche');
  return reihum(st, (u, frei) => {
    if (u.thing === 'koffer') return { text: `Koffer abstellen: Gepäckwagen (${w.count}/10)`, zu: [w] };
    if (u.thing === 'tasche') return { text: 'Handtasche abgeben: Hildegard', zu: alle('g') };
    if (u.thing === 'schrank') return { text: 'Schrankkoffer abstellen: Stellplatz', zu: alle('y') };
    if (u.thing === 'sandsack') return { text: 'Sandsack stapeln: undichte Tür', zu: frei(alle('et')) };
    if (u.thing === 'bier') return { text: 'Bier gegen Handtasche: Engländer', zu: alle('v') };
    if (offen && !hat('bier') && !st.units.some(x => x !== u && 'hvb'.includes(st.objs[x.intent?.obj ?? x.busy?.obj]?.ch))) return alle('v').length ? { text: 'Dosenbier holen: Tresen', zu: alle('b') } : { text: 'Handtasche fischen: bei den Tischen', zu: alle('h') };
    const c = frei(alle('c').filter(o => !o.count));
    if (w.count + hat('koffer') + st.units.filter(x => x !== u && st.objs[x.intent?.obj ?? x.busy?.obj]?.ch === 'c').length < 10 && c.length) return { text: `Koffer aus dem Wasser fischen (${w.count}/10)`, zu: c };
    const x = alle('x').filter(o => !o.count), tr = st.units.find(q => q.thing === 'schrank');
    if (tr) return Math.hypot(tr.x - u.x, tr.y - u.y) > 2 ? { text: 'Mittragen: neben den Schrankkoffer', zu: [{ x: tr.x - 0.5, y: tr.y - 0.5, art: A('q-schrankkoffer') }] } : null;
    return x.length ? { text: 'Zu zweit anfassen: Schrankkoffer', zu: nah(st, w, x) } : null;
  });
};

export default buehne('lobby-palace', {
  id: 'iw-landunter', name: 'Land unter in der Lobby', timeMs: null, ohneUhr: 'Es steigt', nofight: true, finish: 'goal', padArt: 'q-aushang', bake: INNEN['lobby-palace'],
  objective: { type: 'do', label: 'Gepäck retten', art: A('q-koffer') },
  start: [29, 23],
  texts: {
    success: 'Zehn Koffer trocken, die Handtasche auch, und zwei Schrankkoffer aus Aluminium, für die sich niemand bedankt hat. Hildegard zählt nach: Lesebrille, Brötchen, alles da. „Und wo ist mein Schirm?“ Der Schirm war die ganze Zeit im Zimmer.',
    fail: 'Das Gepäck macht jetzt Urlaub ohne euch.',
    flut: 'Das Wasser steht über dem Tresen. Die Rezeption ruft „Der Nächste, bitte!“ und taucht ab. Ihr sitzt auf dem Gepäckwagen und wartet auf Ebbe.',
    verlust: 'Zu viele Koffer sind über die Terrasse in den Pool getrieben. Dort liegen sie jetzt auf Liegen. Mit Handtuch.',
    held: 'Festgequatscht!',
  },
  lines: {
    hildegard: { sus: ['Junge? Bist du nass?'], talk: ['Junge, meine Tasche! Die gute, mit dem Fach!', 'Zieh dir was an die Füße, du holst dir den Tod!', 'Neunzehnhundertzweiundsiebzig stand es höher. Da hat sich keiner so angestellt.'], calm: ['Ich steh hier und halte die Stellung.'] },
    animateur: { talk: ['Wassergymnastik fällt heute nicht aus! Und eins! Und zwei!', 'Das ist kein Hochwasser, das ist das Bewegungsbecken!', 'Arme hoch! Koffer auch!'] },
    maita: { talk: ['Unsere Koffer sind aus Aluminium. Die gehen unter. Aber mit Stil.', 'Auf den Malediven kam das Wasser wenigstens in Türkis.', 'Wir haben hier reserviert. Auch das Trockene.'] },
  },
  things: {
    koffer: { art: A('q-koffer'), label: 'Koffer', slow: 0.8, throw: { range: 4, r: 0.1, ms: 1, text: 'Platsch!' } },
    schrank: { art: A('q-schrankkoffer'), label: 'Krämers Schrankkoffer', last: { r: 2.2, mal: [0.3, 0.85, 0.95] } },
    tasche: { art: A('q-handtasche'), label: 'Handtasche' },
    sandsack: { art: A('q-sandsack'), label: 'Sandsack', slow: 0.6, throw: { range: 2, r: 0.1, ms: 1, text: 'Platsch!' } },
    bier: { art: 'q-dose', label: 'Dosenbier', throw: { range: 6, r: 6, ms: 11_000, text: 'Zisch!' } },
  },
  legend: {
    c: { art: A('q-koffer'), name: 'Koffer', ms: 700, quiet: true, gives: 'koffer', n: 1, treibt: { tempo: 0.06, wege: [...VORN, ...HINTEN, ...SALINAS], ende: 'weg', sperre: 't' }, verloren: 'Ab in den Pool!' },
    w: { art: A('q-gepaeckwagen'), name: 'Gepäckwagen', ms: 800, quiet: true, needs: 'koffer', goal: true, n: 10, done: 'Trocken!' },
    x: { art: A('q-schrankkoffer'), name: 'Krämers Schrankkoffer', ms: 1500, quiet: true, gives: 'schrank', n: 1, verschwindet: true, zu: 2, zuText: 'Aluminium. Den hebt man zu zweit.', say: 'Handgepäck, sagen Krämers.' },
    y: { art: A('q-stellplatz'), name: 'Stellplatz für Krämers', ms: 1500, quiet: true, needs: 'schrank', goal: true, n: 2, done: 'Abgestellt!', say: 'Es liegt ein Handtuch auf dem Stellplatz. Natürlich.' },
    h: { art: A('q-handtasche'), name: 'Hildegards Handtasche', ms: 900, quiet: true, gives: 'tasche', n: 1, treibt: { tempo: 0.34, wege: [[[3, 15], [18, 15], [18, 17], [3, 17]]], ende: 'kreis' }, say: 'Schwer. Da sind mindestens zwölf Brötchen drin.' },
    v: { art: A('q-brite-tasche'), name: 'Engländer mit Handtasche', ms: 2500, quiet: true, needs: 'bier', gives: 'tasche', n: 1, done: 'Tausch!', say: 'Er hatte sie als Hut auf. „Lovely hat, mate.“' },
    g: { art: '../sprites/hildegard', name: 'Hildegard', ms: 1000, quiet: true, needs: 'tasche', goal: true, done: 'Alles noch da!', say: 'Sie zählt die Brötchen. Zweimal.' },
    s: { art: A('q-sandsack'), name: 'Sandsäcke', ms: 900, quiet: true, gives: 'sandsack', say: 'Aus dem Beachvolleyballfeld. Endlich benutzt das mal jemand.' },
    e: { art: A('q-schwelle'), name: 'Undichte Tür', ms: 2200, quiet: true, needs: 'sandsack', n: 2, resetbar: true, leck: true, flut: { rate: -0.026 }, done: 'Dichter.' },
    t: { art: A('q-schwelle'), name: 'Terrassentür', ms: 2200, quiet: true, needs: 'sandsack', n: 1, flut: { rate: 0.02 }, done: 'Hier geht kein Koffer mehr raus.', say: 'Raus geht nichts mehr. Das Wasser leider auch nicht.' },
    r: { art: 'q-valve', name: 'Haupthahn', ms: 5000, noise: 4 /* mit 6 hörte ihn der Engländer von der Treppe aus und kam immer wieder */, n: 1, leck: true, flut: { rate: -0.036 }, done: 'Zugedreht!', say: 'Kein Wasser mehr in der Leitung. Nur noch überall sonst.' },
    l: { art: A('q-gully'), name: 'Gully', ms: 3500, noise: 5, n: 2, cd: 40_000, flut: { sofort: -0.055 }, done: 'Gluck, gluck, gluck.', say: 'Drei Servietten, ein Stempelheft und eine Badehose. Jetzt läuft es.' },
    b: { art: 'q-dose', name: 'Dosenbier am Tresen', ms: 700, quiet: true, gives: 'bier', say: 'All inclusive heißt auch: bei Hochwasser.' },
    // Fundstücke
    f: { art: A('q-flamingo'), name: 'Flamingo', ms: 1200, quiet: true, treibt: { tempo: 0.2, wege: [[[24, 10], [25, 15], [24, 24], [30, 26], [33, 22], [33, 15]]], ende: 'bleibt' }, done: 'Quietsch.', say: 'Der einzige Gast mit Reservierung für dieses Wetter.' },
    m: { art: A('q-flipchart'), name: 'Moshes Tafel', ms: 1800, quiet: true, done: 'Gelesen.', say: '„Ferienwohnrecht mit Wasserblick. Neu: von innen.“ Er hat die Preise schon angepasst.' },
    a: { art: 'q-stuhl', name: 'Sessel von Krämers', ms: 1200, quiet: true, done: 'Nass, aber reserviert.', say: 'Auf dem Sessel liegt ein Handtuch. Unter Wasser.' },
  },
  setze: { '.': [[32, 30]], /* der gemalte Page */ s: [[27, 24]], t: [[1, 21]], r: [[20, 32]], l: [[13, 27], [25, 20]], b: [[17, 30]], f: [[24, 10]], a: [[25, 11]], c: [[17, 27], [11, 26]] },
  regie: ansage(satt(45_000), zeigt),
  flut: FLUT,
  layout: { id: 'lobby' },
  variants: [{
    id: 'eingang', name: 'Der Eingang drückt', desc: 'Das Wasser kommt von der Vorfahrt. Trocken ist es nur noch hinten vor dem La Sal, da steht der Gepäckwagen. Die Handtasche dreht Runden zwischen den Tischen.',
    patch: felder({ c: VORN.map(w => w[0]), w: [[26, 4]], g: [[29, 4]], y: [[31, 4]], x: [[32, 28], [19, 26]], e: [[30, 33]], h: [[3, 15]], m: [[32, 8]] }),
    enemies: [
      { type: 'iw-wischer', at: [25, 26], dir: 0, resets: 'e', patrol: [[25, 26, 1500], [33, 25, 1500], [31, 32, 1200], [28, 30, 800]] },
      { type: 'iw-wischer', at: [19, 22], dir: 180, patrol: [[19, 22, 1500], [9, 21, 1500], [18, 25, 1200]] },
      { type: 'iw-brite', at: [8, 27], dir: 0, patrol: [[8, 27, 1500], [18, 27, 1200], [19, 22, 1800]] },
      { type: 'iw-brite', at: [3, 17], dir: 0, patrol: [[3, 17, 1500], [16, 17, 1500], [16, 20, 1500]] },
      { type: 'animateur', at: [12, 13], dir: 90, look: [90, 45, 135], talks: 5000 },
      { type: 'maita', at: [32, 14], dir: 180, look: [180, 200, 160], talks: 4500 },
      { type: 'iw-moshe', at: [33, 18], dir: 270, look: [270, 90, 180] },
    ],
  }, {
    id: 'rueckseite', name: 'Es kommt von hinten', desc: 'Diesmal drückt es durch den Durchgang neben dem Shop. Trocken ist nur die Schwelle am Haupteingang, das Gepäck stand hinten bei den Sofas. Und die Handtasche trägt ein Engländer. Auf dem Kopf.',
    patch: felder({ c: HINTEN.map(w => w[0]), w: [[27, 32]], g: [[31, 32]], y: [[33, 33]], x: [[33, 4], [3, 14]], e: [[30, 4]], v: [[9, 26]], m: [[24, 26]] }),
    over: { intro: 'Gabrielle steht in der Lobby. Der Bus aus dem Norden hat eben Gepäck abgeladen, jetzt schwimmt es. Hildegards Handtasche hat ein Engländer gerettet, sagt er, und trägt sie auf dem Kopf.', flut: { ...FLUT, hoehe: { ...FLUT.hoehe, punkte: [[29, 34, 8, 0.52], [29, 4, 9, -0.13], [22, 26, 6, -0.05], [2, 20, 6, -0.1], [13, 13, 5, 0.1], [9, 19, 7, -0.04]] } } },
    enemies: [
      { type: 'iw-wischer', at: [33, 5], dir: 180, resets: 'e', patrol: [[33, 5, 1500], [25, 4, 1500], [25, 15, 1200], [33, 14, 800]] },
      { type: 'iw-brite', at: [12, 27], dir: 0, patrol: [[12, 27, 1500], [20, 26, 1500]] },
      { type: 'iw-brite', at: [6, 15], dir: 0, patrol: [[6, 15, 1500], [17, 15, 1500], [19, 22, 1500], [6, 26, 1500]] },
      { type: 'animateur', at: [18, 17], dir: 180, look: [180, 90, 135], talks: 5000 },
      { type: 'joerg', at: [33, 20], dir: 90, look: [90, 180, 270], talks: 6000 },
      { type: 'iw-moshe', at: [30, 16], dir: 180, look: [180, 0] },
    ],
  }],
});
