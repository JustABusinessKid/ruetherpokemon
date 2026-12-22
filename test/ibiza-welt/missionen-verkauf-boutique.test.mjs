// „Unlimited Credits“: Regeln der Tütenschlange einzeln, dann ein Bot, der den Laden in beiden Varianten leerkauft.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { findPath } from '../../js/quest/path.js';
import { seeded } from '../../js/quest/missions.js';
import { ZUG as Z, WELLEN } from '../../js/ibiza/missionen/verkauf/boutique.js';

const M = EVENT_BY_ID['iw-credits'], T = 50;
const start = (variantId, seed = 7) => createQuest({ mission: M, setup: { layoutId: 'boutique', variantId, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.ramona)], rng: seeded(seed + 1) });
const ch = (st, c) => st.objs.find(o => o.ch === c);
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held;
function bis(st, cmd, ok, log = [], maxMs = 30_000) {
  const ende = st.time + maxMs; let zuletzt = -1e9;
  while (!st.over && !ok() && st.time < ende) {
    const gib = cmd && frei(st.units[0]) && st.time - zuletzt >= 300;
    if (gib) zuletzt = st.time;
    log.push(...tick(st, T, gib ? [cmd()].filter(Boolean) : []));
  }
  return ok();
}
const nutze = o => () => ({ type: 'interact', unit: 0, obj: o.id });
const geh = (x, y) => () => ({ type: 'move', unit: 0, to: { x: x + 0.5, y: y + 0.5 } });
const setz = (st, x, y) => { Object.assign(st.units[0], { x: x + 0.5, y: y + 0.5, path: [], intent: null, busy: null, goal: null, held: null }); st.zug.spur = [{ x: x + 0.5, y: y + 0.5 }]; };
const allein = v => { const st = start(v); st.enemies.length = 0; return st; };
const kaufe = (st, l, log) => { for (const c of l) { const n = st.zug.tueten.length; assert.ok(bis(st, nutze(ch(st, c)), () => st.zug.tueten.length > n, log), `Regal ${c}`); } };

test('Unlimited Credits: angemeldet, zwei Varianten, zwölf Regale, alles vom Start erreichbar', () => {
  assert.ok(M && M.solo === 'ramona' && M.nofight && M.finish === 'goal' && M.bake.dir === 'art/ibiza/in-shop');
  for (const v of M.layouts[0].variants) {
    const st = start(v.id), u = st.units[0];
    assert.equal(st.objs.filter(o => o.regal).length, 12); assert.deepEqual(st.zug.ziel, [8, 20, 32]); assert.equal(st.objective.total, 33);
    const seen = new Set([`${Math.floor(u.x)},${Math.floor(u.y)}`]), q = [[Math.floor(u.x), Math.floor(u.y)]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && st.walk.has(st.tiles[(y + dy) * st.w + x + dx])) { seen.add(k); q.push([x + dx, y + dy]); } } }
    for (const o of st.objs) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => seen.has(`${o.x + dx},${o.y + dy}`)), `${o.ch} unerreichbar`);
    for (const e of [...v.enemies, ...Object.values(v.wellen).flat()]) { assert.ok(ENEMY_TYPES[e.type], e.type); for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${v.id}: ${e.type} ${p}`); }
    assert.deepEqual(Object.keys(v.wellen).map(Number), [2, 3]); assert.equal(WELLEN, 3);
  }
});

test('Unlimited Credits: Jede Tüte hängt an der Spur, im festen Abstand; Abgabe leert den Zug, die Tür ist dann eine Weile zu', () => {
  const st = allein('vormittag'), log = [];
  kaufe(st, ['h', 'o', 'a', 'b'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log);
  const u = st.units[0], t = st.zug.tueten; assert.equal(t.length, 4); assert.ok(t.every(b => !b.kurz));
  let vor = u; for (const b of t) { const d = Math.hypot(b.x - vor.x, b.y - vor.y); assert.ok(d > 0.4 && d < 1.05, `Abstand ${d}`); vor = b; }
  assert.equal(st.objective.done, 0, 'erst die Abgabe zählt');
  const C = ch(st, 'C'); assert.ok(bis(st, nutze(C), () => st.zug.da === 4, log)); assert.equal(st.zug.tueten.length, 0); assert.equal(st.objective.done, 4);
  kaufe(st, ['g'], log); assert.equal(tick(st, 0, [nutze(C)()])[0].type, 'fail');
});

test('Unlimited Credits: Wer hineinläuft, wirft ab dieser Stelle alles um; die Ware ist wieder im Regal, Chaos steigt', () => {
  const st = start('vormittag'), log = []; st.enemies.length = 0;
  kaufe(st, ['h', 'o', 'a', 'b'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log);
  const b = st.zug.tueten[2], o = st.objs[b.o]; assert.equal(o.count, 1);
  st.enemies.push({ ...start('vormittag').enemies[1], i: 0, x: b.x, y: b.y, patrol: [[2, 13]].map(([x, y]) => ({ x, y, wait: 0, dir: null })), path: [{ x: 6, y: 9 }], wartet: 1, calmUntil: Infinity }); log.length = 0; log.push(...tick(st, T));
  const e = log.find(x => x.was === 'um'); assert.ok(e, 'niemand gestolpert'); assert.equal(e.n, 2); assert.equal(st.zug.tueten.length, 2); assert.equal(o.count, 0); assert.ok(st.meter > Z.chaos);
});

test('Unlimited Credits: Durch die eigenen Tüten geht es nur mit zweitem Tipp, und dann fallen sie', () => {
  const st = allein('vormittag'), log = [], u = st.units[0];
  st.zug.tueten = Array.from({ length: 8 }, () => ({ o: ch(st, 'a').id, x: 0, y: 0, kurz: true, art: 0 })); ch(st, 'a').count = 8;
  setz(st, 8, 3); assert.ok(bis(st, geh(1, 3), () => frei(u) && u.x < 1.6, log)); assert.ok(st.zug.tueten.every(b => !b.kurz && Math.floor(b.y) === 3), 'der Zug liegt im Gang oben');
  // Gang links offen: Sie läuft außen herum, nichts fällt
  assert.ok(bis(st, geh(4, 5), () => frei(u) && Math.floor(u.x) === 4, log)); assert.equal(st.zug.tueten.length, 8);
  // Gang links zu: Der einzige Weg führt durch den Zug
  setz(st, 8, 3); bis(st, geh(1, 3), () => frei(u) && u.x < 1.6, log); st.tiles[4 * st.w + 1] = '#';
  const r = tick(st, 0, [geh(8, 5)()]); assert.equal(r[0].type, 'fail'); assert.match(r[0].text, /Tüten/); assert.equal(u.path.length, 0);
  tick(st, 0, [geh(8, 5)()]); assert.ok(u.path.length); assert.ok(bis(st, null, () => st.zug.tueten.length < 8, log)); assert.ok(st.meter > 0);
});

test('Unlimited Credits: Maita jagt das Ende des Zugs, der Spiegel lenkt sie ab', () => {
  const st = start('vormittag'), log = []; st.enemies.length = 0;
  kaufe(st, ['b', 'e', 'j'], log);
  const m = { ...start('bus').enemies[1], i: 0, type: 'iw-maita', name: 'Maita', x: 12.5, y: 8.5, patrol: [], home: { x: 12, y: 8, wait: 0, dir: 0 }, calmUntil: Infinity }; st.enemies.push(m);
  assert.ok(bis(st, null, () => log.some(e => e.was === 'maita'), log)); assert.equal(st.zug.tueten.length, 2); assert.equal(st.meter, 0);
  m.stolpert = 0; kaufe(st, ['m'], log);
  const p = ch(st, 'p'); assert.ok(bis(st, nutze(p), () => p.count === 1, log)); assert.ok(bis(st, null, () => m.state === 'distracted', log));
});

test('Unlimited Credits: volles Chaos = Hausverbot, Zeit um = Siesta; die Kasse geht erst, wenn alles leer ist', () => {
  const st = allein('vormittag'), log = [];
  assert.match(tick(st, 0, [nutze(ch(st, 'q'))()])[0].text, /Erst die Regale/);
  kaufe(st, ['h', 'o', 'a'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log); st.meter = 0.96;
  const b = st.zug.tueten[1]; st.enemies.push({ ...start('vormittag').enemies[1], i: 0, x: b.x, y: b.y, patrol: [[2, 13]].map(([x, y]) => ({ x, y, wait: 0, dir: null })), path: [{ x: 6, y: 9 }], wartet: 1, calmUntil: Infinity }); log.push(...tick(st, T));
  assert.deepEqual([st.result, st.reason], ['fail', 'meter']); assert.equal(log.at(-1).text, M.texts.meter);
  const z = start('vormittag'); z.time = M.timeMs - 20; tick(z, 60); assert.deepEqual([z.result, z.reason], ['fail', 'time']);
});

// Bot: spielt wie jemand, der die Laufwege der Kundschaft (im Bild gepunktet) mitliest. Er nimmt das Ziel, bei dem der Zug am wenigsten
// im Weg liegt, wartet bei Gefahr und gibt den Zug ab, sobald er lang genug ist
export function bot(variantId, seed, lang = 5, blind = false) {
  const st = start(variantId, seed), u = st.units[0], log = [], begehbar = (x, y) => st.walk.has(st.tiles[y * st.w + x]);
  const wohin = e => { const R = e.patrol.length ? e.patrol : [e.home], w = R[e.wp % R.length]; return e.path.length ? e.path : findPath(st.w, st.h, begehbar, Math.floor(e.x), Math.floor(e.y), w.x, w.y) || []; };
  const risiko = o => { // Kacheln, auf denen der Zug am Ende liegt, gegen die nächsten Schritte der Leute
    const p = findPath(st.w, st.h, begehbar, Math.floor(u.x), Math.floor(u.y), o.x, o.y, 1.5) || [], n = st.zug.tueten.length + 1;
    const lage = [...st.zug.tueten.map(b => ({ x: Math.floor(b.x), y: Math.floor(b.y) })).reverse(), ...p].slice(-n), alle = new Set([...lage, ...p].map(q => `${q.x},${q.y}`));
    let r = p.length * 0.15;
    if (blind) return r;
    for (const e of st.enemies) { if (alle.has(`${Math.floor(e.x)},${Math.floor(e.y)}`)) r += 6; wohin(e).slice(0, 9).forEach((q, i) => { if (alle.has(`${q.x},${q.y}`)) r += 3 - i * 0.2; }); }
    return r;
  };
  const RUNDE = [[7, 8], [12, 11], [15, 11], [16, 8], [12, 5], [7, 5]]; let k = 0;
  while (!st.over) {
    const S = st.zug, t0 = st.time, genug = st.enemies.some(e => e.type === 'iw-maita') ? lang - 1 : lang, R = st.objs.filter(o => o.regal && !o.done), tuer = ['C', 'V'].map(c => ch(st, c)).filter(o => o.cdUntil <= st.time);
    const ziele = S.da >= S.ziel.at(-1) ? [ch(st, 'q')] : S.tueten.length >= genug || (!R.length && S.tueten.length) ? tuer : R, n = S.tueten.length, da = S.da;
    // steht der eigene Zug im Weg, nimmt er ein anderes Ziel oder dreht erst eine Runde
    let los = null;
    for (const [z, r] of ziele.map(o => [o, risiko(o)]).sort((a, b) => a[1] - b[1])) { if (r >= 5 && n >= 2 && !blind) break; if (!blind) st.zug.trotz = 0; const ev = tick(st, 0, [nutze(z)()]); log.push(...ev); if (!ev.some(e => e.type === 'fail')) { los = z; break; } }
    if (los) bis(st, null, () => S.tueten.length !== n || S.da !== da || frei(u), log, 6000);
    else if (n && ziele.length) { const [x, y] = RUNDE[k++ % RUNDE.length]; st.zug.trotz = 0; log.push(...tick(st, 0, [geh(x, y)()])); bis(st, null, () => frei(u), log, 1500); }
    else bis(st, null, () => false, log, 400);
    if (st.time === t0) log.push(...tick(st, T));
  }
  return { st, log };
}
for (const v of ['vormittag', 'bus']) test(`Unlimited Credits „${v}“: der Bot kauft den Laden leer, mit jedem Seed`, () => {
  const out = [];
  for (const seed of [1, 2, 3, 7, 11]) {
    const { st, log } = bot(v, seed), z = w => log.filter(e => e.was === w);
    out.push(`${Math.round(st.time / 1000)} s (${st.result} ${st.reason}, ${st.objective.done}/33, umgeworfen ${z('um').map(e => e.n).join('+') || 0}, Maita ${z('maita').length}, Abgaben ${z('ab').length}, Chaos ${st.meter.toFixed(2)}, festgehalten ${st.caught})`);
    if (!process.env.LOCKER) assert.equal(st.result, 'success', `${v} Seed ${seed}: ${out.at(-1)}`);
  }
  console.log(`  ${v}: ${out.join('\n    ')}`);
});

test('Unlimited Credits: Wer nur stur das nächste Regal nimmt und lange Züge zieht, wirft ein Vielfaches um', () => {
  const um = (b, l) => ['vormittag', 'bus'].flatMap(v => [1, 7].map(s => bot(v, s, l, b))).reduce((n, { log }) => n + log.filter(e => e.was === 'um').reduce((a, e) => a + e.n, 0), 0);
  const klug = um(false, 5), stur = um(true, 11);
  console.log(`  umgeworfen: aufmerksam ${klug}, stur ${stur}`);
  assert.ok(stur > 1.5 * klug, `aufmerksam ${klug}, stur ${stur}`);
});
