// Paket „jahreszeit“: woran man die Jahreszeit überall im Park erkennt (js/park/jahreszeit/schmuck.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './nacht-hilfe.mjs';
import { fakeG } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';
import { stelle, laub, plane, stimmung } from '../../js/park/jahreszeit/schmuck.js';
import { N, LAUB } from '../../js/park/jahreszeit/kronen.gen.js';
import { schicht } from '../../js/park/jahreszeit/bild.js';
import { JAHR } from '../../js/park/jahreszeit/jahr.js';

const T = welt({ zeit: '12:00' }), G = T.welt.figuren.N.G.park;
const ORT = { maschinen: [250, 328], hafen: [178, 120], dschungel: [333, 186], polar: [396, 250] };
test('Laub: Der Dschungel ist voll davon, in der Polarwelt und auf den Wegen steht keins', () => {
  assert.equal(LAUB.length, Math.ceil(N * N / 3)); const zahl = (x0, y0, x1, y1) => { let n = 0; for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) { const [x, y] = stelle(X, Y); if (x > x0 && x < x1 && y > y0 && y < y1) n += laub(X, Y) > 0; } return n; };
  assert.ok(zahl(230, 50, 440, 210) > 3000); assert.equal(zahl(370, 260, 450, 340), 0); assert.equal(laub(-1, 5), 0); assert.equal(laub(N, 5), 0);
  let weg = 0; for (let Y = 0; Y < N; Y++) for (let X = 0; X < N; X++) if (laub(X, Y) === 1) weg += G.frei(...stelle(X, Y)); assert.ok(weg < 900, `${weg} Bäume auf begehbarem Grund (Wald und Wiesen am Rand)`);
});
test('Schmuck: steht auf festem Boden am Rand, nie vor einer Tür, die Leinen hängen über Wegen; in jeder Welt genug davon', () => {
  const p = plane(G), tueren = G.rows.flatMap((r, y) => [...r].flatMap((c, x) => (c.charCodeAt(0) > 127 ? [[x, y]] : [])));
  assert.ok(p.fuesse.length > 1500 && p.leinen.length > 500, `${p.fuesse.length}, ${p.leinen.length}`); const mit = plane(G, tueren);
  for (const [x, y, i] of mit.fuesse) { assert.ok(G.frei(x, Math.floor(y)), `${x},${y}`); assert.ok(i >= 0 && i < 3); assert.ok(!tueren.some(t => Math.abs(t[0] + 0.5 - x) < 1.4 && Math.abs(t[1] - Math.floor(y)) < 1.4), `Tür bei ${x},${y}`); }
  for (const { a, b } of p.leinen) { const d = Math.hypot(a[0] - b[0], a[1] - b[1]); assert.ok(d > 2.9 && d < 14); }
  for (const [n, [x, y]] of Object.entries(ORT)) assert.ok(p.fuesse.filter(q => Math.abs(q[0] - x) < 7 && Math.abs(q[1] - y) < 12).length >= 2, n);
});
test('Bild: In jeder Jahreszeit hat jede Welt ihren Schmuck, im Februar zeichnet die Schicht nichts und das Licht bleibt unberührt', () => {
  const voll = { sonne: [1, 1, 1], schatten: [1, 1, 1], lampen: 1, dunkel: 0.8 };
  for (const { id } of JAHR) for (const [n, [x, y]] of Object.entries(ORT)) {
    let bilder = 0; const g = new Proxy(fakeG(), { get: (z, k) => (k === 'drawImage' ? () => { bilder++; } : z[k]), set: (z, k, v) => { z[k] = v; return true; } });
    const c = { karte: 'park', TILE: 32, t: 1e6, echt: 1e6, L: { min: 1260, tag: 3, wetter: {}, ereignisse: [`jahreszeit-${id}`] }, s: { flags: id === 'februar' ? {} : { 'eigentuemer-jahreszeit': id }, pakete: {} }, view: { x0: x - 6.5, x1: x + 6.5, y0: y - 12, y1: y + 12 }, hell: voll, u: { x, y }, W: T.welt.figuren, ORTE: T.welt.kontext().ORTE || {}, v: { img: () => ({ width: 320, height: 432 }), loadImg() {} } };
    schicht.boden(g, c); schicht.figuren(g, c); schicht.kronen(g, c); const l = schicht.licht(c), h = schicht.hell(voll, c.L, 'park');
    if (id === 'februar') { assert.equal(bilder, 0, n); assert.equal(l.length, 0); assert.equal(h, voll); } else { assert.ok(bilder >= 3, `${id} ${n}: ${bilder}`); assert.ok(h.sonne.every(v => v <= 1) && h.sonne.some(v => v < 0.99)); }
  }
  assert.equal(stimmung({ ...voll, drin: true }, 'sommer').sonne[2], 1); assert.ok(REG.pakete.get('jahreszeit').schichten.includes(schicht));
});
