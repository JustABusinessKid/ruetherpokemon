// Ostsee-Kur in Zingst (m05-zingst): Ein Tisch für die Rubberts (ab 11.5., bleibt in der Haunebu-Quest-Liste), Strandkorb-Krieg
// (15.5.), Fischbrötchen-Flucht (19.5.), Kurkonzert (23.5.), Finale Das Abschiedsessen (28.5.).
// Stefan, Mutter und Vater Rubbert sind die gemeinsamen Figuren (js/jahr/figuren.js), die Teller-Mechanik kommt aus der Quest-Engine.
// Ton: Die Rubberts sind herzlich und begeistert von allem, was sie bestellen. Die Witze gehen auf ihren Geschmack, nie auf die Lokale.
// Raum-Baukasten und Bildpfade teilt sich die Kur mit dem Karneval, aus dessen Monat sie gezogen ist: js/jahr/m02-alaaf/a/bau.js.
import { plan, EVENT, A, anTuer } from '../../m02-alaaf/a/bau.js';
import { tragen, tuer, genug } from '../../m01-wallstreet/a/fuehrung.js';
import { fuehrung } from '../../../quest/schritte.js';

// ---------- Teller loswerden (Ein Tisch für die Rubberts, Das Abschiedsessen) ----------
const TELLER = {
  t: { art: 'q-teller', name: 'Tisch der Rubberts', ms: 400, tisch: true, gives: 'teller', quiet: true },
  b: { art: 'q-kuebel', name: 'Blumenkübel', ms: 400, ablage: true, needs: 'teller', n: 2, quiet: true, done: 'Im Kübel. Die Geranie schaut weg.' },
  r: { art: 'q-reling', name: 'Reling am Hafenbecken', ms: 400, ablage: true, needs: 'teller', n: 99, quiet: true, done: 'Platsch.' },
  m: { art: 'q-moewe', name: 'Möwe', ms: 400, ablage: true, needs: 'teller', n: 99, cd: 20_000, quiet: true, done: 'Die Möwe nimmt alles. Auch den Teller.' },
  e: { art: A('q-eimer'), name: 'Sandeimer', ms: 400, ablage: true, needs: 'teller', n: 3, quiet: true, done: 'Im Eimer. Sand drüber.' },
};
const NACHSCHLAG = {
  'mutter-rubbert': { nachschlag: ['Du hast ja schon auf! Nachschlag!', 'Ich bestell dir noch eine. Die kleine Portion gibt es nicht.', 'Das schmeckt dir! Das seh ich doch. Noch einen Teller!'] },
  'vater-rubbert': { nachschlag: ['Nachschlag! Bei uns geht keiner hungrig.', 'Leerer Teller? Das ist die Empfehlung des Hauses, die nimmst du noch mal.', 'Einer geht noch. Der geht immer.'] },
  stefan: { nachschlag: ['Ich lad ein. Also noch einen für dich.', 'Teilen ist das Prinzip. Du kriegst meinen dazu.', 'Nach Kieser braucht man Eiweiß. Noch einen Teller!'] },
  hildegard: { sus: ['Junge? Isst du auch ordentlich?'], talk: ['Junge, iss auf! Die Rubberts geben sich solche Mühe.'], nachschlag: ['Junge, iss auf! Und nimm noch was, du bist so dünn.', 'Das lässt du stehen? Bei den Rubberts? Noch einen Teller für den Jungen!'] },
};

// Führung: Teller vom nächsten Tisch, dann zur nächsten Ablage, die gerade etwas nimmt (Kübel voll oder Möwe satt: die nächste).
// Kein Fehlschlag durch zu viele Teller: Wer zweimal Nachschlag gegeben hat, hat genug (genug), der Tisch wächst nicht ohne Ende.
const tellerSchritt = {
  fertig: st => st.teller.left <= 0,
  ziele(st) {
    const da = st.units.filter(u => !u.down), voll = da.filter(u => u.thing === 'teller'), obj = f => st.objs.filter(o => o.kind === 'obj' && f(st.legend[o.ch], o));
    const ablage = obj((D, o) => D.ablage && o.count < D.n && o.cdUntil <= st.time), jeder = (us, l) => us.flatMap(u => l.map(o => ({ ...o, wer: u.i })));
    return voll.length ? jeder(voll, ablage) : jeder(da, obj(D => D.tisch)); // Teller für Teller, damit am Tisch nicht alle herumstehen
  },
  text: (st, o) => (!o || st.legend[o.ch].tisch ? 'Teller holen, wenn die Rubberts bestellen' : `Teller loswerden: ${st.legend[o.ch].name}`),
};
const SATT = {
  'mutter-rubbert': { n: 2, msg: 'Mutter Rubbert ist beruhigt: Ihr esst ja.' }, 'vater-rubbert': { n: 2, msg: 'Vater Rubbert klappt die Karte zu. Vorerst.' },
  stefan: { n: 2, msg: 'Stefan hat alles geteilt, was er hatte.' }, hildegard: { n: 2, msg: 'Hildegard findet, ihr seht schon besser aus.' }, 'm02-kellner': { n: 1, msg: 'Dem Kellner sind die Empfehlungen ausgegangen.' },
};
const TELLER_TIPPS = [
  { id: 'bestellen', sagt: 'Steht oben „Die Rubberts bestellen nach“, schauen sie weg. Dann einen Teller nehmen.', wann: { gegner: ['mutter-rubbert', 'vater-rubbert'], r: 8 } },
  { id: 'nachschlag', sagt: 'Gesehen worden heißt Nachschlag: ein Teller mehr. Sonst passiert nichts.', wann: { erwischt: 1 } },
  { id: 'voll', sagt: 'In einen Kübel passen zwei Teller, die Möwe braucht nach jedem eine Pause.', wann: { hand: 'teller', nah: 'bm', r: 5 } },
  { id: 'viktor', sagt: 'Viktor kann am Tisch auch einen Teller mitnehmen. Der ist dann weg.', wann: { ab: 4000, wenn: st => st.units.some(u => u.id === 'viktor') } },
];

// ---------- Ein Tisch für die Rubberts (zwei Karten 34×22, bis zu drei Rüther, wird gespiegelt) ----------
// Alle paar Sekunden bestellen die Rubberts nach und drehen sich dafür zur Küche: Das ist das Fenster, in dem die Teller vom Tisch gehen.
export const tisch = {
  ...EVENT, mirror: undefined, id: 'm02-tisch', name: 'Ein Tisch für die Rubberts', place: 'Zingst, Futterkutter oder Küstenbengel', theme: 'm02-lokal', timeMs: null, lat: 54.4358, lon: 12.6876,
  takt: { a: 10_000, b: 6000, at: [22, 3], label: 'Die Rubberts bestellen nach' },
  objective: { type: 'teller', label: 'Teller unbemerkt loswerden', art: 'q-teller' },
  teller: { n: 4, thing: 'teller', mitnehmen: { viktor: 1 }, more: 'Nachschlag! +1 Teller', mitText: 'Viktor nimmt einen mit. Für später, sagt er.' },
  intro: 'Stefan hat Zingst gebucht, mit seinen Eltern. Die Rubberts essen dort seit 1998 und haben für alle mitbestellt. Satt sind alle schon lange.',
  hint: 'Lasst die Teller vom Tisch verschwinden, ohne dass die Rubberts es sehen.',
  tipps: TELLER_TIPPS,
  regie: fuehrung({ schritte: [tellerSchritt], mit: genug(SATT) }),
  texts: {
    success: 'Der Tisch ist leer. Mutter Rubbert strahlt: „Na, das hat geschmeckt!“ Vater Rubbert bestellt Nachtisch für alle. Stefan sagt, morgen geht es ins andere Lokal. Im Hafenbecken kreist eine sehr satte Möwe.',
    fail: 'Es steht noch alles auf dem Tisch. Und es kommt noch was.',
  },
  lines: NACHSCHLAG,
  things: { teller: { label: 'Teller', art: 'q-teller' } },
  legend: { t: TELLER.t, b: TELLER.b, m: TELLER.m },
  layouts: [{
    id: 'futterkutter', name: 'Futterkutter, Terrasse am Hafen', gate: [8, 3], legend: { r: TELLER.r },
    map: plan(34, 22)
      .room(1, 1, 10, 6).room(12, 1, 32, 6).room(1, 8, 32, 15).room(1, 16, 32, 20, 'W')
      .put('D', [5, 7], [16, 7], [28, 7], [11, 3])
      .room(2, 2, 4, 4, 'P')
      .put('t', [16, 11]).put('b', [1, 8], [32, 8]).put('r', [9, 15], [24, 15]).put('m', [31, 14])
      .put('T', [5, 15], [14, 15], [19, 15], [29, 15], [13, 1], [31, 1])
      .put('~', [6, 12], [7, 12], [10, 9], [22, 9], [23, 9], [26, 12], [27, 12], [12, 13], [20, 13], [3, 10], [29, 10], [15, 4], [16, 4], [20, 2], [25, 4], [26, 4], [30, 5], [8, 5], [7, 1])
      .rows(),
    variants: [{
      id: 'mittag', name: 'Mittagstisch', desc: 'Die Rubberts sitzen zu dritt um ihren Stammtisch auf der Terrasse und bestellen im Takt nach. Ein Kellner pendelt zwischen Küche und Terrasse, am Rand sitzt ein Kurgast.',
      enemies: [
        { type: 'mutter-rubbert', at: [14, 11], dir: 0, takt: true },
        { type: 'vater-rubbert', at: [18, 11], dir: 180, takt: true },
        { type: 'stefan', at: [16, 9], dir: 90, takt: true },
        { type: 'm02-kellner', at: [22, 4], dir: 180, patrol: [[22, 4, 3000, 180], [10, 11, 2500, 0], [25, 11, 2500, 180]] },
        { type: 'm02-kurgast', at: [4, 10], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'abend', name: 'Abendessen', desc: 'Mutter und Vater Rubbert halten den Tisch, Stefan läuft die Terrasse ab und lädt jeden ein, den er trifft. Der Kellner bleibt drinnen.',
      enemies: [
        { type: 'mutter-rubbert', at: [14, 11], dir: 0, takt: true },
        { type: 'vater-rubbert', at: [18, 11], dir: 180, takt: true },
        { type: 'stefan', at: [16, 9], dir: 90, patrol: [[16, 9, 4000, 90], [27, 13, 3000, 180], [27, 9, 3000, 180]] },
        { type: 'm02-kellner', at: [22, 4], dir: 180, patrol: [[22, 4, 3000, 180], [14, 5, 2500, 0]] },
      ],
    }],
  }, {
    id: 'kuestenbengel', name: 'Küstenbengel, Gastraum und Strandkörbe', gate: [30, 18], sand: [[1, 11, 32, 20]], legend: { e: TELLER.e },
    over: { takt: { a: 10_000, b: 6000, at: [27, 5], label: 'Die Rubberts bestellen nach' } },
    map: plan(34, 22)
      .room(1, 1, 6, 9).room(8, 1, 26, 9).room(28, 1, 32, 9).room(1, 11, 32, 20)
      .put('D', [7, 5], [27, 5], [12, 10], [22, 10], [4, 10])
      .room(2, 16, 4, 18, 'P')
      .put('t', [17, 5]).put('b', [8, 1], [26, 1], [1, 9]).put('e', [10, 17]).put('m', [20, 20], [32, 13])
      .put('T', [1, 1], [6, 1], [28, 1], [32, 9])
      .put('~', [10, 3], [11, 7], [23, 3], [24, 7], [13, 2], [21, 8], [3, 3], [3, 7], [30, 3], [30, 7],
        [7, 13], [8, 13], [14, 14], [15, 14], [19, 13], [25, 15], [26, 15], [28, 18], [15, 18], [16, 18], [7, 19], [22, 17], [10, 12], [30, 11])
      .rows(),
    variants: [{
      id: 'mittag', name: 'Mittagstisch', desc: 'Die Rubberts sitzen im Gastraum am Fenstertisch, wie jedes Jahr. Der Kellner kommt aus der Küche, dreht seine Runde und geht wieder. Draußen im Strandkorb döst ein Kurgast.',
      enemies: [
        { type: 'mutter-rubbert', at: [15, 5], dir: 0, takt: true },
        { type: 'vater-rubbert', at: [19, 5], dir: 180, takt: true },
        { type: 'stefan', at: [17, 7], dir: 270, takt: true },
        { type: 'm02-kellner', at: [30, 5], dir: 180, patrol: [[30, 5, 3000, 180], [22, 8, 2500, 180], [10, 8, 2500, 0]] },
        { type: 'm02-kurgast', at: [27, 17], dir: 180, look: [180, 270] },
      ],
    }, {
      id: 'abend', name: 'Abendessen', desc: 'Drinnen sitzen Mutter und Vater Rubbert, Stefan steht draußen bei den Strandkörben und erklärt jedem die Umverteilung von Fischplatten. Drinnen bedient ein Kellner.',
      enemies: [
        { type: 'mutter-rubbert', at: [15, 5], dir: 0, takt: true },
        { type: 'vater-rubbert', at: [19, 5], dir: 180, takt: true },
        { type: 'stefan', at: [17, 13], dir: 90, patrol: [[17, 13, 4000, 90], [12, 16, 3000, 0], [27, 13, 3000, 180]] },
        { type: 'm02-kellner', at: [30, 5], dir: 180, patrol: [[30, 5, 3000, 180], [22, 8, 2500, 180], [10, 8, 2500, 0]] },
      ],
    }],
  }],
};

// ---------- Strandkorb-Krieg (40×24, Hildegard) ----------
// Handtücher aus der Strandtasche holen (der Stapel bleibt in der Hand), dann vier Strandkörbe reservieren. Mutter Rubbert läuft ihre
// Runde an allen vieren vorbei und legt ihr eigenes Handtuch drüber: Es zählt nur, wenn alle vier zugleich reserviert sind.
export const strandkorb = {
  ...EVENT, id: 'm02-strandkorb', name: 'Strandkorb-Krieg', place: 'Zingst, Strand an der Seebrücke', theme: 'm02-strand', solo: 'hildegard', timeMs: null,
  objective: { type: 'do', label: 'Vier Strandkörbe zugleich reservieren', art: A('q-handtuch') },
  intro: 'Sechs Uhr früh in Zingst. Die Rubberts reservieren seit 1998 alle guten Strandkörbe mit Handtüchern. Hildegard findet, vier davon stehen der Familie zu.',
  hint: 'Hol die Handtücher und leg sie auf vier Strandkörbe, bis alle vier zugleich belegt sind.',
  tipps: [
    { id: 'stapel', sagt: 'Der Stapel reicht für alle vier Körbe. Du behältst ihn in der Hand.', wann: { hand: 'handtuch' } },
    { id: 'mutter', sagt: 'Mutter Rubbert legt ihr Handtuch über deins. Dann noch einmal hin, sie hat nur zwei dabei.', wann: { gegner: 'mutter-rubbert', r: 8 } },
    { id: 'moewe', sagt: 'Sieht die Möwe den Stapel, holt sie ihn sich. In der Strandtasche liegt noch einer.', wann: { gegner: 'm02-moewe', hand: 'handtuch', r: 9 } },
    { id: 'sieben', sagt: 'Um Punkt sieben sitzt Vater Rubbert in seinem Korb. Bis dahin müssen alle vier Handtücher liegen.', wann: { ab: 1500 }, variante: 'fruehaufsteher' },
    { id: 'eis', sagt: 'Die Klingel am Eiswagen lockt alle in Hörweite an.', wann: { nah: 'g' } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [{ sache: 'handtuch', q: 'h', z: 'k' }], holen: 'Handtücher holen: Strandtasche', bringen: 'Handtuch drauf: der markierte Strandkorb' })],
    mit: genug({ 'mutter-rubbert': { n: 2, msg: 'Mutter Rubbert hat keine Handtücher mehr. Zum ersten Mal seit 1998.' }, 'm02-moewe': { n: 1, msg: 'Die Möwe hat ihr Handtuch. Mehr braucht sie nicht.' } }),
  }),
  texts: {
    success: 'Vier Körbe, vier Handtücher, alle in Hildegards Blumenmuster. Mutter Rubbert steht davor und sagt: „Na so was. Da war wohl einer schneller.“ Zum ersten Mal seit 1998. Hildegard ruft: „Junge, komm mal her! Wir haben Plätze!“',
    fail: 'Auf allen guten Körben liegen wieder die Handtücher der Rubberts.',
    time: 'Punkt sieben. Vater Rubbert sitzt im Korb, mit Thermoskanne und Fischbrötchen. Da liegt jetzt kein Handtuch mehr drunter.',
  },
  lines: {
    'mutter-rubbert': { reset: ['Huch, da liegt ja was. Das leg ich mal ordentlich hin. Unseres drüber.', 'Reserviert ist reserviert. Seit 1998.', 'Das ist bestimmt vergessen worden. Ich leg unseres dazu.'], talk: ['Hildegard! Auch schon wach? Setz dich, ich erzähl dir, was es heute Abend gibt.', 'Die Körbe? Die haben wir immer. Frag den Vermieter.', 'Du musst heute Abend die Fischplatte probieren!'] },
    'vater-rubbert': { talk: ['Morgen! Ich hab Fischbrötchen dabei. Für alle.', 'Der Korb gehört zur Familie. Praktisch.'] },
  },
  things: { handtuch: { art: A('q-handtuch'), label: 'Stapel Handtücher', slow: 0.9 } },
  legend: {
    h: { art: A('q-tasche'), name: 'Strandtasche', ms: 2000, quiet: true, gives: 'handtuch', done: 'Ein ganzer Stapel.', say: 'Blumenmuster. Die erkennt man von der Seebrücke aus.' },
    k: { art: A('q-strandkorb'), name: 'Strandkorb', ms: 3000, quiet: true, needs: 'handtuch', keep: true, goal: true, tall: true, done: 'Reserviert!', say: 'Handtuch drauf, Ecken glatt. So macht man das.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-glocke'), name: 'Klingel am Eiswagen', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'BIMMELIMM! EIS!' }, done: 'Gleich bimmelt es.', say: 'Eis um sechs Uhr früh. Die Rubberts kommen trotzdem.' },
    s: { art: A('q-sandburg'), name: 'Sandburg mit Fähnchen', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Auf dem Fähnchen steht „Rubbert“. Die reservieren sogar den Sand.' },
    v: { art: 'q-aushang', name: 'Aushang der Strandkorbvermietung', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Reservierung nur mit Handtuch.“ Darunter, von Hand: „Gilt nicht für Familie R.“ Das wollen wir doch mal sehen.' },
  },
  layouts: [{
    id: 'strand', name: 'Strand an der Seebrücke', gate: [36, 21], holz: [[1, 20, 38, 22]],
    map: plan(40, 24)
      .room(1, 1, 38, 3, 'W').room(1, 4, 38, 18).room(1, 20, 38, 22)
      .put('D', [6, 19], [20, 19], [34, 19])
      .room(2, 20, 4, 22, 'P')
      .h('~', 7, 4, 34, 3).h('~', 11, 4, 34, 3).h('~', 15, 4, 34, 3)
      .put('k', [10, 7], [28, 7], [34, 11], [16, 15])
      .put('h', [12, 22]).put('g', [30, 20]).put('s', [22, 17]).put('v', [38, 20])
      .v('T', 19, 4, 5).v('T', 2, 4, 5).v('T', 37, 4, 5)
      .put('~', [9, 21], [10, 21], [17, 21], [24, 21], [25, 21], [3, 13], [37, 9], [20, 9], [26, 13], [8, 17], [31, 17])
      .rows(),
    variants: [{
      id: 'morgenrunde', name: 'Morgenrunde', desc: 'Mutter Rubbert läuft mit einem Arm voll Handtücher ihre Runde. Vater Rubbert sitzt schon im Stammkorb, Stefan macht am Wasser Dehnübungen, der Vermieter schließt die Körbe auf, und eine Möwe wartet auf Beute.',
      enemies: [
        { type: 'mutter-rubbert', at: [10, 8], dir: 0, resets: 'k', patrol: [[10, 8, 3000, 270], [28, 8, 3000, 270], [33, 12, 3000, 0], [16, 14, 3000, 90]] },
        { type: 'vater-rubbert', at: [22, 12], dir: 90, look: [90, 180, 0] },
        { type: 'stefan', at: [8, 5], dir: 0, patrol: [[8, 5, 5000, 270], [16, 5, 5000, 270]] },
        { type: 'm02-vermieter', at: [30, 17], dir: 180, patrol: [[30, 17, 3000, 180], [12, 17, 3000, 0]] },
        { type: 'm02-moewe', at: [5, 9], dir: 0, look: [0, 90] },
      ],
    }, {
      id: 'fruehaufsteher', name: 'Punkt sieben', desc: 'Um Punkt sieben kommt Vater Rubbert mit Thermoskanne über die Promenade und setzt sich in den Korb ganz rechts. Bis dahin müssen die Handtücher liegen. Mutter Rubbert läuft ihre Runde andersherum, Stefan passt am Aufgang auf.',
      over: { timeMs: 210_000 },
      enemies: [
        { type: 'mutter-rubbert', at: [16, 14], dir: 0, resets: 'k', patrol: [[16, 14, 3000, 90], [33, 12, 3000, 0], [28, 8, 3000, 270], [10, 8, 3000, 270]] },
        { type: 'vater-rubbert', at: [36, 21], dir: 180, runner: true, to: [33, 11], start: 205_000 },
        { type: 'stefan', at: [20, 17], dir: 90, look: [90, 0, 180] },
        { type: 'm02-vermieter', at: [6, 13], dir: 0, patrol: [[6, 13, 3000, 0], [30, 13, 3000, 180]] },
        { type: 'm02-moewe', at: [23, 5], dir: 90, look: [90, 0, 180] },
      ],
    }],
  }],
};

// ---------- Fischbrötchen-Flucht (44×24, Viktor) ----------
// Drei Fischbrötchen vom Korb der Rubberts zur Mülltonne. Eine Möwe folgt Viktor überallhin (stalks; genau eine, zwei ließen ihn nie
// mehr los), die anderen sitzen auf Posten und holen sich, was er trägt. Die Umkleidekabine hat zwei Türen, die sich schließen lassen. Ein geworfenes Brötchen lenkt Posten ab.
export const fischbroetchen = {
  ...EVENT, id: 'm02-fischbroetchen', name: 'Fischbrötchen-Flucht', place: 'Zingst, Strand und Promenade', theme: 'm02-strand', solo: 'viktor', timeMs: 360_000, closable: true,
  objective: { type: 'do', label: 'Drei Fischbrötchen in die Mülltonne', art: A('q-broetchen') },
  intro: 'Die Rubberts haben Viktor drei Fischbrötchen spendiert, mit extra Zwiebeln. Viktor isst keinen Fisch. Die Möwen fliegen trotzdem ihm hinterher, nicht den Brötchen.',
  hint: 'Bring drei Fischbrötchen einzeln zur Mülltonne am anderen Ende der Promenade.',
  tipps: [
    { id: 'verfolgerin', sagt: 'Eine Möwe folgt Viktor überallhin und nimmt ihm das Brötchen ab. Nach dem zweiten Mal hat sie genug.', wann: { gegner: 'm02-moewe', r: 9 } },
    { id: 'logik', sagt: 'Argumentationslogik lässt auch Möwen sprachlos zurück.', wann: { nach: 'verfolgerin', gegner: 'm02-moewe', r: 5 } },
    { id: 'werfen', sagt: 'Ein geworfenes Brötchen lockt Möwen weg. Ein neues gibt es bei den Rubberts.', wann: { hand: 'broetchen', ab: 25_000 } },
    { id: 'kabine', sagt: 'Die Türen der Umkleidekabine gehen zu. Dahinter ist Ruhe.', wann: { wenn: st => st.units.some(u => u.x > 16 && u.x < 27 && u.y > 6 && u.y < 14) } },
  ],
  regie: fuehrung({
    schritte: [tragen({ paare: [{ sache: 'broetchen', q: 'r', z: 'm' }], holen: 'Fischbrötchen holen: Tüte der Rubberts', bringen: 'Fischbrötchen loswerden: Mülltonne' })],
    mit: genug({ 'm02-moewe': { n: 2, msg: 'Die Möwe gibt auf. Das hat noch keiner geschafft.' }, 'mutter-rubbert': { n: 2, msg: 'Mutter Rubbert schaut wieder aufs Meer, damit du in Ruhe essen kannst.' }, stefan: { n: 2, msg: 'Stefan hat dir alles erklärt. Vorerst.' } }),
  }),
  texts: {
    success: 'Drei Brötchen in der Tonne, Deckel zu. Die Möwen sitzen auf dem Deckel und schauen Viktor vorwurfsvoll an. Mutter Rubbert ruft über den Strand: „Na, das ging aber schnell! Ich hol dir gleich noch drei!“',
    fail: 'Die Brötchen liegen noch bei den Rubberts.',
    time: 'Mutter Rubbert kommt vom Kiosk zurück: „Du hast ja noch gar nichts gegessen! Dann setz dich mal zu uns.“ Sie hat drei weitere dabei.',
  },
  lines: {
    'mutter-rubbert': { talk: ['Viktor! Schmeckt es? Die Zwiebeln sind das Beste.', 'Iss, Junge! An der See hat man Hunger.', 'Ich hol dir gleich noch eins. Keine Widerrede.'] },
    'vater-rubbert': { talk: ['Bismarck oder Matjes? Egal, du kriegst beide.', 'Früher haben wir fünf am Tag gegessen. Jeder.'] },
  },
  things: { broetchen: { art: A('q-broetchen'), label: 'Fischbrötchen', slow: 0.92, throw: { range: 6, r: 6, ms: 6000, text: 'Platsch. Krah!' } } },
  legend: {
    r: { art: A('q-broetchen'), name: 'Tüte der Rubberts', ms: 1500, quiet: true, gives: 'broetchen', done: 'Eins genommen.', say: 'Extra Zwiebeln. Das riecht man. Also: Das riechen andere.' },
    m: { art: A('q-tonne'), name: 'Mülltonne', ms: 1500, quiet: true, needs: 'broetchen', goal: true, n: 3, done: 'Deckel zu.', say: 'Biotonne. Das ist ausdiskutiert.' },
    // Fundstücke (zählen nicht zum Ziel)
    s: { art: A('q-schild'), name: 'Schild an der Promenade', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Möwen füttern verboten.“ Von Gefüttertwerden steht da nichts.' },
    d: { art: A('q-dusche'), name: 'Stranddusche', ms: 2000, quiet: true, done: 'Angesehen. Von Weitem.', say: 'Eine Dusche. Am Strand. Kalt. Das muss man nicht ausdiskutieren, das lässt man.' },
  },
  layouts: [{
    id: 'promenade', name: 'Strand und Promenade', gate: [41, 21], holz: [[1, 18, 42, 22], [19, 8, 23, 11]],
    map: plan(44, 24)
      .room(1, 1, 42, 3, 'W').room(1, 4, 42, 16).room(1, 18, 42, 22)
      .put('D', [8, 17], [22, 17], [36, 17])
      .block(18, 7, 24, 12).room(19, 8, 23, 11).put('D', [18, 10], [24, 10])
      .room(2, 19, 4, 21, 'P')
      .put('r', [4, 9]).put('m', [41, 19]).put('s', [15, 18]).put('d', [28, 4])
      .v('T', 13, 4, 8).v('T', 31, 4, 8).h('T', 14, 26, 30)
      .put('~', [3, 6], [8, 6], [9, 12], [10, 12], [15, 13], [16, 6], [26, 6], [27, 14], [33, 11], [34, 11], [38, 7], [39, 14], [21, 14], [5, 14], [36, 5],
        [10, 20], [11, 20], [18, 21], [26, 20], [27, 20], [33, 21], [38, 19], [21, 9])
      .rows(),
    variants: [{
      id: 'nebensaison', name: 'Nebensaison', desc: 'Eine Möwe hat sich Viktor ausgesucht und lässt nicht mehr von ihm ab. Eine zweite sitzt am Strand. Die Rubberts sitzen im Korb und schauen aufs Meer.',
      enemies: [
        { type: 'm02-moewe', at: [38, 5], dir: 180, stalks: true, start: 6000, lines: { talk: ['KRAAAH! (Sie mag dich.)'] } },
        { type: 'm02-moewe', at: [30, 12], dir: 180, look: [180, 90, 270] },
        { type: 'mutter-rubbert', at: [6, 9], dir: 0, look: [0, 270] },
        { type: 'vater-rubbert', at: [6, 7], dir: 270, look: [270, 0] },
        { type: 'stefan', at: [10, 15], dir: 0, patrol: [[10, 15, 4000, 0], [16, 15, 4000, 180]] },
        { type: 'm02-kurgast', at: [34, 15], dir: 180, look: [180, 270] },
      ],
    }, {
      id: 'hochsaison', name: 'Hochsaison', desc: 'Die Verfolgerin wartet diesmal an der Promenade, gleich neben der Mülltonne. Am Strand sitzt eine zweite auf Posten, auf der Promenade ist der Vermieter unterwegs, und Stefan steht an der Kabine und erklärt jedem die Vergesellschaftung von Strandkörben.',
      enemies: [
        { type: 'm02-moewe', at: [40, 21], dir: 180, stalks: true, start: 10_000, lines: { talk: ['KRAAAH! (Sie mag dich.)'] } },
        { type: 'm02-moewe', at: [30, 12], dir: 180, look: [180, 90, 270] },
        { type: 'mutter-rubbert', at: [6, 9], dir: 0, look: [0, 270] },
        { type: 'vater-rubbert', at: [6, 7], dir: 270, look: [270, 0] },
        { type: 'stefan', at: [26, 9], dir: 0, look: [0, 90] },
        { type: 'm02-vermieter', at: [12, 20], dir: 0, patrol: [[12, 20, 3000, 0], [32, 20, 3000, 180]] },
      ],
    }],
  }],
};

// ---------- Kurkonzert (44×26, Christian und Micha) ----------
// Kette: Schlüssel der Kurverwaltung in der Garderobe neben der Konzertmuschel suchen (oder Christian öffnet die Tür mit „Plus 70
// Prozent“, das knarzt) → Kurtaxe-Kasse holen → zum Auto tragen. Die Kasse klimpert beim Rennen. Wenn die Kapelle spielt, schauen die
// Kurgäste zur Bühne; die Rubberts klatschen falsch und drehen sich genau dann um.
const FALSCH = { a: 8000, b: 10_000, offset: 8000, dir: 270 }; // aufmerksam, solange die Kapelle spielt (Phase b der Mission), sonst zur Bühne gedreht
export const kurkonzert = {
  ...EVENT, id: 'm02-kurkonzert', name: 'Kurkonzert', place: 'Zingst, Kurpark an der Konzertmuschel', theme: 'm02-kurpark', timeMs: null, key: 'schluessel', padArt: 'q-auto',
  takt: { a: 10_000, b: 8000, at: [22, 5], label: 'Die Kurkapelle spielt' },
  objective: { type: 'bring', thing: 'kasse', n: 1, label: 'Die Kurtaxe-Kasse zum Auto bringen', art: A('q-kasse') },
  intro: 'Drei Euro Kurtaxe am Tag, auch bei Regen. Christian nennt das eine Rendite, nur für die falsche Seite. Micha weiß vom Lageplan, wo die Kasse steht.',
  hint: 'Holt die Kurtaxe-Kasse aus der Kurverwaltung und tragt sie zum Auto.',
  tipps: [
    { id: 'spind', sagt: 'In einem der vier Spinde steckt der Schlüssel der Kurverwaltung.', wann: { nah: 'j', r: 6 } },
    { id: 'kapelle', sagt: 'Spielt die Kurkapelle, schauen die Kurgäste zur Bühne. Nur die Rubberts drehen sich genau dann um.', wann: { gegner: ['m02-kurgast', 'mutter-rubbert', 'vater-rubbert'], ab: 1500 } },
    { id: 'plus70', sagt: 'Christian bekommt die Tür auch mit „Plus 70 Prozent“ auf. Das knarzt nur.', wann: { wenn: anTuer } },
    { id: 'klimpern', sagt: 'Die Kasse klimpert beim Laufen. Ab und zu kurz stehen bleiben.', wann: { hand: 'kasse' } },
    { id: 'direktor', sagt: 'Der Kurdirektor trägt die Kasse wieder zurück. Nach dem zweiten Mal schreibt er lieber einen Bericht.', wann: { nach: 'klimpern', gegner: 'm02-kurdirektor', r: 10 } },
    { id: 'noten', sagt: 'Ein umgeworfener Notenständer lockt alle in Hörweite an.', wann: { nah: 'x' } },
  ],
  regie: fuehrung({
    schritte: [
      tuer('Kurverwaltung aufschließen', 'j', 'Schlüssel suchen: Garderobe der Kapelle'),
      tragen({ paare: [{ sache: 'kasse', q: 'c', z: 'P' }], holen: 'Kasse holen: in der Kurverwaltung', bringen: 'Kasse einladen: Auto am Parkrand' }),
    ],
    mit: genug({ 'm02-kurdirektor': { n: 2, msg: 'Der Kurdirektor schreibt jetzt einen Bericht. Das dauert.' }, 'mutter-rubbert': { n: 2, msg: 'Mutter Rubbert will jetzt die Tuba hören.' }, 'vater-rubbert': { n: 2, msg: 'Vater Rubbert klatscht weiter. Auf die Zwei.' }, stefan: { n: 2, msg: 'Stefan hat die Kurtaxe zu Ende erklärt.' } }),
  }),
  texts: {
    success: 'Die Kasse steht im Kofferraum, die Kapelle spielt die Zugabe. Christian zählt: 412 Euro und ein Hosenknopf. „Das sind plus 70 Prozent auf null.“ Micha fragt, ob man davon eine PS3 kriegt. Vater Rubbert klatscht. Auf die Zwei.',
    fail: 'Die Kurtaxe bleibt bei der Kur.',
  },
  lines: {
    'mutter-rubbert': { talk: ['Pst! Setzt euch! Das ist unser Lieblingsstück. Das spielen die jedes Jahr.', 'Klatscht mit! Eins, zwei … nein, andersrum.', 'Nach dem Konzert gehen wir essen. Ich hab reserviert.'] },
    'vater-rubbert': { talk: ['Jetzt kommt die Stelle mit der Tuba. Hinsetzen!', 'Wir haben Jahreskurkarten. Seit 1998.', 'Mitklatschen! Egal wann.'] },
    stefan: { talk: ['Kurtaxe ist auch nur eine Steuer. Und von Steuern versteh ich was. Fast.', 'Zum dritten Termin bin ich aus Prinzip nicht gegangen. Setz dich, ich erklär es dir.', 'Die Kasse gehört allen. Also vor allem der Kurverwaltung.'], take: ['Das wird umverteilt. Zurück an die Kur.'] },
  },
  things: { schluessel: { art: 'q-key', label: 'Schlüssel der Kurverwaltung' }, kasse: { art: A('q-kasse'), label: 'Kurtaxe-Kasse', slow: 0.75, clink: { ms: 1600, r: 7, rest: 700 } } },
  legend: {
    j: { art: 'q-spind', name: 'Garderobe der Kapelle', kind: 'search', hits: 1, traps: 1, n: 1, ms: 2500, quiet: true, gives: 'schluessel', done: 'Ein Schlüssel mit Anker-Anhänger.', empty: 'Nur Notenblätter.', trap: 'Ein Tubakoffer kippt um!', trapMs: 4000, say: '„Kurverwaltung, Kasse“. Der Anhänger sagt es sogar dazu.' },
    c: { art: A('q-kasse'), name: 'Kurtaxe-Kasse', ms: 5000, quiet: true, gives: 'kasse', n: 1, done: 'Die Kasse!', say: 'Schwer. Das sind viele Regentage.' },
    // Ablenkung, Deko und Fundstücke (zählen nicht zum Ziel)
    x: { art: A('q-noten'), name: 'Notenständer', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 12, text: 'SCHEPPER!' }, done: 'Gleich kippt er.', say: 'Hoppla. Der stand aber auch im Weg.' },
    o: { art: A('q-tuba'), name: 'Kurkapelle', n: 0 },
    p: { art: 'q-zettel', name: 'Programmheft', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Kurkonzert, täglich 15 Uhr, Eintritt frei mit Kurkarte. Kurkarte: drei Euro am Tag.' },
    q: { art: 'q-box', name: 'Spendenbox der Kapelle', ms: 2000, quiet: true, done: 'Geschüttelt.', say: 'Ein Hosenknopf. Die Kapelle spielt für die Kunst.' },
  },
  layouts: [{
    id: 'kurpark', name: 'Kurpark', gate: [7, 23],
    map: plan(44, 26)
      .room(1, 1, 42, 24)
      .block(16, 1, 27, 3)                                              // Konzertmuschel
      .block(33, 9, 42, 19).room(34, 10, 41, 18).put('L', [33, 14])     // Kurverwaltung
      .room(2, 21, 4, 23, 'P')
      .put('j', [8, 1], [10, 1], [12, 1], [14, 1]).put('c', [41, 11])
      .put('o', [19, 4], [22, 4], [25, 4]).put('x', [15, 6]).put('p', [29, 6]).put('q', [12, 9])
      .h('~', 8, 15, 28, 1).h('~', 10, 15, 28, 1).h('~', 12, 15, 28, 1)
      .put('.', [21, 8], [22, 8], [21, 10], [22, 10], [21, 12], [22, 12])        // Mittelgang
      .h('T', 15, 8, 30).put('.', [13, 15], [14, 15], [21, 15], [22, 15], [29, 15], [30, 15])
      .v('T', 6, 4, 12).put('.', [6, 8]).h('T', 20, 10, 30).put('.', [16, 20], [17, 20], [26, 20], [27, 20])
      .put('T', [3, 3], [3, 15], [10, 18], [24, 18], [31, 4], [38, 4], [40, 22], [20, 23], [34, 22])
      .put('~', [36, 13], [37, 13], [39, 16], [36, 17], [4, 8], [4, 12], [10, 5], [30, 10], [31, 12], [9, 13], [12, 22], [13, 22], [30, 22], [31, 22], [37, 7], [36, 2])
      .rows(),
    variants: [{
      id: 'nachmittag', name: 'Nachmittagskonzert', desc: 'Volle Reihen. Die Rubberts sitzen vorn und drehen sich immer um, wenn alle anderen zur Bühne schauen. Der Kurdirektor pendelt zwischen Kurverwaltung und Konzert, Stefan läuft am Kurhaus auf und ab und erklärt jedem die Kurtaxe.',
      enemies: [
        { type: 'mutter-rubbert', at: [20, 7], dir: 90, takt: FALSCH },
        { type: 'vater-rubbert', at: [23, 7], dir: 90, takt: FALSCH },
        { type: 'stefan', at: [36, 6], dir: 180, patrol: [[36, 6, 5000, 180], [31, 11, 4000, 90]] },
        { type: 'm02-kurdirektor', at: [31, 14], dir: 180, confiscate: true, always: true, patrol: [[31, 14, 5000, 180], [30, 7, 8000, 180]] },
        { type: 'm02-kurgast', at: [16, 9], dir: 90, takt: true },
        { type: 'm02-kurgast', at: [27, 9], dir: 90, takt: true },
        { type: 'm02-kurgast', at: [25, 11], dir: 0, takt: true },
        { type: 'm02-kurgast', at: [28, 13], dir: 90, takt: true },
        { type: 'm02-kurgast', at: [8, 17], dir: 0, patrol: [[8, 17, 3000, 0], [28, 17, 3000, 180]] },
      ],
    }, {
      id: 'zugabe', name: 'Zugabe', desc: 'Die Kapelle spielt die Zugabe, die halbe Wiese ist schon auf dem Heimweg. Der Kurdirektor läuft um die Kurverwaltung, Stefan sitzt bei seinen Eltern, und auf den Wegen spaziert noch einer.',
      over: { takt: { a: 7000, b: 10_000, at: [22, 5], label: 'Die Kurkapelle spielt die Zugabe' } },
      enemies: [
        { type: 'mutter-rubbert', at: [20, 7], dir: 90, takt: { a: 10_000, b: 7000, offset: 10_000, dir: 270 } },
        { type: 'vater-rubbert', at: [23, 7], dir: 90, takt: { a: 10_000, b: 7000, offset: 10_000, dir: 270 } },
        { type: 'stefan', at: [25, 7], dir: 90, takt: true },
        { type: 'm02-kurdirektor', at: [36, 6], dir: 180, confiscate: true, always: true, patrol: [[36, 6, 6000, 180], [31, 13, 5000, 180]] },
        { type: 'm02-kurgast', at: [16, 9], dir: 90, takt: true },
        { type: 'm02-kurgast', at: [27, 11], dir: 90, takt: true },
        { type: 'm02-kurgast', at: [8, 17], dir: 0, patrol: [[8, 17, 2500, 0], [28, 17, 2500, 180]] },
        { type: 'm02-vermieter', at: [31, 21], dir: 270, look: [270, 180, 0] },
      ],
    }],
  }],
};

// ---------- Das Abschiedsessen (60×30, bis zu vier Rüther, Hildegard sitzt mit am Tisch) ----------
// Beide Lokale auf einer Karte, in beiden steht ein Tisch der Rubberts: acht Teller, alle Rubberts, beide Kellner und Hildegard.
export const abschied = {
  ...EVENT, id: 'm02-abschied', name: 'Das Abschiedsessen', place: 'Zingst, Futterkutter und Küstenbengel', theme: 'm02-lokal', timeMs: null, units: 4,
  takt: { a: 11_000, b: 6000, at: [30, 2], label: 'Die Rubberts bestellen nach' },
  objective: { type: 'teller', label: 'Acht Teller unbemerkt loswerden', art: 'q-teller' },
  teller: { n: 8, thing: 'teller', mitnehmen: { viktor: 2 }, more: 'Nachschlag! +1 Teller', mitText: 'Viktor nimmt einen mit. Für die Rückfahrt.' },
  intro: 'Letzter Abend der Kur. Die Rubberts konnten sich nicht entscheiden: ein Tisch im Futterkutter, einer im Küstenbengel, alles doppelt. Hildegard sagt, es wird aufgegessen.',
  hint: 'Lasst acht Teller verschwinden, ohne dass es die Rubberts oder Hildegard sehen.',
  tipps: TELLER_TIPPS,
  regie: fuehrung({ schritte: [tellerSchritt], mit: genug(SATT) }),
  texts: {
    success: 'Acht leere Teller, zwei leere Tische. Mutter Rubbert hat Tränen in den Augen: „So gut hat es euch noch nirgends geschmeckt!“ Vater Rubbert bucht für nächstes Jahr. Stefan sagt: „Heute Abend Küstenbengel?“ Es ist bereits Abend. Satt geworden (gelogen).',
    fail: 'Es steht noch alles da. In beiden Lokalen.',
  },
  lines: NACHSCHLAG,
  things: { teller: { label: 'Teller', art: 'q-teller' } },
  legend: TELLER,
  layouts: [{
    id: 'beide', name: 'Futterkutter, Promenade und Küstenbengel', gate: [57, 26], sand: [[26, 1, 34, 22], [36, 12, 58, 21]],
    map: plan(60, 30)
      .room(1, 1, 24, 6).room(1, 8, 24, 16).room(1, 17, 24, 21, 'W')            // Futterkutter: Gastraum, Terrasse, Hafenbecken
      .room(26, 1, 34, 28)                                                       // Promenade zur Seebrücke
      .room(36, 1, 58, 10).room(36, 12, 58, 21)                                  // Küstenbengel: Gastraum, Strandkörbe
      .room(1, 23, 58, 28)                                                       // Uferweg
      .put('D', [8, 7], [18, 7], [25, 4], [25, 12], [35, 5], [35, 16], [42, 11], [52, 11], [46, 22])
      .room(2, 25, 4, 27, 'P')
      .put('t', [12, 12], [47, 5]).put('r', [6, 16], [18, 16]).put('b', [1, 8], [36, 1], [58, 5]).put('e', [40, 19]).put('m', [23, 15], [30, 10], [56, 19])
      .put('T', [3, 16], [10, 16], [14, 16], [21, 16], [26, 1], [34, 1], [28, 14], [32, 18], [1, 23], [58, 23])
      .put('~', [5, 3], [6, 3], [12, 4], [18, 2], [19, 2], [22, 5], [4, 11], [5, 11], [8, 14], [17, 10], [18, 10], [20, 13], [22, 9], [9, 9],
        [28, 5], [32, 8], [29, 20], [31, 13], [40, 3], [41, 3], [43, 8], [52, 3], [53, 3], [55, 7], [38, 7], [50, 8],
        [38, 14], [39, 14], [44, 15], [48, 18], [49, 18], [53, 14], [54, 14], [56, 16], [42, 19], [51, 20],
        [6, 25], [7, 25], [14, 27], [20, 24], [38, 26], [44, 24], [45, 24], [52, 27], [24, 26], [36, 24])
      .rows(),
    variants: [{
      id: 'abschied', name: 'Vorspeise links, Hauptgang rechts', desc: 'Vater Rubbert hält den Tisch im Futterkutter, Mutter Rubbert den im Küstenbengel. Stefan pendelt zwischen beiden, Hildegard läuft die Promenade ab, und in jedem Lokal dreht ein Kellner seine Runde.',
      enemies: [
        { type: 'vater-rubbert', at: [14, 12], dir: 180, takt: true },
        { type: 'mutter-rubbert', at: [45, 5], dir: 0, takt: true },
        { type: 'stefan', at: [20, 10], dir: 180, patrol: [[20, 10, 5000, 180], [30, 12, 3000, 90], [41, 8, 5000, 0], [30, 12, 3000, 90]] },
        { type: 'hildegard', at: [30, 5], dir: 90, patrol: [[30, 5, 4000, 90], [30, 21, 4000, 270]] },
        { type: 'm02-kellner', at: [6, 4], dir: 0, patrol: [[6, 4, 3000, 0], [20, 4, 2000, 180], [20, 9, 3000, 180], [4, 9, 3000, 0]] },
        { type: 'm02-kellner', at: [54, 2], dir: 180, patrol: [[54, 2, 3000, 180], [39, 2, 2000, 0], [39, 9, 3000, 0], [54, 9, 3000, 180]] },
        { type: 'm02-kurgast', at: [4, 10], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'umgekehrt', name: 'Hauptgang links, Vorspeise rechts', desc: 'Die Rubberts haben getauscht: Mutter sitzt im Futterkutter, Vater und Stefan im Küstenbengel. Hildegard hat sich den Uferweg und die Strandkörbe vorgenommen, die Kellner laufen auch über die Promenade.',
      enemies: [
        { type: 'mutter-rubbert', at: [10, 12], dir: 0, takt: true },
        { type: 'vater-rubbert', at: [49, 5], dir: 180, takt: true },
        { type: 'stefan', at: [47, 7], dir: 270, takt: true },
        { type: 'hildegard', at: [40, 25], dir: 0, patrol: [[40, 25, 4000, 0], [46, 17, 4000, 270], [54, 25, 4000, 180]] },
        { type: 'm02-kellner', at: [6, 4], dir: 0, patrol: [[6, 4, 3000, 0], [20, 4, 2000, 180], [30, 8, 3000, 90], [20, 9, 3000, 180]] },
        { type: 'm02-kellner', at: [54, 2], dir: 180, patrol: [[54, 2, 3000, 180], [39, 2, 2000, 0], [30, 16, 3000, 90], [44, 14, 3000, 0]] },
        { type: 'm02-kurgast', at: [4, 10], dir: 270, look: [270, 180] },
      ],
    }],
  }],
};

export const ZINGST = [tisch, strandkorb, fischbroetchen, kurkonzert, abschied];
