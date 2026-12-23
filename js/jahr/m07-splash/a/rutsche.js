// 1.7. „Die Rutsche“ (30×50, Hildegard und Micha): die Plane an vier Stellen festmachen, alle vier gleichzeitig.
// Heringe aus Hildegards Garage (g) → Abschnitte a, b, c, d. Die Nachbarn parken drauf: einer dreht seine Runde und stellt sich auf
// jeden festen Abschnitt, an dem er vorbeikommt (resets), einer wäscht sein Auto genau an einem Abschnitt (blocker). Wege, ihn
// loszuwerden: Türklingel (lockt weg), Halteverbotsschild vom Anhänger an den Laternenmast (vertreibt alle Dauerparker).
import { fuehrung } from '../../../quest/schritte.js';
import { plan, A, BASIS, stellen, holBring, besetzt } from './bau.js';

// Die Hüttenbergstraße von oben (Hildegards Haus, Nr. 55) nach unten: Fahrbahn mit der Plane in der Mitte, Gehwege, Vorgärten,
// links und rechts je fünf Häuser. Auch das Finale spielt hier.
export function strasse() {
  return plan(30, 50)
    .room(1, 1, 28, 48, ',').room(8, 1, 21, 48, ':').room(10, 1, 19, 48, '.').room(13, 5, 16, 46, '=')
    .block(1, 1, 6, 3)                                                                                       // Hildegards Haus
    .block(1, 6, 5, 10).block(1, 14, 5, 18).block(1, 22, 5, 26).block(1, 31, 5, 35).block(1, 40, 5, 44)       // Häuser links
    .block(24, 5, 28, 9).block(24, 14, 28, 18).block(24, 23, 28, 27).block(24, 32, 28, 36).block(24, 41, 28, 45) // Häuser rechts
    .h('T', 12, 2, 5).h('T', 20, 2, 5).h('T', 29, 2, 5).h('T', 38, 2, 5).h('T', 47, 2, 6)                     // Hecken links
    .h('T', 11, 24, 27).h('T', 21, 25, 27).h('T', 30, 24, 27).h('T', 39, 24, 27).h('T', 47, 23, 27)           // Hecken rechts
    .put('T', [7, 28], [22, 21], [22, 38], [7, 37], [22, 3], [7, 46])                                         // Straßenbäume
    .put('~', [10, 7], [11, 7], [10, 15], [11, 15], [10, 21], [11, 21], [10, 34], [11, 34], [10, 44], [11, 44]) // parkende Autos links
    .put('~', [18, 8], [19, 8], [18, 12], [19, 12], [18, 25], [19, 25], [18, 30], [19, 30], [18, 37], [19, 37]) // und rechts
    .put('~', [9, 12], [20, 22], [9, 39], [20, 43]);                                                          // Mülltonnen
}

// Was gerade dran ist: Heringe an freie Abschnitte. Bleibt nur der besetzte übrig, geht es um den Dauerparker: Schild, oder die Klingel,
// wenn alle die Hände voll haben.
const WO = { a: 'vor Nummer 51', b: 'an der Einfahrt', c: 'in der Kurve', d: 'ganz unten' };
const heringe = holBring('g', 'hering', 'abcd', (st, o) => !o.done && !besetzt(st, o));
function naechstes(st) {
  const l = heringe(st);
  if (l.length || !stellen(st, 'abcd').some(o => besetzt(st, o))) return l;
  if (st.units.some(u => u.thing === 'schild')) return stellen(st, 'h');
  const leer = st.units.find(u => !u.thing);
  return leer ? stellen(st, 'v').map(o => ({ ...o, wer: leer.i })) : stellen(st, 'q');
}
const zeile = (st, z) => ({ g: 'Heringe holen: Garage, oben links', v: 'Halteverbot holen: Anhänger, oben rechts', h: 'Schild aufhängen: Laterne in der Mitte', q: 'Weglocken: Türklingel nebenan' })[z?.ch]
  || (z ? `${z.free ? 'Zugeparkt, neu festmachen' : 'Plane festmachen'}: ${WO[z.ch]}` : 'Plane festmachen: vier Stellen');

export const rutsche = {
  ...BASIS, id: 'm07-rutsche', name: 'Die Rutsche', place: 'Hüttenbergstraße, Hagen', theme: 'm07-strasse',
  objective: { type: 'do', label: 'Alle vier Abschnitte gleichzeitig festmachen', art: A('q-anker') },
  regie: fuehrung({ schritte: [{ text: zeile, ziele: naechstes, fertig: st => stellen(st, 'abcd').every(o => o.done) }] }),
  intro: 'Hildegard macht aus der Hüttenbergstraße eine Wasserrutsche, ganz Hagen ist eingeladen. Eine Genehmigung gibt es nicht, eine Plane schon. Für die Nachbarn ist sie nur ein neuer Parkplatz.',
  hint: 'Macht die Plane an vier Stellen mit Heringen fest. Die goldene Spur zeigt, was als Nächstes dran ist.',
  tipps: [
    { id: 'tragen', sagt: 'Jeder trägt einen Satz Heringe, einer reicht für einen Abschnitt. Zu zweit geht es doppelt so schnell.', wann: { hand: 'hering' } },
    { id: 'zurueck', sagt: 'Der Nachbar hat auf der Plane geparkt. Noch einmal festmachen, neue Heringe braucht es dafür nicht.', wann: { wenn: st => st.objs.find(o => o.free && !o.done) } },
    { id: 'besetzt', sagt: 'Hier steht einer und geht nicht weg. Das Halteverbot vom Anhänger vertreibt ihn, die Türklingel lockt ihn kurz weg.', wann: { wenn: st => stellen(st, 'bc').find(o => besetzt(st, o) && st.units.some(u => Math.hypot(u.x - o.x, u.y - o.y) < 6)) } },
    { id: 'kegel', sagt: 'Wer in einen Blickkegel läuft, wird festgequatscht. Das kostet Zeit, sonst nichts.', wann: { erwischt: 1 } },
  ],
  texts: {
    success: 'Vier Abschnitte, eine Plane, kein einziges Auto. Hildegard dreht den Hahn auf: „Junge, das läuft!“ Micha rutscht Probe und ist nach zwei Metern wieder raus, weil das Handy vibriert hat.',
    fail: 'Die Plane liegt lose in der Kurve, und obendrauf steht ein Kombi.',
  },
  lines: {
    tante: { sus: ['Frau Rüther? Was wird das denn da?'], talk: ['Wasser? Auf der Straße? Da ruf ich gleich jemanden an.', 'Mein Mann parkt da seit dreißig Jahren. Der merkt das.', 'Früher gab es so was nicht. Da gab es einen Rasensprenger, und der hat gereicht.', 'Kommt da auch Musik? Dann mach ich die Fenster zu.'], calm: ['Ich guck mir das vom Fenster aus an.'] },
    dackel: { talk: ['*Der Dackel hat die Plane gefunden und gibt sie nicht mehr her.*'] },
  },
  things: { hering: { art: A('q-hering'), label: 'Heringe und Spanngurt' }, schild: { art: A('q-halteverbot'), label: 'Halteverbot', slow: 0.85 } },
  legend: {
    g: { art: A('q-hering'), name: 'Hildegards Garage', ms: 1500, quiet: true, gives: 'hering', say: 'Zeltheringe, Jahrgang 1994. Die halten alles.' },
    a: { art: A('q-anker'), name: 'Abschnitt 1, vor Nummer 51', ms: 4000, needs: 'hering', goal: true, done: 'Abschnitt 1 hält!', say: 'Fest. Da rutscht nur noch, wer soll.' },
    b: { art: A('q-anker'), name: 'Abschnitt 2, an der Einfahrt', ms: 4000, needs: 'hering', goal: true, done: 'Abschnitt 2 hält!', say: 'Der Gurt ist stramm. Wie bei einem Umzug.' },
    c: { art: A('q-anker'), name: 'Abschnitt 3, in der Kurve', ms: 4000, needs: 'hering', goal: true, done: 'Abschnitt 3 hält!', say: 'Die Kurve wird die schnellste Stelle. Hoffentlich.' },
    d: { art: A('q-anker'), name: 'Abschnitt 4, am Auslauf', ms: 4000, needs: 'hering', goal: true, done: 'Abschnitt 4 hält!', say: 'Unten ist fest. Bremsen muss dann jeder selbst.' },
    v: { art: A('q-halteverbot'), name: 'Anhänger vom Bauhof', ms: 2500, quiet: true, gives: 'schild', n: 1, say: 'Ein Halteverbot. Ausgeliehen. Der Bauhof weiß es nur noch nicht.' },
    h: { art: A('q-laterne'), name: 'Laternenmast', ms: 3500, quiet: true, needs: 'schild', clears: true, tall: true, done: 'Absolutes Halteverbot!', say: 'Ab sofort. Wegen Wasser.', clearSay: 'Abgeschleppt? Mein Wagen? Ich fahr ihn ja schon weg!' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    q: { art: 'q-phone', name: 'Türklingel', ms: 1200, quiet: true, n: 99, cd: 20_000, fuse: { ms: 4000, r: 9, text: 'DING DONG!' }, done: 'Gleich klingelt es.', say: 'Klingelstreich. Mit über vierzig.' },
    z: { art: A('q-zwerg'), name: 'Gartenzwerg', ms: 2000, quiet: true, done: 'Begutachtet.', say: 'Der guckt, als hätte er die Genehmigung gesehen. Es gibt keine.' },
    w: { art: 'q-kasten', name: 'Hausanschluss Nummer 55', ms: 2000, quiet: true, done: 'Abgelesen.', say: 'Der Zähler dreht sich schon. Dabei läuft noch gar nichts.' },
  },
  layouts: [{
    id: 'strasse', name: 'Hüttenbergstraße', gate: [15, 48],
    map: strasse()
      .room(11, 1, 13, 3, 'P')
      .put('g', [7, 2]).put('w', [6, 4]).put('v', [20, 2])
      .put('a', [12, 10]).put('b', [17, 19]).put('c', [12, 29]).put('d', [17, 40])
      .put('h', [11, 24]).put('q', [23, 16], [6, 28]).put('z', [6, 21])
      .rows(),
    variants: [{
      id: 'waschtag', name: 'Samstag, Waschtag', desc: 'An der Einfahrt wäscht einer seinen Kombi und rührt sich nicht vom Fleck. Sein Nachbar läuft die Straße ab und sucht einen Parkplatz, den er schon hat. Am Gartenzaun steht die Nachbarin, gegenüber ein Dackel.',
      enemies: [
        { type: 'm07-nachbar', at: [18, 20], dir: 180, look: [180, 90], blocker: true, lines: { talk: ['Ich wasch hier mein Auto. Jeden Samstag. Seit es Samstage gibt.', 'Erst einschäumen, dann abledern. Da stört die Plane.'] } },
        { type: 'm07-nachbar', at: [11, 6], dir: 90, resets: true, resetMax: 3, patrol: [[11, 6, 2000], [11, 45, 2000], [18, 45, 2000], [18, 6, 2000]] },
        { type: 'tante', at: [7, 24], dir: 0, look: [0, 315, 45] },
        { type: 'dackel', at: [22, 33], dir: 270, patrol: [[22, 33, 2500], [22, 29, 2500]] },
      ],
    }, {
      id: 'feierabend', name: 'Feierabendverkehr', desc: 'Alle kommen nach Hause und wollen auf ihren Platz. In der Kurve lädt einer Getränkekisten aus, der Nachbar dreht seine Runde heute andersherum, und die Nachbarin am Zaun guckt zu.',
      enemies: [
        { type: 'm07-nachbar', at: [11, 30], dir: 0, look: [0, 270], blocker: true, lines: { talk: ['Ich lad hier nur kurz aus. Zwölf Kisten.', 'Die Kurve ist mein Stellplatz. Steht im Mietvertrag. Glaub ich.'] } },
        { type: 'm07-nachbar', at: [18, 6], dir: 90, resets: true, resetMax: 3, patrol: [[18, 6, 2000], [18, 45, 2000], [11, 45, 2000], [11, 6, 2000]] },
        { type: 'tante', at: [22, 12], dir: 180, look: [180, 135, 225] },
        { type: 'dackel', at: [8, 40], dir: 270, patrol: [[8, 40, 2500], [8, 33, 2500]] },
      ],
    }],
  }],
};
