// 31.7. Finale „Der große Splash“ (30×50, 1 bis 4 Rüther, ohne Hildegard): das Ordnungsamt hinhalten, bis Hildegard als Erste unten ist.
// Durchhalten (survive): Hildegard rutscht die ganze Plane hinunter, das dauert RUTSCHZEIT. Solange läuft oben die Geduld des
// Ordnungsamts ab (Ofen-Uhr der Engine): Ist sie leer, wird abgesperrt. Jede Lieferung an die Einsatzleitung bringt Zeit zurück:
// der Ordner mit der „Genehmigung“ aus Hildegards Haus, Kaffee von der Nachbarin, der Zollstock zum Nachmessen. Jede Stelle braucht danach
// eine Pause, also reihum liefern. Zwei Streifen nehmen jedem ab, was er trägt (confiscate).
import { fuehrung } from '../../../quest/schritte.js';
import { A, BASIS, stellen, uhr } from './bau.js';
import { strasse } from './rutsche.js';

// Hildegard rutscht 39 Kacheln mit 0,28 Kacheln/s (Gegnertyp m07-rutscherin): rund 139 s. Der Test prüft, dass sie dann unten ist.
export const RUTSCHZEIT = 140_000;
const STELLE = { ms: 3000, quiet: true, oven: true, n: 99, cd: 20_000 };

// Was gerade dran ist, je Rüther: Wer etwas trägt, bringt es an seine Stelle. Wer nichts trägt, holt das, was die Stelle braucht, die als
// Erste wieder Zeit hat (und was nicht schon ein anderer trägt).
const PAARE = [['o', 'a', 'ordner'], ['q', 'b', 'kaffee'], ['z', 'c', 'zollstock']];
function naechstes(st) {
  const ab = p => Math.max(0, stellen(st, p[1])[0].cdUntil - st.time), offen = PAARE.filter(p => !st.units.some(u => u.thing === p[2])), bald = Math.min(...offen.map(ab));
  const l = st.units.flatMap(u => (u.thing ? PAARE.filter(p => p[2] === u.thing).map(p => p[1]) : offen.filter(p => ab(p) === bald).map(p => p[0])).flatMap(ch => stellen(st, ch)).map(o => ({ ...o, wer: u.i })));
  // im Team zuerst zeigen, wer gerade nichts tut und nicht nur vor einer beschäftigten Stelle wartet
  const frei = l.filter(z => { const u = st.units[z.wer]; return !u.busy && !u.path.length && !u.held; }), los = frei.filter(z => !(z.cdUntil > st.time)), da = los.length ? los : frei;
  return da.length ? da : l;
}
const TEXT = { o: 'Ordner holen: Hildegards Haus, oben links', q: 'Kaffee holen: Nachbarin, unten links', z: 'Zollstock holen: Garage, rechts', a: 'Ordner abgeben: Sachbearbeiterin, links', b: 'Kaffee abgeben: Kaffeetisch, links', c: 'Zollstock abgeben: Messlatte, links' };

export const splash = {
  ...BASIS, id: 'm07-splash', name: 'Der große Splash', place: 'Hüttenbergstraße, Hagen', theme: 'm07-strasse', units: 4,
  oven: { ms: 60_000, add: 28_000, did: 'Das dauert jetzt wieder!', labels: ['Ordnungsamt: prüft Unterlagen', 'Ordnungsamt: wird ungeduldig', 'Ordnungsamt: holt das Flatterband', 'Ordnungsamt: sperrt ab!'] },
  objective: { type: 'survive', ms: RUTSCHZEIT, label: 'Das Ordnungsamt hinhalten, bis Hildegard unten ist' },
  ohneUhr: 'Hildegard rutscht', meter: { label: 'Hildegard' },
  regie: fuehrung({
    schritte: [{ ziele: naechstes, fertig: () => false, text: (st, z) => (z?.cdUntil > st.time && st.legend[z.ch].oven ? `Gleich abgeben: noch ${Math.ceil((z.cdUntil - st.time) / 1000)} s beschäftigt` : TEXT[z?.ch] || 'Das Ordnungsamt beschäftigen') }],
    mit: { leiste: st => ({ text: `Hildegard unten in ${uhr(Math.max(0, RUTSCHZEIT - st.time))}`, k: st.time / RUTSCHZEIT, low: false }) },
  }),
  intro: 'Eröffnung: Hildegard rutscht als Erste, und genau jetzt will das Ordnungsamt die Genehmigung sehen. Es gibt keine. Aber was einmal gerutscht ist, kann niemand mehr untersagen.',
  hint: 'Beschäftigt das Ordnungsamt mit Ordner, Kaffee und Zollstock, bis Hildegard unten ist. Ist seine Geduld weg, sperrt es ab.',
  tipps: [
    { id: 'geduld', sagt: 'Oben läuft die Geduld des Ordnungsamts ab. Jede Lieferung bringt Zeit zurück.', wann: { ab: 2500 } },
    { id: 'reihum', sagt: 'Diese Stelle ist jetzt eine Weile beschäftigt. Als Nächstes etwas anderes bringen, die Spur zeigt was.', wann: { getan: 'abc' } },
    { id: 'team', sagt: 'Die Spur beginnt bei dem, der als Nächstes dran ist. Antippen wählt ihn aus, dann laufen die anderen nicht mit.', wann: { ab: 9000, wenn: st => st.units.length > 1 } },
    { id: 'streife', sagt: 'Die Streifen nehmen jedem ab, was er trägt. Mit etwas in der Hand um ihre Blickkegel herum.', wann: { hand: true, gegner: 'ordnungsamt', r: 9 } },
    { id: 'anruf', sagt: 'Der Anruf bei der Leitstelle lockt alle in Hörweite weg.', wann: { nah: 'r', r: 5 } },
  ],
  texts: {
    success: 'Hildegard kommt unten an, klatschnass, mit ausgebreiteten Armen: „Junge, das läuft!“ Ganz Hagen jubelt. Die Sachbearbeiterin klappt den Ordner zu, Seite 212 von 240, und stellt fest, dass eine bereits benutzte Rutsche nicht mehr untersagt werden kann. Dann fragt sie leise, ob sie auch mal darf.',
    fail: 'Die Rutsche ist gesperrt.',
    burnt: 'Flatterband quer über die Plane. Hildegard bremst mit den Hacken, zwanzig Meter vor dem Ziel, und bleibt in der Kurve liegen. Das Ordnungsamt schreibt mit. Der Summer Splash ist für dieses Jahr untersagt.',
  },
  lines: {
    ordnungsamt: { sus: ['Halt. Was tragen Sie da?'], talk: ['Für eine Wasserrutsche im öffentlichen Straßenraum brauchen Sie Formblatt 12. Und eine Straße, die Ihnen gehört.', 'Das nehme ich an mich. Dienstlich.', 'Wer ist hier der Veranstalter? Die Dame auf der Plane?', 'Ich messe das jetzt nach. Mit dem Auge.'], take: ['Das ist sichergestellt.', 'Das bleibt bei mir. Gegen Quittung, die es später gibt.'], help: ['Ausweis, bitte. Und die Hände aus den Taschen.'], calm: ['Ich notiere das.'] },
    'm07-nachbar': { talk: ['Ich hab das Ordnungsamt nicht gerufen. Ich hab nur gesagt, wo es hinfahren soll.', 'Wenn die rutscht, will ich auch. Aber erst parke ich um.'] },
  },
  things: {
    ordner: { art: A('q-ordner'), label: 'Ordner „Genehmigung“' }, kaffee: { art: 'q-kaffee', label: 'Kanne Kaffee' }, zollstock: { art: A('q-zollstock'), label: 'Zollstock' },
  },
  legend: {
    o: { art: A('q-ordner'), name: 'Hildegards Aktenschrank', ms: 1500, quiet: true, gives: 'ordner', say: '240 Seiten Kochrezepte, vorn drauf steht „Genehmigung“. Das hält.' },
    q: { art: 'q-kaffee', name: 'Kaffee von der Nachbarin', ms: 1500, quiet: true, gives: 'kaffee', say: 'Frisch gebrüht. Die Nachbarin will dafür später zuerst rutschen.' },
    z: { art: A('q-zollstock'), name: 'Zollstock in der Garage', ms: 1500, quiet: true, gives: 'zollstock', say: 'Zwei Meter. Die Straße hat dreihundert. Das dauert.' },
    a: { ...STELLE, art: 'q-ordnungsamt', name: 'Sachbearbeiterin', needs: 'ordner', done: 'Sie blättert.', say: 'Die Genehmigung. Bitte von vorn lesen, es baut aufeinander auf.' },
    b: { ...STELLE, art: A('q-kaffeetisch'), name: 'Kaffeetisch der Einsatzleitung', needs: 'kaffee', done: 'Kaffeepause!', say: 'Erst mal einen Kaffee. Dienstlich angeordnet.' },
    c: { ...STELLE, art: A('q-messlatte'), name: 'Messlatte', needs: 'zollstock', done: 'Es wird nachgemessen.', say: 'Die Rutsche ist exakt so lang, wie sie sein darf. Messen Sie ruhig nach. Zweimal.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    r: { art: 'q-phone', name: 'Anruf bei der Leitstelle', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 8, text: 'FALSCHPARKER GEMELDET!' }, done: 'Gleich klingelt es.', say: 'Guten Tag, ich möchte einen Falschparker melden. In der Parallelstraße. Einen ganz schlimmen.' },
    f: { art: A('q-flatterband'), name: 'Rolle Flatterband', ms: 2000, quiet: true, done: 'Nachgemessen.', say: 'Fünfhundert Meter Flatterband für dreihundert Meter Straße. Die haben was vor.' },
    w: { art: 'q-schlauch', name: 'Schlauch am Hausanschluss', ms: 2000, quiet: true, done: 'Läuft.', say: 'Voll aufgedreht. Den Zähler hört man bis hier.' },
  },
  layouts: [{
    id: 'strasse', name: 'Hüttenbergstraße am Eröffnungstag', gate: [15, 48],
    map: strasse()
      .room(18, 1, 20, 3, 'P')
      .put('o', [7, 2]).put('w', [6, 4]).put('q', [6, 42]).put('z', [23, 28])
      .put('a', [9, 21]).put('b', [9, 24]).put('c', [9, 27])
      .put('r', [23, 16]).put('f', [8, 30])
      .rows(),
    variants: [{
      id: 'eroeffnung', name: 'Eröffnung um drei', desc: 'Zwei Streifen laufen die Fahrbahn ab, links und rechts der Plane. Zwei Nachbarn stehen am Gartenzaun und geben Auskunft, ob man sie fragt oder nicht. Hildegard sitzt oben auf der Plane und winkt.',
      enemies: [
        { type: 'm07-rutscherin', at: [14, 5], dir: 90, fest: true, patrol: [[14, 5, 0], [14, 44, 600_000]] },
        { type: 'ordnungsamt', at: [11, 9], dir: 90, patrol: [[11, 9, 2500], [11, 43, 2500]] },
        { type: 'ordnungsamt', at: [18, 43], dir: 270, patrol: [[18, 43, 2500], [18, 9, 2500]] },
        { type: 'm07-nachbar', at: [22, 13], dir: 180, look: [180, 135] },
        { type: 'm07-nachbar', at: [7, 33], dir: 0, look: [0, 45] },
      ],
    }, {
      id: 'verstaerkung', name: 'Mit Verstärkung', desc: 'Das Ordnungsamt ist zu dritt gekommen: Eine Streife läuft im Kreis um die ganze Plane, eine steht oben an der Plane und schaut die Fahrbahn hinunter, eine pendelt unten. Dafür ist nur ein Nachbar wach.',
      enemies: [
        { type: 'm07-rutscherin', at: [14, 5], dir: 90, fest: true, patrol: [[14, 5, 0], [14, 44, 600_000]] },
        { type: 'ordnungsamt', at: [11, 9], dir: 90, patrol: [[11, 9, 1500], [11, 47, 1500], [18, 47, 1500], [18, 4, 1500], [11, 4, 1500]] },
        { type: 'ordnungsamt', at: [12, 6], dir: 90, look: [90, 0] },
        { type: 'ordnungsamt', at: [12, 44], dir: 0, patrol: [[12, 44, 3000, 270], [19, 40, 3000, 180]] },
        { type: 'm07-nachbar', at: [22, 20], dir: 180, look: [180, 225] },
      ],
    }],
  }],
};
