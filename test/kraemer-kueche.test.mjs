import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { THEMES } from '../js/quest/draw.js';
import { rngOf } from './anzeige.mjs';

// „Die neue Küche“: was über die allgemeinen Tests (test/kraemer-missions.test.mjs) hinausgeht
const m = EVENT_BY_ID['kr-kueche'], L = m.layouts[0], T = 50;
const start = (vi = 0, seed = 7) => createQuest({ mission: m, setup: { layoutId: L.id, variantId: L.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: rngOf(seed) });
const obj = (st, ch) => st.objs.find(o => o.ch === ch);
// Micha neben ein Objekt stellen und es benutzen; liefert die Ereignisse
function benutze(st, ch, ms = 9000) {
  const o = obj(st, ch), u = st.units[0], frei = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => [o.x + dx, o.y + dy]).find(([x, y]) => st.tiles[y * st.w + x] === '.');
  Object.assign(u, { x: frei[0] + 0.5, y: frei[1] + 0.5, path: [], goal: null, intent: null, held: null, immuneUntil: st.time + 60_000 });
  const ev = tick(st, T, [{ type: 'interact', unit: 0, obj: o.id }]);
  for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, []));
  return ev;
}
// Erreichbar zu Fuß? zu = Kacheln, die als versperrt gelten
function weg(von, nach, zu = () => false) {
  const rows = L.map, ok = (x, y) => !'#WT~'.includes(rows[y]?.[x] ?? '#') && !m.legend[rows[y][x]] && !zu(x, y), seen = new Set([von.join()]), q = [von];
  while (q.length) { const [x, y] = q.pop(); if (Math.abs(x - nach[0]) + Math.abs(y - nach[1]) === 1) return true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && ok(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
  return false;
}
const ort = ch => { const y = L.map.findIndex(r => r.includes(ch)); return [L.map[y].indexOf(ch), y]; };

test('Die neue Küche: Karte groß genug, Nachtschauplatz, Schnee nur draußen, Kartons nur in Garage, Hauswirtschaft, Küche und Keller', () => {
  assert.ok(L.map[0].length >= 64 && L.map.length >= 52);
  assert.ok(THEMES.villanacht.paint.cover && THEMES.villanacht.out === 'rects');
  const in_ = (R, x, y) => R.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
  for (const [x, y] of [[11, 15], [26, 15], [42, 12], [58, 15], [30, 26], [9, 37], [25, 37], [46, 35], [58, 35]]) assert.ok(!in_(L.outdoor, x, y), `drinnen ${x},${y}`);
  for (const [x, y] of [[30, 4], [1, 20], [67, 20], [30, 50]]) assert.ok(in_(L.outdoor, x, y), `draußen ${x},${y}`);
  assert.ok(in_(L.kartons, 11, 12) && in_(L.kartons, 42, 15) && in_(L.kartons, 9, 40) && !in_(L.kartons, 58, 12) && !in_(L.kartons, 46, 40));
});

test('Die neue Küche: Bauteile der Reihe nach. Ohne Schränke keine Insel, ohne Platte kein Auflegen, die Platte nur mit freien Händen', () => {
  const st = start(), u = st.units[0];
  assert.ok(benutze(st, 'o', 1000).some(e => e.type === 'fail' && e.reason === 'needs'), 'Insel ohne Schränke');
  benutze(st, 'b'); assert.equal(u.thing, 'schraenke');
  assert.ok(benutze(st, 'p', 1000).some(e => e.type === 'fail' && e.reason === 'hands'), 'Platte mit Schränken im Arm');
  benutze(st, 'o'); assert.equal(u.thing, null); assert.equal(obj(st, 'o').count, 1);
  assert.ok(benutze(st, 'a', 1000).some(e => e.type === 'fail' && e.reason === 'needs'), 'Auflegen ohne Platte');
  benutze(st, 'p'); assert.equal(u.thing, 'platte');
  benutze(st, 'a'); assert.equal(u.thing, null);
  assert.deepEqual([st.objective.done, st.objective.total, st.over], [4, 6, false]);
  benutze(st, 's'); assert.match(m.regie.auftrag(st), /Lieferschein/);
  benutze(st, 'l'); assert.deepEqual([st.result, st.objective.done], ['success', 6]);
});

test('Die neue Küche: Fundstücke und Waschmaschine zählen nicht zum Ziel, jedes hat einen Spruch', () => {
  const st = start();
  for (const ch of 'qrve') { const ev = benutze(st, ch); assert.ok(ev.find(e => e.type === 'use' && e.ch === ch)?.say, ch); }
  assert.equal(st.objective.done, 0); assert.equal(Object.keys(m.legend).filter(ch => !'boapsl'.includes(ch)).length, 5);
  for (const D of Object.values(m.legend)) assert.ok(D.say && D.done && D.quiet, D.name);
});

test('Die neue Küche: zweiter Weg. Küche, Terrasse und Keller erreicht man auch außen herum', () => {
  const garage = [11, 15], kueche = [42, 20], in_ = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
  const hwr = in_(22, 8, 30, 22), flur = in_(3, 24, 62, 28), flurWest = in_(3, 24, 30, 28), esszimmer = in_(54, 8, 62, 22);
  assert.ok(weg(garage, ort('o')) && weg(garage, ort('o'), (x, y) => hwr(x, y) || flur(x, y)), 'zur Kochinsel ohne Hauswirtschaft und Flur: Seitenweg, Garten, Terrasse, Esszimmer');
  assert.ok(weg(kueche, ort('p'), esszimmer) && weg(kueche, ort('p'), flur), 'zur Arbeitsplatte durchs Esszimmer oder über den Flur');
  assert.ok(weg(kueche, ort('s'), flurWest), 'in den Keller, ohne an Jörg im Flur vorbeizumüssen: Garage, Seitenweg, Kellertür');
  assert.ok(weg([4, 3], ort('b'), (x, y) => y === 7 && (x === 10 || x === 11)), 'in die Garage auch durch die Seitentür statt durchs Garagentor');
});

test('Die neue Küche: Die Waschmaschine lockt Jörg aus dem Flur in den Hauswirtschaftsraum, danach schleudert sie erst nach einer Pause wieder', () => {
  const st = start(), j = st.enemies.find(e => e.type === 'joerg');
  Object.assign(j, { x: 25.5, y: 26.5, path: [], goal: null, wp: 0, patrol: [{ x: 25, y: 26, wait: 60_000, dir: 0 }] });
  const ev = benutze(st, 'w', 2000); let drin = false;
  assert.ok(ev.some(e => e.type === 'use' && e.fuse === 3000));
  Object.assign(st.units[0], { x: 11.5, y: 15.5 }); // Micha ist längst in der Garage
  for (let t = 0; t < 15_000; t += T) { ev.push(...tick(st, T, [])); drin ||= j.y < 23 && j.x > 22 && j.x < 31; }
  assert.equal(ev.find(e => e.type === 'bang')?.text, 'RUMMS! RUMMS! RUMMS!'); assert.ok(drin, `Jörg kam nur bis ${j.x.toFixed(1)},${j.y.toFixed(1)}`);
  assert.ok(benutze(st, 'w', 500).some(e => e.type === 'fail' && e.reason === 'wait'));
});

test('Die neue Küche: Im Blaumann halten Nachbar und Monteure Micha für einen Kollegen, Krämers nicht', () => {
  for (const [vi, typ] of [[0, 'hundenachbar'], [1, 'kuechenmonteur']]) {
    const st = start(vi), u = st.units[0];
    const quatscht = t => { const e = st.enemies.find(x => x.type === t); Object.assign(u, { x: e.x + 1.5 * Math.cos(e.dir), y: e.y + 1.5 * Math.sin(e.dir), path: [], goal: null, intent: null, held: null, immuneUntil: 0 }); e.calmUntil = 0; const n = st.caught; for (let t2 = 0; t2 < 3000 && st.caught === n; t2 += T) tick(st, T, []); return st.caught > n; };
    assert.ok(quatscht(typ), `${typ} ohne Blaumann`);
    obj(st, 'b').count = 1; for (let t = 0; t < 6000; t += T) tick(st, T, []);
    assert.ok(st.regie.tarn && !quatscht(typ), `${typ} mit Blaumann`);
    assert.ok(quatscht('joerg'), 'Jörg kennt ihn');
  }
});

test('Die neue Küche: Nachts haben Krämers eigene Sätze, und beide Varianten stellen die Leute anders auf', () => {
  for (const t of ['maita', 'joerg', 'jana', 'finn']) assert.ok(m.lines[t].talk.length >= 3, t);
  const [a, b] = L.variants; assert.notEqual(a.desc, b.desc);
  for (const t of ['maita', 'joerg', 'jana', 'finn']) assert.notDeepEqual(a.enemies.find(e => e.type === t), b.enemies.find(e => e.type === t), t);
  assert.ok(!a.enemies.some(e => e.type === 'kuechenmonteur') && b.enemies.filter(e => e.type === 'kuechenmonteur').length === 2);
});
