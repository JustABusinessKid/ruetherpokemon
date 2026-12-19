import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, questSummary, visibleCone, ENEMY_TYPES } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import bank from '../js/quest/advent/bank.js';
import lager from '../js/quest/advent/lager.js';
import schule from '../js/quest/advent/schule.js';

// v18 Türchen Deutsche Bank (8, 15, 22), Rabino-Lager (6, 13) und v25 Viktors Schule (20): je Tür ein fester Lösungsweg mit der echten Engine,
// dazu ein Test, dass das Hindernis greift. Die Missionen kommen direkt aus ihren Dateien (unabhängig von den anderen Schauplätzen).
const M = Object.fromEntries([...bank, ...lager, ...schule].map(m => [m.id, m]));
const TEAM = { 'zwoelf-personen': 'ramona', kuendigung: 'hildegard', schulwichteln: 'hildegard' }; // empfohlener Rüther; Bank: Christian solo
const SEEDS = [7, 1, 2, 3, 4, 5];

// ---------- Planer-Bot ----------
// Der Lösungsweg ist eine feste Folge von Etappen (von Versteck zu Versteck). Wie ein Spieler, der die Runden der Wachen kennt,
// wartet der Bot vor jeder Etappe, bis sie ungesehen geht: Er probiert die Etappe auf einer Kopie des Zustands und geht erst los,
// wenn dabei niemand misstrauisch wird. Kein Zufall: gleicher Seed, gleicher Ablauf.
const rngOf = s => () => { s.v = (s.v + 0x6D2B79F5) >>> 0; let t = Math.imul(s.v ^ (s.v >>> 15), s.v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function start(id, { seed = 7, rng = 1 } = {}) {
  const m = M[id], l = m.layouts[0], s = { v: rng >>> 0 };
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID[m.solo || TEAM[id]])], rng: rngOf(s) });
  st.rngS = s; // Zustand des Zufalls, damit die Kopie gleich weiterwürfelt
  return st;
}
function fork(st) {
  const { rng, ...rest } = st, c = structuredClone(rest);
  c.rng = rngOf(c.rngS);
  return c;
}
const T = 50, LIMIT = 0.2; // Schrittweite; so viel Misstrauen (von 1) darf eine Etappe höchstens wecken (ab 0,3 reagiert eine Wache)
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y && !o.gone);
const move = (x, y) => ({ type: 'move', unit: 0, to: { x: x + 0.5, y: y + 0.5 } });
function cmdOf(st, [kind, x, y]) {
  if (kind === 'go' || kind === 'lap') return move(x, y);
  if (kind === 'use') return { type: 'interact', unit: 0, obj: objAt(st, x, y).id };
  if (kind === 'door') return { type: 'ability', unit: 0, ability: 'plus70', target: { door: st.doors.find(d => d.x === x && d.y === y).id } };
  throw new Error(kind);
}
const many = s => (Array.isArray(s[0]) ? s : [s]);
const legName = s => many(s).map(x => x.join(' ')).join(', ');
// Etappe: ['go', x, y] | ['use', x, y] | ['door', x, y] (Plus 70 Prozent) | ['lap', x, y] (wie go, die Etappe muss eine Runde bringen) |
// ['done'] (Ziel muss hier noch erfüllt sein) oder mehrere davon ohne Pause hintereinander.
function exec(st, leg, dwell = 1000) {
  const u = st.units[0], ev = [], laps = st.laps, caught = st.caught;
  let sus = 0, failed = false, lap = false;
  const one = cmds => {
    const out = tick(st, T, cmds);
    ev.push(...out);
    if (out.some(e => (e.type === 'fail' || e.type === 'heard') && e.unit === 0)) failed = true;
    for (const e of st.enemies) if (e.seen === 0 || e.state === 'suspicious') sus = Math.max(sus, e.suspicion);
  };
  for (const step of many(leg)) {
    if (st.over || failed) break;
    if (step[0] === 'done') { if (st.objective.done < st.objective.min) failed = true; continue; }
    if (step[0] === 'wait') { for (let t = 0; t < step[1] && !st.over; t += T) one([]); continue; }
    if (step[0] === 'lap') lap = true;
    one([cmdOf(st, step)]);
    let t = 0;
    for (; t < 40_000 && !st.over && !failed && !idle(u); t += T) one([]);
    if (t >= 40_000) failed = true;
    if (step[0] === 'door') for (let k = 0; k < 1000 && !st.over; k += T) one([]); // die Tür geht nach 0,9 s auf
  }
  for (let k = 0; k < dwell && !st.over; k += T) one([]); // am Ziel der Etappe muss man auch stehen bleiben können
  return { ok: !failed && st.caught === caught && (!lap || st.laps > laps), sus, ev };
}
function plan(st, leg) {
  for (let waited = 0; !st.over; waited += 250) {
    const r = exec(fork(st), leg);
    if (r.ok && r.sus <= LIMIT) return exec(st, leg, 0).ev;
    assert.ok(waited < 45_000, `${st.missionId}: kein Fenster für „${legName(leg)}“ (t=${Math.round(st.time / 1000)} s)`);
    const w = exec(st, ['wait', 250], 0);
    assert.ok(w.ok && w.sus <= LIMIT, `${st.missionId}: beim Warten vor „${legName(leg)}“ gesehen (t=${Math.round(st.time / 1000)} s): Versteck taugt nichts`);
  }
  return [];
}
function solve(id, legs, opt) {
  const st = start(id, opt);
  if (typeof legs === 'function') legs(st); else for (const leg of legs) plan(st, leg);
  if (!st.over) tick(st, T, [{ type: 'extract' }]);
  return st;
}
const run = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t ? [] : cmds)); return ev; };
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const secs = st => Math.round(st.time / 100) / 10;

// ---------- Lösungswege ----------
// Kartons der Reihe nach vom Versteck aus (Lücke im Mittelgang, Kartonstapel), jedes Paket sofort zur Packstation
const KARTONS = [
  [[['go', 5, 2], ['use', 5, 3]]], [['go', 9, 3], ['use', 8, 3]], [['go', 9, 3], ['use', 10, 3]], [['go', 9, 3], [['go', 13, 2], ['use', 13, 3], ['go', 9, 3]]],
  [['go', 9, 3], ['go', 9, 6], ['use', 8, 6]], [['go', 9, 3], ['go', 9, 6], ['use', 10, 6]], [['go', 9, 3], ['go', 9, 6], ['go', 12, 5], ['use', 13, 6]], [['go', 9, 3], ['go', 9, 6], ['go', 4, 5], ['use', 5, 6]],
  [['go', 9, 3], ['go', 9, 6], ['go', 9, 9], ['use', 8, 9]], [['go', 9, 3], ['go', 9, 6], ['go', 9, 9], ['use', 10, 9]], [['go', 9, 3], ['go', 9, 6], ['go', 9, 9], ['go', 12, 8], ['use', 13, 9]], [['go', 9, 3], ['go', 9, 6], ['go', 9, 9], ['go', 4, 8], ['use', 5, 9]],
];
const FORMULAR = [[['go', 16, 1], ['use', 15, 1]], ['go', 13, 3]], EINWURF = [['use', 8, 7], ['go', 13, 3]];
const NACH_O = [['go', 5, 4], ['lap', 12, 4], ['go', 12, 2]], NACH_W = [['go', 11, 4], ['lap', 4, 4], ['go', 4, 2]];
const ROUTES = {
  'zwoelf-personen': st => {
    for (const legs of KARTONS) {
      for (const leg of legs) plan(st, leg);
      if (st.units[0].thing) plan(st, ['go', 2, 2]);
      if (st.brought >= 3) return;
    }
  },
  // Garderobe (Dose aus dem Mantel), vom Empfangstresen aus durch die Südhalle, Dose auf den Stehtisch, in den Saal
  auftritt: [['go', 3, 7], [['go', 2, 2], ['use', 3, 1]], ['go', 3, 7], ['go', 10, 8], [['go', 15, 8], ['use', 16, 8]], ['go', 15, 4]],
  // durch die Durchgangsbüros zum Kopierraum, dreimal Formular und Einwurf (von Büro C über den Flur), zurück
  kuendigung: [['go', 2, 2], ['go', 5, 3], ['go', 13, 3], ...FORMULAR, EINWURF, ...FORMULAR, EINWURF, ...FORMULAR, [['use', 8, 7], ['go', 5, 3]], ['go', 2, 2], ['go', 1, 5]],
  // immer nur während Karaoke: Schreibtisch-Insel, Dose, zurück, Deckung neben dem Gabentisch, tauschen, heim
  schrottwichteln: [['go', 8, 4], [['go', 15, 3], ['use', 16, 2], ['go', 14, 2]], ['go', 8, 4], ['go', 3, 2], [['use', 5, 1], ['go', 3, 2]], ['go', 2, 6], ['go', 2, 9]],
  // Sekretariat (Hygieneset), über den Flur in die Spindnische, Lehrerzimmer (einpacken), den ganzen Flur zurück in den Klassenraum,
  // hinter Viktor warten, beim Singen tauschen, heim
  schulwichteln: [['go', 8, 10], [['go', 13, 7], ['go', 14, 5]], [['use', 18, 1], ['go', 14, 5]], [['go', 13, 7], ['go', 17, 8]], ['go', 17, 11], ['use', 18, 11], ['go', 17, 8],
    [['go', 17, 7], ['go', 3, 7], ['go', 1, 5]], ['go', 1, 4], [['use', 1, 1], ['go', 1, 4]], [['go', 3, 5], ['go', 3, 7], ['go', 8, 7], ['go', 8, 10]], ['go', 2, 10]],
  // Sekretariat, Plus 70 ins Archiv (Schild drucken), Konferenzraum, Plus 70 ins Eckbüro, Schild von innen tauschen und in einem Zug zum Aufzug
  'vice-president': [['go', 2, 8], ['go', 7, 9], [['go', 11, 9], ['door', 12, 9], ['go', 14, 9]], [['go', 15, 10], ['use', 16, 10], ['go', 14, 9]], ['go', 7, 9], ['go', 10, 3],
    [['go', 10, 2], ['door', 11, 2], ['go', 14, 2]], [['go', 14, 3], ['use', 14, 4], ['go', 10, 3], ['go', 2, 9], ['done']]],
};
// der zweite Weg je Tür (muss auch ungesehen gehen)
const ZWEITER = {
  // durch die Mitte statt durch die Südhalle
  auftritt: [['go', 3, 7], [['go', 2, 2], ['use', 3, 1]], ['go', 5, 5], ['go', 10, 8], [['go', 15, 8], ['use', 16, 8]], ['go', 11, 8], ['go', 15, 4]],
  // unter dem Buffet entlang statt über die Schreibtisch-Insel
  schrottwichteln: [['go', 6, 9], ['go', 11, 9], [['go', 15, 3], ['use', 16, 2], ['go', 14, 2]], ['go', 8, 4], ['go', 3, 2], [['use', 5, 1], ['go', 3, 2]], ['go', 2, 6], ['go', 2, 9]],
  // über die Teeküche: drei Türen mit Plus 70 Prozent, dafür nie durch die Flurtür des Konferenzraums
  'vice-president': [['go', 2, 8], ['go', 7, 9], [['go', 11, 9], ['door', 12, 9], ['go', 14, 9]], [['go', 15, 10], ['use', 16, 10], ['go', 14, 9]], ['go', 7, 9], ['go', 2, 2],
    [['go', 4, 2], ['door', 5, 2], ['go', 10, 3]], [['go', 10, 2], ['door', 11, 2], ['go', 14, 2]], [['go', 14, 3], ['use', 14, 4], ['go', 10, 3], ['go', 2, 2], ['go', 2, 9], ['done']]],
};

// ---------- 1. Durchspielen ----------
for (const id of Object.keys(ROUTES)) {
  test(`${id}: Lösungsweg führt ungesehen zum Erfolg, mit jedem Seed`, () => {
    const times = [];
    for (const seed of id === 'zwoelf-personen' ? [...SEEDS, 6, 8, 9, 10, 11, 12] : SEEDS) {
      const st = solve(id, ROUTES[id], { seed, rng: seed + 10 });
      assert.equal(st.result, 'success', `${id} Seed ${seed}: ${st.reason}`);
      assert.equal(st.caught, 0, `${id} Seed ${seed}: festgequatscht`);
      assert.ok(st.time < M[id].timeMs, `${id} Seed ${seed}: Zeitgrenze`);
      times.push(secs(st));
    }
    console.log(`  ${id}: ${times.join(' / ')} s`);
    assert.ok(Math.min(...times) >= 60, `${id}: kürzeste Lösung ${Math.min(...times)} s`); // Zeitvorgabe 60–170 s
    assert.ok(Math.max(...times) <= 170, `${id}: längste Lösung ${Math.max(...times)} s`);
  });
}
for (const id of Object.keys(ZWEITER)) {
  test(`${id}: der zweite Weg geht auch ungesehen`, () => {
    for (const seed of [7, 1, 2]) {
      const st = solve(id, ZWEITER[id], { seed });
      assert.equal(st.result, 'success', `${id} Seed ${seed}: ${st.reason}`);
      assert.equal(st.caught, 0);
    }
  });
}

test('alle sechs: am Start sieht einen 60 s lang niemand', () => {
  for (const id of Object.keys(ROUTES)) for (const seed of [7, 1, 2]) {
    const st = start(id, { seed });
    run(st, 60_000);
    assert.equal(st.caught, 0, `${id} Seed ${seed}`);
    assert.ok(st.enemies.every(e => e.suspicion === 0 || e.seen !== 0), `${id} Seed ${seed}: Misstrauen am Start`);
  }
});

// ---------- 2. Das Hindernis greift ----------
const talks = ev => ev.filter(e => e.type === 'talk');
const reach = st => Math.max(...st.enemies.map((e, i) => Math.max(0, ...visibleCone(st, i).map(p => Math.hypot(p.x - e.x, p.y - e.y)))));

test('zwoelf-personen: von zwölf Kartons sind neun leer (mit jedem Seed), und wer durch den Gang läuft, wird festgequatscht', () => {
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const c = start('zwoelf-personen', { seed }).objs.map(o => o.content);
    assert.equal(c.length, 12);
    assert.equal(c.filter(x => x === 'hit').length, 3);
    assert.equal(c.filter(x => x === 'empty').length, 9);
  }
  const st = start('zwoelf-personen'), u = st.units[0], leer = st.objs.find(o => o.content === 'empty' && o.y === 3);
  const ev = run(st, 15_000, [{ type: 'interact', unit: 0, obj: leer.id }]);
  assert.ok(has(ev, 'use', e => e.content === 'empty' && e.text === 'Leer. Nur Luftpolsterfolie.'));
  assert.equal(u.thing, null);
  assert.equal(st.brought, 0);
  // stur den Gang von Moshe hinunter
  const ev2 = [...run(st, 20_000, [move(15, 4)]), ...run(st, 20_000, [move(4, 7)])];
  assert.ok(st.caught >= 1 && talks(ev2).length >= 1, 'niemand hält auf');
  assert.ok(talks(ev2).every(e => e.ms >= 4000));
});

test('auftritt: geradeaus zum Saal heißt Smalltalk über Zinsen, der Abteilungsleiter geht erst für das Dosenbier', () => {
  const st = start('auftritt'), chef = st.enemies.find(e => e.type === 'chef');
  const ev = run(st, 90_000, [move(15, 4)]);
  const t = talks(ev);
  assert.ok(t.length >= 1, 'kein Smalltalk');
  assert.ok(t.some(e => [...ENEMY_TYPES.kollege.lines.talk, ...ENEMY_TYPES.chef.lines.talk].includes(e.say)));
  assert.equal(st.result, 'success'); // Zeit statt Leben: Man kommt an, nur später
  assert.ok(st.time >= 3000 + t.reduce((s, e) => s + e.ms, 0) && t.every(e => e.ms >= 5000), 'kein Zeitverlust');
  assert.ok(!chef.gone, 'der Abteilungsleiter steht noch in der Tür');
  assert.equal(questSummary(st).caught, t.length);
  // mit dem Lösungsweg räumt er die Tür
  const ok = solve('auftritt', ROUTES.auftritt);
  assert.ok(ok.enemies.find(e => e.type === 'chef').gone);
});

test('kuendigung: der Berater im Flur verkauft ein Upgrade, cost steigt um 500 je Gespräch', () => {
  const st = start('kuendigung');
  const ev = [...run(st, 25_000, [move(15, 5)]), ...run(st, 25_000, [move(4, 5)])];
  const t = talks(ev).filter(e => st.enemies[e.enemy].type === 'xmasberater');
  assert.ok(t.length >= 1, 'kein Berater hat zugeschlagen');
  assert.ok(t.every(e => e.cost === 500 && ENEMY_TYPES.xmasberater.lines.talk.includes(e.say)));
  assert.ok(st.cost >= 500 * t.length);
  assert.equal(questSummary(st).cost, st.cost);
  assert.equal(solve('kuendigung', ROUTES.kuendigung).cost, 0); // der Lösungsweg kostet nichts
});

test('kuendigung: zweiter Weg, das Postfach lässt sich auch von hinten aus der Poststelle füllen', () => {
  const st = start('kuendigung');
  for (const leg of [['go', 2, 2], ['go', 5, 3], ['go', 13, 3], ...FORMULAR, ['go', 5, 3], ['go', 5, 6], ['go', 8, 10], [['go', 8, 8], ['use', 8, 7], ['go', 8, 10]]]) plan(st, leg);
  assert.equal(st.objective.done, 1);
  assert.equal(st.caught, 0);
});

test('schrottwichteln: zwischen den Liedern sehen die Kollegen alles, während Karaoke schauen sie zur Bühne', () => {
  const a = start('schrottwichteln');
  assert.equal(a.taktB, false);
  const ev = run(a, 9000, [move(5, 2)]); // sofort los, mitten in der Pause
  assert.ok(talks(ev).length >= 1 && a.caught >= 1, 'in der Pause nicht aufgehalten');
  const b = start('schrottwichteln');
  while (!b.taktB) tick(b, T);
  const kollegen = b.enemies.filter(e => e.type === 'kollege');
  run(b, 400);
  assert.ok(kollegen.length === 4 && kollegen.every(e => e.away), 'nicht alle schauen zur Bühne');
  assert.ok(kollegen.every((e, i) => visibleCone(b, b.enemies.indexOf(e)).length === 0), 'Kegel bleiben an');
  run(b, 3500, [move(5, 2)]); // derselbe Weg, während das Lied läuft
  assert.equal(b.caught, 0);
});

test('schulwichteln: ohne Hygieneset kein Tausch; in der Pause sieht Viktor alles, beim Singen schaut die Klasse zur Tafel', () => {
  const a = start('schulwichteln');
  assert.equal(a.taktB, false);
  const ev = run(a, 30_000, [move(1, 2)]); // ohne Päckchen geradewegs zum Gabentisch
  assert.equal(a.objective.done, 0);
  assert.ok(talks(ev).length >= 1 && a.caught >= 1, 'unterwegs nicht aufgehalten');
  const b = start('schulwichteln');
  while (!b.taktB) tick(b, T);
  run(b, 400);
  const klasse = b.enemies.filter(e => e.type === 'viktor' || e.type === 'mitschueler');
  assert.ok(klasse.length === 4 && klasse.every(e => e.away), 'nicht alle schauen zur Tafel');
  assert.ok(b.enemies.filter(e => !klasse.includes(e)).every(e => !e.away), 'Lehrer, Sekretärin und Hausmeister singen nicht mit');
});

test('vice-president: ohne Plus 70 Prozent bleibt das Eckbüro zu, und die Putzkolonne hängt das alte Schild wieder hin', () => {
  const a = start('vice-president');
  const ev = tick(a, T, [move(14, 2)]);
  assert.ok(has(ev, 'fail', e => e.reason === 'path'), 'Eckbüro ohne Schlüssel erreichbar');
  assert.equal(a.doors.filter(d => d.locked).length, 4);
  const st = start('vice-president'), legs = ROUTES['vice-president'];
  for (const leg of legs.slice(0, -1)) plan(st, leg);
  assert.equal(st.doors.filter(d => d.locked).length, 2); // zwei mit Plus 70 Prozent geöffnet
  plan(st, [['go', 14, 3], ['use', 14, 4], ['go', 14, 2]]);
  assert.equal(st.objective.done, 1);
  const ev2 = run(st, 40_000); // im Eckbüro trödeln
  assert.ok(has(ev2, 'reset', e => st.enemies[e.enemy].type === 'putzkraft'));
  assert.equal(st.objective.done, 0);
  assert.equal(st.over, false);
});
