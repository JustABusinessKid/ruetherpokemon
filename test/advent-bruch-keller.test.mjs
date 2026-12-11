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
  const bad = e => BAD.has(e.type) && (e.unit == null || e.unit === 0);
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
  solveAll('dritte-kiste', 'micha', solveKiste, { minMs: 20_000 });
});

// ---------------------------------------------------------------- Tür 10: Hashrate (Keller)
// In die Rig-Halle, dann die drei Stecker von innen ziehen, jeweils kurz nachdem Hildegard draußen daran vorbei ist (im Uhrzeigersinn:
// oben, rechts, unten). Steckt sie einen wieder ein, geht es mit dem von vorn los.
const STECKER = [[8, 2, [7, 4], 20_000], [15, 6, [12, 7], 12_000], [3, 7, [12, 7], 0]];
function solveHashrate(p) {
  const st = p.st, out = s => STECKER.filter(([x, y]) => objAt(s, x, y).count > 0).length;
  p.leg('in die Halle', [go(4, 4), go(7, 4)]);
  for (let round = 0; !st.over && round < 8; round++) {
    for (let k = 0; k < 3 && !st.over; k++) {
      const [x, y, hide, linger] = STECKER[k];
      if (out(st) !== k) break; // Hildegard war schneller: von vorn
      const steps = [use(x, y, (s, o) => o.count > 0 || s.over), ...(k < 2 ? [go(...hide)] : [])];
      if (!p.leg(`Stecker ${x},${y}`, steps, { linger, check: f => f.over || out(f) === k + 1, soft: true, patience: 30_000 })) break;
    }
  }
}
test('Tür 10 „Hashrate“: drei Stecker von innen ziehen, immer hinter Hildegard her (jeder Seed)', () => {
  solveAll('hashrate', 'christian', solveHashrate);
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
const GB = { heater: [15, 5], stage: [13, 5] };
test('Tür 18 „Glühbier“: drei Dosen holen, wärmen, rechtzeitig weg (jeder Seed)', () => {
  solveAll('gluehbier', 'christian', solveGluehbier);
});
