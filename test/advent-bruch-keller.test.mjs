import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick } from '../js/quest/engine.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';

// v18: die sechs Türchen im Bruch und im Keller, mit der echten Engine durchgespielt (ohne Browser).
// Der Lösungsweg je Tür ist fest (Reihenfolge der Wegpunkte und Aktionen). Nur das Abpassen ist frei: Vor jeder Etappe wartet der
// Spieler, bis die Lücke da ist. Ob sie da ist, sagt die Engine selbst: Die Etappe wird auf einer Kopie des Spielstands vorgespielt,
// und erst wenn dort niemand misstrauisch wird, läuft sie wirklich. So hängt nichts am Zufall, und es funktioniert mit jedem Seed
// (Wachen starten je nach Seed an einem anderen Punkt ihrer Runde, Kisten und Tannen sind anders verteilt).
const SEEDS = [1, 2, 3, 5, 8, 13, 21, 34, 4711, 20261224];
const DT = 50;

// Zufall mit sichtbarem Zustand, damit die Kopie denselben Zufall weiterwürfelt
function mkRng(x) {
  const s = { x: (x >>> 0) || 1 };
  const f = () => { s.x ^= s.x << 13; s.x >>>= 0; s.x ^= s.x >>> 17; s.x ^= s.x << 5; s.x >>>= 0; return s.x / 4294967296; };
  f.s = s;
  return f;
}
function fork(st) {
  const { rng, ...rest } = st, c = structuredClone(rest);
  c.rng = mkRng(rng.s.x);
  return c;
}
function start(id, seed, who) {
  const m = EVENT_BY_ID[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID[who])], rng: mkRng(seed + 1) });
}
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y);
const tileOf = u => [Math.floor(u.x), Math.floor(u.y)];
const BAD = new Set(['talk', 'suspicious', 'heard', 'bang']); // gesehen, gehört, festgequatscht

// Schritte einer Etappe: [Befehl oder null, fertig(st) → bool]
const go = (x, y) => [{ type: 'move', unit: 0, to: { x: x + 0.5, y: y + 0.5 } }, st => { const u = st.units[0]; return !u.path.length && !u.held && Math.floor(u.x) === x && Math.floor(u.y) === y; }];
const use = (x, y, done) => [st => ({ type: 'interact', unit: 0, obj: objAt(st, x, y).id }), st => { const u = st.units[0]; return !u.busy && !u.intent && !u.held && done(st, objAt(st, x, y), u); }];
const rest = ms => [null, (st, t) => t >= ms];
// Dose wärmen: stehen bleiben, bis es fertig ist, dann sofort Stopp (zählt erst dann)
const warm = (x, y) => [[st => ({ type: 'interact', unit: 0, obj: objAt(st, x, y).id }), st => !!st.units[0].busy?.ready], [{ type: 'stop', unit: 0 }, () => true]];

// Schritte abspielen. Liefert die Events; bricht ab, wenn stop(ev) etwas findet oder ein Schritt nicht fertig wird.
function runSteps(st, steps, { stop = null, max = 40_000 } = {}) {
  const out = [];
  for (const [cmd, done] of steps) {
    let t = 0, c = typeof cmd === 'function' ? cmd(st) : cmd;
    for (;;) {
      const ev = tick(st, DT, c ? [c] : []);
      c = null; t += DT;
      out.push(...ev);
      if (stop && ev.some(stop)) return { ev: out, ok: false, why: ev.find(stop).type };
      if (st.over) return { ev: out, ok: true };
      if (done(st, t)) break;
      if (t >= max) return { ev: out, ok: false, why: 'dauert zu lange' };
    }
  }
  return { ev: out, ok: true };
}

// Ein Spieler, der Lücken abpasst. leg(): warten, bis die Etappe (und danach linger ms Stehen am Ende) ungesehen durchgeht, dann laufen.
function player(id, seed, who) {
  const st = start(id, seed, who), log = [];
  const bad = e => (BAD.has(e.type) && (e.unit == null || e.unit === 0)) || (e.type === 'noise' && e.kind === 'clink'); // auch Klirren gilt als Fehler
  const p = {
    st, u: st.units[0], log,
    wait(ms) { for (let t = 0; t < ms && !st.over; t += DT) log.push(...tick(st, DT)); },
    // check(kopie): zusätzliche Bedingung am Ende der Probe (z. B. „alle Stecker noch draußen“); soft: bei Ungeduld false statt Fehler
    leg(name, steps, { linger = 4000, patience = 70_000, check = null, soft = false } = {}) {
      const t0 = st.time;
      for (;;) {
        assert.ok(!st.over, `${id}/${seed}: Mission vorbei vor „${name}“ (${st.reason})`);
        const f = fork(st), r = runSteps(f, [...steps, rest(linger)], { stop: bad });
        if (r.ok && (!check || check(f))) break;
        if (soft && st.time - t0 >= patience) return false;
        assert.ok(st.time - t0 < patience, `${id}/${seed}: keine Lücke für „${name}“ in ${patience / 1000} s (zuletzt: ${r.ok ? 'Bedingung' : r.why})`);
        log.push(...tick(st, DT), ...tick(st, DT), ...tick(st, DT), ...tick(st, DT));
      }
      const r = runSteps(st, steps);
      assert.ok(r.ok, `${id}/${seed}: „${name}“ wurde nicht fertig`);
      log.push(...r.ev);
      if (process.env.ADVENT_LOG) console.log(`  ${id}/${seed} ${(st.time / 1000).toFixed(1).padStart(6)} s  ${name} (gewartet ${((st.time - t0) / 1000).toFixed(1)} s inkl. Weg)`);
      return true;
    },
  };
  return p;
}
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));

// Lösung für alle Seeds spielen; prüft Erfolg, Zeitgrenze, ungesehen, Spielzeit 60–170 s (minMs für Türen mit Glückstreffer eigens)
function solveAll(id, who, solve, { minMs = 60_000, maxMs = 170_000 } = {}) {
  const times = [];
  for (const seed of SEEDS) {
    const p = player(id, seed, who);
    solve(p);
    const end = p.log.find(e => e.type === 'end');
    assert.ok(end, `${id}/${seed}: nicht zu Ende gespielt`);
    assert.equal(end.result, 'success', `${id}/${seed}: ${end.reason} – ${end.text}`);
    assert.equal(p.st.caught, 0, `${id}/${seed}: unterwegs erwischt`);
    assert.ok(p.st.time <= p.st.timeLimit, `${id}/${seed}: Zeitgrenze`);
    times.push(p.st.time);
  }
  const s = times.map(t => Math.round(t / 1000)), avg = s.reduce((a, b) => a + b, 0) / s.length;
  console.log(`# ${id}: Lösungszeit ${Math.min(...s)}–${Math.max(...s)} s, im Mittel ${avg.toFixed(0)} s (Seeds ${SEEDS.join(', ')}: ${s.join(', ')} s), Zeitgrenze ${EVENT_BY_ID[id].timeMs / 1000} s`);
  assert.ok(Math.min(...times) >= minMs && Math.max(...times) <= maxMs, `${id}: Lösungszeit ${Math.min(...s)}–${Math.max(...s)} s liegt nicht in ${minMs / 1000}–${maxMs / 1000} s`);
  return times;
}
const finish = p => { const ev = tick(p.st, 0, [{ type: 'extract' }]); p.log.push(...ev); };

// ---------------------------------------------------------------- Tür 2: Dritte Kiste von links (Keller)
// Regal oben, „dritte von links“ zuerst, dann die Nachbarn, zuletzt die zwei Kisten im hinteren Gewölbe. Nach jeder Kiste in Deckung.
// [Kiste x, y, Deckung danach, Zwischenhalt davor]
const KISTEN = [[10, 1, [8, 3]], [12, 1, [13, 3]], [14, 1, [14, 3]], [16, 2, [14, 3]], [8, 1, [8, 3]], [6, 1, [7, 3]], [2, 9, [3, 7]], [4, 9, [3, 7]], [14, 10, [10, 8], [10, 8]], [16, 8, [16, 7], [16, 7]]];
function solveKiste(p) {
  const opened = (st, o) => o.open;
  for (const [x, y, hide, via] of KISTEN) {
    if (p.st.objective.done >= 3) break;
    if (via) p.leg(`Zwischenhalt ${via}`, [go(...via)]);
    p.leg(`Kiste ${x},${y}`, [use(x, y, opened), go(...hide)]);
  }
  if (p.u.x > 12) p.leg('Zwischenhalt', [go(10, 8)]);
  p.leg('zurück zur Treppe', [go(1, 2)]);
  finish(p);
}
test('Tür 2 „Dritte Kiste von links“: Kisten der Reihe nach öffnen, Deko finden, zurück zur Treppe (jeder Seed)', () => {
  // je nach Seed liegen die drei Teile in den ersten oder den letzten Kisten: Glück verkürzt, deshalb die weite Untergrenze
  solveAll('dritte-kiste', 'micha', solveKiste, { minMs: 45_000 });
});

// ---------------------------------------------------------------- Tür 10: Hashrate (Keller)
// In die Rig-Halle und die drei Stecker von innen ziehen, immer hinter Hildegard her: oben, rechts, unten. Von unten bis wieder nach
// oben hat sie den längsten Weg, deshalb ist der untere der letzte. Steckt sie doch einen wieder ein, geht es von vorn los.
const STECKER = [[14, 2], [19, 7], [9, 11]];
function solveHashrate(p) {
  const st = p.st, out = s => STECKER.filter(([x, y]) => objAt(s, x, y).count > 0).length, pulled = (s, o) => o.count > 0 || s.over;
  const still = n => f => f.over || out(f) === n, o = { soft: true, patience: 60_000 };
  p.leg('in die Halle', [go(4, 4), go(7, 4)]);
  for (let round = 0; !st.over && round < 6; round++) {
    p.leg('hinter die Rigs', [go(15, 4)]);
    if (!p.leg('Stecker oben', [use(14, 2, pulled), go(15, 4)], { ...o, linger: 16_000, check: still(1) })) continue;
    if (!p.leg('Stecker rechts', [use(19, 7, pulled), go(17, 7)], { ...o, linger: 9000, check: still(2) })) continue;
    if (!p.leg('nach unten', [go(16, 9)], { ...o, linger: 1000, check: still(2) })) continue;
    p.leg('Stecker unten', [use(9, 11, pulled)], { ...o, linger: 0, check: f => f.over });
  }
}
test('Tür 10 „Hashrate“: drei Stecker von innen ziehen, immer hinter Hildegard her (jeder Seed)', () => {
  // eine Runde hinter Hildegard her dauert für einen Könner 30 bis 60 s; wer die Runde erst lernen muss, braucht zwei oder drei
  solveAll('hashrate', 'christian', solveHashrate, { minMs: 30_000 });
});

// ---------------------------------------------------------------- Tür 18: Glühbier (Keller)
// Dreimal: Dose aus dem Kasten, zur Heizung, vier Sekunden stehen bleiben, weg, bevor sie platzt.
function solveGluehbier(p) {
  const dose = (s, o, u) => u.thing === 'dose', hin = [[7, 10], [11, 10], [14, 10], [16, 7]], her = [[14, 10], [11, 10], [7, 10], [2, 7]];
  for (let k = 1; k <= 3; k++) {
    p.leg(`Dose ${k} holen`, [use(1, 3, dose), go(2, 7)]);
    for (const c of hin) p.leg(`hin: Deckung ${c}`, [go(...c)]);
    p.leg(`Dose ${k} wärmen`, [go(16, 6), ...warm(16, 5), ...(k < 3 ? [go(16, 7)] : [])], { check: f => f.over || f.objective.done === k });
    if (k < 3) for (const c of her) p.leg(`zurück: Deckung ${c}`, [go(...c)]);
  }
}
test('Tür 18 „Glühbier“: drei Dosen holen, wärmen, rechtzeitig weg (jeder Seed)', () => {
  solveAll('gluehbier', 'christian', solveGluehbier);
});

// ---------------------------------------------------------------- Tür 4: Plus 70 Prozent (Bruch)
// Unten am Stand vorbei von Schilf zu Schilf durchs Südtor in die Schonung, Säge an der Hütte holen, die südliche Tanne fällen,
// wenn beide Streifen weit genug weg sind, im Schilf abwarten, bis am Stumpf keiner mehr sucht, und denselben Weg zurück zum Auto.
function solvePlus70(p) {
  const hops = (name, list) => { for (const c of list) p.leg(`${name} ${c}`, [go(...c)]); };
  hops('zur Schonung', [[6, 10], [11, 10], [14, 10], [16, 10], [19, 9], [20, 4]]);
  p.leg('Säge nehmen', [use(19, 1, (s, o, u) => u.thing === 'saege'), go(20, 4)]);
  hops('zur Tanne', [[19, 9]]);
  p.leg('Tanne fällen', [use(17, 7, (s, o, u) => u.thing === 'baum'), go(19, 9)], { linger: 8000 });
  hops('zum Auto', [[16, 10], [14, 10], [11, 10], [6, 10], [2, 9]]);
}
test('Tür 4 „Plus 70 Prozent“: Säge holen, Tanne fällen, wenn die Streife weg ist, Baum zum Auto (jeder Seed)', () => {
  // ein Könner, der jede Lücke sofort nimmt, ist in einer Dreiviertelminute durch
  solveAll('plus-70', 'christian', solvePlus70, { minMs: 40_000 });
});

// ---------------------------------------------------------------- Tür 12: Der ist schief (Bruch)
// Markierband am Ende der Schonung holen, dann die drei Tannen der Reihe nach prüfen (Mitte von der vierten Reihe aus, Südost von der
// ruhigen sechsten, Nordwest von der zweiten), bis die gerade dabei ist, und zurück zum Start. Zwischen den Etappen im Schilf.
function solveSchief(p) {
  const st = p.st, checked = (s, o) => o.open, found = () => st.objective.done >= 1, hops = list => { for (const c of list) p.leg(`Schilf ${c}`, [go(...c)]); };
  hops([[8, 8], [15, 6], [20, 2]]);
  p.leg('Band nehmen', [use(20, 1, (s, o, u) => u.thing === 'band')]);
  hops([[15, 6]]);
  p.leg('Tanne Mitte', [go(10, 7), use(10, 6, checked), go(8, 8)]);
  if (!found()) { hops([[11, 11]]); p.leg('Tanne Südost', [go(15, 11), use(15, 10, checked), go(11, 11)]); hops([[8, 8]]); }
  if (!found()) { hops([[6, 4], [4, 2]]); p.leg('Tanne Nordwest', [go(6, 3), use(6, 2, checked), go(4, 2)]); }
  p.leg('zurück zum Start', [go(1, 11)]);
  finish(p);
}
test('Tür 12 „Der ist schief“: Band holen, Tannen prüfen, bis die gerade gefunden ist (jeder Seed)', () => {
  // steht die gerade Tanne gleich als erste da, ist ein Könner in einer Dreiviertelminute durch; sonst 55 bis 80 s
  solveAll('schief', 'hildegard', solveSchief, { minMs: 40_000 });
});

// ---------------------------------------------------------------- Tür 23: Vergessen (Bruch)
// Unten am Zaun entlang von Schilf zu Schilf zum Baum an der Stationstür, ihn nehmen, wenn der Ranger mit dem Nachschub am Feuer ist,
// und denselben Weg zurück: höchstens zwei Felder am Stück, dann kurz stehen, sonst klirrt es.
const trippeln = list => list.flatMap(c => [go(...c), rest(1550)]);
function solveVergessen(p) {
  for (const c of [[3, 11], [8, 11], [13, 11], [18, 10], [18, 6]]) p.leg(`hin: Schilf ${c}`, [go(...c)]);
  p.leg('Baum nehmen', [go(18, 3), use(19, 2, (s, o, u) => u.thing === 'baum'), ...trippeln([[18, 5], [18, 6]])]);
  p.leg('zurück: Schilf 18,10', trippeln([[18, 8], [18, 10]]));
  p.leg('zurück: Schilf 13,11', trippeln([[17, 11], [15, 11], [13, 11]]));
  p.leg('zurück: Schilf 8,11', trippeln([[11, 11], [9, 11], [8, 11]]));
  p.leg('zurück: Schilf 3,11', trippeln([[6, 11], [4, 11], [3, 11]]));
  p.leg('zum Auto', [go(2, 11)]);
}
test('Tür 23 „Vergessen“: geschmückten Baum holen und in kleinen Etappen vom Hof tragen, ohne Klirren (jeder Seed)', () => {
  solveAll('vergessen', 'micha', solveVergessen);
});

// ================================================================ Die Hindernisse greifen wirklich
const run = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += DT) ev.push(...tick(st, DT, t ? [] : cmds)); return ev; };
const until = (st, cond, max = 60_000) => { const ev = []; for (let t = 0; t < max && !st.over && !cond(ev); t += DT) ev.push(...tick(st, DT)); assert.ok(cond(ev), 'Bedingung nicht erreicht'); return ev; };
const put = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });
const tap = (st, x, y) => ({ type: 'interact', unit: 0, obj: objAt(st, x, y).id });
const unseen = st => { st.units[0].immuneUntil = 1e12; return st; }; // nur das Hindernis soll wirken, nicht die Wachen

test('Tür 2 Hindernis: falsche Kisten halten fest, die Deko liegt je nach Seed woanders', () => {
  const third = new Set();
  for (const seed of SEEDS) {
    const st = unseen(start('dritte-kiste', seed, 'micha')), boxes = st.objs.filter(o => o.ch === 'c'), n = c => boxes.filter(o => o.content === c).length;
    assert.deepEqual([n('hit'), n('trap'), n('empty')], [3, 3, 4]);
    assert.equal(st.objective.total, 3);
    third.add(objAt(st, 10, 1).content);
  }
  assert.ok(third.size > 1, 'die dritte Kiste von links ist nicht immer dieselbe');
  const st = unseen(start('dritte-kiste', 1, 'micha')), u = st.units[0], trap = st.objs.find(o => o.content === 'trap');
  tick(st, 0, [{ type: 'interact', unit: 0, obj: trap.id }]);
  const ev = until(st, e => has(e, 'use'), 30_000), e = ev.find(x => x.type === 'use');
  assert.equal(e.content, 'trap');
  assert.match(e.text, /Controller/);
  assert.ok(u.held && u.held.until - st.time > 4500, 'hängt rund 5 s fest');
  assert.equal(tick(st, 0, [{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }]).find(x => x.type === 'fail').reason, 'held');
  run(st, 4000);
  assert.ok(u.held, 'nach 4 s immer noch am Controller');
  assert.equal(st.objective.done, 0);
});

test('Tür 10 Hindernis: Hildegard steckt einen gezogenen Stecker auf ihrer Runde wieder ein', () => {
  for (const [x, y] of STECKER) {
    const st = unseen(start('hashrate', 3, 'christian'));
    tick(st, 0, [tap(st, x, y)]);
    until(st, () => st.objective.done === 1, 30_000);
    const ev = until(st, () => st.objective.done === 0, 50_000), r = ev.find(e => e.type === 'reset');
    assert.ok(r && st.enemies[r.enemy].type === 'hildegard', `Stecker ${x},${y}: Hildegard war es`);
    assert.ok(['Wer hat das denn wieder rausgezogen?', 'Das gehört so nicht!'].includes(r.say));
    assert.equal(objAt(st, x, y).count, 0);
    assert.ok(!st.over);
  }
});

test('Tür 18 Hindernis: wer an der Heizung stehen bleibt, dem platzt die Dose, und der Knall ruft beide Pinguine', () => {
  const st = unseen(start('gluehbier', 2, 'christian')), u = st.units[0];
  tick(st, 0, [tap(st, 1, 3)]);
  until(st, () => u.thing === 'dose');
  // ohne Dose geht es nicht
  const st0 = unseen(start('gluehbier', 2, 'christian'));
  assert.equal(tick(st0, 0, [tap(st0, 16, 5)]).find(e => e.type === 'fail').reason, 'needs');
  put(u, 16, 6);
  tick(st, 0, [tap(st, 16, 5)]);
  const ev = until(st, e => has(e, 'bang'), 10_000), ready = ev.findIndex(e => e.type === 'holdReady'), bang = ev.findIndex(e => e.type === 'bang');
  assert.ok(ready >= 0 && ready < bang, 'erst fertig, dann zu lange');
  assert.equal(ev[bang].text, 'PENG!');
  const n = ev.find(e => e.type === 'noise' && e.kind === 'bang');
  assert.ok(n.enemies.includes(0) && n.enemies.includes(1), `beide Pinguine kommen (${n.enemies})`);
  assert.equal(st.objective.done, 0, 'geplatzt zählt nicht');
  // rechtzeitig weg: zählt
  const ok = unseen(start('gluehbier', 2, 'christian'));
  Object.assign(ok.units[0], { thing: 'dose' }); put(ok.units[0], 16, 6);
  runSteps(ok, warm(16, 5));
  assert.equal(ok.objective.done, 1);
  assert.equal(ok.units[0].thing, null);
});

test('Tür 4 Hindernis: Sägen in Hörweite lockt den Ranger an, er steht da, bevor der Baum fällt', () => {
  const st = start('plus-70', 1, 'christian'), u = st.units[0], R = st.enemies[1];
  unseen(st); put(u, 19, 9); u.thing = 'saege';
  until(st, () => R.x > 17 && R.state === 'patrol'); // die Streife ist gerade in der Schonung
  u.immuneUntil = 0;
  const ev = run(st, 9000, [tap(st, 17, 7)]);
  assert.ok(has(ev, 'noise', e => e.kind === 'work' && e.enemies.includes(1)), 'der Ranger hört die Säge');
  assert.ok(has(ev, 'talk', e => e.enemy === 1), 'und stellt den Säger');
  assert.equal(u.thing, 'saege', 'kein Baum');
  assert.equal(st.caught, 1);
  // ohne Säge geht gar nichts
  const st0 = unseen(start('plus-70', 1, 'christian'));
  assert.equal(tick(st0, 0, [tap(st0, 17, 7)]).find(e => e.type === 'fail').reason, 'needs');
});

test('Tür 12 Hindernis: schief oder gerade zeigt sich erst am Baum, je nach Seed ein anderer; in Christians Reihe wird man festgequatscht', () => {
  const where = new Set();
  for (const seed of SEEDS) {
    const st = unseen(start('schief', seed, 'hildegard')), u = st.units[0], trees = st.objs.filter(o => o.ch === 'g');
    assert.equal(trees.filter(o => o.content === 'hit').length, 1);
    assert.equal(st.objective.total, 1);
    const hit = trees.find(o => o.content === 'hit'), bad = trees.find(o => o.content !== 'hit');
    where.add(`${hit.x},${hit.y}`);
    assert.equal(tick(st, 0, [{ type: 'interact', unit: 0, obj: bad.id }]).find(e => e.type === 'fail').reason, 'needs', 'ohne Band kein Prüfen');
    u.thing = 'band';
    tick(st, 0, [{ type: 'interact', unit: 0, obj: bad.id }]);
    const e1 = until(st, e => has(e, 'use')).find(e => e.type === 'use');
    assert.equal(e1.text, 'Der ist schief.');
    assert.equal(u.thing, 'band', 'das Band bleibt');
    assert.equal(st.objective.done, 0);
    tick(st, 0, [{ type: 'interact', unit: 0, obj: hit.id }]);
    const e2 = until(st, e => has(e, 'use')).find(e => e.type === 'use');
    assert.equal(e2.text, 'Der ist gerade!');
    assert.equal(u.thing, null);
    until(st, () => st.objective.done === 1, 1000);
  }
  assert.ok(where.size >= 2, `der gerade Baum steht nicht immer an derselben Stelle (${[...where]})`);
  const st = start('schief', 1, 'hildegard'), u = st.units[0];
  put(u, 9, 5);
  const ev = until(st, () => u.held, 60_000), t = ev.find(e => e.type === 'talk');
  assert.equal(st.enemies[t.enemy].type, 'christian');
  assert.equal(t.ms, 7000);
});

test('Tür 23 Hindernis: wer mit dem Baum am Stück läuft, klirrt und hat die Ranger am Hals; in Etappen bleibt es still', () => {
  const st = unseen(start('vergessen', 1, 'micha')), u = st.units[0];
  put(u, 18, 3);
  tick(st, 0, [tap(st, 19, 2)]);
  until(st, () => u.thing === 'baum');
  const ev = run(st, 6000, [{ type: 'move', unit: 0, to: { x: 18.5, y: 10.5 } }]);
  const c = ev.find(e => e.type === 'noise' && e.kind === 'clink');
  assert.ok(c, 'es klirrt');
  assert.ok(c.enemies.length >= 1 && c.enemies.every(i => st.enemies[i].type === 'ranger' || st.enemies[i].type === 'viktor'), `in Hörweite kommt jemand nachsehen (${c.enemies})`);
  assert.ok(ev.filter(e => e.type === 'noise' && e.kind === 'clink').length >= 2, 'und klirrt weiter, solange er rennt');
  // dieselbe Strecke in Etappen: still
  const q = unseen(start('vergessen', 1, 'micha'));
  put(q.units[0], 18, 3); q.units[0].thing = 'baum';
  const r = runSteps(q, trippeln([[18, 5], [18, 7], [18, 9], [18, 10]]));
  assert.ok(!has(r.ev, 'noise', e => e.kind === 'clink'));
  assert.ok(q.units[0].x < 19 && Math.floor(q.units[0].y) === 10);
});

// ================================================================ Der zweite Weg ist gangbar (je Tür eine andere Route, drei Seeds)
function altAll(id, who, solve) {
  for (const seed of SEEDS.slice(0, 3)) {
    const p = player(id, seed, who);
    solve(p);
    const end = p.log.find(e => e.type === 'end');
    assert.equal(end?.result, 'success', `${id}/${seed}: zweiter Weg`);
    assert.equal(p.st.caught, 0, `${id}/${seed}: zweiter Weg, erwischt`);
  }
}
test('Zweiter Weg Keller: Regal über das hintere Gewölbe, Stecker vom Rundgang aus, Heizung von oben an Micha vorbei', () => {
  altAll('dritte-kiste', 'micha', p => {
    const opened = (s, o) => o.open;
    p.leg('durchs hintere Gewölbe', [go(3, 7)]);
    p.leg('zum Durchgang', [go(10, 6)]);
    for (const [x, y, hide] of KISTEN.slice(0, 6)) { if (p.st.objective.done >= 3) break; p.leg(`Kiste ${x},${y}`, [use(x, y, opened), go(...hide)]); }
    for (const [x, y, hide, via] of KISTEN.slice(6)) { if (p.st.objective.done >= 3) break; if (via) p.leg('Zwischenhalt', [go(...via)]); p.leg(`Kiste ${x},${y}`, [use(x, y, opened), go(...hide)]); }
    if (p.u.x > 12 && p.u.y > 5) p.leg('Zwischenhalt', [go(10, 8)]);
    p.leg('zurück zur Treppe', [go(1, 2)]);
    finish(p);
  });
  altAll('hashrate', 'christian', p => {
    const st = p.st, out = s => STECKER.filter(([x, y]) => objAt(s, x, y).count > 0).length, pulled = (s, o) => o.count > 0 || s.over, still = n => f => f.over || out(f) === n;
    const o = { soft: true, patience: 60_000 };
    p.leg('in die Halle', [go(4, 4), go(7, 4)]);
    for (let round = 0; !st.over && round < 6; round++) {
      // alle drei vom Rundgang aus, immer hinter Hildegard her, dazwischen durch die Lücken zurück in die Halle
      p.leg('hinter die Rigs', [go(15, 4)]);
      if (!p.leg('Stecker oben vom Gang aus', [go(14, 1), use(14, 2, pulled), go(15, 4)], { ...o, linger: 12_000, check: still(1) })) continue;
      if (!p.leg('Stecker rechts vom Gang aus', [go(20, 6), use(19, 7, pulled), go(17, 7)], { ...o, linger: 6000, check: still(2) })) continue;
      if (!p.leg('nach unten', [go(16, 9)], { ...o, linger: 1000, check: still(2) })) continue;
      p.leg('Stecker unten vom Gang aus', [go(9, 12), use(9, 11, pulled)], { ...o, linger: 0, check: f => f.over });
    }
  });
  altAll('gluehbier', 'christian', p => {
    for (let k = 1; k <= 3; k++) {
      p.leg(`Dose ${k} holen`, [use(1, 3, (s, o, u) => u.thing === 'dose'), go(3, 3)]);
      p.leg('oberer Gang bis zur Kiste', [go(11, 1)]);
      p.leg('an Micha vorbei hinter die Kiste', [go(16, 3)]);
      p.leg(`Dose ${k} von oben wärmen`, [go(16, 4), ...warm(16, 5), ...(k < 3 ? [go(16, 3)] : [])], { check: f => f.over || f.objective.done === k });
      if (k < 3) { p.leg('zurück an Micha vorbei', [go(11, 1)]); p.leg('zurück zum Kasten', [go(3, 3)]); }
    }
  });
});
test('Zweiter Weg Bruch: die nördliche Tanne, die Tannen von der anderen Reihe aus, mit dem Baum mitten über den Hof', () => {
  altAll('plus-70', 'christian', p => {
    for (const c of [[6, 10], [11, 10], [14, 10], [16, 10], [19, 9], [20, 4]]) p.leg(`zur Schonung ${c}`, [go(...c)]);
    p.leg('Säge nehmen', [use(19, 1, (s, o, u) => u.thing === 'saege'), go(20, 4)]);
    p.leg('nördliche Tanne fällen', [use(17, 4, (s, o, u) => u.thing === 'baum'), go(20, 4)], { linger: 8000 });
    for (const c of [[19, 9], [16, 10], [14, 10], [11, 10], [6, 10], [2, 9]]) p.leg(`zum Auto ${c}`, [go(...c)]);
  });
  altAll('schief', 'hildegard', p => {
    const st = p.st, checked = (s, o) => o.open, found = () => st.objective.done >= 1, hops = list => { for (const c of list) p.leg(`Schilf ${c}`, [go(...c)]); };
    hops([[8, 8], [15, 6], [20, 2]]);
    p.leg('Band nehmen', [use(20, 1, (s, o, u) => u.thing === 'band')]);
    hops([[15, 6], [6, 4], [4, 2]]);
    p.leg('Tanne Nordwest von der ersten Reihe aus', [go(5, 1), use(6, 2, checked), go(4, 2)]);
    hops([[6, 4]]);
    if (!found()) p.leg('Tanne Mitte von der dritten Reihe aus', [go(10, 5), use(10, 6, checked), go(6, 4)]);
    hops([[8, 8]]);
    if (!found()) p.leg('Tanne Südost von der fünften Reihe aus', [go(15, 9), use(15, 10, checked), go(8, 8)]);
    p.leg('zurück zum Start', [go(1, 11)]);
    finish(p);
  });
  altAll('vergessen', 'micha', p => {
    for (const c of [[3, 11], [8, 9], [13, 11], [16, 8], [18, 6]]) p.leg(`hin: Schilf ${c}`, [go(...c)]);
    p.leg('Baum nehmen', [go(18, 3), use(19, 2, (s, o, u) => u.thing === 'baum'), ...trippeln([[18, 5], [18, 6]])]);
    p.leg('zurück: Schilf 16,8', trippeln([[17, 7], [16, 8]]));
    p.leg('zurück hinter den Schuppen', trippeln([[15, 9], [13, 9], [13, 11]]));
    p.leg('zurück: Schilf 8,11', trippeln([[11, 11], [9, 11], [8, 11]]));
    p.leg('zurück: Schilf 3,11', trippeln([[6, 11], [4, 11], [3, 11]]));
    p.leg('zum Auto', [go(2, 11)]);
  });
});
