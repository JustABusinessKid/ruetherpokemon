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
import { ZUG as Z } from '../../js/ibiza/missionen/verkauf/boutique.js';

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
const zugMit = (st, n, fuer = null) => Array.from({ length: n }, (_, k) => ({ o: ch(st, 'a').id, x: 0, y: 0, kurz: true, art: 0, fuer: fuer?.[k] || 'V' }));
const kaufe = (st, l, log) => { for (const c of l) { const n = st.zug.tueten.length; assert.ok(bis(st, nutze(ch(st, c)), () => st.zug.tueten.length > n, log), `Regal ${c}`); } };

const stelle = e => Object.assign(e, { i: 0, state: 'patrol', x: 12.5, y: 9.5, path: [], goal: null, patrol: [], home: { x: 12, y: 9, wait: 0, dir: 0 }, stolpert: 1e9, schlinge: 0 });
// Abschnitt nr stellen: alles davor gilt als geschafft (über die echte Abgabe, nicht am Zustand vorbei)
function bisNr(st, nr) {
  const C = ch(st, 'C');
  while (st.zug.nr < nr) {
    const nr0 = st.zug.nr, A = st.variant.plan[nr0];
    if (A.art === 'lasso') { for (const c of A.staender) { st.zug.tueten = zugMit(st, 9); const o = ch(st, c); setz(st, o.x, o.y - 1); st.units[0].immuneUntil = 1e9; const wer = st.enemies; st.enemies = []; tick(st, 0, [nutze(o)()]); bis(st, null, () => o.weg, [], 9000); st.enemies = wer; }
      if (!A.fang) continue;
      const wer = st.enemies, f = wer.find(e => e.type === A.fang); st.zug.tueten = zugMit(st, 9); setz(st, 12, 6); stelle(f); st.enemies = [f];
      tick(st, 0, [{ type: 'regel', unit: 0, was: 'einwickeln', enemy: 0 }]); bis(st, null, () => st.zug.nr > nr0, [], 12_000); st.enemies = [...wer, ...st.enemies.slice(1)].map((e, i) => Object.assign(e, { i })); assert.equal(st.zug.nr, nr0 + 1, `${A.fang} eingewickelt`); continue; }
    const n = A.regale.length + (A.gaeste || 0);
    setz(st, 10, 12); C.wegBis = 0;
    st.zug.tueten = zugMit(st, n, Array(n).fill('C')); const wer = st.enemies; st.enemies = []; st.zug.hier = 0; tick(st, 0, [nutze(C)()]); bis(st, null, () => st.zug.nr > nr0, [], 3000); st.enemies = [...wer, ...st.enemies].map((e, i) => Object.assign(e, { i }));
    assert.equal(st.zug.nr, nr0 + 1);
  }
  st.zug.tueten = []; for (const x of 'CV') ch(st, x).wegBis = 0;
}
test('Unlimited Credits: angemeldet, zwei Varianten, zwölf Regale, alles vom Start erreichbar', () => {
  assert.ok(M && M.solo === 'ramona' && M.nofight && M.finish === 'goal' && M.bake.dir === 'art/ibiza/in-shop');
  for (const v of M.layouts[0].variants) {
    const st = start(v.id), u = st.units[0];
    assert.equal(st.objs.filter(o => o.regal).length, 12); assert.equal(st.objective.total, v.id === 'bus' ? 32 : 27);
    const seen = new Set([`${Math.floor(u.x)},${Math.floor(u.y)}`]), q = [[Math.floor(u.x), Math.floor(u.y)]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && st.walk.has(st.tiles[(y + dy) * st.w + x + dx])) { seen.add(k); q.push([x + dx, y + dy]); } } }
    for (const o of st.objs) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([dx, dy]) => seen.has(`${o.x + dx},${o.y + dy}`)), `${o.ch} unerreichbar`);
    for (const e of [...v.enemies, ...v.plan.flatMap(A => A.leute || [])]) { assert.ok(ENEMY_TYPES[e.type], e.type); for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${v.id}: ${e.type} ${p}`); }
    assert.ok(new Set(v.plan.map(A => A.art)).size === 4 && v.plan.at(-1).art === 'laden', 'jeder Abschnitt spielt sich anders');
  }
});

test('Unlimited Credits: Jede Tüte hängt an der Spur, im festen Abstand; Abgabe leert den Zug, die Tür ist dann eine Weile zu', () => {
  const st = allein('vormittag'), log = [];
  kaufe(st, ['h', 'o', 'a', 'b'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log);
  const u = st.units[0], t = st.zug.tueten; assert.equal(t.length, 4); assert.ok(t.every(b => !b.kurz));
  let vor = u; for (const b of t) { const d = Math.hypot(b.x - vor.x, b.y - vor.y); assert.ok(d > 0.4 && d < 1.05, `Abstand ${d}`); vor = b; }
  assert.equal(st.objective.done, 0, 'erst die Abgabe zählt');
  const C = ch(st, 'C'); assert.ok(bis(st, nutze(C), () => st.zug.fertig === 4, log)); assert.equal(st.zug.tueten.length, 0); assert.equal(st.objective.done, 4);
  kaufe(st, ['g'], log); const da = C.wegBis; assert.ok(da > st.time);
  tick(st, 0, [nutze(C)()]); assert.ok(bis(st, null, () => st.zug.fertig === 5, log), 'sie wartet an der Tür, ein Tipp genügt'); assert.ok(st.time >= da && log.some(e => e.was === 'gleich'));
});

test('Unlimited Credits: Wer hineinläuft, wirft ab dieser Stelle alles um; die Ware ist wieder im Regal, Chaos steigt', () => {
  const st = start('vormittag'), log = []; st.enemies.length = 0;
  kaufe(st, ['h', 'o', 'a', 'b'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log);
  const b = st.zug.tueten[2], o = st.objs[b.o]; assert.equal(o.vorrat, 0);
  st.enemies.push({ ...start('vormittag').enemies[1], i: 0, x: b.x, y: b.y, patrol: [[2, 13]].map(([x, y]) => ({ x, y, wait: 0, dir: null })), path: [{ x: 6, y: 9 }], wartet: 1 }); log.length = 0; log.push(...tick(st, T));
  const e = log.find(x => x.was === 'um'); assert.ok(e, 'niemand gestolpert'); assert.equal(e.n, 2); assert.equal(st.zug.tueten.length, 2); assert.equal(o.vorrat, 1); assert.ok(st.meter > Z.chaos);
});

test('Unlimited Credits: Durch die eigenen Tüten geht es nur mit zweitem Tipp, und dann fallen sie', () => {
  const st = allein('vormittag'), log = [], u = st.units[0];
  st.zug.tueten = zugMit(st, 8);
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
  const m = { ...start('bus').enemies[1], i: 0, type: 'iw-maita', name: 'Maita', x: 12.5, y: 8.5, patrol: [], home: { x: 12, y: 8, wait: 0, dir: 0 } }; st.enemies.push(m);
  assert.ok(bis(st, null, () => log.some(e => e.was === 'maita'), log)); assert.equal(st.zug.tueten.length, 2); assert.equal(st.meter, 0);
  m.stolpert = 0; kaufe(st, ['m'], log);
  const p = ch(st, 'p'); assert.ok(bis(st, nutze(p), () => p.count === 1, log)); assert.ok(bis(st, null, () => m.state === 'distracted', log));
});

test('Unlimited Credits: volles Chaos = Hausverbot, Zeit um = Siesta; die Kasse geht erst, wenn alles leer ist', () => {
  const st = allein('vormittag'), log = [];
  assert.match(tick(st, 0, [nutze(ch(st, 'q'))()])[0].text, /Erst die Ware/);
  kaufe(st, ['h', 'o', 'a'], log); bis(st, geh(12, 5), () => frei(st.units[0]) && st.units[0].x > 12, log); st.meter = 0.96;
  const b = st.zug.tueten[1]; st.enemies.push({ ...start('vormittag').enemies[1], i: 0, x: b.x, y: b.y, patrol: [[2, 13]].map(([x, y]) => ({ x, y, wait: 0, dir: null })), path: [{ x: 6, y: 9 }], wartet: 1 }); log.push(...tick(st, T));
  assert.deepEqual([st.result, st.reason], ['fail', 'meter']); assert.equal(log.at(-1).text, M.texts.meter);
  const z = start('vormittag'); z.time = M.timeMs - 20; tick(z, 60); assert.deepEqual([z.result, z.reason], ['fail', 'time']);
});

test('„sortiert“: Christian nimmt nur Rosa, Viktor nur Türkis, beide nur vom Ende', () => {
  const st = start('vormittag'), log = []; bisNr(st, 1); assert.equal(st.variant.plan[1].art, 'sortiert'); st.enemies.length = 0;
  st.zug.tueten = zugMit(st, 5, ['C', 'V', 'V', 'C', 'C']); setz(st, 3, 8); const C = ch(st, 'C'), V = ch(st, 'V'), da = st.zug.fertig;
  assert.match(tick(st, 0, [nutze(V)()])[0].text, /Rosanes/);
  assert.ok(bis(st, nutze(C), () => st.zug.tueten.length === 3, log)); assert.equal(st.zug.fertig, da + 2, 'nur die zwei letzten');
  assert.match(tick(st, 0, [nutze(C)()])[0].text, /türkis/);
  assert.ok(bis(st, nutze(V), () => st.zug.tueten.length === 1, log)); C.wegBis = 0; assert.ok(bis(st, nutze(C), () => !st.zug.tueten.length, log)); assert.equal(st.zug.fertig, da + 5);
});

test('„fuehrung“: Touristen hängen sich an, Viktor nimmt sie nicht, die Reiseleiterin pfeift sie zurück, Christian setzt sie in den Bus', () => {
  const st = start('bus'), log = []; bisNr(st, 1); const wer = st.enemies.filter(e => /tourist/.test(e.type)), R = st.enemies.find(e => e.type === 'iw-reiseleiterin'); assert.equal(wer.length, 8);
  const nur = l => { st.enemies.forEach(e => { if (!l.includes(e)) Object.assign(e, { state: 'ko', gone: true }); }); };
  nur([wer[0]]); st.zug.tueten = zugMit(st, 2); setz(st, 8, 8); bis(st, geh(12, 8), () => frei(st.units[0]) && st.units[0].x > 12, log);
  Object.assign(wer[0], { x: 9.5, y: 6.5, patrol: [], path: [], stolpert: 0 });
  assert.ok(bis(st, null, () => log.some(e => e.was === 'mit'), log)); assert.equal(st.zug.tueten.length, 3); assert.ok(wer[0].gone); assert.equal(st.meter, 0);
  setz(st, 3, 8); assert.match(tick(st, 0, [nutze(ch(st, 'V'))()])[0].text, /Touristen trag ich nicht/);
  // gesehen: alle zurück, die Tüten bleiben
  Object.assign(st.units[0], { x: 12.5, y: 8.5 }); st.zug.spur = Array.from({ length: 40 }, (_, k) => ({ x: 12.5 - k * 0.1, y: 8.5 })); tick(st, T); Object.assign(R, { state: 'patrol', gone: false, x: 7.5, y: 8.5, dir: 0, patrol: [], home: { x: 7, y: 8, wait: 0, dir: 0 }, look: [], path: [] });
  assert.ok(bis(st, null, () => log.some(e => e.was === 'pfiff'), log)); assert.equal(st.zug.tueten.length, 2); assert.ok(!wer[0].gone && wer[0].state !== 'ko'); assert.equal(st.meter, 0, 'kein Chaos');
  // ohne eine einzige Tüte geht es auch: Er läuft Ramona selbst hinterher (sonst bliebe der letzte Tourist für immer im Laden)
  nur([wer[1]]); st.zug.tueten = []; setz(st, 8, 11); Object.assign(wer[1], { state: 'patrol', gone: false, x: 10.5, y: 11.5, patrol: [], path: [], stolpert: 0 }); assert.ok(bis(st, null, () => st.zug.tueten.length === 1, log));
  nur([]); st.zug.tueten = [...zugMit(st, 1), { gast: wer[0].i, sprite: 'x', x: 0, y: 0, kurz: true }]; setz(st, 11, 11); const da = st.zug.fertig;
  assert.ok(bis(st, nutze(ch(st, 'C')), () => log.some(e => e.was === 'ab' && e.gaeste === 1), log)); assert.equal(st.zug.fertig, da + 2);
});

test('„lasso“: ein Tipp führt einmal rum; zu kurz geht nicht; zwei Ständer in einer Schlinge; wer drinsteht, bleibt stehen', () => {
  const st = start('vormittag'), log = []; bisNr(st, 2); st.enemies.length = 0; const o = ch(st, 'j');
  st.zug.tueten = zugMit(st, 6); setz(st, 12, 6); assert.match(tick(st, 0, [nutze(o)()])[0].text, /acht Tüten/);
  st.zug.tueten = zugMit(st, 8); assert.ok(bis(st, nutze(o), () => o.weg, log, 20_000)); assert.equal(st.zug.tueten.length, 8, 'der Zug bleibt dran'); assert.ok(log.some(e => e.was === 'paket' && e.n === 1));
  // von Hand um beide Ständer oben rechts
  st.zug.tueten = zugMit(st, 13); setz(st, 13, 5);
  for (const [x, y] of [[17, 5], [17, 3], [13, 3], [13, 4]]) { if (ch(st, 'c').weg) break; bis(st, geh(x, y), () => ch(st, 'c').weg || (frei(st.units[0]) && Math.floor(st.units[0].x) === x && Math.floor(st.units[0].y) === y), log, 9000); }
  assert.ok(ch(st, 'c').weg && ch(st, 'e').weg); assert.ok(log.some(e => e.was === 'paket' && e.n === 2));
  // Maita mit einwickeln
  const m = { ...start('bus').enemies[1], i: 0, type: 'iw-maita', name: 'Maita', x: 12.5, y: 9.5, patrol: [], home: { x: 12, y: 9, wait: 0, dir: 0 }, stolpert: st.time + 60_000 }; st.enemies.push(m); setz(st, 11, 8);
  for (const [x, y] of [[13, 8], [13, 10], [11, 10], [11, 9]]) { if (m.schlinge) break; bis(st, geh(x, y), () => m.schlinge || (frei(st.units[0]) && Math.floor(st.units[0].x) === x && Math.floor(st.units[0].y) === y), log, 9000); }
  assert.ok(m.schlinge > st.time && m.state === 'task'); assert.ok(log.some(e => e.was === 'gefangen'));
});

test('„einwickeln“: nur im Stehen, nur mit acht Tüten; der Tipp auf die Figur legt die Schlinge, danach ist sie abgehakt', () => {
  const st = start('bus'), log = []; bisNr(st, 2); const m = st.enemies.find(e => e.type === 'iw-reiseleiterin'), B = () => ({ type: 'regel', unit: 0, was: 'einwickeln', enemy: 0 }); st.enemies = [stelle(m)];
  assert.deepEqual(M.regie.gegnerTipp(st, m), { was: 'einwickeln', enemy: 0 }); assert.equal(M.regie.gegnerTipp(st, { type: 'iw-kundin' }), null);
  st.zug.tueten = zugMit(st, 7); setz(st, 12, 6); assert.match(tick(st, 0, [B()])[0].text, /acht Tüten/);
  st.zug.tueten = zugMit(st, 9); m.path = [{ x: 13, y: 9 }]; assert.match(tick(st, 0, [B()])[0].text, /läuft noch/); m.path = [];
  Object.assign(m, { x: 7.5, y: 6.5 }); assert.match(tick(st, 0, [B()])[0].text, /Zu eng/); stelle(m);
  const da = st.zug.fertig; tick(st, 0, [B()]); assert.ok(bis(st, null, () => st.zug.fang, log, 12_000)); assert.equal(st.zug.fertig, da + 1); assert.ok(log.some(e => e.was === 'gefangen' && e.zaehlt)); assert.equal(st.zug.tueten.length, 9);
});

test('„laden“: fünfzehn Tüten um die Kasse, der Bon druckt nur, solange die Schleife zu ist', () => {
  const st = start('vormittag'), log = []; bisNr(st, 3); st.enemies.length = 0; const q = ch(st, 'q');
  st.zug.tueten = zugMit(st, 12); setz(st, 14, 10); assert.match(tick(st, 0, [nutze(q)()])[0].text, /fünfzehn/);
  st.zug.tueten = zugMit(st, 16); assert.ok(bis(st, nutze(q), () => st.zug.zahlt, log, 20_000)); bis(st, null, () => false, log, 2000); assert.ok(!st.over);
  tick(st, 0, [geh(11, 9)()]); assert.ok(bis(st, null, () => log.some(e => e.was === 'riss'), log)); assert.equal(q.count, 0);
  bis(st, geh(8, 5), () => frei(st.units[0]) && st.units[0].y < 6, log);
  assert.ok(bis(st, nutze(q), () => st.over, log, 40_000)); assert.deepEqual([st.result, st.objective.done], ['success', 27]);
});

// Bot: spielt wie jemand, der die Laufwege (im Bild gepunktet) mitliest. Er nimmt das Ziel, bei dem der Zug am wenigsten im Weg liegt,
// und spielt jeden Abschnitt nach seiner Regel. blind = achtet auf niemanden
export function bot(variantId, seed, lang = 5, blind = false) {
  const st = start(variantId, seed), u = st.units[0], log = [], zeit = {}, begehbar = (x, y) => st.walk.has(st.tiles[y * st.w + x]);
  const wohin = e => { const R = e.patrol.length ? e.patrol : [e.home], w = R[e.wp % R.length]; return e.path.length ? e.path : findPath(st.w, st.h, begehbar, Math.floor(e.x), Math.floor(e.y), w.x, w.y) || []; };
  const risiko = o => {
    const p = findPath(st.w, st.h, begehbar, Math.floor(u.x), Math.floor(u.y), o.x, o.y, 1.5) || [], n = st.zug.tueten.length + 1;
    const lage = [...st.zug.tueten.map(b => ({ x: Math.floor(b.x), y: Math.floor(b.y) })).reverse(), ...p].slice(-n), alle = new Set([...lage, ...p].map(q => `${q.x},${q.y}`));
    if (o.staender || o.ch === 'q') for (let y = o.y - 1; y <= o.y + 1; y++) for (let x = o.x - 1; x <= o.x + (o.ch === 'q' ? 3 : 1); x++) alle.add(`${x},${y}`);
    let r = p.length * 0.15;
    if (blind) return r;
    for (const e of st.enemies) {
      if (e.state === 'ko' || (e.type.includes('tourist') && st.variant.plan[st.zug.nr].art === 'fuehrung')) continue;
      if (alle.has(`${Math.floor(e.x)},${Math.floor(e.y)}`)) r += 6; wohin(e).slice(0, 9).forEach((q, i) => { if (alle.has(`${q.x},${q.y}`)) r += 3 - i * 0.2; });
    }
    return r;
  };
  const RUNDE = [[7, 8], [12, 11], [15, 11], [16, 8], [12, 5], [7, 5]]; let k = 0, raus = false, zu = 0;
  while (!st.over) {
    if (st.zug.zahlt) { bis(st, null, () => !st.zug.zahlt, log, 9000); continue; }
    const S = st.zug, A = st.variant.plan[S.nr], t0 = st.time, T0 = S.tueten, n = T0.length, da = S.fertig, last = T0.at(-1);
    const R = st.objs.filter(o => o.regal && o.vorrat > 0 && !(o.staender && !o.weg)), genug = st.enemies.some(e => e.type === 'iw-maita') ? lang - 1 : lang, C = ch(st, 'C'), V = ch(st, 'V'), offen = [C, V].filter(o => !(o.wegBis > st.time));
    let ziele;
    if (A.art === 'ziehen') ziele = n >= genug || (!R.length && n) ? offen : R;
    else if (A.art === 'sortiert') {
      if (!n) raus = false;
      const von = c => R.filter(o => 'abcmno'.includes(o.ch) === (c === 'V')), vv = T0.filter(b => b.fuer === 'V').length, cc = n - vv;
      if (n && (raus || (vv >= 3 || !von('V').length) && (cc >= 3 || !von('C').length))) { raus = true; ziele = [last.fuer === 'C' ? C : V]; }
      else ziele = !cc && vv < 3 && von('V').length ? von('V') : von('C').length ? von('C') : [last.fuer === 'C' ? C : V];
    } else if (A.art === 'fuehrung') {
      const g = T0.filter(b => b.gast != null).length, wer = st.enemies.filter(e => e.type.includes('tourist') && e.state !== 'ko').sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y));
      if (g >= 2 || (n && !wer.length && !R.length)) ziele = [C];
      else if ((n >= 2 || !R.length) && wer.length) { const w = wer[k++ % Math.min(2, wer.length)]; st.zug.trotz = 0; log.push(...tick(st, 0, [geh(Math.floor(w.x), Math.floor(w.y))()])); bis(st, null, () => S.tueten.length !== n || frei(u), log, 2500); bis(st, null, () => S.tueten.length !== n, log, 1200); ziele = null; }
      else ziele = R.length ? R : n ? [C] : [];
    } else if (A.art === 'lasso') {
      const S1 = st.objs.filter(o => o.staender && !o.weg), f = st.enemies.find(e => e.type === A.fang);
      ziele = n < 9 && R.length ? R : S1;
      if (A.fang && !S.fang && !S1.length && n >= 8 && !ziele.some(o => o.regal)) { st.zug.trotz = 0; const ev = tick(st, 0, [{ type: 'regel', unit: 0, was: 'einwickeln', enemy: f.i }]); log.push(...ev); if (ev.some(e => e.type === 'fail')) bis(st, null, () => false, log, 500); else { bis(st, null, () => S.fang || (frei(u) && S.fange == null), log, 9000); } ziele = null; }
    }
    else ziele = n >= 16 ? [ch(st, 'q')] : R;
    if (ziele) {
      let los = null;
      for (const [z, r] of ziele.map(o => [o, risiko(o)]).sort((a, b) => a[1] - b[1])) { if (r >= 5 && n >= 2 && !blind) break; if (!blind) st.zug.trotz = 0; const ev = tick(st, 0, [nutze(z)()]); log.push(...ev); if (!ev.some(e => e.type === 'fail')) { los = z; break; } }
      if (los) bis(st, null, () => st.zug.tueten.length !== n || S.fertig !== da || (frei(u) && !S.zahlt), log, 12_000);
      else if (n && ziele.length) { const [x, y] = RUNDE[k++ % RUNDE.length]; if (++zu % 12) st.zug.trotz = 0; /* eingesperrt: zweiter Tipp, drübersteigen */ log.push(...tick(st, 0, [geh(x, y)()])); bis(st, null, () => frei(u), log, 1500); }
      else bis(st, null, () => false, log, 400);
    }
    if (st.time === t0) log.push(...tick(st, T));
    zeit[A.art] = (zeit[A.art] || 0) + st.time - t0;
  }
  return { st, log, zeit };
}
for (const v of ['vormittag', 'bus']) test(`Unlimited Credits „${v}“: der Bot kauft den Laden, mit jedem Seed`, () => {
  const out = [];
  for (const seed of [1, 7, 11, 23, 42]) {
    const { st, log, zeit } = bot(v, seed), z = w => log.filter(e => e.was === w);
    out.push(`${Math.round(st.time / 1000)} s (${st.result} ${st.reason}, ${st.objective.done}/${st.objective.total}, ${Object.entries(zeit).map(([a, t]) => `${a} ${Math.round(t / 1000)}`).join(', ')}, um ${z('um').map(e => e.n).join('+') || 0}, Maita ${z('maita').length}, Pfiffe ${z('pfiff').length}, gefangen ${z('gefangen').length}, Risse ${z('riss').length}, Chaos ${st.meter.toFixed(2)})`);
    if (!process.env.LOCKER) assert.equal(st.result, 'success', `${v} Seed ${seed}: ${out.at(-1)}`);
  }
  console.log(`  ${v}: ${out.join('\n    ')}`);
});
test('Unlimited Credits: Wer auf niemanden achtet, bekommt in jedem dritten Lauf Hausverbot (seit der Führung ist der Schluss leichter)', () => {
  const out = [];
  for (const v of ['vormittag', 'bus']) for (const s of [1, 7, 11]) { const { st, log } = bot(v, s, 9, true); out.push(`${v} ${st.result} ${st.reason} ${st.objective.done} ${Math.round(st.time / 1000)} ${log.filter(e => e.was === 'um').map(e => e.n).join('+')}`); }
  if (process.env.LOCKER) console.log(out.join('\n')); else assert.ok(out.filter(x => /fail/.test(x)).length >= 2, out.join('\n'));
});
