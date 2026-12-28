// Ibiza-Welt: der Wind (js/ibiza/wind.js, bild/luft.js). Gleicher Tag = gleicher Wind; er bewegt, was hängt, und trägt nichts weg.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { windVon, windTag, windBericht, setzeWind } from '../../js/ibiza/wind.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { clean } from '../../js/ibiza/liegen/index.js';
import luft from '../../js/ibiza/bild/luft.js';
import chaos from '../../js/ibiza/bild/chaos.js';
import { ROT, GRUEN, GELB } from '../../js/ibiza/strand/strandleben.js';
import { testWelt, fakeG } from './hilfe.mjs';

const S = T => T.welt.stand, L = T => S(T).pakete.liegen, waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(x => re.test(x.text)); assert.ok(i >= 0, `${re} in ${T.welt.blatt.wahl.map(x => x.text)}`); return T.welt.waehle(i); };
const windig = (art, r, fn) => { setzeWind({ art, r }); try { fn(); } finally { setzeWind(null); } };
const KEY = 'pool-palace:liege:100';
function lege(zeit = '09:00', x = {}) { // eigenes Handtuch am Palace-Pool, die Gruppe steht daneben
  const p = K.stellen('pool-palace', 'liege')[100], T = testWelt(x); T.view('out', p[0], p[1] + 1); T.welt.stelle({ zeit, tag: 'mi' }); T.vor(1);
  S(T).plaetze[KEY] = T.welt.lage.ms + 600 * K.MIN_MS; L(T).lg[KEY] = T.welt.lage.ms; return T;
}

test('Der Wind steht mit dem Tag fest, frischt mittags auf, ist an den meisten Tagen harmlos, und der Sandsturm ist die Spitze seines Tages', () => {
  const n = [0, 0, 0, 0], E = K.REG.ereignisse.get('weltlauf-sandsturm'), P = K.REG.ereignisse.get('chaos-sturm'); let sand = 0; // P: der angesagte Sturm im Wochenplan zählt nicht als Wetter
  for (let t = 0; t < 2100; t++) {
    const V = windTag(t), z = ereignisZeiten(E, t)[0]; if (!ereignisZeiten(P, t).length) n[V.st]++;
    assert.deepEqual(windVon(t, 700), windVon(t, 700)); assert.ok(windVon(t, 335).st < 2 && windVon(t, 1465).st < 2, `${t}: nachts Ruhe`);
    if (z) { sand++; assert.ok(windVon(t, z.von + 5).st === 3 && V.st === 3 && windVon(t, z.von - 5).st >= 2, `${t}: Sandsturm an einem windigen Tag`); }
  }
  assert.ok(sand > 50 && n[0] > 150 && n[0] + n[1] > 800 && n[2] > 200 && n[3] > 100, n.join());
  assert.ok(n[3] < 210 && n[2] < 360, `Sommerurlaub: ${n}`); const T = Array.from({ length: 1500 }, (_, t) => windTag(t)).filter(V => V.sturm); assert.ok(T.every(V => V.ab <= V.sturm[0] && V.sturm[1] - V.sturm[0] < 360), 'Sturm dauert ein paar Stunden und kommt nie ohne Vorwarnung');
  const s = Array.from({ length: 1500 }, (_, t) => t).find(t => windTag(t).sturm && !ereignisZeiten(E, t)[0] && !ereignisZeiten(P, t)[0]), sagt = min => windBericht({ tag: s, min, wetter: { schoen: true } });
  assert.match(sagt(420), /ab etwa .* gegen 1\d:\d\d Sturm\. Boote bleiben dann an Land/); assert.match(sagt(870), /noch bis etwa .* gerade Sturm/); assert.doesNotMatch(sagt(1100), /Sturm/); assert.equal(sagt(1300), 'Der Wind hat sich gelegt.');
});
test('Flagge: genau eine, nach dem Wind', () => {
  for (const [art, soll] of [[0, 'gruen'], [1, 'gruen'], [2, 'gelb'], [3, 'rot']]) windig(art, 0, () => { const T = testWelt({}); T.view('out', 128, 184); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); const k = T.welt.kontext(); assert.equal(Object.entries({ gruen: GRUEN, gelb: GELB, rot: ROT }).filter(([, w]) => K.gilt(w, k)).map(([f]) => f).join(), soll); });
});
test('Bei Sturm bleibt alles, wo es ist: Handtücher auf den Liegen, der Hut auf dem Kopf (auch im Boot), die Wäsche auf der Leine, das Handtuch am Balkon', () => {
  windig(3, 0, () => {
    const T = lege('12:30'), s = S(T), h = K.hat(s, 'handtuch'); K.gib(s, 'zimmer-strohhut', 1); K.trage(s, 'zimmer-strohhut'); s.pakete.zimmer.stoff = { 'zimmer-hose': { n: 90, o: 'leine' } }; s.flags['zimmer-tuch-balkon'] = true;
    T.welt.tun({ wirkung: { loese: { 'chaos-sturm': 90 } } }); T.vor(1); assert.equal(T.welt.lage.wind.st, 3);
    const k = T.welt.kontext(), fremd = () => K.stellen('pool-palace', 'liege').filter((_, i) => k.besetzt('pool-palace', 'liege', i)?.nurDing).length; assert.ok(fremd() > 0, 'fremde Handtücher liegen da');
    for (let i = 0; i < 240; i++) T.vor(1);
    assert.ok(s.plaetze[KEY] && K.hat(s, 'handtuch') === h, 'eigenes Handtuch'); assert.deepEqual(Object.keys(s.einmal).filter(x => x.startsWith('ab:')), [], 'fremde Handtücher');
    assert.equal(s.an.kopf, 'zimmer-strohhut'); assert.equal(s.pakete.zimmer.stoff['zimmer-hose'].o, 'leine'); assert.ok(s.flags['zimmer-tuch-balkon']);
    T.view('out', 99, 190); T.welt.stelle({ zeit: '13:30' }); s.in = 'strand-kajak'; for (let i = 0; i < 30; i++) T.vor(1); assert.equal(s.an.kopf, 'zimmer-strohhut', 'im Boot');
  });
});
test('Krämers Klammer: Geklammertes lassen die Engländer auf der Liege und aus dem Becken; ist die Liege weg, steckt sie wieder in der Tasche', () => {
  const allein = (mit, rache) => { const T = lege(rache ? '09:00' : '10:30', { rng: () => 0.001 }); if (mit) L(T).kl = [KEY]; if (rache) S(T).flags['liegen-rache'] = 'englaender'; T.view('spa', 6, 20); for (let i = 0; i < 40; i++) T.vor(1); return S(T); };
  for (const [mit, rache] of [[false, false], [true, false], [false, true], [true, true]]) { const s = allein(mit, rache); assert.equal(!!s.plaetze[KEY], mit, `Klammer ${mit}, Rache ${rache}`); if (!mit) assert.equal(s.zaehler[rache ? 'liegen-rache' : 'liegen-geschnappt'], 1); }
  const T = lege(); T.welt.stelle({ gib: { 'familie-klammer': 1 } }); T.welt.punkt('liegen-m-liege-pool-palace#100'); waehle(T, /Krämers Klammer/); assert.ok(!S(T).tasche['familie-klammer'] && L(T).kl.includes(KEY)); T.welt.zu();
  T.welt.punkt('liegen-m-liege-pool-palace#100'); assert.match(T.welt.blatt.text, /Geklammert/); assert.ok(!T.welt.blatt.wahl.some(o => /Krämers Klammer/.test(o.text))); assert.deepEqual(clean(structuredClone(L(T))), L(T)); waehle(T, /einpacken/); T.vor(1); assert.ok(S(T).tasche['familie-klammer'] === 1 && !L(T).kl.length, 'wieder eingesteckt');
});
test('Alte Stände: Was der Wind noch hatte, ist wieder da (Handtücher, Klammer, Schirm, Hüte, Wäsche), und nichts davon bleibt im Stand', () => {
  const alt = { tasche: { handtuch: 1 }, flags: { 'zimmer-tuch-unten': 1 }, pakete: {
    liegen: { wi: { t: 5, m: 700, mit: { [KEY]: 'klammer', 'pool-palace:liege:3': 'schuhe' }, weg: [[3, '', KEY, 'Dein Handtuch'], [4, 'gaeste-englaender', 'x', 'Handtuch mit Löwe']] }, sr: { s12: ['fort', 9e15, KEY] } },
    chaos: { hut: [{ ding: 'zimmer-strohhut', i: 3 }] }, zimmer: { stoff: { 'zimmer-hose': { o: 'beet', n: 50, s: 60 } } }, entdecken: { weg: { 'zimmer-kappe': { tag: 3, wo: 'strand' } } } } };
  const neu = K.cleanStand(alt), l = neu.pakete.liegen; assert.ok(!('wi' in l) && l.tw === 1 && l.kl[0] === KEY && !Object.keys(l.sr).length); assert.deepEqual(clean(structuredClone(l)), l); assert.equal(neu.pakete.zimmer.stoff['zimmer-hose'].o, 'leine'); assert.equal(neu.pakete.entdecken.weg['zimmer-kappe'].wo, 'bar');
  const T = testWelt({}); T.view('out', 55, 105); T.welt.takt(16); const s = S(T); for (const x of ['tasche', 'flags', 'pakete']) s[x] = neu[x]; T.vor(1);
  assert.deepEqual([K.hat(s, 'handtuch'), K.hat(s, 'zimmer-strohhut'), K.hat(s, 'familie-klammer')], [3, 1, 1]); assert.ok(!('tw' in L(T)) && !L(T).kl.length && !('hut' in s.pakete.chaos) && !s.flags['zimmer-tuch-unten']);
});
test('Mittagshitze gibt es bei Wind nicht, die Sonne brennt trotzdem', () => {
  const lauf = art => { let r; windig(art, 0, () => { const T = testWelt({}); T.view('out', 86, 111); T.welt.stelle({ zeit: '13:00', tag: 'mi' }); T.vor(1); const s0 = S(T).werte.sonne; T.vor(30); r = [K.aktivVon(S(T)).includes('weltlauf-mittagshitze'), S(T).werte.sonne - s0]; }); return r; };
  const [still, sonne] = lauf(0), [wind, brand] = lauf(2); assert.ok(still && !wind && sonne > 0 && brand > 0, JSON.stringify([still, sonne, wind, brand]));
});
test('Im Bild fliegt bei Sturm nichts: über Rasen und Wegen kein Blatt, im angesagten Sturm kein Stuhl', () => {
  windig(3, 0, () => {
    const T = testWelt({}); T.view('out', 128, 98); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.welt.tun({ wirkung: { loese: { 'chaos-sturm': 60 } } }); T.vor(1);
    let n = 0; const g = { fillRect() { n++; }, set fillStyle(v) {}, set globalAlpha(v) {} }, c = { L: T.welt.lage, echt: 9e6, view: { x0: 120, y0: 88, x1: 136, y1: 104 }, TILE: 32, US: 1.7, karte: 'out', s: S(T), W: T.welt.figuren, kx: () => T.welt.kontext() };
    for (let i = 0; i < 60; i++) { luft.figuren(g, { ...c, t: i * 200 }); chaos.kronen(g, { ...c, t: i * 200, echt: c.echt + i * 200 }); } assert.equal(n, 0);
  });
});
test('Bildschicht: wirft nie, wenige Rechtecke, wenig Zeit', () => {
  const T = testWelt({}); T.view('out', 110, 186); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.vor(1);
  for (const art of [0, 1, 2, 3]) windig(art, art, () => {
    T.welt.takt(16); let n = 0; const g = { fillRect() { n++; }, set fillStyle(v) {}, set globalAlpha(v) {} }, c = { L: T.welt.lage, echt: 1e6 * (art + 1), view: { x0: 96, y0: 172, x1: 118, y1: 200 }, TILE: 32, US: 1.7, s: S(T), W: T.welt.figuren, kx: () => T.welt.kontext() };
    luft.boden(g, { ...c, t: 0 }); luft.figuren(g, { ...c, t: 0 }); n = 0; const a = performance.now(); for (let i = 0; i < 300; i++) { const d = { ...c, t: i * 16 }; luft.boden(g, d); luft.figuren(g, d); }
    const ms = (performance.now() - a) / 300; console.log(`# luft Stufe ${art}: ${ms.toFixed(3)} ms, ${Math.round(n / 300)} Rechtecke je Bild`); assert.ok(ms < 2 && n / 300 < 700, `${ms} ms, ${n / 300}`);
  });
  luft.figuren(fakeG(), { L: T.welt.lage, W: null, t: 0, echt: 0, view: { x0: 0, y0: 0, x1: 20, y1: 20 }, TILE: 32 });
});
