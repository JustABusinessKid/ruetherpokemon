// Jörgs Vortrag (js/quest/kraemer/vortrag.js): was über die allgemeinen Tests in kraemer-missions.test.mjs hinausgeht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { THEMES } from '../js/quest/draw.js';
import vortrag from '../js/quest/kraemer/vortrag.js';
import { rngOf } from './anzeige.mjs';

const T = 50, L = vortrag.layouts[0];
const start = (vi = 0, seed = 7) => createQuest({ mission: vortrag, setup: { layoutId: L.id, variantId: L.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.christian)], rng: rngOf(seed) });
const obj = (st, ch) => st.objs.find(o => o.ch === ch);
const ruhe = st => { for (const e of st.enemies) e.opt = { ...e.opt, blind: true }; }; // niemand stört: hier geht es um die Gegenstände
// Stellt Christian neben das Objekt und lässt ihn es benutzen; liefert das Ereignis 'use' oder den Fehlschlag
function benutze(st, ch, ms = 9000) {
  const o = obj(st, ch), u = st.units[0], frei = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [o.x + dx, o.y + dy]).find(([x, y]) => '.D'.includes(L.map[y][x]));
  Object.assign(u, { x: frei[0] + 0.5, y: frei[1] + 0.5, path: [], held: null, busy: null, intent: null });
  let cmd = [{ type: 'interact', unit: 0, obj: o.id }];
  for (let t = 0; t < ms; t += T) { const ev = tick(st, T, cmd); cmd = []; const e = ev.find(e => (e.type === 'use' && e.ch === ch) || e.type === 'fail'); if (e) return e; }
  return null;
}

test('Jörgs Vortrag: groß, fünf Schritte in der Reihenfolge der Geschichte, zwei Varianten mit eigener Beschreibung', () => {
  assert.equal(L.map.length, 52); assert.equal(L.map[0].length, 72);
  const st = start(); tick(st, T, []);
  assert.equal(st.objective.total, 5); assert.match(vortrag.regie.auftrag(st), /Weste/);
  assert.equal(L.variants.length, 2); assert.notEqual(L.variants[0].desc, L.variants[1].desc);
  for (const V of L.variants) for (const typ of ['joerg', 'maita', 'jana', 'finn', 'vorsitz', 'wirtin', 'saalwart', 'zuhoerer']) assert.ok(V.enemies.some(e => e.type === typ), `${V.id}: ${typ}`);
  for (const ch of ['g', 'c', 'l', 'b']) assert.ok(!vortrag.legend[ch].goal && vortrag.legend[ch].say, `${ch}: Fundstück oder Ablenkung mit Spruch, zählt nicht`);
});

test('Jörgs Vortrag: Der Stick muss erst gekürzt werden, und das Licht geht erst aus, wenn er im Pult steckt', () => {
  const st = start(); ruhe(st);
  assert.equal(benutze(st, 'r').reason, 'needs', 'Rechner ohne Stick');
  assert.equal(benutze(st, 'm').reason, 'needs', 'Mischpult vor dem Pult'); assert.match(benutze(st, 'm').text, /Rednerpult/);
  assert.equal(benutze(st, 't').gives, 'stick');
  assert.equal(benutze(st, 'p').reason, 'needs', 'Pult will den gekürzten Stick');
  assert.equal(benutze(st, 'r').gives, 'kurz'); assert.equal(st.units[0].thing, 'kurz');
  assert.equal(benutze(st, 'p').type, 'use'); assert.equal(st.units[0].thing, null);
  assert.equal(st.over, false, 'ohne Weste und Licht ist es noch nicht vorbei');
  assert.equal(benutze(st, 'w').type, 'use'); assert.equal(benutze(st, 'm').type, 'use');
  for (let t = 0; t < 2000 && !st.over; t += T) tick(st, T, []);
  assert.equal(st.result, 'success');
});

test('Jörgs Vortrag: Hinter die Bühne führen auch die Kegelbahn und das Stuhllager', () => {
  const erreicht = sperren => {
    const rows = L.map.map(r => r.split('')); for (const [x, y] of sperren) rows[y][x] = '#';
    const walk = (x, y) => { const c = rows[y]?.[x]; return c != null && !'#WT'.includes(c) && !vortrag.legend[c]; };
    const seen = new Set([L.gate.join()]), q = [L.gate];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    return seen.has('44,11'); // das Feld hinter dem Rednerpult
  };
  const treppen = [[16, 14], [17, 14], [53, 14], [54, 14]], kegelbahn = [[27, 4]], lager = [[51, 4]];
  assert.ok(erreicht([]));
  assert.ok(erreicht([...treppen, ...lager]), 'über die Kegelbahn');
  assert.ok(erreicht([...treppen, ...kegelbahn]), 'über das Stuhllager');
  assert.ok(!erreicht([...treppen, ...kegelbahn, ...lager]), 'sonst gibt es keinen Weg auf die Bühne');
});

test('Jörgs Vortrag: Die Kugel auf der Kegelbahn lockt Jörg von der Bühne', () => {
  const st = start(0), j = st.enemies.find(e => e.type === 'joerg'), k = obj(st, 'g'), weit = () => Math.hypot(j.x - k.x, j.y - k.y);
  for (const e of st.enemies) if (e !== j) e.opt = { ...e.opt, blind: true };
  const vorher = weit(); let knall = null, nah = vorher;
  assert.equal(benutze(st, 'g').type, 'use');
  Object.assign(st.units[0], { x: L.gate[0] + 0.5, y: L.gate[1] + 0.5 }); // Christian ist längst woanders
  for (let t = 0; t < 14_000; t += T) { const k = tick(st, T, []).find(e => e.type === 'bang'); knall ||= k; nah = Math.min(nah, weit()); }
  assert.match(knall.text, /ALLE NEUNE/); assert.ok(nah < 4 && vorher > 9, `Jörg kommt nachsehen: ${vorher.toFixed(1)} → ${nah.toFixed(1)}`);
  assert.equal(obj(st, 'g').done, false, 'die Kugel lässt sich wieder anstoßen');
});

test('Jörgs Vortrag: Mit Weste hält einen das Personal für die Technik, Krämers nicht; festgequatscht höchstens 3,5 s', () => {
  const st = start(0), u = st.units[0];
  const quatscht = typ => { const e = st.enemies.find(x => x.type === typ); Object.assign(u, { x: e.x + 1.5 * Math.cos(e.dir * Math.PI / 180), y: e.y + 1.5 * Math.sin(e.dir * Math.PI / 180), path: [], held: null, immuneUntil: 0 }); const n = st.caught; for (let t = 0; t < 3000 && st.caught === n; t += T) tick(st, T, []); return st.caught > n; };
  assert.ok(quatscht('saalwart'), 'ohne Weste fällt er auf');
  for (let t = 0; t < 30_000; t += T) tick(st, T, []); // Gespräch und Schonfrist vorbei
  obj(st, 'w').count = 1; for (let t = 0; t < 1000; t += T) tick(st, T, []);
  assert.ok(st.regie.tarn); for (const typ of ['saalwart', 'vorsitz', 'wirtin', 'zuhoerer']) assert.ok(!quatscht(typ), `${typ} hält ihn für die Technik`);
  assert.ok(quatscht('maita'), 'Maita kennt ihn'); assert.ok(u.held.until - st.time <= 3500);
  assert.equal(st.thrown, 0);
});

test('Schauplatz Saal: Stühle stehen nur in den Rechtecken des Layouts, die Bühnenkante liegt in der Bühne, das Pult steht darauf', () => {
  const P = THEMES.saal.paint; assert.ok(P.floor && P.cover && P.water);
  const in_ = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  let stuehle = 0;
  L.map.forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '~' && L.stuhl.some(b => in_(b, x, y))) stuehle++;
    if (c === 'W') assert.ok(in_(L.buehne, x, y) ? y === L.buehne[3] : y < 8, `W ${x},${y}`);
    if (c === 'p' || c === 'b') assert.ok(in_(L.buehne, x, y) && y < L.buehne[3]);
    if (in_(L.buehne, x, y) && y < L.buehne[3]) assert.ok(!'~T'.includes(c), `auf den Bühnenbrettern steht nur, was eine eigene Figur hat: ${x},${y}`);
  }));
  assert.equal(stuehle, 6 * 28 + 15 + 15 + 8 + 3);
});
