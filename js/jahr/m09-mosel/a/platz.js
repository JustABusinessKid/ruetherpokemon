// Weinlese an der Mosel, Missionen 1 bis 4 auf dem Campingplatz: Wohnwagen einparken, Duschpflicht, Stefans Frühsport, Kiosk.
// Datenform wie js/quest/kraemer-missions.js; Karten aus dem Baukasten (bau.js). Karten- und Durchlauf-Prüfung:
// test/jahr/m09-mosel-a-karten.test.mjs und m09-mosel-a-durchlauf.test.mjs.
import { fuehrung } from '../../../quest/schritte.js';
import { plan, from, GRUND, A, stellen, traeger, meide, imTakt, pause } from './bau.js';
import { ZELTWIESE } from './wiese.js';

// ---------- 1: Wohnwagen einparken (44×30, Christian) ----------
// Das Gespann ist ein Fahrzeug (langsamer als zu Fuß). Zelte sind Objekte mit Schadenszone: Wer auf einem Feld direkt neben einem
// Zelt fährt, füllt die Leiste „Zeltschaden“. Hildegard läuft dem Wohnwagen nach (stalks) und hält ihn mit Anweisungen auf.
// Wege: drei Querwege (Reihe 4, 13, 22) und drei Längswege (Spalte 10, 22, 33), je drei Felder breit, die Mitte ist sicher.
const ZELT = { art: A('q-iglu'), name: 'Zelt', n: 0, zone: { r: 1.05, meter: 1.25, moving: true, noise: 4, cd: 2500, text: 'RATSCH!', color: '#B03B2B' } };
const wagenKarte = () => plan(44, 30)
  .room(1, 1, 42, 28)
  .h('z', 2, 2, 42, 2).h('z', 6, 3, 42, 2).h('z', 11, 2, 42, 2).h('z', 15, 3, 42, 2).h('z', 20, 2, 42, 2).h('z', 24, 3, 42, 2)   // Zeltreihen an den Querwegen
  .room(1, 26, 42, 28, 'W')                                                                  // die Mosel
  .h('T', 8, 1, 42).h('T', 17, 1, 42)                                                        // Hecken zwischen den Reihen
  .room(9, 1, 11, 25).room(21, 1, 23, 25).room(32, 1, 34, 25)                                // Längswege
  .put('z', [8, 9], [12, 10], [20, 1], [24, 7], [31, 18], [35, 19], [8, 25], [24, 16], [12, 18], [35, 9])   // Zelte an den Längswegen
  .put('z', [15, 3], [18, 5], [28, 14], [38, 12], [15, 23], [27, 21], [39, 23], [5, 12])     // Zelte, die in den Weg ragen
  .put('.', [15, 6], [17, 6], [19, 6], [16, 2], [18, 2], [28, 11], [38, 15], [15, 20], [27, 24], [39, 20], [5, 15])   // Ausweichstellen daneben
  .block(4, 9, 6, 9).block(14, 9, 16, 9).block(26, 9, 29, 9).block(37, 9, 40, 9).block(2, 18, 3, 18).block(14, 18, 16, 18).block(26, 18, 28, 18).block(37, 18, 40, 18)   // Wohnwagen der Dauercamper
  .room(2, 21, 4, 23, 'P')
  .put('T', [1, 1], [42, 1], [13, 7], [30, 16], [19, 25], [36, 25], [6, 25], [42, 7]);
const wohnwagen = {
  ...GRUND, id: 'm09-wohnwagen', name: 'Wohnwagen einparken', place: 'Campingplatz an der Mosel', theme: 'm09-camp', solo: 'christian',
  vehicle: { art: A('q-gespann'), speed: 0.8, size: 56 },
  meter: { label: 'Zeltschaden', decay: 0 },
  objective: { type: 'do', label: 'Drei Stellplatz-Markierungen treffen', art: A('q-markierung') },
  regie: meide(fuehrung({
    schritte: [{ ch: 'm', text: (st, z) => {
      if (!z) return 'Einparken: noch eine Markierung';
      const n = st.objs.filter(o => o.ch === 'm' && o.done).length, wo = `${z.y > 20 ? 'unten' : z.y < 8 ? 'oben' : ''} ${z.x < 15 ? 'links' : z.x > 28 ? 'rechts' : ''}`.trim();
      return `Einparken: ${z.y > 20 ? 'der am Wasser' : n ? 'doch Platz 21' : 'Platz 12'}, ${wo}`;
    } }],
    reden: 3000,
    // Hat Hildegard ihn eingewiesen, ist sie erst mal zufrieden und läuft erst nach einer Weile wieder hinterher
    mit: { schritt(st) { const h = st.enemies.find(e => e.opt.stalks), Z = st.regie; if (h.state === 'talk') Z.redet = true; else if (Z.redet) { Z.redet = false; h.calmUntil = st.time + 14_000; } } },
  }), 'z', { preis: 40 }),
  intro: 'Herbsturlaub an der Mosel. Christian fährt das Gespann, Hildegard weist ein, und zwar falsch: Es ist Platz 12. Oder 21. Oder der am Wasser.',
  hint: 'Fahr die drei Markierungen an und bleib dort stehen, bis der Wohnwagen steht. Zelte nicht streifen.',
  tipps: [
    { id: 'zelt', sagt: 'Direkt neben einem Zelt reißen die Schnüre. Die Leiste oben zählt mit: Beim dritten Zelt ist Schluss. In der Wegmitte passiert nichts.', wann: { ab: 2500 } },
    { id: 'hildegard', sagt: 'Hildegard kommt hinterher und will einweisen. Hat sie dich, fängt das Einparken neu an, danach hast du eine Weile Ruhe.', wann: { gegner: 'hildegard', r: 6, ab: 15_000 } },
    { id: 'einundzwanzig', sagt: 'Hildegard: „Nein, doch nicht der. Der andere!“ Also weiter zur nächsten Markierung.', wann: { ziel: 1 } },
    { id: 'glocke', sagt: 'Die Grillglocke lockt die Dauercamper weg. Würstchen gehen vor.', wann: { nah: 'g', r: 7 } },
  ],
  texts: {
    success: 'Der Wohnwagen steht. Gerade, mit Blick auf die Mosel. Hildegard sagt: „Siehst du, genau wie ich gesagt habe.“ Christian rechnet aus, was der Stellplatz in Bitcoin kostet. Plus 70 Prozent Kurtaxe.',
    fail: 'Der Wohnwagen steht quer auf dem Hauptweg.',
    meter: 'Noch ein Zelt liegt flach. Der Platzwart übernimmt das Lenkrad, Christian die Rechnung für elf Heringe und ein Vorzelt.',
  },
  lines: {
    hildegard: {
      sus: ['Junge? Wo fährst du denn hin?'],
      talk: ['Weiter links! Nein, das andere Links!', 'Stopp! Stopp! Stopp! … Warum hältst du denn an?', 'Junge, komm mal her! Ich zeig dir, wo der hinkommt.', 'Rückwärts! Also vorwärts, von mir aus gesehen.', 'Das passt! … Passt nicht.', 'Platz zwölf! Oder einundzwanzig. Irgendwas mit Wasser.'],
      calm: ['Na, dann fahr halt. Ich sag ja nix.'],
    },
    stefan: { talk: ['Stellplatz? Der Boden gehört allen. Stell dich einfach hin.', 'Kennst du Bulletproof Coffee? Ich hab den Kocher dabei.', 'Ich war heute schon bei Kieser. Also gedanklich.', 'Weißt du noch, damals hier? Da haben wir alles geteilt. Vor allem dein Bier.'] },
    camper: { talk: ['Der Hänger steht schief. Das seh ich von hier.', 'Sie müssen einschlagen. Einschlagen! Andersrum!', 'Bei mir stand 1994 auch mal einer so. Der steht heute noch da.'] },
    platzwart: { talk: ['Schrittgeschwindigkeit! Das gilt auch rückwärts.', 'Stellplatz zwölf ist da hinten. Nein. Da.', 'Die Stützen erst runter, wenn er steht.'] },
  },
  legend: {
    z: ZELT,
    m: { art: A('q-markierung'), name: 'Stellplatz-Markierung', ms: 3500, quiet: true, goal: true, done: 'Steht auf der Markierung!', say: 'Zentimeterarbeit. Wie bei der Deutschen Bank, nur mit Anhängerkupplung.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: A('q-glocke'), name: 'Grillglocke', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 12, text: 'BIMM BIMM! Würstchen sind fertig!' }, done: 'Gleich bimmelt es.', say: 'Würstchen. Da rennt der ganze Platz.' },
    a: { art: 'q-aushang', name: 'Aushang an der Anmeldung', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Stellplatz 14 Euro die Nacht. In Bitcoin wären das … plus 70 Prozent.' },
    k: { art: A('q-kocher'), name: 'Stefans Campingkocher', ms: 2000, quiet: true, done: 'Gerochen.', say: 'Kaffee mit Butter. Riecht wie eine Kerze. Der Stefan trinkt das freiwillig.' },
  },
  layouts: [{
    id: 'platz', name: 'Zeltwiese', gate: [6, 22],
    map: wagenKarte().put('m', [1, 4], [42, 13], [42, 22]).put('g', [18, 10]).put('a', [6, 19]).put('k', [29, 10]).rows(),
    variants: [{
      id: 'anreise', name: 'Anreisetag', desc: 'Der Platz ist voll, vor jedem Zelt wird gegrillt. Hildegard steht an der Schranke und winkt schon. Stefan sitzt vor seinem Zelt am Campingkocher, der Platzwart läuft den Hauptweg ab.',
      enemies: [
        { type: 'hildegard', at: [7, 22], dir: 180, stalks: true, start: 20_000 },
        { type: 'stefan', at: [30, 10], dir: 90, look: [90, 180, 0] },
        { type: 'platzwart', at: [22, 2], dir: 90, patrol: [[22, 2, 3000, 90], [22, 24, 3000, 270]], talks: 4000 },
        { type: 'camper', at: [5, 10], dir: 90, look: [90, 0, 180], talks: 4000 },
        { type: 'camper', at: [27, 4], dir: 0, patrol: [[27, 4, 2500, 0], [40, 4, 2500, 180]], talks: 4000 },
        { type: 'dackel', at: [26, 21], dir: 0, patrol: [[26, 21], [31, 21], [31, 23], [26, 23]], talks: 3000 },
      ],
    }, {
      id: 'mittagsruhe', name: 'Mittagsruhe', desc: 'Zwischen eins und drei ist Ruhe auf dem Platz, also gucken alle. Die Markierungen sind heute andere: Hildegard hat den Lageplan verkehrt herum gehalten. Der Platzwart steht am Wasser, der Dackel hat den Mittelweg.',
      patch: [[1, 4, '.'], [42, 13, '.'], [42, 22, '.'], [42, 4, 'm'], [1, 13, 'm'], [22, 25, 'm']],
      enemies: [
        { type: 'hildegard', at: [7, 22], dir: 180, stalks: true, start: 15_000 },
        { type: 'stefan', at: [30, 10], dir: 90, look: [90, 180, 0] },
        { type: 'platzwart', at: [27, 25], dir: 180, patrol: [[27, 25, 3000, 180], [40, 25, 3000, 0]], talks: 4000 },
        { type: 'camper', at: [16, 10], dir: 90, look: [90, 0, 180], talks: 4000 },
        { type: 'camper', at: [36, 7], dir: 270, look: [270, 180, 0], talks: 4000 },
        { type: 'dackel', at: [13, 13], dir: 0, patrol: [[13, 13], [20, 13], [20, 12], [13, 12]], talks: 3000 },
      ],
    }],
  }],
};

// ---------- 2: Duschpflicht (64×48, Viktor) ----------
// Die Zeltwiese aus „Nie wieder duschen“, jetzt mit Duschkontrolle: Ein Zaun (Spalte 40) teilt den Platz, durch kommt man nur mit
// Duschmarke an der Schranke (L, hinter dem Duschhaus) oder ohne Marke außen herum über die Zeltreihen im Norden.
// Kette für die Marke: Handtuch von einer Wäscheleine (suchen) → am Wasserhahn nass machen → durch den Duschraum (Duschen laufen im
// Takt, Leiste „Nass“) zum Automaten → Schranke aufschließen. Ziel: Viktor steht trocken am Wohnwagen der Familie (Z).
// Duschen machen in zwei Sekunden nass (wer im Duschraum festgequatscht wird, hat verloren); Rasensprenger nur langsam: einen
// Schauer hält Viktor aus, den zweiten nicht.
const DUSCHE = { art: A('q-dusche'), name: 'Dusche', n: 0, zone: { r: 2.3, a: 6000, b: 3500, meter: 0.28, color: '#5c9fcf' } };
const SPRENGER = { art: A('q-sprenger'), name: 'Rasensprenger', n: 0, zone: { r: 2.2, a: 5000, b: 4000, offset: 2500, meter: 0.16, color: '#5c9fcf' } };
const duschKarte = () => from(ZELTWIESE)
  .put('.', [36, 25]).put('W', [20, 45])                                    // die alten Wasseranschlüsse sind weg bzw. abgeschlossen (v)
  .v('T', 40, 11, 40).put('L', [40, 22])                                    // Zaun der Duschkontrolle mit Schranke
  .put('T', [38, 18], [39, 18], [38, 26], [39, 26])                         // Gang zwischen Duschhaus und Schranke
  .room(27, 19, 36, 25).v('#', 31, 19, 23).put('#', [34, 18], [31, 26])     // Duschhaus: links Duschraum, rechts Umkleide mit Automat
  .put('d', [28, 19], [30, 22], [30, 25], [27, 25]).put('a', [36, 25])
  .put('h', [6, 19], [17, 24], [8, 34], [20, 31], [3, 27]).put('w', [25, 20])
  .put('s', [15, 28], [6, 38], [22, 5], [38, 7], [50, 5], [33, 30], [26, 9], [45, 9], [57, 9])
  .put('o', [7, 11]).put('v', [60, 2]).put('k', [50, 37]).put('q', [22, 16])
  .room(59, 36, 61, 38, 'Z');
const zu = st => st.doors.some(d => d.x === 40 && d.locked);   // die Schranke im Zaun
const duschpflicht = {
  ...GRUND, id: 'm09-duschpflicht', name: 'Duschpflicht', place: 'Campingplatz an der Mosel', theme: 'm09-camp', solo: 'viktor', key: 'marke',
  meter: { label: 'Nass', decay: 0.03 },
  objective: { type: 'reach', label: 'Ungeduscht zum Wohnwagen', art: A('q-dusche') },
  regie: meide(fuehrung({ schritte: [
    { text: 'Handtuch holen: eine der Wäscheleinen', ziele: st => stellen(st, 'h').filter(o => !o.open), fertig: st => !!st.units[0].thing || !zu(st) },
    { text: 'Handtuch nass machen: Hahn am Duschhaus', ziele: st => stellen(st, 'w'), fertig: st => ['nass', 'marke'].includes(st.units[0].thing) || !zu(st) },
    { text: st => imTakt(st, 'Marke ziehen: Automat im Duschhaus', o => (o.ch === 'd' ? 'die Dusche' : 'der Sprenger'), { warte: 'läuft', los: 'ist aus' }), ziele: st => stellen(st, 'a'), fertig: st => st.units[0].thing === 'marke' || !zu(st) },
    { text: 'Schranke aufschließen: hinterm Duschhaus', ziele: st => st.doors.filter(d => d.x === 40).map(d => ({ x: d.x, y: d.y, tor: d.id, art: A('q-marke') })), fertig: st => !zu(st) },
    { text: st => imTakt(st, 'Zum Wohnwagen: unten rechts', () => 'der Sprenger', { warte: 'läuft', los: 'ist aus' }), ziele: () => [{ x: 60, y: 37, art: A('q-wohnwagen') }], fertig: () => false },
  ] }), 's', { rand: 0.3 }),
  intro: 'Seit Viktor damals das Wasser abgedreht hat, gibt es hier eine Duschkontrolle: Zum Wohnwagen kommt nur, wer eine Duschmarke hat. Der Automat prüft, ob etwas nass ist. Nicht, was. Also wird ein Handtuch nass.',
  hint: 'Mach ein Handtuch nass, zieh damit eine Duschmarke und schließ die Schranke auf. Viktor selbst muss trocken bleiben.',
  tipps: [
    { id: 'leine', sagt: 'Nicht an jeder Leine hängt ein Handtuch. Manchmal sind es nur Socken.', wann: { nah: 'h', r: 6 } },
    { id: 'dusche', sagt: 'Die Duschen laufen im Takt. Warte vor dem Kreis, bis sie aus sind, dann durch. Oben steht, wann.', wann: { hand: 'nass', nah: 'd', r: 6 } },
    { id: 'nass', sagt: 'Viktor wird nass! Ist die Leiste voll, hat er geduscht, und das war es.', wann: { leiste: 0.1 } },
    { id: 'pumpe', sagt: 'Die Pumpe am Wasserspielplatz lockt die Kontrolleure weg.', wann: { erwischt: 1 }, an: [22, 16] },
    { id: 'schranke', sagt: 'Mit der Marke in der Hand die Schranke antippen.', wann: { hand: 'marke' }, an: [40, 22] },
  ],
  texts: {
    success: 'Viktor steht am Wohnwagen. Trocken, mit gültiger Duschmarke. Der Kontrolleur schaut auf die Marke, dann auf Viktor, dann wieder auf die Marke. Das muss man erst mal ausdiskutieren, aber er traut sich nicht.',
    fail: 'Viktor steht auf der falschen Seite vom Zaun.',
    meter: 'Klatschnass. Viktor hat geduscht. Unfreiwillig, aber es zählt, sagt der Kontrolleur, und stempelt.',
  },
  lines: {
    stefan: { talk: ['Duschen wird überschätzt. Nach Kieser dusch ich auch nur, weil ich muss.', 'Kennst du Bulletproof Coffee? Ich setz gerade einen auf.', 'So eine Kontrolle ist reine Schikane von oben. Ich hab eine Petition.', 'Nach Kieser bin ich so breit, ich pass nicht mehr in die Duschkabine.'] },
    camper: { talk: ['Marke schon gezogen? Ich hab meine seit sieben.', 'Früher gab es hier keine Kontrolle. Dann kam einer und hat das Wasser abgedreht.', 'Die Duschen sind frisch geputzt. Nur zu.'] },
    platzwart: { talk: ['Duschmarke? Die von heute, nicht die von 2026.', 'Ich kenn dich. Du bist der mit dem Wasser.', 'Paragraf sieben. Hängt aus.'] },
  },
  things: { handtuch: { art: A('q-leine'), label: 'Handtuch' }, nass: { art: A('q-leine'), label: 'Nasses Handtuch' }, marke: { art: A('q-marke'), label: 'Duschmarke' } },
  legend: {
    d: DUSCHE, s: SPRENGER,
    h: { art: A('q-leine'), name: 'Wäscheleine', kind: 'search', hits: 2, traps: 1, ms: 2500, quiet: true, gives: 'handtuch', done: 'Ein Handtuch. Trocken.', empty: 'Nur Socken.', trap: 'Die Leine reißt! Alles liegt im Gras.', trapMs: 5000, say: 'Geliehen. Er kriegt es nass zurück, das ist mehr, als er hergegeben hat.' },
    w: { art: 'q-valve', name: 'Wasserhahn an der Spülküche', ms: 3000, quiet: true, needs: 'handtuch', gives: 'nass', done: 'Das Handtuch ist nass. Viktor nicht.', say: 'Nass ist das Handtuch. Ich bin nur der Träger. Ungeschlagen logisch.' },
    a: { art: A('q-automat'), name: 'Duschmarken-Automat', ms: 2000, quiet: true, needs: 'nass', gives: 'marke', done: 'Feuchtigkeit erkannt. Marke gedruckt.', say: 'Der Automat prüft, ob etwas nass ist. Nicht, was. Das ist deren Fehler, nicht meiner.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    q: { art: A('q-pumpe'), name: 'Pumpe am Wasserspielplatz', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'PLATSCH! Wasser marsch am Spielplatz!' }, done: 'Gleich spritzt es.', say: 'Da duscht gleich einer freiwillig. Da müssen die hin.' },
    o: { art: 'q-aushang', name: 'Platzordnung', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Paragraf sieben: Duschpflicht. „Aus gegebenem Anlass.“ Der Anlass bin ich. Das muss man erst mal schaffen.' },
    v: { art: 'q-valve', name: 'Wasseranschluss von damals', ms: 2000, quiet: true, done: 'Gerüttelt.', say: 'Drei Vorhängeschlösser und eine Kette. Die haben dazugelernt.' },
    k: { art: A('q-kocher'), name: 'Stefans Campingkocher', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Butter im Kaffee. Und ich bin hier der Komische.' },
  },
  layouts: [{
    id: 'zeltwiese', name: 'Zeltwiese am Steg', gate: [61, 27],
    map: duschKarte().rows(),
    variants: [{
      id: 'morgens', name: 'Morgenkontrolle', desc: 'Vor dem Duschhaus stehen sie Schlange, in der Umkleide passt ein Kontrolleur auf den Ausgang auf. Auf der anderen Seite vom Zaun dreht die Nachkontrolle ihre Runde, Stefan setzt vor seinem Zelt Kaffee auf.',
      enemies: [
        { type: 'm09-kontrolle', at: [34, 21], dir: 270, look: [270, 0] },
        { type: 'm09-kontrolle', at: [14, 22], dir: 0, patrol: [[14, 22, 2500, 0], [24, 22, 2500, 180]] },
        { type: 'm09-kontrolle', at: [52, 11], dir: 270, takt: { a: 6000, b: 4000, dir: 0 } },
        { type: 'm09-kontrolle', at: [44, 30], dir: 0, patrol: [[44, 30, 2500, 90], [56, 32, 2500, 180], [56, 38, 2500, 180], [44, 38, 2500, 270]] },
        { type: 'm09-kontrolle', at: [20, 5], dir: 0, patrol: [[20, 5, 2000, 0], [42, 5, 2000, 180]] },
        { type: 'm09-kontrolle', at: [48, 9], dir: 180, patrol: [[48, 9, 2000, 180], [18, 9, 2000, 0]] },
        { type: 'm09-kontrolle', at: [54, 9], dir: 180, look: [180, 270, 0] },
        { type: 'camper', at: [30, 11], dir: 270, look: [270, 0, 180], talks: 4000 },
        { type: 'platzwart', at: [13, 27], dir: 0, patrol: [[13, 27, 2500, 0], [36, 28, 2500, 180]], talks: 5000 },
        { type: 'stefan', at: [49, 36], dir: 0, look: [0, 270, 90] },
        { type: 'camper', at: [22, 22], dir: 0, look: [0, 180], talks: 4000 },
        { type: 'camper', at: [6, 30], dir: 0, look: [0, 90, 180], talks: 4000 },
        { type: 'camper', at: [52, 22], dir: 90, look: [90, 270], talks: 4000 },
        { type: 'camper', at: [56, 7], dir: 180, patrol: [[56, 7, 2000, 180], [46, 7, 2000, 0]], talks: 4000 },
        { type: 'm09-kontrolle', at: [23, 19], dir: 90, look: [90, 180, 0] },
        { type: 'm09-kontrolle', at: [43, 19], dir: 180, takt: { a: 6000, b: 4000, dir: 90 }, patrol: [[43, 19, 2500, 180], [43, 23, 2500, 180]] },
        { type: 'camper', at: [14, 31], dir: 90, patrol: [[14, 31, 2000, 0], [14, 37, 2000, 180]], talks: 4000 },
        { type: 'dackel', at: [42, 24], dir: 0, patrol: [[42, 24], [52, 24], [52, 27], [42, 27]], talks: 3000 },
        { type: 'dackel', at: [2, 7], dir: 0, patrol: [[2, 7], [18, 7], [18, 9], [2, 9]], talks: 3000 },
      ],
    }, {
      id: 'abends', name: 'Abendkontrolle', desc: 'Abends wird doppelt kontrolliert, die Duschen laufen länger und die Sprenger auch. Dafür ist die Umkleide leer: Der Kontrolleur steht jetzt draußen an der Schranke. Im Norden sitzen die Dauercamper vor den Zelten und zählen mit.',
      over: { legend: null },
      enemies: [
        { type: 'm09-kontrolle', at: [43, 22], dir: 180, look: [180, 90, 270] },
        { type: 'm09-kontrolle', at: [24, 22], dir: 180, patrol: [[24, 22, 3000, 180], [13, 22, 3000, 0]] },
        { type: 'm09-kontrolle', at: [52, 9], dir: 180, takt: { a: 7000, b: 3500, dir: 0 } },
        { type: 'm09-kontrolle', at: [60, 30], dir: 180, patrol: [[60, 30, 2500, 180], [46, 32, 2500, 90], [46, 38, 2500, 0], [56, 39, 2500, 270]] },
        { type: 'm09-kontrolle', at: [42, 7], dir: 180, patrol: [[42, 7, 2000, 180], [18, 7, 2000, 0]] },
        { type: 'm09-kontrolle', at: [20, 9], dir: 0, patrol: [[20, 9, 2000, 0], [50, 9, 2000, 180]] },
        { type: 'm09-kontrolle', at: [50, 11], dir: 0, look: [0, 270, 90] },
        { type: 'platzwart', at: [36, 28], dir: 180, patrol: [[36, 28, 2500, 180], [13, 27, 2500, 0]], talks: 5000 },
        { type: 'stefan', at: [49, 36], dir: 0, look: [0, 270, 90] },
        { type: 'camper', at: [14, 9], dir: 0, look: [0, 90, 180], talks: 4000 },
        { type: 'camper', at: [32, 9], dir: 270, look: [270, 0, 180], talks: 4000 },
        { type: 'camper', at: [6, 30], dir: 0, look: [0, 90, 180], talks: 4000 },
        { type: 'camper', at: [52, 22], dir: 180, look: [180, 90, 270], talks: 4000 },
        { type: 'm09-kontrolle', at: [22, 18], dir: 0, patrol: [[22, 18, 3000, 0], [22, 25, 3000, 0]] },
        { type: 'camper', at: [18, 33], dir: 270, look: [270, 180, 0], talks: 4000 },
        { type: 'dackel', at: [42, 16], dir: 0, patrol: [[42, 16], [52, 16], [52, 20], [42, 20]], talks: 3000 },
        { type: 'dackel', at: [12, 38], dir: 0, patrol: [[12, 38], [36, 38]], talks: 3000 },
      ],
    }],
  }],
};
// Abends: Duschen und Sprenger laufen länger (eigene Legende der Variante)
duschpflicht.layouts[0].variants[1].over.legend = { ...duschpflicht.legend, d: { ...DUSCHE, zone: { ...DUSCHE.zone, a: 5000, b: 4500 } }, s: { ...SPRENGER, zone: { ...SPRENGER.zone, a: 4000, b: 5000 } } };

// ---------- 3: Stefans Frühsport (30×22, bis zu drei Rüther) ----------
// „Ochs am Berg“: Stefan turnt vor und schaut auf die Wiese. Im Takt trinkt er Bulletproof Coffee, dann schauen alle zu ihm und
// sehen nichts. Die Rüther stehen in der letzten Reihe; ihre Schlafsäcke hat Stefan eingesammelt (Stapel an seinem Zelt oben links),
// drei davon müssen ins Familienzelt hinter der Zeltreihe im Norden. Eine Trinkpause reicht nicht für den ganzen Weg: erst bis
// hinter die Hantelbänke (Reihe 8, von vorn nicht einsehbar), in der nächsten Pause an Stefan bzw. am Aufpasser vorbei. Mitten
// durch die Reihen oder über einen der Seitenwege (je ein Aufpasser am Ende, auch dort Bänke); hinter der Zeltreihe läuft nur einer.
const TRINKT = { a: 5000, b: 3600 }, KAFFEE = pause(TRINKT, 'Stefan schaut noch', 'Stefan trinkt: laufen!');
const sportKarte = () => plan(30, 22)
  .room(1, 1, 28, 20)
  .v('T', 7, 3, 16).v('T', 22, 3, 16)                       // Hecken zwischen Wiese und Seitenwegen
  .h('~', 3, 10, 20)                                         // Zeltreihe vor den Schlafsäcken (Deckung, begehbar)
  .h('~', 7, 13, 17).h('~', 7, 3, 5).h('~', 7, 24, 26)       // Hantelbänke: dahinter (Reihe 8) sieht einen von vorn keiner
  .put('~', [10, 1], [11, 1], [19, 1], [20, 1], [11, 14], [13, 14], [17, 14], [19, 14], [3, 14], [5, 14], [24, 14], [26, 14], [9, 18], [20, 18])
  .put('T', [1, 20], [28, 20], [10, 16], [19, 16], [1, 11], [28, 12])
  .room(13, 13, 15, 15, 'P')
  .put('c', [2, 1]).put('p', [5, 1]).put('z', [15, 1]).put('b', [1, 3]).put('t', [25, 19]);
const fruehsport = {
  ...GRUND, id: 'm09-fruehsport', name: 'Stefans Frühsport', place: 'Campingplatz an der Mosel, Wiese', theme: 'm09-camp',
  meter: { label: 'Stefan' },
  objective: { type: 'do', label: 'Drei Schlafsäcke zurück ins Zelt', art: A('q-schlafsack') },
  regie: fuehrung({ schritte: [{
    // Wer schon vorn ist, holt und trägt; wer noch auf der Wiese steht, muss erst hinter die Hantelbank
    ziele(st) {
      const p = stellen(st, 'p')[0], z = stellen(st, 'z')[0], fehlt = 3 - z.count - st.units.filter(u => u.thing).length, vorn = st.units.filter(u => u.y < 9.5);
      const l = traeger(vorn).flatMap(u => (u.thing ? [{ ...z, wer: u.i }] : fehlt > 0 ? [{ ...p, wer: u.i }] : []));
      return l.length ? l : st.units.map(u => ({ x: 15, y: 8, wer: u.i }));
    },
    fertig: st => stellen(st, 'z')[0].done,
    text(st, z) {
      const u = st.units[st.regie.wer], los = KAFFEE.weg(st, 1500) || (u.path.length && u.path.at(-1).y < (u.y > 9.5 ? 9 : 7));
      if (u.y > 9.5) return los ? 'Los: hinter die Hantelbank' : 'Warten: Stefan schaut';
      if (u.y > 7) return los ? 'Los: an Stefan vorbei nach oben links' : 'Hinter der Bank warten: Stefan schaut';
      return z?.ch === 'z' ? 'Ins Familienzelt: oben in der Mitte' : 'Schlafsack holen: Stapel oben links';
    },
  }], mit: { leiste: KAFFEE.leiste } }),
  intro: 'Sechs Uhr früh, Stefan bittet zum Kieser-Training: Kniebeugen ohne Gerät, das steht zu Hause. Die Schlafsäcke hat er eingesammelt, damit keiner zurückkriecht. Die Rüther wollen genau das.',
  hint: 'Lauf, wenn Stefan trinkt, und warte hinter der Hantelbank, wenn er schaut. Dann drei Schlafsäcke ins Familienzelt.',
  tipps: [
    { id: 'kaffee', sagt: 'Zwischen den Sätzen trinkt Stefan Bulletproof Coffee, und alle schauen zu ihm. Die Leiste oben zeigt, wie lange noch.', wann: { ab: 1000 } },
    { id: 'bank', sagt: 'Direkt hinter der Hantelbank sieht euch von vorn keiner. Hier auf den nächsten Schluck warten.', wann: { wenn: st => st.units.some(u => u.y < 9.5) } },
    { id: 'zeltreihe', sagt: 'Hinter der Zeltreihe seht ihr nur noch den Nachzügler. Der läuft auf und ab, also hinter ihm her.', wann: { hand: 'schlafsack' } },
    { id: 'kocher', sagt: 'Der Campingkocher oben links pfeift, wenn man ihn anmacht. Dann rennt Stefan hin.', wann: { nah: 'p', r: 5 }, an: [2, 1] },
  ],
  texts: {
    success: 'Drei Schlafsäcke im Zelt, alle liegen wieder. Draußen zählt Stefan durch und kommt auf dieselbe Zahl wie vorher, weil er sich wie in der Prüfung verrechnet. Im Zelt riecht es nach Schlafsack und Sieg.',
    fail: 'Stefan hat alle beisammen. „Und jetzt alle: zwanzig Kniebeugen!“',
  },
  lines: {
    stefan: {
      sus: ['Moment. Da fehlt doch einer in der Reihe.'],
      talk: ['Hiergeblieben! Nach Kieser bist du so breit, du passt in kein Zelt mehr.', 'Erst Training, dann Bulletproof Coffee. So ist die Reihenfolge.', 'Früh aufstehen ist Solidarität mit dem eigenen Rücken.', 'Ich bin zum dritten Termin nicht gegangen. Zum Frühsport gehen alle.'],
      calm: ['Erst mal ’n Bulletproof Coffee.'],
    },
    camper: { sus: ['Ey. Abhauen gilt nicht.'], talk: ['Wenn ich hier stehen muss, stehst du auch hier.', 'Der Stefan hat gesagt, bis sieben. Also bis sieben.', 'Ich petz das. STEFAN!'] },
    platzwart: { talk: ['Frühsport ist freiwillig. Teilnahme ist Pflicht.', 'Zurück auf die Wiese. Ich schreib sonst auf, wer fehlt.'] },
  },
  things: { schlafsack: { art: A('q-schlafsack'), label: 'Schlafsack', slow: 0.9 } },
  legend: {
    p: { art: A('q-schlafsack'), name: 'Stapel Schlafsäcke', ms: 1500, quiet: true, gives: 'schlafsack', say: 'Alle eingesammelt und nach Farbe sortiert. „Wer liegt, trainiert nicht“, steht auf dem Zettel.' },
    z: { art: A('q-iglu'), name: 'Zelt der Familie', ms: 2500, quiet: true, tall: true, needs: 'schlafsack', goal: true, n: 3, done: 'Ein Schlafsack liegt wieder.', say: 'Reißverschluss zu. Bis zum Frühstück ist hier keiner zu sprechen.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    c: { art: A('q-kocher'), name: 'Stefans Campingkocher', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'PFIIIEP! Der Kaffee ist fertig!' }, done: 'Der Kocher zischt. Gleich pfeift er.', say: 'Kaffee, Butter, Kokosöl. Wenn das pfeift, kommt er. Garantiert.' },
    b: { art: A('q-buch'), name: 'Lehrbuch als Zeltbeschwerer', ms: 2000, quiet: true, done: 'Durchgeblättert.', say: '„Steuerrecht, 3. Auflage.“ Bis Seite 40 angestrichen. Danach wie neu.' },
    t: { art: 'q-aushang', name: 'Stefans Trainingsplan', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Montag Rücken. Dienstag Rücken. Mittwoch Umverteilung. Donnerstag Rücken.' },
  },
  layouts: [{
    id: 'wiese', name: 'Sportwiese', gate: [15, 19],
    map: sportKarte().rows(),
    variants: [{
      id: 'appell', name: 'Morgenappell', desc: 'Stefan steht vorn und zählt Kniebeugen. Zwei Reihen Dauercamper machen mit, an den Seitenwegen passen der Platzwart und ein Vorturner auf, und hinter der Zeltreihe läuft ein Nachzügler auf und ab, der sein Zelt nicht findet.',
      enemies: [
        { type: 'stefan', at: [15, 5], dir: 90, takt: { ...TRINKT, dir: 270 } },
        { type: 'camper', at: [9, 9], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 }, { type: 'camper', at: [12, 9], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'camper', at: [18, 9], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 }, { type: 'camper', at: [21, 9], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'camper', at: [10, 12], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 }, { type: 'camper', at: [20, 12], dir: 270, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'platzwart', at: [4, 3], dir: 90, takt: { ...TRINKT, dir: 270 }, talks: 5000 },
        { type: 'camper', at: [25, 3], dir: 90, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'dackel', at: [2, 6], dir: 0, patrol: [[2, 6], [5, 6], [5, 12], [2, 12]], talks: 3000 },
        { type: 'camper', at: [8, 2], dir: 0, patrol: [[8, 2, 2500, 0], [22, 2, 2500, 180]], talks: 4000 },
      ],
    }, {
      id: 'zirkel', name: 'Zirkeltraining', desc: 'Heute geht Stefan die Stationen ab und schaut jedem auf den Rücken. Seinen Kaffee trinkt er im Gehen. Die Dauercamper turnen zu zweit und schauen in den Pausen zu ihm, einer sucht hinter der Zeltreihe seinen Schlafsack, der Dackel hat den rechten Seitenweg.',
      enemies: [
        { type: 'stefan', at: [9, 6], dir: 90, takt: { ...TRINKT, dir: 270 }, patrol: [[9, 6, 4000, 90], [21, 6, 4000, 90]] },
        { type: 'camper', at: [8, 11], dir: 0, takt: { ...TRINKT, dir: 270 }, talks: 4000 }, { type: 'camper', at: [12, 11], dir: 180, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'camper', at: [18, 11], dir: 0, takt: { ...TRINKT, dir: 270 }, talks: 4000 }, { type: 'camper', at: [21, 11], dir: 180, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'camper', at: [22, 2], dir: 180, patrol: [[22, 2, 3000, 180], [8, 2, 3000, 0]], talks: 4000 },
        { type: 'camper', at: [4, 3], dir: 90, takt: { ...TRINKT, dir: 270 }, talks: 4000 },
        { type: 'platzwart', at: [25, 3], dir: 90, takt: { ...TRINKT, dir: 270 }, talks: 5000 },
        { type: 'dackel', at: [24, 6], dir: 0, patrol: [[24, 6], [27, 6], [27, 12], [24, 12]], talks: 3000 },
      ],
    }],
  }],
};

// ---------- 4: Der Campingplatz-Kiosk (36×24, Ramona) ----------
// Fünf Regale leerkaufen und an der Kasse mit „Unlimited Credits“ zahlen. Oben läuft das Misstrauen des Kioskbesitzers ab
// (Ofen-Uhr der Engine); Trinkgeld beruhigt ihn. Die Aushilfe füllt Regale wieder auf, an denen sie vorbeikommt (Zurücksetzer):
// die zwei am Mittelgang also zuletzt. Der Einkaufswagen quietscht, wenn man zu lange am Stück schiebt. Der Besitzer sieht die Kasse, außer wenn er Kleingeld zählt.
const GANG = { vormittag: 'bc', broetchen: 'cf' };   // Regale im Gang der Aushilfe
const REGAL = { art: A('q-regal'), ms: 3500, quiet: true, needs: 'wagen', keep: true, goal: true, done: 'Leergekauft!' };
const kioskKarte = () => plan(36, 24)
  .room(1, 1, 25, 15).room(27, 1, 34, 15).room(1, 17, 34, 22)
  .put('D', [17, 16], [30, 16], [26, 8])
  .block(4, 4, 5, 11).block(9, 4, 10, 11).block(14, 4, 15, 11).block(19, 4, 20, 11)        // Regalreihen
  .h('~', 13, 21, 24).put('.', [22, 13]).put('~', [24, 12])                                // Kassentresen
  .put('~', [29, 3], [30, 3], [33, 6], [33, 7], [28, 12], [29, 12], [32, 13], [2, 2], [23, 3], [24, 3], [7, 14], [12, 14])
  .put('~', [5, 19], [6, 19], [27, 20], [28, 20], [10, 21], [24, 18]).put('T', [2, 18], [33, 18], [2, 21], [33, 21])
  .room(16, 19, 18, 21, 'P')
  .put('a', [5, 6]).put('b', [10, 9]).put('c', [14, 6]).put('f', [19, 8]).put('g', [24, 1])
  .put('k', [22, 13]).put('t', [25, 12]).put('e', [13, 17]).put('p', [33, 2]).put('y', [1, 14]).put('n', [12, 1]);
const kiosk = {
  ...GRUND, id: 'm09-kiosk', name: 'Der Campingplatz-Kiosk', place: 'Kiosk am Campingplatz', theme: 'm09-kiosk', solo: 'ramona',
  oven: { ms: 200_000, add: 35_000, did: 'Trinkgeld! Er zählt erst mal nach.', labels: ['Kioskbesitzer: zählt Kleingeld', 'Kioskbesitzer: guckt', 'Kioskbesitzer: „Moment mal …“', 'Kioskbesitzer: greift zum Telefon!'] },
  objective: { type: 'do', label: 'Den Kiosk leerkaufen und zahlen', art: A('q-regal') },
  regie: fuehrung({ schritte: [{
    ziele(st) {
      const auf = stellen(st, 'abcfg').filter(o => !o.done), spaet = GANG[st.variant.id], frueh = auf.filter(o => !spaet.includes(o.ch));
      if (st.units[0].thing !== 'wagen') return stellen(st, 'e');
      const glas = stellen(st, 't').filter(o => o.cdUntil <= st.time);
      if (st.oven.until - st.time < 60_000 && glas.length) return glas;
      const u = st.units[0], l = frueh.length ? frueh : auf, weit = o => Math.hypot(o.x - u.x, o.y - u.y);
      const regal = l.find(o => o.id === st.regie.regal) || l.reduce((a, o) => (!a || weit(o) < weit(a) ? o : a), null);   // einmal genannt, bleibt es dabei
      st.regie.regal = regal?.id;
      return regal ? [regal] : stellen(st, 'k');
    },
    fertig: () => false,
    text: (st, z) => ({
      a: 'Leerkaufen: Grillkohle, ganz links', b: 'Leerkaufen: Konserven im Mittelgang', c: 'Leerkaufen: Campingbedarf in der Mitte', f: 'Leerkaufen: Gummistiefel, rechts', g: 'Leerkaufen: Kühlregal, oben rechts',
      t: 'Schnell Trinkgeld geben: Glas am Tresen', k: 'Zahlen: Kasse unten rechts',
    }[z?.ch] || 'Einkaufswagen holen: draußen vor der Tür'),
  }] }),
  intro: 'Der Kiosk am Platz hat alles: Grillkohle, Gummistiefel, Brötchen von gestern. Ramona hat „Unlimited Credits“ und einen Einkaufswagen. Alles muss raus, diesmal bei jemand anderem.',
  hint: 'Kauf mit dem Wagen alle fünf Regale leer und zahl an der Kasse, bevor der Kioskbesitzer misstrauisch wird.',
  tipps: [
    { id: 'misstrauen', sagt: 'Der Kioskbesitzer wird langsam misstrauisch, das zeigt die Leiste oben. Trinkgeld ins Glas am Tresen beruhigt ihn.', wann: { getan: 'e' }, an: [25, 12] },
    { id: 'aushilfe', sagt: 'Die Aushilfe räumt Regale wieder ein, an denen sie vorbeikommt. Darum kommen die in ihrem Gang zuletzt.', wann: { gegner: 'm09-aushilfe', r: 7 } },
    { id: 'nachschub', sagt: 'Die Aushilfe hat ein Regal wieder vollgeräumt. Das noch leerkaufen, dann ist Schluss.', wann: { wenn: st => stellen(st, 'k')[0].done && stellen(st, 'abcfg').some(o => !o.done) } },
    { id: 'quietschen', sagt: 'Der Wagen quietscht, wenn man lange am Stück schiebt. Kurz stehen bleiben, dann ist er wieder still.', wann: { hand: 'wagen', nach: 'misstrauen' } },
    { id: 'pfand', sagt: 'Eine Flasche quer in den Pfandautomaten im Lager: Das beschäftigt alle eine Weile.', wann: { erwischt: 2 }, an: [33, 2] },
  ],
  texts: {
    success: 'Der Kiosk ist leer. Auf dem Bon stehen 214 Posten, unten „Unlimited Credits: genehmigt“. Der Kioskbesitzer hängt ein Schild in die Tür: „Wegen Reichtum geschlossen.“ Ramona fragt, ob das Schild auch zu verkaufen ist.',
    fail: 'Die Regale sind wieder voll. Alles muss raus, aber nicht heute.',
    burnt: 'Der Kioskbesitzer ruft beim Kartenanbieter an. „Unlimited“ gibt es dort nicht, sagt die Stimme, und die Bonuskarte vom Getränkemarkt gilt nur im Getränkemarkt. Feierabend.',
  },
  lines: {
    kunde: { sus: ['Ey. Hinten anstellen.'], talk: ['Hinten anstellen! Ich will nur zwei Brötchen.', 'Die kauft alles weg! Ich brauch noch Grillanzünder!', 'Die Schlange fängt da hinten an. Bei der Kühltruhe.'] },
    dackel: { talk: ['WAU! WAU!', '*bellt den Einkaufswagen an*'] },
    stefan: { talk: ['Haben die hier Butter? Ist für den Kaffee.', 'Ich kauf nichts. Ich bin nur aus Prinzip hier. Gegen das Prinzip.', 'Unlimited Credits? Das ist ja praktisch Vergesellschaftung. Erzähl mal.', 'Bulletproof Coffee gibt es hier nicht. Hab gefragt. Zweimal.'] },
  },
  things: { wagen: { art: 'q-einkaufswagen', label: 'Einkaufswagen', slow: 0.9, clink: { ms: 2500, r: 6, rest: 700 } } },
  legend: {
    e: { art: 'q-einkaufswagen', name: 'Einkaufswagen', ms: 1000, quiet: true, gives: 'wagen', say: 'Der quietscht. Den nehm ich. Der andere quietscht auch.' },
    a: { ...REGAL, name: 'Regal Grillkohle', say: 'Zwölf Sack Kohle. Wir haben keinen Grill. Egal, Unlimited.' },
    b: { ...REGAL, name: 'Regal Konserven', say: 'Ravioli bis 2031. Das ist noch gut, das ist ja noch gar nicht abgelaufen.' },
    c: { ...REGAL, name: 'Regal Campingbedarf', say: 'Heringe, Gaskartuschen, eine Luftpumpe. Alles muss raus.' },
    f: { ...REGAL, name: 'Regal Gummistiefel', say: 'Alle Größen. Auch die linken.' },
    g: { ...REGAL, name: 'Kühlregal', say: 'Vierzig Joghurt. Die verschenk ich zum Sale.' },
    k: { art: A('q-kasse'), name: 'Kasse', ms: 4000, quiet: true, needs: 'wagen', keep: true, goal: true, done: 'Karte genehmigt!', say: 'Unlimited Credits. Piep. Sehen Sie? Unlimited.' },
    t: { art: A('q-trinkgeld'), name: 'Trinkgeldglas', ms: 2000, quiet: true, oven: true, n: 99, cd: 25_000, done: 'Klimper.', say: 'Stimmt so. Geht auch auf die Karte.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    p: { art: A('q-pfand'), name: 'Pfandautomat im Lager', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'RATTER RATTER! FLASCHENSTAU!' }, done: 'Die Flasche klemmt. Gleich rattert es.', say: 'Eine Flasche quer rein. Das beschäftigt die zehn Minuten.' },
    y: { art: A('q-postkarten'), name: 'Postkartenständer', ms: 2000, quiet: true, done: 'Gedreht.', say: 'Dreißig Motive. Zu kaufen gibt es die nicht, sagt er. Was ist das denn für ein Laden.' },
    n: { art: 'q-schuessel', name: 'Schale M&Ms am Tresen', ms: 2000, quiet: true, done: 'Probiert.', say: 'Abgelaufen seit 2019. Das ist noch gut. Die nehm ich alle.' },
  },
  layouts: [{
    id: 'kiosk', name: 'Verkaufsraum, Lager und Vorplatz', gate: [17, 20],
    map: kioskKarte().rows(),
    variants: [{
      id: 'vormittag', name: 'Ruhiger Vormittag', desc: 'Der Kioskbesitzer steht hinter der Kasse und schaut abwechselnd in die Gänge. Die Aushilfe pendelt zwischen Lager und Mittelgang, an der Kasse wartet ein Camper, Stefan sucht am Kühlregal Butter für seinen Kaffee, draußen ist ein Dackel angebunden.',
      enemies: [
        { type: 'm09-kioskmann', at: [23, 14], dir: 270, look: [270, 225, 180], takt: { a: 8000, b: 6000, dir: 90 } },
        { type: 'm09-aushilfe', resetMax: 2, at: [30, 10], dir: 180, patrol: [[30, 10, 9000, 180], [25, 8], [12, 2, 1500, 90], [13, 6, 2000, 0], [11, 9, 2000, 180], [12, 12, 4000, 0], [12, 2], [25, 8]] },
        { type: 'kunde', at: [25, 15], dir: 180, look: [180, 270] },
        { type: 'kunde', at: [2, 5], dir: 90, patrol: [[2, 5, 3000, 0], [2, 10, 3000, 0]] },
        { type: 'stefan', at: [21, 5], dir: 270, look: [270, 180, 90] },
        { type: 'dackel', at: [20, 18], dir: 180, look: [180, 90], talks: 3000 },
      ],
    }, {
      id: 'broetchen', name: 'Brötchenzeit', desc: 'Um acht will der ganze Platz Brötchen. Der Kioskbesitzer läuft selbst die Regale ab, und die Aushilfe nimmt heute den Weg hinten herum. Stefan steht draußen am Lagereingang und sammelt Unterschriften.',
      enemies: [
        { type: 'm09-kioskmann', at: [23, 14], dir: 180, patrol: [[23, 14, 6000, 180], [17, 12, 3000, 270], [22, 2, 3000, 180], [23, 10]] },
        { type: 'm09-aushilfe', resetMax: 2, at: [30, 4], dir: 180, patrol: [[30, 4, 8000, 180], [25, 8], [17, 2, 1500, 90], [18, 8, 2500, 0], [17, 12, 4000, 180], [17, 2], [25, 8]] },
        { type: 'kunde', at: [25, 15], dir: 180, look: [180, 270] },
        { type: 'kunde', at: [7, 6], dir: 90, patrol: [[7, 6, 3000, 180], [7, 10, 3000, 0]] },
        { type: 'stefan', at: [31, 18], dir: 180, look: [180, 270, 90] },
        { type: 'dackel', at: [8, 19], dir: 0, look: [0, 90], talks: 3000 },
      ],
    }],
  }],
};

export const PLATZ = [wohnwagen, duschpflicht, fruehsport, kiosk];
