// Rabino Expo, Modul 4 (ab 22.3.2027): Moshe selbst. Mission „Hinter der Kulisse“ und das Finale „Masterclass sprengen“ (25.3.).
import { plan, BASIS, A, obj, offen, jeder, tragen, platz } from './karte.js';
import { fuehrung } from '../../../quest/schritte.js';
import { MOSHE } from './figuren.js';

// ---------- Hinter der Kulisse (44×28, bis zu drei Rüther) ----------
// Moshes Studio: vorn das Set vor der Dubai-Kulisse (T-Reihe), dahinter Regale bis zur Decke. Drei Stützen halten die Kulisse von hinten;
// jede ist verschraubt (Brecheisen vom Werkzeugwagen der Crew, bleibt in der Hand) und fällt mit Krach (Knall lockt alle in Hörweite
// an). Durch die Kulisse führen die Bühnentür in der Mitte und die beiden Enden.
const STUETZE = { art: A('q-stuetze'), ms: 5000, goal: true, needs: 'brecheisen', keep: true, fuse: { ms: 1200, r: 8, text: 'KRACH!' }, done: 'Umgestoßen!' };
const kulisse = {
  ...BASIS, id: 'm03-kulisse', name: 'Hinter der Kulisse', place: 'Moshes Studio', theme: 'm03-studio', finish: 'goal',
  takt: { a: 12000, b: 8000, at: [22, 17], label: 'Kamera läuft' },
  objective: { type: 'do', label: 'Drei Stützen der Kulisse umstoßen', art: A('q-stuetze') },
  regie: fuehrung({ schritte: [{
    fertig: st => !offen(st, 'suv').length, ziele: st => tragen(st, 'brecheisen', obj(st, 'w'), offen(st, 'suv'), offen(st, 'suv').length),
    text: (st, z) => (z && z.ch !== 'w' ? `Umstoßen: ${st.legend[z.ch].name} hinter der Kulisse` : 'Brecheisen holen: Werkzeugwagen, rechts'),
  }] }),
  labels: [[22.5, 13.6, 'Bühnentür'], [22.5, 5.6, 'Lagerhalle'], [22.5, 19.4, 'Set']],
  intro: 'Modul 4: „Leben wie in Dubai“. Moshe sendet live aus seiner Villa: weiße Wände, Palme, Pool. Die Villa ist aus Sperrholz, und hinten halten sie drei Stützen.',
  hint: 'Holt ein Brecheisen und stoßt hinter der Kulisse alle drei Stützen um.',
  tipps: [
    { id: 'eisen', sagt: 'Das Brecheisen behältst du. Hinter die Kulisse geht es durch die Bühnentür in der Mitte oder außen herum.', wann: { getan: 'w' } },
    { id: 'krach', sagt: 'Das hat jeder gehört. Weg da, bis sie fertig nachgesehen haben.', wann: { getan: 'suv' } },
    { id: 'kamera', sagt: 'Solange oben „Kamera läuft“ steht, schaut die Crew aufs Set und sieht euch nicht.', wann: { wenn: st => st.taktB }, variante: 'dreh' },
    { id: 'klappe', sagt: 'Die Regieklappe lockt alle in Hörweite vor die Kamera.', wann: { nah: 'r', r: 5 } },
  ],
  texts: {
    success: 'Die Villa kippt langsam nach vorn und bleibt auf der Palme liegen. Dahinter: Regale bis zur Decke, Paletten, ein Gabelstapler. Die Lagerhalle in Zypern. Der Stream läuft noch. Moshe sagt: „Das ist mein zweites Wohnzimmer.“',
    fail: 'Die Kulisse steht. Moshe sendet weiter aus Dubai.',
  },
  lines: { moshe: MOSHE },
  things: { brecheisen: { art: 'q-bolzenschneider', label: 'Brecheisen' } },
  legend: {
    w: { art: 'q-kiste', name: 'Werkzeugwagen der Crew', ms: 2500, quiet: true, gives: 'brecheisen', done: 'Ein Brecheisen.', say: 'Zwischen Klebeband und Schminke. Hier wird alles geklebt.' },
    s: { ...STUETZE, name: 'Stütze links', say: 'Zwei Schrauben. Eine davon ist Kaugummi.' },
    u: { ...STUETZE, name: 'Stütze Mitte', say: 'Die trägt die ganze Villa. Und den Pool.' },
    v: { ...STUETZE, name: 'Stütze rechts', say: 'Dahinter riecht es nach Karton. Viel Karton.' },
    // Ablenkung, Deko und Fundstücke
    r: { art: A('q-knopf'), name: 'Regieklappe', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 13, text: 'UND BITTE!' }, done: 'Gleich klappt es.', say: 'Szene eins, die zweihundertste.' },
    c: { art: 'q-kamera', name: 'Kamera', n: 0 },
    t: { art: 'q-tv', name: 'Teleprompter', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Ich stehe gerade vor meiner Villa in Dubai.“ Darunter in Klammern: lächeln.' },
    l: { art: A('q-lambo'), name: 'Der Lambo aus Modul 1', ms: 2000, quiet: true, done: 'Angesehen.', say: 'Am Spiegel hängt noch der Zettel vom Verleih. Zurück bis 18 Uhr.' },
  },
  layouts: [{
    id: 'studio', name: 'Set und Lager', gate: [6, 24],
    map: plan(44, 28)
      .room(1, 1, 42, 26)
      .h('T', 12, 6, 37).put('.', [22, 12])                                                     // Dubai-Kulisse mit Bühnentür
      .block(8, 3, 13, 4).block(18, 3, 26, 4).block(31, 3, 36, 4).block(8, 7, 9, 9).block(34, 7, 35, 9)   // Regale der Lagerhalle
      .room(2, 23, 4, 25, 'P')
      .put('s', [11, 11]).put('u', [26, 11]).put('v', [32, 11])
      .put('r', [41, 25]).put('c', [22, 22]).put('t', [20, 21]).put('l', [35, 16]).put('w', [39, 21])
      .put('T', [14, 15], [30, 15], [17, 20], [27, 20])                                        // Scheinwerfer
      .put('~', [15, 7], [16, 7], [21, 8], [22, 8], [28, 7], [29, 7], [4, 6], [4, 7], [39, 6], [39, 7], [16, 10], [38, 10], [5, 10], [20, 2], [28, 2], [3, 2], [40, 2],
        [8, 16], [9, 16], [12, 20], [13, 20], [33, 20], [34, 20], [38, 17], [39, 17], [24, 24], [25, 24], [10, 24], [31, 24], [3, 15], [41, 14], [18, 15], [26, 15])
      .rows(),
    variants: [{
      id: 'dreh', name: 'Drehtag', desc: 'Moshe steht vor der Villa und spricht in die Kamera, die Crew hängt an seinen Lippen. Hinter der Kulisse packen zwei Lagerarbeiter weiter Pakete, als wäre nichts.',
      enemies: [
        { type: 'moshe', at: [22, 17], dir: 90, look: [90, 60, 120] },
        { type: 'm03-crew', at: [24, 22], dir: 270, takt: true, look: [270, 180, 0] },
        { type: 'm03-crew', at: [15, 18], dir: 0, takt: true, patrol: [[15, 18, 3000], [15, 24, 3000]] },
        { type: 'm03-crew', at: [31, 18], dir: 180, takt: true, patrol: [[31, 18, 3000], [37, 23, 3000]] },
        { type: 'm03-crew', at: [3, 13], dir: 90, takt: true, look: [90, 270] },
        { type: 'm03-lagerist', at: [6, 6], dir: 0, patrol: [[6, 6, 2500], [18, 6, 2500], [18, 9, 1500], [6, 9, 1500]] },
        { type: 'm03-lagerist', at: [37, 2], dir: 180, patrol: [[37, 2, 2500], [15, 1, 2500]] },
        { type: 'm03-lagerist', at: [30, 9], dir: 0, patrol: [[30, 9, 3000], [41, 9, 3000]] },
      ],
    }, {
      id: 'pause', name: 'Mittagspause', desc: 'Drehpause. Die Crew isst hinter der Kulisse auf den Paletten, Moshe zählt im Lager Pakete nach. Vorn bewacht nur noch einer die Kamera.',
      over: { takt: null },
      enemies: [
        { type: 'moshe', at: [20, 6], dir: 0, patrol: [[20, 6, 5000, 270], [30, 6, 5000, 270], [30, 9, 3000, 90]] },
        { type: 'm03-crew', at: [24, 22], dir: 270, look: [270, 180, 0] },
        { type: 'm03-crew', at: [16, 8], dir: 0, look: [0, 270] },
        { type: 'm03-crew', at: [38, 6], dir: 180, look: [180, 270] },
        { type: 'm03-crew', at: [23, 10], dir: 90, patrol: [[23, 10, 3000], [22, 15, 3000]] },
        { type: 'm03-lagerist', at: [6, 2], dir: 0, patrol: [[6, 2, 2500], [38, 1, 2500]] },
        { type: 'm03-lagerist', at: [3, 9], dir: 90, patrol: [[3, 9, 3000], [3, 18, 3000]] },
        { type: 'm03-lagerist', at: [41, 18], dir: 270, patrol: [[41, 18, 3000], [41, 9, 3000]] },
      ],
    }],
  }],
};

// ---------- Finale: Masterclass sprengen (60×40, bis zu drei Rüther, 25.3.) ----------
// Alle vier Gurus stehen auf der Bühne. Fünf Schritte: Lambo-Schlüssel beim Verleih einwerfen, Bestellungen des Dropshipping-Gurus
// stornieren, dem Bot das Kabel ziehen, den Beamer mit dem Stick aus Moshes Garderobe umstellen (gibt den Bühnenpass) und zuletzt
// ans Saalmikrofon (Bühnenaufgang L hinter der Bühne, nur mit Pass). Nach der Durchsage laufen die vier zum Ausgang (clears).
// Kein Rauswurf: Wer erwischt wird, verliert höchstens, was er trägt, und holt es an derselben Stelle neu.
// Moshes Anzüge: alle, bis der Stick da ist; abgenommen steckt er wieder in demselben
const garderobe = st => { const l = obj(st, 'c'), da = l.filter(o => o.open && o.content === 'hit'); return da.length ? da.filter(o => !o.count) : l.filter(o => !o.open); };
const aufgang = st => st.doors.filter(d => d.locked).map(d => ({ x: d.x, y: d.y, tuer: d.id }));
const finale = {
  ...BASIS, id: 'm03-masterclass', name: 'Masterclass sprengen', place: 'Rabino Expo, großer Saal', theme: 'm03-finale', key: 'pass', exitLabel: 'Abgang',
  takt: { a: 14000, b: 7000, at: [30, 10], label: 'Applaus' },
  objective: { type: 'do', label: 'Die Masterclass sprengen', art: 'q-mikro' },
  regie: fuehrung({ tarnung: { ab: 5, typen: ['m03-closer', 'm03-teilnehmer', 'm03-crew', 'm03-lagerist', 'm03-trader', 'security'], text: 'Jetzt schaut keiner mehr auf euch. Alle wollen ihr Geld zurück.' }, schritte: [
    { fertig: st => !offen(st, 'v').length, ziele: st => tragen(st, 'schluessel', obj(st, 'a'), obj(st, 'v')), text: (st, z) => (z?.ch === 'v' ? 'Einwerfen: Rückgabe-Box, oben rechts' : 'Schlüssel abziehen: Lambo im Foyer') },
    { ch: 'k', text: 'Bot-Kabel ziehen: Technik, rechts' },
    { ch: 'p', text: (st, z) => (z?.x > 30 ? 'Alles stornieren: Terminal, oben Mitte' : 'Alles stornieren: Terminal, links') },
    { fertig: st => !offen(st, 'b').length, ziele: st => tragen(st, 'stick', garderobe(st), obj(st, 'b')), text: (st, z) => (z?.ch === 'b' ? 'Stick einstecken: Beamer, Saal unten' : 'Stick suchen: Moshes Anzüge, oben links') },
    { fertig: st => !st.doors.some(d => d.locked), ziele: st => tragen(st, 'pass', offen(st, 'b'), aufgang(st)), text: (st, z) => (z?.ch === 'b' ? 'Bühnenpass holen: Beamer, Saal unten' : 'Mit dem Pass: Aufgang hinter der Bühne') },
    { ch: 'm', text: 'Durchsage machen: Mikrofon, Bühne' },
    { fertig: () => false, ziele: st => jeder(st, u => (st.pads.some(p => p.x === Math.floor(u.x) && p.y === Math.floor(u.y)) ? [] : platz(st, 'q-mikro'))), text: 'Raus: Foyer unten links, dann „Abgang“' },
  ] }),
  labels: [[30, 4.4, 'Hinter der Bühne'], [10, 5.4, 'Garderobe'], [50, 11, 'Technik'], [30, 14.6, 'Saal'], [30, 36.6, 'Foyer']],
  intro: 'Alle vier Gurus stehen auf der Bühne, im Saal sitzen die Teilnehmer mit gezücktem Stift. Heute gibt es das Diamant-Paket, und vor allem gibt es Ärger.',
  hint: 'Nehmt den Gurus eins nach dem anderen weg und geht dann ans Mikrofon.',
  tipps: [
    { id: 'closer', sagt: 'Closer nehmen ab, was ihr tragt. Es liegt dann wieder da, wo ihr es geholt habt.', wann: { hand: true } },
    { id: 'applaus', sagt: 'Applaus: Jetzt schauen Closer und Publikum zur Bühne.', wann: { wenn: st => st.taktB } },
    { id: 'knopf', sagt: 'Der Applaus-Knopf lockt alle in Hörweite hierher.', wann: { nah: 'g' } },
    { id: 'pass', sagt: 'Der Bühnenpass öffnet den Aufgang hinter der Bühne.', wann: { hand: 'pass' } },
  ],
  texts: {
    success: 'Auf der Leinwand steht die Lagerhalle in Zypern, im Saal ist es sehr still. Dann fragt jemand nach seinem Geld. Der Lambo-Guru sucht seinen Schlüssel, der Dropshipping-Guru seine Bestellungen, der Bot-Guru eine Steckdose. Moshe sucht nichts: Er hat den Koffer in der Hand und rennt zum Flughafen. Die Anzeige läuft weiter: „Nächste Masterclass im April.“',
    fail: 'Die Masterclass läuft weiter. Nur noch zwölf Plätze.',
  },
  lines: { moshe: MOSHE },
  things: {
    schluessel: { art: 'q-key', label: 'Lambo-Schlüssel' }, stick: { art: A('q-stick'), label: 'Stick' }, pass: { art: 'q-baendchen', label: 'Bühnenpass' },
  },
  legend: {
    a: { art: A('q-lambo'), name: 'Der Lambo im Foyer', ms: 2500, quiet: true, gives: 'schluessel', done: 'Schlüssel abgezogen.', say: 'Am Anhänger steht die Nummer vom Verleih.' },
    v: { art: A('q-box'), name: 'Rückgabe-Box des Autoverleihs', ms: 3000, quiet: true, needs: 'schluessel', goal: true, done: 'Lambo zurückgegeben!', say: 'Klack. Der Wagen ist ab jetzt wieder ein Mietwagen.' },
    p: { art: 'q-pc', name: 'Bestell-Terminal', ms: 5000, quiet: true, goal: true, done: 'Alles storniert!', say: 'Rückgabe ausgeschlossen. Storno haben sie vergessen.' },
    k: { art: A('q-server'), name: 'Kabel am Bot', ms: 4000, goal: true, tall: true, done: 'Gezogen!', say: 'Letzte Order: alles auf einmal. Die geht nicht mehr raus.' },
    c: { art: A('q-garderobe'), name: 'Moshes Garderobe', kind: 'search', hits: 1, traps: 2, n: 1, ms: 2500, quiet: true, gives: 'stick', done: 'Ein Stick!', empty: 'Nur Anzüge. Alle gleich.', trap: 'Ein Stapel Investment-Codes kippt!', trapMs: 5000, say: 'Beschriftet mit „Zypern, privat“.' },
    b: { art: A('q-beamer'), name: 'Beamer in der Regie', ms: 5000, quiet: true, needs: 'stick', goal: true, gives: 'pass', done: 'Die Lagerhalle ist auf der Leinwand!', say: 'Regale statt Villa. Und am Pult liegt ein Bühnenpass.' },
    m: { art: 'q-mikro', name: 'Saalmikrofon', ms: 4000, quiet: true, goal: true, clears: true, clearSay: 'Mein Flug geht!', done: 'Durchsage!', say: 'Liebe Teilnehmer: Schaut mal auf die Leinwand. Und dann auf eure Verträge.' },
    x: { art: A('q-rampe'), name: 'Bühnenkante', n: 0 },
    // Ablenkung und Fundstücke
    g: { art: A('q-knopf'), name: 'Applaus-Knopf', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 14, text: 'APPLAUS! APPLAUS!' }, done: 'Gleich klatscht es vom Band.', say: 'Applaus vom Band. Der einzige ehrliche hier.' },
    f: { art: A('q-koffer'), name: 'Moshes Koffer', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Gepackt. Obenauf ein Flugticket: einfach, Limassol.' },
    z: { art: A('q-schild'), name: 'Stundenplan', ms: 2000, quiet: true, done: 'Gelesen.', say: 'Modul 1 bis 4. Modul 5: „Reichtum genießen“, Termin folgt.' },
  },
  layouts: [{
    id: 'saal', name: 'Großer Saal', gate: [8, 37],
    map: plan(60, 40)
      .room(1, 1, 58, 6)                                              // hinter der Bühne
      .room(19, 8, 40, 12)                                            // Bühne
      .room(1, 8, 17, 13).room(42, 8, 58, 13)                         // Seitenflügel
      .room(1, 14, 58, 33)                                            // Saal
      .room(1, 35, 58, 38)                                            // Foyer
      .put('L', [30, 7]).put('D', [5, 7], [54, 7], [10, 34], [29, 34], [30, 34], [49, 34])
      .h('x', 13, 19, 40)                                             // Bühnenkante: kein Weg, freie Sicht
      .room(2, 36, 4, 38, 'P')
      .put('a', [52, 37]).put('v', [57, 2]).put('p', [3, 10]).put('k', [56, 9]).put('b', [30, 31]).put('m', [30, 9])
      .h('c', 1, 6, 14, 2)
      .put('g', [2, 32]).put('f', [22, 2]).put('z', [20, 35])
      .h('~', 17, 6, 26).h('~', 17, 33, 53).h('~', 20, 6, 26).h('~', 20, 33, 53).h('~', 23, 6, 26).h('~', 23, 33, 53).h('~', 26, 6, 26).h('~', 26, 33, 53)   // Stuhlreihen
      .put('~', [27, 30], [28, 30], [32, 30], [33, 30], [27, 32], [33, 32], [8, 10], [9, 10], [13, 12], [47, 10], [48, 10], [51, 12], [12, 4], [13, 4], [34, 3], [35, 3], [46, 4], [47, 4], [26, 5], [40, 5],
        [14, 36], [15, 36], [26, 37], [34, 37], [42, 36], [43, 36], [6, 30], [52, 30], [16, 31], [44, 31], [2, 16], [57, 16], [2, 24], [57, 24], [4, 3], [51, 2])
      .put('T', [16, 15], [43, 15], [6, 35], [38, 35], [18, 5], [44, 6])
      .rows(),
    variants: [{
      id: 'keynote', name: 'Die große Keynote', desc: 'Alle vier Gurus stehen nebeneinander auf der Bühne und reden gleichzeitig. Vier Closer gehen durch die Gänge und das Foyer, das Publikum klatscht auf Kommando.',
      enemies: [
        { type: 'm03-lambo-guru', at: [22, 11], dir: 90, blocker: true, look: [90, 60, 120] },
        { type: 'm03-drop-guru', at: [26, 11], dir: 90, blocker: true, look: [90, 120, 60] },
        { type: 'm03-bot-guru', at: [34, 11], dir: 90, blocker: true, look: [90, 60] },
        { type: 'moshe', at: [38, 11], dir: 90, blocker: true, look: [90, 120] },
        { type: 'm03-closer', at: [3, 15], dir: 90, confiscate: true, takt: true, patrol: [[3, 15, 2500], [3, 29, 2500]] },
        { type: 'm03-closer', at: [29, 28], dir: 270, confiscate: true, takt: true, patrol: [[29, 28, 2500], [29, 16, 2500]] },
        { type: 'm03-closer', at: [56, 29], dir: 270, confiscate: true, takt: true, patrol: [[56, 29, 2500], [56, 15, 2500]] },
        { type: 'm03-closer', at: [18, 37], dir: 0, confiscate: true, patrol: [[18, 37, 2500], [46, 37, 2500]] },
        { type: 'm03-teilnehmer', at: [12, 18], dir: 270, takt: true, look: [270, 315] },
        { type: 'm03-teilnehmer', at: [40, 21], dir: 270, takt: true, look: [270, 225] },
        { type: 'm03-teilnehmer', at: [20, 24], dir: 270, takt: true, look: [270, 0] },
        { type: 'm03-teilnehmer', at: [46, 27], dir: 270, takt: true, look: [270, 180] },
        { type: 'm03-crew', at: [30, 29], dir: 270, look: [270, 225] },
        { type: 'm03-crew', at: [20, 4], dir: 0, patrol: [[20, 4, 3000], [44, 3, 3000]] },
        { type: 'm03-lagerist', at: [15, 12], dir: 180, patrol: [[15, 12, 3000], [15, 9, 3000]] },
        { type: 'm03-trader', at: [47, 9], dir: 180, look: [180, 90] },
        { type: 'security', at: [50, 5], dir: 180, look: [180, 90] },
      ],
    }, {
      id: 'fragerunde', name: 'Die Fragerunde', desc: 'Fragen aus dem Publikum: Der Lambo-Guru läuft mit dem Mikro durch den Mittelgang, der Dropshipping-Guru signiert im Foyer. Das Bestell-Terminal steht heute hinter der Bühne, und hinter der Bühne ist mehr los.',
      patch: [[3, 10, '.'], [38, 2, 'p']],
      enemies: [
        { type: 'm03-lambo-guru', at: [30, 16], dir: 90, blocker: true, patrol: [[30, 16, 5000, 0], [30, 22, 5000, 180]] },
        { type: 'm03-drop-guru', at: [24, 36], dir: 0, blocker: true, patrol: [[24, 36, 6000, 0], [36, 36, 6000, 180]] },
        { type: 'm03-bot-guru', at: [34, 11], dir: 90, blocker: true, look: [90, 60, 120] },
        { type: 'moshe', at: [25, 11], dir: 90, blocker: true, look: [90, 120, 60] },
        { type: 'm03-closer', at: [3, 29], dir: 270, confiscate: true, takt: true, patrol: [[3, 29, 2500], [3, 15, 2500]] },
        { type: 'm03-closer', at: [56, 15], dir: 90, confiscate: true, takt: true, patrol: [[56, 15, 2500], [56, 22, 2500]] },
        { type: 'm03-closer', at: [36, 29], dir: 0, confiscate: true, patrol: [[36, 29, 2500], [43, 29, 2500]] },
        { type: 'm03-closer', at: [46, 37], dir: 180, confiscate: true, patrol: [[46, 37, 2500], [40, 37, 2500]] },
        { type: 'm03-teilnehmer', at: [12, 18], dir: 0, takt: true, look: [0, 315] },
        { type: 'm03-teilnehmer', at: [40, 21], dir: 180, takt: true, look: [180, 225] },
        { type: 'm03-teilnehmer', at: [46, 27], dir: 180, takt: true, look: [180, 270] },
        { type: 'm03-crew', at: [30, 29], dir: 270, look: [270, 225] },
        { type: 'm03-crew', at: [44, 3], dir: 180, patrol: [[44, 3, 3000], [26, 4, 3000]] },
        { type: 'm03-crew', at: [22, 5], dir: 0, patrol: [[22, 5, 3000, 0], [31, 5, 3000, 0]] },
        { type: 'm03-lagerist', at: [15, 12], dir: 180, patrol: [[15, 12, 3000], [15, 9, 3000]] },
        { type: 'm03-trader', at: [47, 9], dir: 180, look: [180, 90] },
      ],
    }],
  }],
};

export default [kulisse, finale];
