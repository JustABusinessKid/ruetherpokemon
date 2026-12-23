// Uptober (1.–24.10.2027), Agent A: die vier Missionen des ersten Teils. Datenform wie js/quest/missions.js und die Anleitung v18.
// Alle vier: nofight (Erwischtwerden = festgequatscht), keine Zeitgrenze außer der Müllabfuhr in „Die Seed-Phrase“, Ende mit dem Ziel.
// Oben steht immer der nächste Schritt mit Ort, dahin führt die Spur (js/quest/schritte.js); Regeln kommen im Spiel, wenn sie dran sind (tipps).
import { fuehrung } from '../../../quest/schritte.js';
import { haus, worringen, HOF } from './karte.js';

const A = 'jahr/m10-uptober/a/';
const BASIS = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };

// ---------- 1: Kursalarm um 3 Uhr (Christian solo, Hildegards Haus bei Nacht) ----------
// Kette: Passwort-Zettel am Kühlschrank → Router im Vorratsraum einstecken → am PC kaufen. Knarzende Dielen (k) füllen die
// Weck-Leiste, voll = Hildegard ist wach; ab 60 Prozent steht oben „Stehen bleiben“, bis sie wieder unter 20 ist. Um jede der drei Stellen liegt ein Dielenstreifen, an dem kein Weg vorbeiführt: zwei Reihen
// quer durch Küche, Arbeitszimmer und Vorratsraum (der Router ist vom Hof aus mit nur einer Diele zu erreichen). Dazu zwei Reihen
// breit quer durch den Flur und einzeln hinter den Zwischentüren der oberen Zimmer.
const dielen = P => P.v('k', 8, 10, 12).v('k', 9, 10, 12).v('k', 19, 10, 12).v('k', 20, 10, 12).v('k', 34, 10, 12).v('k', 35, 10, 12).put('k', [12, 4], [24, 5], [38, 4])
  .h('k', 2, 1, 10).h('k', 3, 1, 10).v('k', 43, 1, 8).v('k', 44, 1, 8).h('k', 19, 37, 46).h('k', 20, 37, 46).put('k', [44, 21], [44, 22]);
const leise = text => st => (st.regie.still ? 'Stehen bleiben, bis die Leiste sinkt!' : text);
const kursalarm = {
  ...BASIS, id: 'm10-kursalarm', name: 'Kursalarm um 3 Uhr', place: 'Hildegards Haus, 3:00 Uhr', theme: 'm10-haus', solo: 'christian',
  dark: true, sight: 1.5, wake: { step: 0.2, decay: 0.04, avoid: true },
  regie: fuehrung({
    schritte: [
      { ch: 'z', text: leise('WLAN-Passwort holen: Kühlschrank, Küche') },
      { ch: 'r', text: leise('Router einstecken: Vorratsraum, unten') },
      { ch: 'p', text: leise('Kaufen: PC im Arbeitszimmer, oben rechts') },
    ],
    mit: { schritt(st) { st.regie.still = st.wake >= (st.regie.still ? 0.2 : 0.6); } },
  }),
  objective: { type: 'regie', label: 'Am PC kaufen', art: 'q-pc' },
  intro: 'Drei Uhr nachts, Christians Kurs-Alarm geht los: Bitcoin macht gerade richtig was. Der PC steht am anderen Ende von Hildegards Haus, und den Router zieht sie nachts aus der Steckdose.',
  hint: 'Folge der goldenen Spur und bleib leise: Helle Dielen knarzen. Ist die Weck-Leiste voll, steht Hildegard im Flur und die Mission ist vorbei.',
  tipps: [
    { id: 'm10-diele', wann: { wenn: st => st.wake > 0 }, sagt: 'Knarz. Jede helle Diele füllt die Weck-Leiste. Stehen bleiben, dann sinkt sie von allein.' },
    { id: 'm10-hof', wann: { getan: 'z' }, sagt: 'Zum Router geht es am leisesten außen herum über den Hof.' },
    { id: 'm10-tv', variante: 'zocken', wann: { gegner: 'micha' }, sagt: 'Solange Micha auf den Fernseher starrt, sieht er nichts. Sein Handy im Esszimmer lockt ihn weg.' },
  ],
  texts: {
    success: 'Gekauft, um 3:07 Uhr, genau am Tageshoch. Christian nickt zufrieden: „Wer jetzt nicht kauft, kauft später teurer.“ Hildegard dreht sich um und schläft weiter.',
    fail: 'Der PC bleibt aus.',
    wake: 'Eine Diele knarzt, das Flurlicht geht an. Hildegard steht im Nachthemd in der Tür: „Junge, es ist drei Uhr!“ Der Kurs steigt ohne Christian.',
  },
  lines: {
    micha: { sus: ['Lag? Oder schleicht da wer?'], talk: ['Pssst, Mutti schläft. Halt mal kurz den Controller.', 'Nur noch die eine Runde. Seit elf.', 'Drei Uhr? Dann sind die Server endlich leer.'], calm: ['Egal. Respawn.'] },
    viktor: { sus: ['Wer ist da? Ich esse nur logisch.'], talk: ['Um drei Uhr nachts ist ein Wurstbrot am logischsten. Das diskutieren wir jetzt aus.', 'Nachts kaufen? Nachts schläft der Markt. Das weiß jeder.', 'Leise, deine Mutter schläft. Also hör mir zu.'], calm: ['Siehst du. Keine Argumente mehr.'] },
    hildegard: { sleep: ['Zzz … Junge … Jacke an …'] },
  },
  things: { passwort: { art: 'q-passwort', label: 'WLAN-Passwort' }, netz: { art: 'q-router', label: 'WLAN läuft' } },
  legend: {
    z: { art: 'q-zettel', name: 'Zettel am Kühlschrank', ms: 2500, quiet: true, gives: 'passwort', n: 1, done: 'Passwort notiert.', say: '„WLAN: JungeKommMalHer“. Sie ändert es jede Woche. Es bleibt jede Woche dasselbe.' },
    r: { art: 'q-router', name: 'Router im Vorratsraum', ms: 4000, quiet: true, needs: 'passwort', gives: 'netz', n: 1, done: 'Der Router blinkt.', say: '„Nachts braucht keiner Internet, Junge.“ Doch. Der Markt schläft nie.' },
    p: { art: 'q-pc', name: 'PC im Arbeitszimmer', ms: 5000, quiet: true, needs: 'netz', goal: true, done: 'Gekauft!', say: 'Kaufen. Kaufen. Bestätigen. Plus 70 Prozent, mindestens.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    g: { art: 'q-phone', name: 'Michas Handy im Esszimmer', ms: 1500, quiet: true, n: 99, cd: 25_000, fuse: { ms: 3000, r: 14, text: 'DÜDELDÜ!' }, done: 'Wecker gestellt.', say: 'Wecker auf jetzt. Micha, dein Handy klingelt.' },
    t: { art: 'q-tv', name: 'Fernseher', n: 0 },
    f: { art: 'q-coin', name: 'Christians Sparschwein', ms: 2000, quiet: true, done: 'Geschüttelt.', say: 'Mein erstes Depot. Vier Mark achtzig, nie verkauft. HODL seit der Grundschule.' },
    h: { art: 'q-aushang', name: 'Aushang im Flur', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Junge, NICHT nachts an den Computer. Mutti.“ Der hängt hier seit Jahren.' },
  },
  layouts: [{
    id: 'haus', name: 'Hildegards Haus', gate: [30, 14], outdoor: HOF,
    map: dielen(haus()).room(31, 15, 33, 17, 'P')
      .put('z', [1, 1]).put('r', [46, 22]).put('p', [46, 5]).put('g', [20, 1]).put('t', [33, 1]).put('f', [26, 22]).put('h', [46, 10])
      .rows(),
    variants: [{
      id: 'zocken', name: 'Micha zockt noch', desc: 'Hildegard schläft, die Schlafzimmertür steht offen. Micha sitzt im Wohnzimmer vor dem Fernseher: Solange er auf den Bildschirm starrt, sieht er nichts, zwischen zwei Runden schaut er sich um.',
      enemies: [
        { type: 'hildegard', at: [3, 18], dir: 90, sleeps: true },
        { type: 'micha', at: [33, 4], dir: 180, look: [180, 90], takt: { a: 5000, b: 8000, dir: 270 } },
      ],
    }, {
      id: 'hunger', name: 'Viktor hat Hunger', desc: 'Micha ist auf dem Sofa eingeschlafen, quer durchs Wohnzimmer knarzt jetzt auch eine Dielenreihe. Viktor pendelt zwischen Kühlschrank und Esstisch und diskutiert mit jedem, den er trifft.',
      patch: [[32, 1, 'k'], [32, 2, 'k'], [32, 3, 'k'], [32, 4, 'k'], [32, 5, 'k'], [32, 6, 'k'], [32, 7, 'k'], [32, 8, 'k']],
      enemies: [
        { type: 'hildegard', at: [3, 18], dir: 90, sleeps: true },
        { type: 'micha', at: [29, 6], dir: 270, sleeps: true },
        { type: 'viktor', at: [6, 3], dir: 180, patrol: [[6, 3, 5000, 180], [5, 11, 1500], [17, 11, 1500], [17, 7, 4000, 0]] },
      ],
    }],
  }],
};

// ---------- 2: Die Seed-Phrase (Christian solo, Hildegards Haus am Tag) ----------
// Zehn M&M-Dosen in fünf Zimmern (Suchen): in sechs stecken je vier Wörter, drei sind leer, in einer liegt ein echtes M&M von 2019 (Falle).
// Die Führung geht von Zimmer zu Zimmer; welche Dose, entscheidet der Spieler. Die Müllabfuhr ist die Ofen-Uhr der Engine: Wer im Hof die
// Tonne zurückrollt, gewinnt Zeit.
const DOSEN = [[1, 6], [7, 1], [14, 1], [22, 8], [28, 1], [36, 8], [46, 6], [38, 8], [26, 18], [35, 15]];
const ZIMMER = [['Küche', 1, 10, 1, 8], ['Esszimmer', 12, 22, 1, 8], ['Wohnzimmer', 24, 36, 1, 8], ['Arbeitszimmer', 38, 46, 1, 8], ['Christians Zimmer', 26, 35, 14, 22]]
  .map(([name, x0, x1, y0, y1]) => ({ name, x: (x0 + x1) >> 1, y: y0 + 5, art: `${A}q-mmdose`, drin: o => o.x >= x0 && o.x < x1 + 1 && o.y >= y0 && o.y < y1 + 1 }));
const zuDosen = (st, Z) => st.objs.filter(o => o.ch === 'd' && !o.open && Z.drin(o));
const hier = st => ZIMMER.find(Z => Z.drin(st.units[0]) && zuDosen(st, Z).length);
const seed = {
  ...BASIS, id: 'm10-seed', name: 'Die Seed-Phrase', place: 'Hildegards Haus', theme: 'm10-haus', solo: 'christian',
  ohneUhr: 'Müllabfuhr', oven: { ms: 240_000, add: 45_000, did: 'Tonne zurückgerollt!', labels: ['Müllabfuhr: noch weit weg', 'Müllabfuhr: im Viertel', 'Müllabfuhr: in der Straße!', 'Müllabfuhr: vor der Tür!'] },
  objective: { type: 'do', label: 'Die 24 Wörter finden', art: `${A}q-postit` },
  regie: fuehrung({ schritte: [{
    text: (st, z) => { const Z = hier(st); return Z ? `M&M-Dosen öffnen: ${zuDosen(st, Z).length} hier im Zimmer` : z ? `Weitersuchen: ${z.name}` : 'M&M-Dosen durchsuchen'; },
    ziele: st => (hier(st) ? [] : ZIMMER.filter(Z => zuDosen(st, Z).length)), fertig: st => st.objective.done >= st.objective.min,
  }] }),
  intro: 'Christian hat seine 24 Wörter auf Post-its im ganzen Haus verteilt. Dezentral, sagt er. Ramona hat aufgeräumt: Die Zettel stecken jetzt in ihren alten M&M-Dosen, und die gehen heute in den Müll.',
  hint: 'Öffne die Dosen, bevor die Müllabfuhr da ist: In sechs von zehn stecken je vier Wörter. Die Spur zeigt das nächste Zimmer.',
  tipps: [
    { id: 'm10-falle', wann: { nah: 'd' }, sagt: 'In einer Dose liegt ein echtes M&M von 2019. Wer das erwischt, steht eine Weile neben sich.' },
    { id: 'm10-tonne', wann: { wenn: st => st.oven.until - st.time < 120_000 }, sagt: 'Die Müllabfuhr kommt näher. Roll im Hof unten links die Tonne zurück, das bringt 45 Sekunden.' },
  ],
  texts: {
    success: 'Vierundzwanzig Wörter, in der richtigen Reihenfolge, behauptet Christian. Diesmal schreibt er sie auf einen einzigen Zettel. Den legt er in eine M&M-Dose.',
    fail: 'Die Wörter sind weg.',
    burnt: 'Die Müllabfuhr war da. Irgendwo auf der Deponie liegen jetzt 24 Wörter und ein Vermögen. Ramona fragt: „War das wichtig?“',
  },
  lines: {
    ramona: { sus: ['Stehst du im Weg oder hilfst du?'], talk: ['Alles muss raus! Die Dosen auch!', 'Das ist kein Müll, das ist Leergut. Feierabend ist, wenn alles weg ist.', 'Zettel? Die hab ich in die Dosen gesteckt. Wo sollen die sonst hin?', 'Die M&Ms hab ich behalten. Die sind noch gut.'], calm: ['Dann räum ich halt allein auf.'] },
    hildegard: { talk: ['Junge, komm mal her! Die Ramona räumt endlich auf.', 'Schreib dir deine Passwörter doch ins Adressbuch, wie jeder normale Mensch.', 'Was suchst du denn? Setz dich, ich such mit.'] },
    micha: { talk: ['Hast du meine PS3 gesehen? Die stand neben den Dosen.', 'Warte. Nur noch die eine Runde.', 'Vierundzwanzig Wörter? Mein Passwort ist „passwort“.'] },
    viktor: { talk: ['Ich bin nicht zum Duschen im Bad. Ich verstecke mich vor dem Großputz.', 'Zettel verteilen ist unlogisch. Ich merke mir alles. Was war die Frage?', 'Wer aufräumt, hat nur keine Argumente für die Unordnung.'] },
  },
  legend: {
    d: { art: `${A}q-mmdose`, name: 'M&M-Dose', kind: 'search', hits: 6, traps: 1, ms: 1500, quiet: true, goal: true, done: 'Vier Wörter!', empty: 'Nur Krümel von 2019.', trap: 'Ein echtes M&M von 2019. Christian probiert es.', trapMs: 6000 },
    t: { art: `${A}q-tonne`, name: 'Mülltonne', ms: 4000, quiet: true, oven: true, cd: 40_000, done: 'Zurückgerollt.', say: 'Die bleibt im Hof. Da sind 24 Wörter drin. Vielleicht.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    x: { art: 'q-sign', name: 'Schild an der Haustür', ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 16, text: 'SALE! ALLES MUSS RAUS!' }, done: 'Hängt.', say: 'Wo Sale dransteht, kommt Ramona. Naturgesetz.' },
    a: { art: 'q-zettel', name: 'Ramonas Aufräumliste', ms: 2000, quiet: true, done: 'Gelesen.', say: '„1. Zettel wegräumen. 2. Dosen raus. 3. Feierabend.“ Punkt 3 ist dreimal unterstrichen.' },
    s: { art: 'q-vault', name: 'Christians Tresor', ms: 2000, quiet: true, done: 'Leer.', say: 'Leer. Die Seed-Phrase gehört nicht in den Tresor, da sucht ja jeder zuerst.' },
  },
  layouts: [{
    id: 'haus', name: 'Hildegards Haus', gate: [30, 14], outdoor: HOF,
    map: haus().room(31, 15, 33, 17, 'P').put('d', ...DOSEN).put('t', [3, 30]).put('x', [46, 12]).put('a', [1, 10]).put('s', [38, 1]).rows(),
    variants: [{
      id: 'grossputz', name: 'Großputz', desc: 'Ramona trägt Säcke durch den Flur und schaut in Abstellkammer und Vorratsraum nach, was noch weg kann. Hildegard steht in der Küche, Micha zockt im Wohnzimmer, und Viktor hat sich im Bad verschanzt.',
      enemies: [
        { type: 'ramona', at: [4, 11], dir: 0, patrol: [[4, 11, 2500, 0], [21, 11], [21, 18, 3000, 90], [21, 11], [41, 11, 2500, 180], [41, 18, 3000, 90], [41, 11]] },
        { type: 'hildegard', at: [6, 6], dir: 0, look: [0, 270, 180] },
        { type: 'micha', at: [33, 4], dir: 180, look: [180, 90], takt: { a: 6000, b: 6000, dir: 270 } },
        { type: 'viktor', at: [14, 17], dir: 90, look: [90, 0] },
      ],
    }, {
      id: 'sperrmuell', name: 'Sperrmüll', desc: 'Ramona sortiert im Hof an den Tonnen, Micha schleppt Kartons durch den Flur, Hildegard saugt im Wohnzimmer, und Viktor sitzt am Esstisch und erklärt, warum er nicht hilft.',
      enemies: [
        { type: 'ramona', at: [6, 29], dir: 180, patrol: [[6, 29, 4000, 180], [20, 29, 2000], [34, 26, 3000, 0], [20, 29]] },
        { type: 'micha', at: [3, 11], dir: 0, patrol: [[3, 11, 2000], [44, 11, 2000]] },
        { type: 'hildegard', at: [26, 2], dir: 0, patrol: [[26, 2, 3000, 0], [34, 4, 3000, 180]] },
        { type: 'viktor', at: [20, 7], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};

// Stefan mit Taschenrechner (gemeinsame Figur, eigenes Bild mit Rechner in der Hand): Zurücksetzer, nimmt Ordner ab, tippt im Takt.
// Sprüche über Umverteilung und seine zwei Fast-Abschlüsse; über Viktors Geruch sagt er nie etwas.
export const GEGNER = {
  'm10-stefan': {
    name: 'Stefan', sight: 6, angle: 70, speed: 2.3, hp: 150, dps: 5, sprite: `${A}q-stefan-rechner`, special: true,
    opt: { talks: 6000, resets: true, resetMax: 2, confiscate: true, always: true, takt: { a: 10000, b: 5000 } },
    lines: {
      sus: ['Moment. Ist das ein Beleg?', 'Wer trägt da Privateigentum durchs Haus?'],
      talk: ['Krypto-Gewinne sind Übergewinne. Die werden umverteilt.', 'Anlage SO, Zeile 54. Die kann ich auswendig. Fast.', 'Ich war zweimal fast Steuerfachangestellter. Fast zählt.', 'Vergesellschaften wir das Depot oder versteuern wir es? Beides.', 'Der Taschenrechner lügt nicht. Der ist gewerkschaftlich geprüft.'],
      take: ['Ein Beleg! Der gehört dem Kollektiv. Und dem Finanzamt.', 'Das wird erfasst. Und danach umverteilt.'],
      help: ['Du stehst gerade so steuerpflichtig da. Bleib mal stehen.', 'Kurze Frage zur Haltefrist. Dauert nur eine Stunde.'],
      reset: ['Ein Ordner! Verstecken ist auch nur eine Form von Privateigentum.', 'Gefunden. Das trage ich in Zeile 54 ein.'],
      calm: ['Erst mal nachrechnen.', 'Das Finanzamt ist auch nur ein Werkzeug. Aber ein gutes.'],
      wake: ['Wo ist mein Kaffee?'], task: ['Mach ich. Nach meinem Bulletproof Coffee.'], taskEnd: ['Egal. Nach Kieser ist mir alles egal.'],
    },
  },
};

// ---------- 3: Stefans Steuererklärung (Christian und Micha, Hildegards Haus) ----------
// Vier Ordner (o) aus Arbeits-, Wohn- und Kinderzimmer in vier von sechs Verstecken unterbringen, alle vier gleichzeitig (do zählt live).
// Stefan (eigener Typ m10-stefan, mit Taschenrechner) ist Zurücksetzer (resets): Jedes Versteck, an dem seine Runde vorbeiführt, räumt er wieder aus. Er nimmt getragene Ordner ab
// (confiscate) und tippt alle paar Sekunden in den Taschenrechner (takt: dann sieht er nichts). Je Variante andere Runde, andere sichere Verstecke.
const SICHER = { oben: 'wutc', unten: 'bswu' }; // hier führt Stefans Runde nicht vorbei, dorthin zeigt die Spur
const ordnerZiele = st => st.units.flatMap(u => st.objs.filter(o => o.kind === 'obj' && !o.count && (u.thing === 'ordner' ? SICHER[st.variantId].includes(o.ch) : o.ch === 'o' || o.free)).map(o => ({ ...o, wer: u.i })));
const WO = { b: 'Backofen, Küche', s: 'Sofa im Wohnzimmer', w: 'Wäschekorb im Bad', u: 'Hildegards Bett', t: 'Truhe, Vorratsraum', c: 'Michas PS3-Stapel' };
const VERSTECK = { ms: 3500, quiet: true, needs: 'ordner', goal: true };
const steuer = {
  ...BASIS, id: 'm10-steuer', name: 'Stefans Steuererklärung', place: 'Hildegards Haus', theme: 'm10-haus',
  objective: { type: 'do', min: 4, label: 'Vier Ordner verstecken', art: `${A}q-ordner` },
  regie: fuehrung({ schritte: [{
    text: (st, z) => (!z ? 'Vier Ordner verstecken' : z.ch === 'o' ? `Ordner holen: ${z.y > 9 ? 'Christians Zimmer' : z.x > 37 ? 'Arbeitszimmer' : 'Wohnzimmer'}` : `Ordner verstecken: ${WO[z.ch]}`),
    ziele: ordnerZiele, fertig: st => st.objective.done >= st.objective.min,
  }] }),
  intro: 'Stefan macht dieses Jahr Christians Steuererklärung, als Akt der Solidarität. Er ist ja zweimal fast Steuerfachangestellter geworden. Vier Ordner mit Krypto-Gewinnen liegen noch offen herum.',
  hint: 'Bringt alle vier Ordner in Verstecke, die Spur führt erst zum Ordner und dann zu einem sicheren Versteck. Haltet euch von Stefan fern.',
  tipps: [
    { id: 'm10-ordner', wann: { hand: 'ordner' }, sagt: 'Stefan nimmt jeden Ordner ab, den er jemanden tragen sieht. Tippt er in den Taschenrechner, sieht er nichts.' },
    { id: 'm10-versteck', wann: { ziel: 1 }, sagt: 'Verstecke auf seinem Weg räumt Stefan wieder aus. Die Spur zeigt nur welche, an denen er nicht vorbeikommt.' },
    { id: 'm10-kaffee', wann: { nah: 'm' }, sagt: 'Die Kaffeemaschine lockt Stefan in die Küche.' },
  ],
  texts: {
    success: 'Vier Ordner, vier Verstecke. Stefan rechnet mit dem, was er hat: Christians Angaben aus dem Kopf. Ergebnis: Gewinn null, Erstattung 70 Prozent. „Siehst du“, sagt Stefan, „Umverteilung funktioniert.“',
    fail: 'Stefan hat die Belege. Zeile 54 wird lang.',
  },
  lines: {
    hildegard: { talk: ['Junge, der Stefan macht das doch umsonst! Lass ihn mal.', 'Der Stefan hätte ja fast Steuerfach gemacht. Fast!', 'Was schleppt ihr denn da? Erst mal Kaffee.'] },
    ramona: { talk: ['Steuern? Bei mir ist alles reduziert, da fällt nichts an.', 'Belege hab ich auch. Von 2019. Alle noch gut.'] },
    viktor: { talk: ['Steuern zahlen ist unlogisch. Das diskutiere ich seit 2015 mit dem Finanzamt aus.', 'Wer nichts hat, dem kann man nichts nehmen. Ungeschlagen.'] },
  },
  things: { ordner: { art: `${A}q-ordner`, label: 'Ordner', slow: 0.9 } },
  legend: {
    o: { art: `${A}q-ordner`, name: 'Ordner mit Belegen', ms: 2500, quiet: true, gives: 'ordner', n: 1, say: 'Belege von 2013 bis heute. Alles drin, nichts sortiert.' },
    b: { ...VERSTECK, art: 'q-oven', name: 'Backofen', done: 'Im Backofen!', say: 'Bei null Grad. Da schaut kein Prüfer rein.' },
    s: { ...VERSTECK, art: 'q-kiste', name: 'Bettkasten vom Sofa', done: 'Im Bettkasten!', say: 'Unter die Kissen von 1994.' },
    w: { ...VERSTECK, art: `${A}q-waeschekorb`, name: 'Wäschekorb', done: 'Im Wäschekorb!', say: 'Zwischen die Socken. Da fasst freiwillig keiner rein.' },
    u: { ...VERSTECK, art: 'q-schublade', name: 'Schublade unter Hildegards Bett', done: 'Unter dem Bett!', say: 'Neben die Weihnachtsgeschenke für 2029.' },
    t: { ...VERSTECK, art: `${A}q-truhe`, name: 'Tiefkühltruhe', done: 'In der Truhe!', say: 'Unter die Kürbissuppe von 2021. Eingefrorene Gewinne.' },
    c: { ...VERSTECK, art: 'q-ps3', name: 'Michas PS3-Stapel', done: 'Zwischen den PS3!', say: 'Zwischen zwölf PS3. Da findet nicht mal Micha was.' },
    // Ablenkung und Fundstücke (zählen nicht zum Ziel)
    m: { art: 'q-kaffee', name: 'Kaffeemaschine', ms: 2000, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r: 18, text: 'BRRRRT! KAFFEE!' }, done: 'Läuft durch.', say: 'Mit Butter. Dann kommt er von allein.' },
    r: { art: `${A}q-rechner`, name: 'Stefans Aktentasche', ms: 2000, quiet: true, done: 'Reingeschaut.', say: 'Ein Ersatz-Taschenrechner, ein Marx, null Zeugnisse.' },
    e: { art: 'q-zettel', name: 'Christians Steuer-Notiz', ms: 2000, quiet: true, done: 'Gelesen.', say: '„Gewinne: plus 70 Prozent. Belege: im Kopf.“' },
  },
  layouts: [{
    id: 'haus', name: 'Hildegards Haus', gate: [3, 25], outdoor: HOF,
    map: haus().room(2, 26, 4, 28, 'P')
      .put('o', [41, 1], [46, 5], [26, 1], [35, 16])
      .put('b', [7, 1]).put('s', [33, 8]).put('w', [17, 21]).put('u', [1, 18]).put('t', [46, 21]).put('c', [24, 16])
      .put('m', [1, 7]).put('r', [33, 10]).put('e', [38, 1])
      .rows(),
    variants: [{
      id: 'oben', name: 'Belegprüfung', desc: 'Stefan prüft oben: vom Arbeitszimmer durchs Wohnzimmer und Esszimmer in die Küche und durch den Flur zurück. Sofa und Backofen liegen an seinem Weg. Hildegard kocht ihm Kaffee, Ramona räumt in Christians altem Zimmer.',
      enemies: [
        { type: 'm10-stefan', at: [44, 6], dir: 180,
          patrol: [[44, 6, 2500, 180], [39, 4], [33, 7, 2500, 270], [26, 5], [19, 7, 2000, 0], [13, 3], [7, 2, 3000, 0], [5, 7], [5, 11], [23, 11, 2000, 0], [42, 11]] },
        { type: 'hildegard', at: [3, 5], dir: 0, look: [0, 270] },
        { type: 'ramona', at: [29, 19], dir: 270, look: [270, 180] },
      ],
    }, {
      id: 'unten', name: 'Betriebsprüfung', desc: 'Stefan prüft unten: Vorratsraum, Christians altes Zimmer, Abstellkammer, dann der Flur bis vor Hildegards Schlafzimmer. Truhe und PS3-Stapel liegen an seinem Weg. Hildegard deckt im Esszimmer den Kaffeetisch, Viktor sitzt schon da und diskutiert.',
      enemies: [
        { type: 'm10-stefan', at: [42, 11], dir: 180,
          patrol: [[42, 11, 2000, 180], [41, 16], [45, 20, 2500, 90], [38, 18], [33, 18, 2000, 180], [30, 16], [30, 11], [21, 11], [23, 16, 2500, 0], [21, 11], [6, 11, 2000, 90]] },
        { type: 'hildegard', at: [14, 2], dir: 0, look: [0, 90] },
        { type: 'viktor', at: [20, 7], dir: 180, look: [180, 270] },
      ],
    }],
  }],
};

// ---------- 4: HODL (Christian solo, quer durch Worringen; Viktor ist der Gegner) ----------
// Umgekehrte Flucht: Viktor (stalks) weiß immer, wo Christian ist, und läuft ihm nach. Mit der PS3 im Arm ist Christian etwas langsamer als er.
// PS3-Wallet aus dem Kellerfenster → im PC Sale ein Backup ziehen → Schließfach der Deutschen Bank. Die Gartentore der Gassen lassen sich
// schließen (closable): Tor zu, Viktor muss außen herum. Ist Christian gerade durch und Viktor dicht dran, steht das oben. Hat Viktor ihn
// festgequatscht, redet er danach noch PUSTE ms allein weiter; zurückgeworfen wird niemand.
const PUSTE = 9000;
const verfolger = st => st.enemies.find(e => e.opt.stalks);
const nahesTor = st => { const u = st.units[0], v = verfolger(st); return u.thing && !u.held && Math.hypot(v.x - u.x, v.y - u.y) < 14 ? st.doors.find(d => !d.closed && !d.opening && Math.hypot(d.x + 0.5 - u.x, d.y + 0.5 - u.y) < 3 && Math.hypot(v.x - d.x, v.y - d.y) > 2 && Math.hypot(u.x - v.x, u.y - v.y) > Math.hypot(d.x + 0.5 - v.x, d.y + 0.5 - v.y)) : null; };
const flucht = text => st => (nahesTor(st) ? 'Tor antippen: Viktor muss außen herum' : text);
const hodl = {
  ...BASIS, id: 'm10-hodl', name: 'HODL', place: 'Worringen', theme: 'm10-worringen', solo: 'christian', closable: true,
  objective: { type: 'regie', label: 'Die PS3-Wallet in Sicherheit bringen', art: 'q-ps3' },
  regie: fuehrung({
    schritte: [
      { ch: 'w', text: 'Wallet holen: Hildegards Kellerfenster' },
      { ch: 's', text: flucht('Backup ziehen: PC Sale, unten rechts') },
      { ch: 'b', text: flucht('Einschließen: Deutsche Bank, oben rechts') },
    ],
    mit: { schritt(st, dt, ev) { for (const q of ev) if (q.type === 'talk' && st.enemies[q.enemy].opt.stalks) { const e = st.enemies[q.enemy]; e.opt = { ...e.opt, start: st.time + q.ms + PUSTE }; } } },
  }),
  intro: 'Viktor hat ein Crash-Gerücht in die Welt gesetzt und glaubt es inzwischen selbst. Jetzt will er Christians Coins verkaufen, zu Christians eigenem Besten. Die liegen auf der PS3-Wallet in Hildegards Keller.',
  hint: 'Bring die Wallet zum PC Sale und dann in die Deutsche Bank, immer der Spur nach. Viktor läuft hinterher: Mach Gartentore hinter dir zu.',
  tipps: [
    { id: 'm10-viktor', wann: { hand: 'wallet' }, sagt: 'Viktor weiß immer, wo die Wallet ist, und ist etwas schneller. Wen er einholt, den quatscht er kurz fest.' },
    { id: 'm10-tor', wann: { wenn: st => { const u = st.units[0]; return st.doors.find(d => Math.hypot(d.x + 0.5 - u.x, d.y + 0.5 - u.y) < 5); } }, sagt: 'Ein Gartentor. Geh durch und tippe es an, dann ist es zu, und Viktor muss außen herum.' },
    { id: 'm10-puste', wann: { wenn: st => verfolger(st).state === 'talk' }, sagt: 'Nach jedem Gespräch redet Viktor noch ein paar Sekunden allein weiter. Das ist dein Vorsprung.' },
  ],
  texts: {
    success: 'Schließfach zu, Schlüssel in der Socke. Viktor steht vor der Deutschen Bank und erklärt dem Türsteher, dass Bitcoin auf null fällt. Der Kurs steigt um 70 Prozent. Christian hat nichts verkauft und sagt es jedem.',
    fail: 'Viktor hat die Wallet. Er sucht noch den Verkaufen-Knopf an der PS3.',
  },
  lines: {
    viktor: { talk: ['Bitcoin fällt auf null. Das Gerücht ist von mir, also stimmt es.', 'Verkaufen. Jetzt. Das muss man nicht ausdiskutieren. Doch, muss man.', 'Gib her, ich verkauf sie für dich. Zum Tiefstkurs, das ist am sichersten.', 'Ein Gerücht, das ich selbst glaube, ist eine Tatsache. Ungeschlagen logisch.'], calm: ['Lauf ruhig. Der Kurs läuft schneller. Nach unten.'] },
    hildegard: { talk: ['Junge, was rennst du denn so? Komm mal her!', 'Der Viktor sucht dich. Ich hab ihm gesagt, wo du bist.', 'Nimm die Jacke zu, es ist Oktober!'] },
    ramona: { talk: ['Crash? Dann ist ja alles reduziert! Was kostet die PS3?', 'Alles muss raus! Deine Coins auch?', 'Ich nehm sie für fünf Euro. Feierabend-Preis.'] },
    stefan: { talk: ['Spekulationsgewinne gehören vergesellschaftet. Bleib mal stehen.', 'Das ist eine Mahnwache gegen Kursgewinne. Unterschreib hier.', 'Wenn der Kurs fällt, ist das Umverteilung von unten nach weg.'] },
    micha: { talk: ['Ist das meine PS3? Zeig mal die Seriennummer.', 'Ich steh hier seit fünf Uhr. Hinten anstellen.', 'Backup? Ich hab alles auf Rohlingen. Irgendwo.'] },
  },
  things: { wallet: { art: 'q-ps3', label: 'PS3-Wallet', slow: 0.9 }, backup: { art: 'q-ps3', label: 'Wallet mit Backup', slow: 0.9 } },
  legend: {
    w: { art: 'q-ps3', name: 'PS3-Wallet im Kellerfenster', ms: 2500, quiet: true, gives: 'wallet', n: 1, done: 'Die PS3 ist raus.', say: 'Da liegt alles drauf. Seit 2013, ohne ein einziges Update.' },
    s: { art: 'q-brenner', name: 'PC Sale: Backup ziehen', ms: 2500, quiet: true, needs: 'wallet', gives: 'backup', goal: true, done: 'Backup gezogen!', say: 'Auf einen Rohling gebrannt. Selbstgebrannt hält am längsten.' },
    b: { art: 'q-vault', name: 'Schließfach der Deutschen Bank', ms: 2500, quiet: true, needs: 'backup', goal: true, done: 'Eingeschlossen!', say: 'Schließfach 70. Deutsche Bank ist kein Geringverdiener.' },
    // Fundstücke (zählen nicht zum Ziel)
    a: { art: 'q-aushang', name: 'Viktors Aushang', ms: 2000, quiet: true, done: 'Gelesen.', say: '„BITCOIN FÄLLT AUF NULL. Quelle: ich.“ Darunter hat einer „Geh duschen“ geschrieben.' },
    g: { art: 'q-postfach', name: 'Geldautomat', ms: 2000, quiet: true, done: 'Außer Betrieb.', say: '„Vorübergehend außer Betrieb.“ Seit 2019. Hier ist nichts vorübergehend.' },
  },
  layouts: [{
    id: 'worringen', name: 'Worringen', gate: [2, 4],
    map: worringen().room(1, 5, 3, 7, 'P').put('w', [8, 23]).put('s', [40, 35]).put('b', [54, 4]).put('a', [22, 11]).put('g', [50, 11]).rows(),
    variants: [{
      id: 'geruecht', name: 'Crash-Gerücht', desc: 'Viktor startet an der Ecke hinter Hildegards Haus. Hildegard fegt Laub auf der Hauptstraße, Ramona hat ihren Stand vor dem PC Sale aufgebaut, Stefan hält an der Kreuzung eine Mahnwache, und Micha steht für den Sale an.',
      enemies: [
        { type: 'viktor', at: [17, 15], dir: 90, stalks: true, start: 12_000 },
        { type: 'hildegard', at: [20, 25], dir: 180, patrol: [[20, 25, 3000, 180], [29, 25, 3000, 0]] },
        { type: 'ramona', at: [47, 20], dir: 90, look: [90, 270, 180] },
        { type: 'stefan', at: [31, 13], dir: 0, look: [0, 90] },
        { type: 'micha', at: [44, 37], dir: 180, look: [180, 270] },
      ],
    }, {
      id: 'vonvorn', name: 'Viktor kommt von vorn', desc: 'Viktor wartet schon am PC Sale und kommt Christian entgegen: Der direkte Weg führt an ihm vorbei. Hildegard steht vor ihrem Haus, Ramona läuft die Querstraße ab, Stefan hält seine Mahnwache vor der Deutschen Bank.',
      enemies: [
        { type: 'viktor', at: [47, 25], dir: 180, stalks: true, start: 12_000 },
        { type: 'hildegard', at: [10, 25], dir: 0, look: [0, 270] },
        { type: 'ramona', at: [31, 16], dir: 90, patrol: [[31, 16, 2500, 90], [31, 22, 2500, 270]] },
        { type: 'stefan', at: [47, 5], dir: 180, look: [180, 90] },
        { type: 'micha', at: [33, 37], dir: 0, look: [0, 180] },
      ],
    }],
  }],
};

export const UPTOBER = [kursalarm, seed, steuer, hodl];
