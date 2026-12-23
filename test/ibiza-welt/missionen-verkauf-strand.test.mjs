// „Strandverkauf“: Regeln einzeln, dann ein Bot, der die Mission in beiden Varianten mit der echten Engine zu Ende spielt.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { seeded } from '../../js/quest/missions.js';
import { HANDEL as H, TYPEN, satz } from '../../js/ibiza/missionen/verkauf/strand.js';

const M = EVENT_BY_ID['iw-strandverkauf'], T = 50;
const start = (variantId, seed = 7, over = null) => createQuest({ mission: over ? { ...M, ...over } : M, setup: { layoutId: 'strand', variantId, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: seeded(seed + 1) });
const ch = (st, c) => st.objs.filter(o => o.ch === c && !o.gone);
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held;
const weit = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
// Befehl geben, bis ok() stimmt; alle Ereignisse landen in log
function bis(st, cmd, ok, log = [], maxMs = 60_000, stopp = null) {
  const ende = st.time + maxMs; let zuletzt = -1e9;
  while (!st.over && !ok() && st.time < ende) {
    if (stopp?.()) return false;
    const gib = cmd && frei(st.units[0]) && st.time - zuletzt >= 400;
    if (gib) zuletzt = st.time;
    log.push(...tick(st, T, gib ? [cmd()].filter(Boolean) : []));
  }
  return ok();
}
const nutze = o => () => ({ type: 'interact', unit: 0, obj: o.id });
const geh = (x, y) => () => ({ type: 'move', unit: 0, to: { x: x + 0.5, y: y + 0.5 } });
const setz = (st, x, y) => { Object.assign(st.units[0], { x: x + 0.5, y: y + 0.5, path: [], intent: null, busy: null, goal: null, held: null }); };
const leer = st => { st.enemies.length = 0; };   // Regeln einzeln: ohne Personal

test('Strandverkauf: angemeldet, zwei Varianten, je zwölf Gäste mit je drei Sätzen, alle Figuren erreichbar', () => {
  assert.ok(M && M.solo === 'micha' && M.nofight && M.finish === 'goal' && M.mirror === false);
  assert.deepEqual(M.layouts[0].variants.map(v => v.id), ['mittag', 'siesta']);
  for (const v of M.layouts[0].variants) {
    const st = start(v.id), G = st.objs.filter(o => o.gast);
    assert.equal(G.length, 12); assert.deepEqual(TYPEN.map(t => G.filter(o => o.typ === t).length), v.mix);
    for (const o of G) for (const t of TYPEN) assert.ok(satz(o.ch, t).length > 10);
    // reicht ohne Engländer und Hildegard nicht allein mit sicheren Käufern: Man braucht mindestens einen zweiten Weg
    assert.ok(v.mix[0] + 1 + 3 < H.ziel && v.mix[0] + v.mix[2] + 1 + 3 >= H.ziel);
    for (const e of v.enemies) assert.ok(ENEMY_TYPES[e.type], e.type);
    const u = st.units[0], seen = new Set([`${Math.floor(u.x)},${Math.floor(u.y)}`]), q = [[Math.floor(u.x), Math.floor(u.y)]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && st.walk.has(st.tiles[(y + dy) * st.w + x + dx])) { seen.add(k); q.push([x + dx, y + dy]); } } }
    for (const o of st.objs) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${o.x + dx},${o.y + dy}`)), `${v.id}: ${o.ch} unerreichbar`);
    for (const e of v.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${v.id}: ${e.type} ${p}`);
  }
  const typen = seed => start('mittag', seed).objs.filter(o => o.gast).map(o => o.typ).join();
  assert.notEqual(typen(1), typen(2)); assert.equal(typen(3), typen(3));
});

test('Strandverkauf: ansprechen, Ware holen, verkaufen; ohne Ware kein Verkauf, ein Petzer kauft nie', () => {
  const st = start('mittag'); leer(st);
  const g = st.objs.find(o => o.typ === 'kauft'), p = st.objs.find(o => o.typ === 'petzt'), log = [];
  setz(st, g.x, g.y + 1);
  assert.ok(bis(st, nutze(g), () => g.bekannt, log)); assert.ok(log.some(e => e.type === 'hv' && e.was === 'fragt' && e.sagt === satz(g.ch, 'kauft')));
  assert.equal(tick(st, 0, [nutze(g)()])[0].type, 'fail');
  setz(st, 74, 171); assert.ok(bis(st, nutze(ch(st, 'd')[0]), () => st.units[0].stapel === H.trage, log)); assert.equal(st.hv.lager, H.lager - H.trage);
  setz(st, g.x, g.y + 1); assert.ok(bis(st, nutze(g), () => g.count === 1, log));
  assert.equal(st.units[0].stapel, H.trage - 1); assert.equal(st.objective.done, 1);
  assert.equal(tick(st, 0, [nutze(g)()])[0].text, 'Der hat schon eine.');
  p.bekannt = true; assert.match(tick(st, 0, [nutze(p)()])[0].text, /Eis/);
});

test('Strandverkauf: Eingraben macht unsichtbar, die Ware liegt noch da; die Streife nimmt nur Getragenes', () => {
  const st = start('mittag'), u = st.units[0], log = []; st.enemies.length = 1;
  const s = st.enemies[0]; Object.assign(s, { patrol: [], home: { x: 60, y: 188, wait: 0, dir: 0 }, x: 60.5, y: 188.5, dir: 0 });
  setz(st, 65, 188); u.thing = 'wallet'; u.stapel = 3;
  log.push(...tick(st, T, [{ type: 'regel', unit: 0, was: 'graben' }]));
  assert.equal(u.thing, null); assert.equal(ch(st, 'h')[0].drin, 3);
  bis(st, null, () => false, log, 6000); assert.ok(!log.some(e => e.type === 'talk'), 'ohne Ware kein Gast der Streife');
  assert.ok(bis(st, nutze(ch(st, 'h')[0]), () => u.stapel === 3, log)); assert.equal(ch(st, 'h').length, 0);
  assert.ok(bis(st, null, () => s.state === 'suspicious', log)); assert.match(tick(st, 0, [{ type: 'regel', unit: 0, was: 'graben' }])[0].text, /guckt/);
  assert.ok(bis(st, null, () => log.some(e => e.type === 'talk' && e.beschlag === 3), log)); assert.equal(u.thing, null); assert.equal(st.hv.weg, 3);
});

test('Strandverkauf: Petze ruft die Streife nur bei Ware im Kreis, ein Eis macht sie still', () => {
  const st = start('mittag'), u = st.units[0], p = st.objs.find(o => o.typ === 'petzt'), log = []; st.enemies.length = 1;
  const s = st.enemies[0]; Object.assign(s, { patrol: [], x: p.x + 14.5, y: p.y - 2.5, home: { x: p.x + 14, y: p.y - 3, wait: 0, dir: 0 }, dir: 0 });
  setz(st, p.x, p.y - 2);
  bis(st, null, () => false, log, 4000); assert.ok(!log.some(e => e.was === 'petzt'));
  u.thing = 'wallet'; u.stapel = 1;
  assert.ok(bis(st, null, () => log.some(e => e.was === 'petzt'), log)); assert.ok(log.some(e => e.was === 'moment')); assert.equal(s.state, 'distracted');
  u.thing = 'eis'; u.stapel = 0; assert.ok(bis(st, nutze(p), () => p.typ === 'still', log)); assert.equal(u.thing, null);
});

test('Strandverkauf: Reklamation: erwischt = Verkauf zurück und beim nächsten Mal behalten, Christian = endgültig, abgehängt = Frist vorbei', () => {
  const neu = () => { const st = start('mittag'), z = st.objs.find(o => o.typ === 'zurueck'); st.enemies = st.enemies.filter(e => e.type === 'christian'); st.enemies[0].i = 0; Object.assign(z, { bekannt: true }); Object.assign(st.units[0], { thing: 'wallet', stapel: 1 }); setz(st, z.x, z.y - 1); assert.ok(bis(st, nutze(z), () => z.count === 1)); return { st, z, u: st.units[0] }; };
  let { st, z, u } = neu(), log = [];
  assert.ok(bis(st, null, () => log.some(e => e.type === 'talk' && e.umtausch), log)); assert.equal(st.objective.done, 0); assert.equal(st.hv.lager, H.lager + 1); assert.equal(z.typ, 'kauft'); assert.ok(!z.unterwegs);
  ({ st, z, u } = neu()); log = [];
  const C = st.enemies[0]; setz(st, Math.floor(C.x), Math.floor(C.y) - 2); // hinter Christian warten
  assert.ok(bis(st, null, () => z.beraten, log)); bis(st, null, () => false, log, 60_000); assert.equal(st.objective.done, 1); assert.ok(!log.some(e => e.umtausch));
  ({ st, z, u } = neu()); log = []; C.x = 1.5;
  st.enemies[0].x = 200.5; st.enemies[0].home = { x: 200, y: 185, wait: 0, dir: 0 }; let k = 0; const weg = [[50, 186], [105, 184]];
  assert.ok(bis(st, () => { const [x, y] = weg[k++ % 2]; return geh(x, y)(); }, () => log.some(e => e.was === 'frist' || e.umtausch), log, 90_000)); // rennt einfach hin und her
});

test('Strandverkauf: Dosenbier macht aus Engländern Kunden und ein Gesangsverein lockt die Streife', () => {
  const st = start('mittag'), u = st.units[0], e = ch(st, 'e')[0], log = [];
  st.enemies = st.enemies.filter(x => x.type === 'iw-tommy' || x.type === 'iw-streife').map((x, i) => Object.assign(x, { i }));
  setz(st, e.x - 1, e.y - 1); assert.match(tick(st, 0, [nutze(e)()])[0].text, /Beer first/);
  u.thing = 'bier'; assert.ok(bis(st, nutze(e), () => e.durst0, log)); assert.ok(st.enemies.filter(x => x.type === 'iw-tommy').every(x => x.calmUntil === Infinity));
  u.thing = 'wallet'; u.stapel = 3; u.immuneUntil = 1e9; assert.ok(bis(st, nutze(e), () => e.count === 3, log)); assert.equal(st.objective.done, 3); assert.equal(u.thing, null);
  assert.ok(bis(st, nutze(e), () => log.some(x => x.was === 'gesang'), log));
});

test('Strandverkauf: Der Sondengänger gräbt Vergrabenes aus, die Strandmuschel ist sicher', () => {
  const st = start('siesta'), u = st.units[0], log = []; st.enemies = st.enemies.filter(e => e.type === 'iw-sonde').map((x, i) => Object.assign(x, { i }));
  setz(st, 86, 185); u.thing = 'wallet'; u.stapel = 3; tick(st, T, [{ type: 'regel', unit: 0, was: 'graben' }]);
  assert.ok(bis(st, null, () => log.some(e => e.was === 'gefunden'), log)); assert.equal(st.hv.weg, 1, 'eins nach dem anderen'); assert.equal(ch(st, 'h')[0].drin, 2);
  const v = ch(st, 'v')[0]; setz(st, v.x + 1, v.y); u.thing = 'wallet'; u.stapel = 2; assert.ok(bis(st, nutze(v), () => v.drin === 2, log));
  bis(st, null, () => false, log, 90_000); assert.equal(v.drin, 2); assert.ok(bis(st, nutze(v), () => u.stapel === 2, log));
});

test('Strandverkauf: gescheitert, wenn zu viel beschlagnahmt ist (Grund „leer“) oder die Sonne weg ist (Grund „time“)', () => {
  const st = start('mittag'), log = []; st.hv.lager = 9; st.units[0].thing = 'wallet'; st.units[0].stapel = 3; st.hv.weg = 6; st.enemies.length = 1;
  Object.assign(st.enemies[0], { patrol: [], x: 60.5, y: 188.5, dir: 0 }); setz(st, 63, 188);
  bis(st, null, () => st.over, log, 30_000); assert.deepEqual([st.result, st.reason], ['fail', 'leer']); assert.equal(log.at(-1).text, M.texts.leer);
  const z = start('siesta'); z.time = M.timeMs - 100; tick(z, 200); assert.deepEqual([z.result, z.reason], ['fail', 'time']);
});

// ---------- Bot ----------
// Spielt wie jemand, der die Hinweise liest: erst mit leeren Händen fragen, dann liefern, bei Gefahr eingraben, Reklamationen zu Christian.
function bot(variantId, seed) {
  const st = start(variantId, seed), u = st.units[0], log = [], n = () => (u.thing === 'wallet' ? u.stapel : 0);
  const gefahr = () => st.enemies.some(e => e.type === 'iw-streife' && !['talk', 'ko'].includes(e.state) && weit(e, u) < 9.5);
  const stopp = () => n() > 0 && gefahr() && !st.enemies.some(e => e.type === 'iw-streife' && e.state === 'suspicious' && e.seen === 0);
  const nah = l => l.sort((a, b) => weit(a, u) - weit(b, u))[0];
  const petzNah = o => st.objs.some(p => p.typ === 'petzt' && weit(p, o) < H.petzR + 0.5);
  while (!st.over && st.time < 1_200_000) {
    const T0 = st.time;
    const rekla = st.enemies.find(e => e.obj != null && e.state !== 'ko'), C = st.enemies.find(e => e.type === 'christian');
    const haufen = nah([...ch(st, 'h'), ...ch(st, 'v').filter(o => o.drin)]);
    if (n() && gefahr()) { // Ware weg, warten, bis die Luft rein ist
      if (st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] !== ':') bis(st, geh(76, 168), () => frei(u) && weit(u, { x: 76.5, y: 168.5 }) < 1.5, log, 8000);
      else { log.push(...tick(st, T, [{ type: 'regel', unit: 0, was: 'graben' }])); if (!n()) bis(st, null, () => !gefahr(), log, 20_000); else bis(st, null, () => false, log, 300); }
    } else if (rekla && weit(rekla, u) < 14 && C) bis(st, geh(Math.floor(C.x), Math.floor(C.y) - 2), () => rekla.obj == null, log, 15_000, stopp);
    else if (!n() && u.thing == null && st.objs.some(o => o.gast && !o.bekannt)) bis(st, nutze(nah(st.objs.filter(o => o.gast && !o.bekannt))), () => false, log, 4000, () => stopp() || (frei(u) && st.time > T0 + 1500));
    else if (u.thing === 'bier') bis(st, nutze(ch(st, 'e')[0]), () => u.thing !== 'bier', log, 30_000);
    else if (n()) {
      const ziele = st.objs.filter(o => o.gast && ['kauft', 'zurueck'].includes(o.typ) && !o.count && !o.unterwegs && !petzNah(o)), e = ch(st, 'e')[0];
      if (e.durst0 && e.count < 3) ziele.push(e);
      const o = nah(ziele.length ? ziele : st.objs.filter(q => q.gast && ['kauft', 'zurueck'].includes(q.typ) && !q.count && !q.unterwegs)), vor = o?.count;
      if (o) bis(st, nutze(o), () => o.count > vor, log, 30_000, stopp); else bis(st, null, () => false, log, 1000);
    } else if (haufen) bis(st, nutze(haufen), () => n() > 0, log, 30_000);
    else if (!ch(st, 'e')[0].durst0) bis(st, nutze(ch(st, 'k')[0]), () => u.thing === 'bier', log, 30_000);
    else bis(st, nutze(ch(st, 'd')[0]), () => n() > 0, log, 40_000);
    if (st.time === T0) log.push(...tick(st, T));
  }
  return { st, log };
}
for (const v of ['mittag', 'siesta']) test(`Strandverkauf „${v}“: der Bot verkauft zehn Stück, mit jedem Seed`, () => {
  const out = [];
  for (const seed of [1, 2, 3, 7, 11]) {
    const { st, log } = bot(v, seed), z = w => log.filter(e => e.was === w).length;
    out.push(`${Math.round(st.time / 1000)} s (${st.result} ${st.reason}, verkauft ${st.objective.done}, weg ${st.hv.weg}, vergraben ${z('graben')}, petzt ${z('petzt')}, rekl ${z('reklamiert')}/${z('beraten')}/${log.filter(e => e.umtausch).length})`);
    if (!process.env.LOCKER) assert.equal(st.result, 'success', `${v} Seed ${seed}: ${out.at(-1)}`);
  }
  console.log(`  ${v}: ${out.join('\n    ')}`);
});
