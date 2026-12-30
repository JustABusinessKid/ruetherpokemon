// Park-Paket „polar“: Eiswand (die Schicht führt den Kletterer) und Bildschichten ohne echte Ansicht
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG, KARTEN } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import wand, * as W from '../../js/park/polar/wand.js';
import bild, { koepfe, kalt, abdruecke } from '../../js/park/bild/polar.js';
import { ALBUM } from '../../js/park/polar/grund.js';

const H = 'park-polarhalle', hat = (T, id) => T.welt.stand.alben[ALBUM]?.[`polar-e-${id}`] != null;
const cVon = (T, v, karte, x) => ({ L: T.welt.lage, t: T.e.t % 1e6, echt: T.e.t, TILE: 32, US: 1, karte, s: T.welt.stand, hell: {}, u: v.u, v, W: T.welt.figuren, view: { x0: v.u.x - 7, y0: v.u.y - 12, x1: v.u.x + 7, y1: v.u.y + 12 }, kx: T.welt.kontext, effekt() {}, sag: s => T.e.gesagt.push(s), fertig() {}, ...x });
// Klettert, bis der Lauf vorbei ist; antwort(Nr. der Stelle) → Regex der Wahl
function klettere(route, rng, antwort) {
  const T = testWelt({ rng }); const v = T.view(H, 55, 56); T.welt.stelle({ zeit: '12:00' }); const k = T.welt.kontext(); W.los(k, route);
  const spur = [], blaetter = []; let n = 0;
  for (let i = 0; i < 6000 && W.lauf; i++) {
    const c = cVon(T, v, H, { fertig() {}, kx: () => { const q = T.welt.kontext(), w = q.auf; q.tue = w; return q; } });
    wand.takt(c, 33); T.e.t += 33; spur.push([v.u.x, v.u.y]);
    if (W.lauf?.art === 'haengt' && W.lauf.frag > 0) { const R = W.ROUTEN[route], [, id] = R.halte[W.lauf.halt], q = W.griffRede(id, W.lauf.wer).rede[0], o = q.wahl.find(w => antwort(n).test(w.text)); assert.ok(o, `Stelle ${id}`); blaetter.push(q.sagt); n++; const g = o.gut ? (rng() < 0.5 ? o.gut : o.schlecht) : o; typeof g.wirkung === 'function' ? g.wirkung(T.welt.kontext()) : K.wirke(g.wirkung, T.welt.kontext()); }
  }
  return { T, v, spur, blaetter };
}
test('Polar: Eiswand: jede Route führt über alle Stellen nach oben und über die Rutsche hinunter, immer im Kletterpark', () => {
  const m = KARTEN[H].layouts[0], raster = m.rows || m.map, frei = (x, y) => (raster ? raster[Math.floor(y)]?.[Math.floor(x)] : '.');
  for (const [r, stellen] of [['blau', 1], ['violett', 2], ['weiss', 3]]) {
    const { T, v, spur, blaetter } = klettere(r, () => 0.01, () => /Zügig/);
    assert.equal(W.lauf, null, `${r}: fertig`); assert.equal(blaetter.length, stellen, `${r}: Schlüsselstellen`); assert.ok(hat(T, `wand-${r}`), r); assert.ok(T.welt.stand.flags[`polar-route-${r}`]);
    assert.ok(spur.every(([x, y]) => x > 46 && x < 66 && y > 52 && y < 74), `${r} bleibt im Park`); for (let i = 1; i < spur.length; i++) assert.ok(Math.hypot(spur[i][0] - spur[i - 1][0], spur[i][1] - spur[i - 1][1]) < 1.2, `${r}: kein Sprung`);
    assert.ok(raster && !'#T'.includes(frei(v.u.x, v.u.y)), `${r}: endet auf begehbarem Boden (${v.u.x}, ${v.u.y}: ${frei(v.u.x, v.u.y)})`);
  }
  const { T } = klettere('weiss', () => 0.01, () => /prüfen/); assert.ok(hat(T, 'glocke'), 'oben hängt die Glocke');
});
test('Polar: Eiswand: abrutschen und abseilen bringen einen heil nach unten, die Kamera klettert mit', () => {
  for (const [rng, re] of [[() => 0.99, /Zügig/], [() => 0.01, /Abseilen/]]) {
    const { T, v } = klettere('blau', rng, () => re); assert.equal(W.lauf, null); assert.ok(!hat(T, 'wand-blau')); assert.ok(Math.hypot(v.u.x - W.ROUTEN.blau.w[0][0], v.u.y - W.ROUTEN.blau.w[0][1]) < 0.6, 'steht wieder unten');
  }
  assert.equal(wand.blick(H, 'christian'), null, 'ohne Lauf führt die Schicht keine Kamera');
  const T = testWelt(), v = T.view(H, 51, 70); T.welt.stelle({ zeit: '12:00' }); W.los(T.welt.kontext(), 'blau'); for (let i = 0; i < 40; i++) wand.takt(cVon(T, v, H), 50); const p = wand.blick(H, 'christian'); assert.ok(p && Math.abs(p.x - v.u.x) < 0.1); wand.geht(); assert.equal(W.lauf, null, 'Karte gewechselt: aus');
});
test('Polar: Eiswand: an jeder Stelle ein eigener Satz, für jeden ein eigener Gedanke; Steigeisen helfen, der Umhang stört', () => {
  const ids = Object.keys(W.STELLEN), alle = Object.values(W.STELLEN).flatMap(S => [S.sagt, ...S.zuegig, ...S.pruefen]); assert.equal(ids.length, 6); assert.equal(new Set(alle).size, 30);
  for (const wer of ['christian', 'hildegard', 'viktor', 'ramona', 'micha']) assert.equal(new Set(W.DENKT[wer]).size, 6, wer); assert.equal(new Set(ids.map(id => W.griffRede(id, 'christian').rede[0].sagt)).size, 6);
  const T = testWelt(); T.view(H, 55, 56); T.welt.stelle({ zeit: '12:00' }); const k = () => T.welt.kontext(), p = () => W.griffRede('weiss-1', 'christian').rede[0].wahl.slice(0, 2).map(o => K.chance(o.chance, k()));
  const ohne = p(); K.wirke({ gib: { 'polar-steigeisen': 1 } }, k()); const mit = p(); assert.ok(mit.every((q, i) => q > ohne[i] + 0.05), `${ohne} → ${mit}`); K.wirke({ gib: { 'polar-umhang': 1 }, trage: 'polar-umhang' }, k()); assert.ok(p().every((q, i) => q < mit[i] - 0.05));
});
test('Polar: vier Gäste klettern von 9 bis 20 Uhr, ihre Stelle folgt allein aus der Uhr', () => {
  assert.equal(W.kletterer({ min: 500, ms: 1 }).length, 0); const a = W.kletterer({ min: 720, ms: 123_456_789 }), b = W.kletterer({ min: 720, ms: 123_456_789 }); assert.equal(a.length, 4); assert.deepEqual(a, b);
});
test('Polar: Bildschichten zeichnen ohne Bilder und ohne DOM, bei Tag, Nacht und Stromausfall', () => {
  const N = Object.assign(() => {}, {}), g = fakeG();
  for (const zeit of ['12:00', '19:00', '23:40', '06:00']) for (const [karte, x, y] of [['park', 402, 210], ['park', 336, 287], ['park', 396, 238], [H, 71, 66], [H, 55, 60], [H, 77, 30], [H, 10, 30]]) for (const hell of [{}, { ohneStrom: true, sonne: [0.2, 0.2, 0.3], schatten: [0.1, 0.1, 0.2] }]) {
    const T = testWelt(), v = T.view(karte, x, y); T.welt.stelle({ zeit }); T.welt.stand.flags['polar-fuenfte-da'] = 1; const c = cVon(T, v, karte, { hell, fertig: N });
    for (const S of [bild, wand]) { S.takt?.(c, 16); S.boden?.(g, c); S.figuren?.(g, c); S.kronen?.(g, c); }
    for (const [lx, ly, r, f, s] of bild.licht(c)) assert.ok([lx, ly, r, s, ...f].every(Number.isFinite) && s >= 0 && s <= 1);
    const l = bild.hell({ sonne: [1, 1, 1], schatten: [0.9, 0.9, 0.9], dunkel: 0, ...hell }, T.welt.lage, karte, v); assert.ok([...l.sonne, ...l.schatten].every(n => n >= 0 && n <= 1)); if (karte === H && !hell.ohneStrom) assert.ok(l.sonne[0] < 0.6 && l.dunkel > 0.8, `immer dunkel, auch um ${zeit}`);
    bild.geht(); wand.geht();
  }
});
test('Polar: Atemwolken nur, wo es kalt genug ist: Dorf und Eisbar, nicht in den warmen Räumen', () => {
  assert.ok(kalt('park', 396, 238) && kalt(H, 76, 30)); assert.ok(!kalt(H, 40, 42) && !kalt('park', 402, 201) && !kalt('park-arktisches-cafe', 5, 5));
  const T = testWelt(), v = T.view('park', 397, 238); T.welt.stelle({ zeit: '12:00' }); T.vor(1); assert.ok(koepfe(cVon(T, v, 'park')).length > 0, 'Bruna und Ole atmen'); for (let i = 0; i < 40; i++) T.welt.takt(50); const gaeste = koepfe(cVon(T, v, 'park')).filter(q => q[4]); assert.ok(gaeste.length > 10 && gaeste.every(q => q.slice(0, 4).every(Number.isFinite)), `auch die Gäste auf dem Dorfplatz atmen: ${gaeste.length}`); assert.ok(abdruecke.length > 40);
});
