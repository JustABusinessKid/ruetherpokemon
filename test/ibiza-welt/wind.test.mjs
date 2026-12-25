// Ibiza-Welt: Wind mit Folgen (js/ibiza/wind.js, liegen/weht.js, bild/luft.js). Gleicher Tag = gleicher Wind, Verlust nur nach Vorwarnung, die Klammer hält immer.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { windVon, windTag, windBericht, geweht, setzeWind } from '../../js/ibiza/wind.js';
import { ereignisZeiten } from '../../js/ibiza/uhr.js';
import { LAND, lande } from '../../js/ibiza/liegen/weht.js';
import { clean } from '../../js/ibiza/liegen/index.js';
import luft from '../../js/ibiza/bild/luft.js';
import { ROT, GRUEN, GELB } from '../../js/ibiza/strand/strandleben.js';
import { testWelt, fakeG } from './hilfe.mjs';

const S = T => T.welt.stand, Wi = T => S(T).pakete.liegen.wi, waehle = (T, re) => { const o = T.welt.blatt.wahl.find(x => re.test(x.text)); assert.ok(o, `${re} in ${T.welt.blatt.wahl.map(x => x.text)}`); return T.welt.waehle(o.i); };
const windig = (art, r, fn) => { setzeWind({ art, r }); try { fn(); } finally { setzeWind(null); } };
const KEY = 'pool-palace:liege:100';
function lege(zeit = '09:00') { // eigenes Handtuch am Palace-Pool, die Gruppe steht daneben
  const p = K.stellen('pool-palace', 'liege')[100], T = testWelt({}); T.view('out', p[0], p[1] + 1); T.welt.stelle({ zeit, tag: 'mi' }); T.vor(1);
  S(T).plaetze[KEY] = T.welt.lage.ms + 240 * K.MIN_MS; S(T).pakete.liegen.lg[KEY] = T.welt.lage.ms; return T;
}

test('Der Wind steht mit dem Tag fest, frischt mittags auf, ist an den meisten Tagen harmlos, und der Sandsturm ist die Spitze seines Tages', () => {
  const n = [0, 0, 0, 0], E = K.REG.ereignisse.get('weltlauf-sandsturm'), P = K.REG.ereignisse.get('chaos-sturm'); let sand = 0; // P: der angesagte Sturm im Wochenplan zählt nicht als Wetter
  for (let t = 0; t < 2100; t++) {
    const V = windTag(t), z = ereignisZeiten(E, t)[0]; if (!ereignisZeiten(P, t).length) n[V.st]++;
    assert.deepEqual(windVon(t, 700), windVon(t, 700)); assert.ok(windVon(t, 335).st < 2 && windVon(t, 1465).st < 2, `${t}: nachts Ruhe`);
    for (const b of V.boeen) assert.ok(b.min >= V.ab + 30 && b.st >= 2, `${t}: Bö erst, wenn die Flagge eine halbe Stunde hängt`);
    if (z) { sand++; assert.ok(windVon(t, z.von + 5).st === 3 && V.st === 3 && windVon(t, z.von - 5).st >= 2, `${t}: Sandsturm an einem windigen Tag`); }
  }
  assert.ok(sand > 50 && n[0] > 150 && n[0] + n[1] > 800 && n[2] > 200 && n[3] > 100, n.join());
  assert.ok(n[3] < 210 && n[2] < 360, `Sommerurlaub: ${n}`); const T = Array.from({ length: 1500 }, (_, t) => windTag(t)).filter(V => V.sturm); assert.ok(T.every(V => V.ab <= V.sturm[0] && V.sturm[1] - V.sturm[0] < 360), 'Sturm dauert ein paar Stunden und kommt nie ohne Vorwarnung');
  const s = Array.from({ length: 1500 }, (_, t) => t).find(t => windTag(t).sturm && !ereignisZeiten(E, t)[0] && !ereignisZeiten(P, t)[0]), sagt = min => windBericht({ tag: s, min, wetter: { schoen: true } });
  assert.match(sagt(420), /ab etwa .* gegen 1\d:\d\d Sturm/); assert.match(sagt(870), /noch bis etwa .* gerade Sturm/); assert.doesNotMatch(sagt(1100), /Sturm/); assert.equal(sagt(1300), 'Der Wind hat sich gelegt.');
});
test('Flagge: genau eine, nach dem Wind', () => {
  for (const [art, soll] of [[0, 'gruen'], [1, 'gruen'], [2, 'gelb'], [3, 'rot']]) windig(art, 0, () => { const T = testWelt({}); T.view('out', 128, 184); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); const k = T.welt.kontext(); assert.equal(Object.entries({ gruen: GRUEN, gelb: GELB, rot: ROT }).filter(([, w]) => K.gilt(w, k)).map(([f]) => f).join(), soll); });
});
test('Landeplätze sind zu Fuß erreichbar und liegen windabwärts', () => {
  const T = testWelt({}); T.view('out', 55, 105); T.welt.takt(16); const G = T.welt.figuren.N.G.out;
  for (const [x, y] of LAND) assert.ok(G.frei(x, y), `${x},${y}`);
  let gut = 0, alle = 0; for (const s of K.stellen('pool-palace', 'liege')) for (let r = 0; r < 8; r++) { const w = r * Math.PI / 4, [x, y] = LAND[lande(s, { x: Math.cos(w), y: Math.sin(w) })]; alle++; if ((x - s[0]) * Math.cos(w) + (y - s[1]) * Math.sin(w) > 0) gut++; }
  assert.equal(gut, alle);
});
test('Loses Handtuch: Warnung, dann weg, Fundstelle windabwärts, aufheben; Klammer hält, Schuhe nur bis zum Sturm', () => {
  windig(3, 0, () => {
    const T = lege(); T.vor(1);
    assert.equal(Wi(T).mit[KEY], 'lose'); assert.ok(T.e.gesagt.some(x => /liegt lose/.test(x)), 'gewarnt');
    const b = geweht(KEY, T.welt.lage.tag, T.welt.lage.min + 15, 780); assert.ok(b, 'an einem Sturmtag trifft es irgendwann');
    for (let i = 0; i < 400 && S(T).plaetze[KEY]; i++) { if (T.welt.lage.min >= b.min + 2) break; S(T).plaetze[KEY] = Math.max(S(T).plaetze[KEY], T.welt.lage.ms + 200 * K.MIN_MS); T.vor(1); }
    assert.ok(!S(T).plaetze[KEY] && Math.abs(T.welt.lage.min - b.min) <= 2 && S(T).zaehler['liegen-weggeweht'] === 1, `weg um ${b.min}, jetzt ${T.welt.lage.min}`);
    assert.deepEqual(clean(structuredClone(S(T).pakete.liegen)), S(T).pakete.liegen);
    const [i] = Wi(T).weg.find(q => !q[1]), [x, y] = LAND[i], h = S(T).tasche.handtuch || 0; T.view('out', x, y + 1); T.welt.takt(1100); T.welt.punkt(`liegen-weht-meins-${i}`); waehle(T, /Aufheben/); assert.ok(S(T).tasche.handtuch === h + 1 && Wi(T).weg.every(q => q[1]));
  });
  for (const [mit, art, haelt] of [['klammer', 3, true], ['schuhe', 2, true], ['schuhe', 3, false]]) windig(art, 2, () => {
    const T = lege(); S(T).pakete.liegen.wi.mit[KEY] = mit;
    for (let i = 0; i < 480 && S(T).plaetze[KEY]; i++) { S(T).plaetze[KEY] = T.welt.lage.ms + 100 * K.MIN_MS; S(T).pakete.liegen.lg[KEY] = T.welt.lage.ms; T.vor(1); }
    assert.equal(!!S(T).plaetze[KEY], haelt, `${mit} bei ${art}`);
    if (mit === 'klammer') { delete S(T).plaetze[KEY]; T.vor(1); assert.equal(S(T).tasche['familie-klammer'], 1, 'Klammer wieder eingesteckt'); }
  });
});
test('Fremde Handtücher wehen auch weg, Krämers nie; zurückbringen bringt Ansehen, behalten kann auffallen', () => {
  windig(3, 0, () => {
    const p = K.stellen('pool-palace', 'liege')[100], T = testWelt({}); T.view('out', p[0], p[1] + 1); T.welt.stelle({ zeit: '10:00', tag: 'mi' }); T.vor(1);
    for (let i = 0; i < 24 && !Wi(T).weg.length; i++) T.vor(20);
    const x = Wi(T).weg[0]; assert.ok(x && x[1] && !/familie-(maita|joerg|jana|finn)/.test(x[1]), JSON.stringify(Wi(T).weg)); assert.equal(S(T).einmal[`ab:${x[2]}`], T.welt.lage.tag);
    const ruf = S(T).ruf.englaender || 0; T.view('out', LAND[x[0]][0], LAND[x[0]][1] + 1); T.welt.takt(1100); T.welt.punkt(`liegen-weht-fremd-${x[0]}`); waehle(T, /Zurückbringen/);
    assert.ok(S(T).einmal[`ab:${x[2]}`] !== T.welt.lage.tag && S(T).merk[x[1]].gerettet === 1); if (/englaender/.test(x[1])) assert.ok(S(T).ruf.englaender > ruf);
  });
});
test('Auf dem Wasser fliegt jedem sein eigener Hut davon, im Golfwagen keinem', () => {
  const lauf = fzg => { let r; windig(3, 0, () => { const T = testWelt({ team: ['christian', 'viktor'] }); T.view('out', 99, 190); T.welt.stelle({ zeit: '14:00', tag: 'mi' }); T.vor(1); const s = S(T); s.tasche['zimmer-strohhut'] = 1; K.als(s, 'viktor', () => K.trage(s, 'zimmer-strohhut')); s.in = fzg; const k = T.welt.kontext(), on = K.REG.pakete.get('entdecken').on; for (let i = 0; i < 90; i++) on.minute({ ...k, l: { ...k.l, min: 780 + i } }); r = [s.tasche['zimmer-strohhut'] || 0, K.leibVon(s, 'viktor').an.kopf]; }); return r; };
  assert.deepEqual(lauf('strand-luftmatratze'), [0, undefined], 'Viktors Hut, obwohl Christian steuert'); assert.deepEqual(lauf('ankunft-caddy'), [1, 'zimmer-strohhut']);
});
test('Mittagshitze gibt es bei Wind nicht, die Sonne brennt trotzdem', () => {
  const lauf = art => { let r; windig(art, 0, () => { const T = testWelt({}); T.view('out', 86, 111); T.welt.stelle({ zeit: '13:00', tag: 'mi' }); T.vor(1); const s0 = S(T).werte.sonne; T.vor(30); r = [K.aktivVon(S(T)).includes('weltlauf-mittagshitze'), S(T).werte.sonne - s0]; }); return r; };
  const [still, sonne] = lauf(0), [wind, brand] = lauf(2); assert.ok(still && !wind && sonne > 0 && brand > 0, JSON.stringify([still, sonne, wind, brand]));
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
