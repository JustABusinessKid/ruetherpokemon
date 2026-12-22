import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, ENEMY_TYPES } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { KRAEMER_MISSIONS } from '../js/quest/kraemer-missions.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { EVENT_SATS } from '../js/progress.js';
import { THEMES } from '../js/quest/draw.js';
import { existsSync } from 'node:fs';

// Krämer-Missionen: Karten-Prüfung und je Mission ein Durchlauf mit der echten Engine. Der Bot schleicht nicht: Er arbeitet die
// Kette stur ab und lässt sich festquatschen und rauswerfen. Das beweist, dass jede Mission auch nach beliebig vielen Verwarnungen
// lösbar bleibt (Speicherpunkte, getragene Sachen, Schlüsseltür), und liefert eine Obergrenze für die Spieldauer.
const M = Object.fromEntries(KRAEMER_MISSIONS.map(m => [m.id, m]));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function start(id, seed = 7) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID[m.solo])], rng: rngOf(seed) });
}
const T = 50, idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
// Einen Befehl so oft geben, bis ok() stimmt (höchstens maxMs Spielzeit); zählt die Ereignisse mit
function until(st, cmd, ok, log, maxMs = 600_000) {
  const end = st.time + maxMs;
  let last = -1e9;
  while (!st.over && !ok() && st.time < end) {
    const give = idle(st.units[0]) && st.time - last >= 1000;
    if (give) last = st.time;
    for (const e of tick(st, T, give ? [cmd()] : [])) log[e.type] = (log[e.type] || 0) + 1;
  }
  return ok() || st.over;
}
const use = (st, o) => () => ({ type: 'interact', unit: 0, obj: o.id });
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
// steps: Zeichen der Legende in Reihenfolge; 'L' = die verschlossene Tür aufschließen
function play(id, steps, seed) {
  const st = start(id, seed), u = st.units[0], log = {};
  for (const ch of steps) {
    if (ch === 'L') { const d = st.doors.find(x => x.locked); assert.ok(until(st, () => ({ type: 'door', unit: 0, door: d.id }), () => !d.locked, log), `${id}: Tür bleibt zu`); continue; }
    const D = st.legend[ch], list = objs(st, ch);
    if (D.kind === 'search') { for (const o of list) { if (u.thing === D.gives) break; assert.ok(until(st, use(st, o), () => o.open, log), `${id}: ${ch} nicht durchsucht`); } assert.equal(u.thing, D.gives, `${id}: ${ch} gibt nichts`); }
    else for (const o of list) assert.ok(until(st, use(st, o), () => o.count > 0 && (!D.gives || u.thing === D.gives || o.count > 1), log), `${id}: ${ch} bei ${st.time} ms nicht geschafft (trägt ${u.thing})`);
  }
  for (let t = 0; t < 2000 && !st.over; t += T) tick(st, T, []);
  return { st, log };
}
const ROUTES = {
  'kr-apotheke': ['s', 'h', 'L', 'n', 'c', 't', 'a'],
  'kr-termin': ['s', 'w', 'p', 'b', 'm'],
  'kr-resort': ['x', 'j', 'b', 'o', 'f'],
  'kr-gaeste': ['u', 'o', 's', 'p', 'c', 'w', 'n', 'g', 'e'],
  'kr-treffen': ['f', 'q', 'a', 'h', 'r'],
};

test('Krämer-Missionen: fünf Stück, angemeldet, mit Belohnung, Schauplatz, Solo-Rüther und allen Bildern', () => {
  assert.deepEqual(KRAEMER_MISSIONS.map(m => m.id), Object.keys(ROUTES));
  for (const m of KRAEMER_MISSIONS) {
    assert.equal(EVENT_BY_ID[m.id], m);
    assert.ok(EVENT_SATS[m.id]?.base > 0, `${m.id}: Belohnung`);
    assert.ok(THEMES[m.theme], `${m.id}: Schauplatz ${m.theme}`);
    assert.ok(RUETHER_BY_ID[m.solo], `${m.id}: solo`);
    assert.ok(m.nofight && m.timeMs === null && m.finish === 'goal' && m.mirror === false);
    assert.ok(m.intro && m.hint && m.texts.success && m.texts.fail);
    for (const D of Object.values(m.legend)) { assert.ok(existsSync(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`); if (D.needs) assert.ok(m.things[D.needs]); if (D.gives) assert.ok(m.things[D.gives]); }
    for (const t of Object.values(m.things || {})) assert.ok(existsSync(`art/${t.art}.png`), `${m.id}: art/${t.art}.png`);
    for (const e of m.layouts[0].variants[0].enemies) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(existsSync(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); }
  }
  assert.deepEqual(KRAEMER_MISSIONS.slice(0, 4).map(m => `${m.layouts[0].map[0].length}x${m.layouts[0].map.length}`), ['72x52', '72x52', '96x64', '64x56']);
  assert.ok(KRAEMER_MISSIONS.slice(0, 4).every(m => m.strikes === 3 && m.layouts[0].variants[0].enemies.length >= 12));
});

test('Krämer-Missionen: Karten sind dicht, Türen führen durch, alle Objekte und Standorte sind vom Start erreichbar', () => {
  for (const m of KRAEMER_MISSIONS) {
    const L = m.layouts[0], rows = L.map, h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = m.legend;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && /^#+$/.test(rows[0]) && /^#+$/.test(rows[h - 1]), `${m.id}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DLPWT~'.includes(c) || leg[c], `${m.id}: Zeichen ${c}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${m.id}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${m.id}: Plattform`);
    const seen = new Set([pads[0].join()]), q = [pads[0]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${m.id}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${m.id}: ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${m.id}: ${at(x, y)} ${x},${y} unerreichbar`);
    for (const e of L.variants[0].enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${m.id}: ${e.type} ${p[0]},${p[1]}`);
  }
});

for (const id of Object.keys(ROUTES)) {
  test(`${id}: die Kette führt mit jedem Seed zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    const out = [];
    for (const seed of [7, 1, 2]) {
      const { st, log } = play(id, ROUTES[id], seed);
      assert.equal(st.result, 'success', `${id} Seed ${seed}: ${st.result} ${st.reason}`);
      assert.equal(st.objective.done, st.objective.total);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt, ${st.thrown}× raus)`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

test('Krämer-Missionen: dritte Verwarnung wirft zum Start zurück, nach einem Speicherpunkt dorthin; Erledigtes und Getragenes bleiben', () => {
  const st = start('kr-apotheke'), u = st.units[0], log = {};
  const home = { ...u.start };
  until(st, () => ({ type: 'move', unit: 0, to: { x: 35.5, y: 36.5 } }), () => st.thrown >= 1, log, 400_000); // mitten in den Verkaufsraum stellen
  assert.equal(st.thrown, 1, 'nicht rausgeflogen');
  assert.ok(log.talk >= 3 && log.thrown === 1);
  assert.deepEqual([u.x, u.y], [home.x, home.y]);
  assert.equal(st.strikes, 0);
  // Speicherpunkt: Kittel suchen, Schlüssel holen (cp), dann wieder dreimal erwischen lassen
  const b = start('kr-apotheke'), v = b.units[0], lb = {};
  for (const o of objs(b, 's')) { if (v.thing === 'kittel') break; until(b, use(b, o), () => o.open, lb); }
  const brett = objs(b, 'h')[0];
  assert.ok(until(b, use(b, brett), () => v.thing === 'schluessel', lb));
  assert.ok(b.cp && Math.hypot(b.cp.x - 17.5, b.cp.y - 9.5) < 2, 'Speicherpunkt am Schlüsselbrett');
  assert.equal(b.strikes, 0, 'Speicherpunkt setzt die Verwarnungen zurück');
  const n = b.thrown;
  until(b, () => ({ type: 'move', unit: 0, to: { x: 35.5, y: 36.5 } }), () => b.thrown > n, lb, 400_000);
  assert.ok(b.thrown > n);
  assert.ok(Math.hypot(v.x - b.cp.x, v.y - b.cp.y) < 0.01, 'nicht am Speicherpunkt');
  assert.equal(v.thing, 'schluessel');
  assert.equal(brett.count, 1);
});

test('Das Treffen: ohne Gesprächsthemen läuft Krämers Geduld ab', () => {
  const st = start('kr-treffen');
  for (let t = 0; t < 60_000 && !st.over; t += T) tick(st, T, []);
  assert.deepEqual([st.result, st.reason], ['fail', 'burnt']);
  assert.ok(st.time >= 44_000 && st.time <= 46_000);
});
