// Ibiza-Welt: was die Prüfung der ganzen Welt gefunden hat (Durchgang nach der Zusammenführung). Je Fehler ein Test an der Ursache.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, fakeG, KARTEN } from './hilfe.mjs';
import { createWelt } from '../../js/ibiza/welt.js';

test('Gespräch: Auch in einer Liste darf eine Zeile eine Funktion sein (Christian rechnet freitags im Nassau um)', () => {
  const T = testWelt({}); T.view('nassau', 10, 10); T.welt.stelle({ zeit: '11:15', tag: 'fr' });
  for (let i = 0; i < 6; i++) { T.welt.zu(); const b = T.welt.sprich('familie-christian'); assert.equal(typeof b.text, 'string'); assert.match(b.text, /Sats/); assert.doesNotMatch(b.text, /=>/); }
});
test('Gespräch: Wer eine gesperrte Option sieht, liest auch, warum', () => {
  const T = testWelt({ sats: 5000 }); T.view('xtra-time', 10, 10); T.welt.stelle({ zeit: '13:00', tag: 'mo', flag: { 'familie-anlage': 1 } });
  const o = T.welt.sprich('familie-christian').wahl.find(q => q.text === '500 Sats anlegen');
  assert.ok(o.aus && o.grund, JSON.stringify(o));
});
test('Runden: Kollegen einer Gruppe verteilen sich auf die Stationen', () => {
  const T = testWelt({}); T.view('out', 60, 60); T.welt.stelle({ zeit: '13:20', tag: 'fr' });
  const orte = new Set(T.welt.figuren.figs.filter(f => f.def.id === 'gaeste-kellner').map(f => F.stand(T.welt.figuren, f, T.welt.lage)?.e?.ort));
  assert.ok(orte.size >= 3, [...orte].join());
});
test('Sprechblasen: Reden zwei zugleich, liegen die Blasen übereinander statt aufeinander, und Namen darunter weichen', () => {
  const T = testWelt({}), v = T.view('out', 46.5, 117.5, 3), rects = []; T.welt.stelle({ zeit: '13:30', tag: 'fr' });
  v.decke = (x0, y0, x1, y1) => rects.push([x0, y0, x1, y1]);
  const G = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 160 }) : k in t ? t[k] : () => {}), set: (t, k, w) => { t[k] = w; return true; } }), B = { x0: 36, y0: 107, x1: 57, y1: 128 };
  v.ebene.male('figuren', G, B, 0);
  const da = F.sichtbar(T.welt.figuren, T.welt.lage, 'out', B, { n: 1 }).slice(0, 2);
  T.welt.blasen.push(...da.map(o => ({ fig: o.fig, text: 'Der Cocktail kostet hier nichts.', ab: 0, bis: 1e9 }))); da[1].p.x = da[0].p.x;
  v.ebene.male('ganz-oben', G, B, 0);
  assert.ok(rects.length >= 2);
  for (const a of rects) for (const b of rects) if (a !== b) assert.ok(a[0] >= b[2] || a[2] <= b[0] || a[1] >= b[3] || a[3] <= b[1], JSON.stringify([a, b]));
  assert.ok(K.REG && fakeG());
});
test('Spielstand: Geht das Spiel beim Laden der nächsten Karte zu, geht es dort weiter, und hinter jeder Tür ist sofort gespeichert', () => {
  const T = testWelt({}), v = T.view('out', 60, 60);
  T.welt.versetze('la-sal'); v.ebene.verlaesst();
  assert.equal(T.welt.stand.ort.karte, 'la-sal', 'das Verlassen überschreibt das Ziel nicht');
  T.view('la-sal', 22, 28); assert.equal(T.welt.stand.ort.karte, 'la-sal');
  T.view('gym', 6, 6); assert.deepEqual([T.welt.stand.ort.karte, T.welt.stand.ort.x], ['gym', 6], 'durch eine Tür: gleich gespeichert');
});
test('Meldungen: Die Mittagshitze meldet sich nicht an jeder Tür neu', () => {
  const T = testWelt({}); let v = T.view('out', 150, 172); T.welt.stelle({ zeit: '13:30', tag: 'mo' }); T.vor(1); T.vor(1);
  assert.ok(T.welt.hud().zust.some(z => z.id === 'weltlauf-mittagshitze'));
  for (let i = 0; i < 3; i++) { v.ebene.verlaesst(); v = T.view('gym', 6, 6); T.vor(1); v.ebene.verlaesst(); v = T.view('out', 150, 172); T.vor(1); }
  assert.ok(T.e.gesagt.filter(t => /Mittagshitze/.test(t)).length <= 1, T.e.gesagt.filter(t => /Mittag/.test(t)).join('|'));
});
test('Schwimmen: Die Gruppe ist im Becken, nicht auf dem Randfeld, das halb Pflaster ist', () => {
  const T = testWelt({}), v = T.view('out', 42.5, 104.5, 3); T.welt.stelle({ zeit: '11:05', tag: 'mo' });
  T.welt.starteAkt('gaeste-kurs-wassergymnastik'); assert.equal(T.welt.pose?.art, 'schwimmt');
  const G = T.welt.figuren.N.G.out;
  for (const q of T.welt.pose.pl) for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) assert.ok(G.wasser(q.x + a, q.y + b), JSON.stringify(q));
  assert.equal(v.st.units.length, 3);
});
test('Durchsagen: Mit Ansicht kommen sie nacheinander und keine geht verloren; was weit weg passiert, hört man nicht', () => {
  const T = testWelt({}); T.view('wing-3000', 2, 19); T.welt.stelle({ zeit: '20:30', tag: 'sa' }); T.e.gesagt.length = 0;
  for (let i = 0; i < 110; i++) T.vor(1);
  assert.ok(!T.e.gesagt.some(t => /TOOOR|Er liegt/.test(t)), 'im Zimmer hört man kein Tor');
  // mit Oberfläche: drei Ansagen zugleich um 18:30
  const s = []; let t = Date.UTC(2027, 7, 3, 9, 0), stand = null; const still = new Proxy({}, { get: () => () => {} });
  const welt = createWelt({ stand: { get: () => stand, set: x => { stand = x; } }, persist() {}, orte: K.ORTE, karten: KARTEN, now: () => t, rng: () => 0.5, team: () => ['viktor'], sats: { get: () => 100, add() {}, take() {} }, versetze() {}, startMission() {}, ui: () => still });
  const u = { i: 0, id: 'viktor', x: 60, y: 60, down: false, path: [] }, v = { st: { mission: { id: 'ibiza-preview', unitScale: 1 }, units: [u], speedMult: 1, walk: new Set('.'), paths: new Map() }, TILE: 32, msg: x => s.push(x), sagt() {}, label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, geh() {} };
  welt.betritt(v.st, v); welt.stelle({ zeit: '18:29', tag: 'mi' });
  for (let i = 0; i < 40; i++) { t += 500; welt.takt(500); }
  s.length = 0; const wann = []; for (let i = 0; i < 60; i++) { const n = s.length; t += 500; welt.takt(500); if (s.length > n) wann.push(s.length - n); }
  assert.ok(wann.every(n => n === 1), 'höchstens eine Meldung je Schritt');
});
test('Gespräch: „Nichts, danke.“ steht unten, auch wenn andere Pakete etwas anhängen, und jede Option tut, was draufsteht', () => {
  const T = testWelt({ sats: 5000 }); T.view('personal', 6, 5); T.welt.stelle({ zeit: '11:00', tag: 'mi' });
  const w = T.welt.sprich('entdecken-ferrer').wahl; assert.match(w.at(-1).text, /^Nichts, danke/);
  const i = w.findIndex(o => /^Trinkgeld geben/.test(o.text)), n = T.e.sats; T.welt.waehle(i); assert.equal(T.e.sats, n - 100);
});
test('Liegen: Bei Flut kann man keine reservieren, danach wieder', () => {
  const T = testWelt({ wetter: 'flut' }); T.view('out', 51.5, 112.5); T.welt.stelle({ zeit: '12:00', gib: { handtuch: 3 } });
  const n = K.stellen('pool-palace', 'liege').length, frei = () => Array.from({ length: n }, (_, i) => i).find(i => !K.platzStand('liegen-liege', i, T.welt.kontext()).wer);
  const i = frei(); assert.equal(K.reserviere('liegen-liege', i, T.welt.kontext()).ok, false);
  T.welt.tun({ platz: ['liegen-liege', i] }); assert.equal(T.welt.blatt.frei, false); assert.match(T.welt.blatt.text, /Schwimmt/);
  T.welt.zu(); T.welt.stelle({ wetter: 'schoen' }); assert.ok(K.reserviere('liegen-liege', frei(), T.welt.kontext()).ok);
});
test('Liegen-Krieg: Über jeder der acht umkämpften Liegen steht ein Fähnchen, über den eigenen ein Haken', async () => {
  const { EVENT_BY_ID } = await import('../../js/quest/advent-missions.js'), { male } = EVENT_BY_ID['iw-liegenkrieg'].regie;
  const farben = [], g = { set fillStyle(c) { farben.push(c); }, fillRect() {} }, V = { g, TILE: 32, rt: 0, INK: 'tinte', TEAL: 'wir' };
  const objs = [...'eeefrssmn'].slice(0, 8).map((ch, i) => ({ kind: 'obj', ch, x: i, y: 0, count: i < 2 ? 1 : 0 }));
  male('oben', { objs, regie: {} }, V); assert.equal(farben.filter(c => c === 'wir').length, 2); assert.equal(farben.filter(c => c[0] === '#').length, 6);
});
test('Missionen: Das Briefing nennt die Karte ohne „Vorschau“, und wo etwas ausgeht, steht nicht „Keine Eile“', async () => {
  const { EVENT_BY_ID } = await import('../../js/quest/advent-missions.js');
  for (const s of K.REG.starts.values()) assert.doesNotMatch(EVENT_BY_ID[s.mission].layouts[0].name, /Vorschau/, s.id);
  for (const id of ['iw-buffet', 'iw-bier', 'iw-landunter', 'iw-rafting', 'iw-masterclass']) assert.ok(EVENT_BY_ID[id].timeMs == null && EVENT_BY_ID[id].ohneUhr, id);
});
test('Spielstand aus der Vorschau vor dem Hotelplan: lädt vollständig, ohne neue Ankunft, und besuchte Orte stehen auf dem Plan', () => {
  const T = testWelt({}); T.view('out', 60, 60); T.welt.stelle({ zeit: '13:20' }); const alt = JSON.parse(JSON.stringify(T.welt.stand));
  delete alt.kennt; delete alt.gesehen; Object.assign(alt, { ort: { karte: 'out', x: 60, y: 60 }, tasche: { dosenbier: 2 }, zaehler: { 'karte:gastro-bossa': 3, 'akt:zimmer-sauna': 1 } });
  const N = testWelt({}); N.e.save = alt; assert.equal(N.welt.anreise(), null); N.view('out', 60, 60);
  assert.equal(N.welt.stand.tasche.dosenbier, 2); N.welt.plan(); const da = N.welt.blatt.orte.map(o => o.ort);
  assert.ok(da.includes('bossa') && da.includes('spa'), da.join());
});
test('Zeichnen: Gewürfelte Figuren kommen aus dem Vorrat, bewegte, echte Gesichter und Schritte werden richtig unterschieden', () => {
  let neu = 0, kopien = 0; const ctx = () => new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
  globalThis.document = { createElement: () => { neu++; return { getContext: ctx }; } };
  try {
    const g = new Proxy({}, { get: (t, k) => (k === 'drawImage' ? () => { kopien++; } : k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } }), api = { img: () => null, faceFrame() {} };
    const fig = { seed: 5, def: { look: {} }, look: null }, p = (x = {}) => ({ haltung: 'steht', dx: 1, e: null, ...x });
    for (let i = 0; i < 20; i++) F.male(g, fig, p(), 10, 10, i * 17, api, 1);
    assert.deepEqual([neu, kopien], [1, 20], 'einmal gemalt, zwanzigmal kopiert');
    for (let i = 0; i < 40; i++) F.male(g, fig, p({ haltung: 'geht', geht: true }), 10, 10, i * 17, api, 1);
    assert.equal(neu, 3, 'zwei Schritte = zwei Bilder');
    const n = kopien; F.male(g, fig, p({ hops: true }), 10, 10, 0, api, 1); F.male(g, fig, p({ e: { als: { bewegt: 'tanzt' } } }), 10, 10, 0, api, 1); F.male(g, { seed: 1, def: { gesicht: 'viktor' }, look: null }, p(), 10, 10, 0, api, 1);
    assert.equal(kopien, n, 'Jubel, Tanz und echte Gesichter werden gemalt');
  } finally { delete globalThis.document; }
});
test('Hinlegen: Auch auf einer Liege, die über den Rand ihres Orts ragt, bleibt man liegen', () => {
  for (const [ort, i] of [['strand-ost', 1], ['pool-white-island', 0], ['garten-white-island', 0]]) {
    const T = testWelt({}), id = `liegen-liege-${ort}`, p = K.stellen(ort, 'liege')[i], [x0, y0, x1, y1] = K.ORTE[ort].rect; assert.ok(p[0] < x0 || p[1] < y0 || p[0] >= x1 + 1 || p[1] >= y1 + 1, `${ort} ${i} ragt über den Rand`);
    T.view('out', Math.floor(p[0]) + 0.5, Math.floor(p[1]) + 0.5, 3); T.welt.stelle({ zeit: '11:00', tag: 'sa', gib: { handtuch: 1 } }); assert.ok(K.reserviere(id, i, T.welt.kontext()).ok);
    T.welt.punkt(`liegen-m-liege-${ort}#${i}`); T.welt.waehle(T.welt.blatt.wahl.findIndex(o => /In die Sonne|In den Schatten/.test(o.text) && !o.aus)); // am Oststrand steht eine Palme darüber
    for (let q = 0; q < 6; q++) { T.e.t += 250; T.welt.takt(250); }
    assert.match(T.welt.akt?.id || '', /^liegen-(sonnen|schatten)$/, ort); assert.equal(T.welt.pose.art, 'liegt');
  }
});
