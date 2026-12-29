import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, questSummary, questSnapshot, applyQuestSnapshot, visibleCone, tileAt, ENEMY_TYPES } from '../js/quest/engine.js';
import { distField } from '../js/quest/path.js';
import { buildSetup, pickSetup } from '../js/quest/missions.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v18 §6: je Mechanik eine kleine Testkarte. Test-Missionen im alten Format (map/variants direkt an der Mission).
const F = id => makeFighter(RUETHER_BY_ID[id]);
function Q(map, enemies = [], { team = ['christian'], setup, speedMult, ...opts } = {}) {
  const mission = {
    id: 'test', name: 'Test', theme: 'haus', timeMs: null, gate: [1, 1], nofight: true,
    objective: { type: 'do', label: 'Test' }, texts: { success: 'ok', fail: 'nein' }, map, variants: [{ id: 'v', enemies }], ...opts,
  };
  return createQuest({ mission, variant: 'v', team: team.map(F), rng: seededRng(1), speedMult });
}
// Posten umsetzen: steht dort und schaut nach deg
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, path: [], goal: null, home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });
const place = (o, x, y) => Object.assign(o, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });
function run(st, ms, cmds = []) {
  const ev = [];
  for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t === 0 ? cmds : []));
  return ev;
}
function until(st, cond, max = 30_000) {
  const ev = [];
  for (let t = 0; t < max && !st.over && !cond(); t += 50) ev.push(...tick(st, 50));
  assert.ok(st.over || cond(), 'Bedingung nicht erreicht');
  return ev;
}
const has = (ev, type, f = () => true) => ev.some(e => e.type === type && f(e));
const find = (ev, type, f = () => true) => ev.find(e => e.type === type && f(e));
const move = (unit, x, y) => ({ type: 'move', unit, to: { x: x + 0.5, y: y + 0.5 } });
const use = (unit, o) => ({ type: 'interact', unit, obj: o.id });
const objAt = (st, x, y) => st.objs.find(o => o.x === x && o.y === y && !o.gone);

const ROOM = [
  '############',
  '#PP........#',
  '#..........#',
  '#..........#',
  '#..........#',
  '############',
];
const withObj = (...put) => { const r = ROOM.map(l => l.split('')); for (const [x, y, c] of put) r[y][x] = c; return r.map(l => l.join('')); };

// ---------- §6.1 Festquatschen ----------
test('v18 Festquatschen: gesehene Einheit steht fest, kein Schaden, Tag macht langsamer, cost in der Zusammenfassung', () => {
  const st = Q(ROOM, [{ type: 'hildegard', at: [7, 1], dir: 180, talks: 3000, cost: 500, tag: { id: 'tuete', slow: 0.5, label: 'Plätzchentüte' } }]);
  const u = st.units[0], hp = u.hp;
  const ev = until(st, () => u.held);
  const t = find(ev, 'talk');
  assert.equal(t.unit, 0);
  assert.equal(t.tag, 'tuete');
  assert.ok(ENEMY_TYPES.hildegard.lines.talk.includes(t.say));
  assert.equal(st.enemies[0].state, 'talk');
  assert.ok(!has(ev, 'alert') && st.alarm === 0, 'kein Alarm');
  // festgehalten: Befehle scheitern
  assert.equal(find(tick(st, 0, [move(0, 3, 3)]), 'fail').reason, 'held');
  const ev2 = until(st, () => !u.held);
  assert.ok(has(ev2, 'free'));
  assert.equal(u.hp, hp);
  assert.equal(u.slowK, 0.5);
  assert.deepEqual(u.tags, ['tuete']);
  // danach kurz Ruhe: nicht sofort wieder festgequatscht
  run(st, 1500);
  assert.equal(u.held, null);
  // die Tüte hängt nur einmal
  until(st, () => u.held, 20_000);
  assert.equal(u.slowK, 0.5);
  const s = questSummary(st);
  assert.equal(s.cost, 1000);
  assert.equal(s.caught, 2);
  assert.equal(s.alarmFree, false);
});

test('v18 nofight: auch Pinguin und Stefan kämpfen nicht, sie halten nur auf; ohne nofight wie bisher', () => {
  for (const type of ['pinguin', 'bernd']) {
    const st = Q(ROOM, [{ type, at: [6, 1], dir: 180 }]);
    until(st, () => st.units[0].held);
    assert.equal(st.units[0].hp, st.units[0].maxHp);
    assert.equal(st.paused, null, 'keine Kieser-Szene');
    assert.equal(st.kieser, 0);
  }
  const old = Q(ROOM, [{ type: 'pinguin', at: [6, 1], dir: 180 }], { nofight: false });
  const ev = until(old, () => old.enemies[0].state === 'alert');
  assert.ok(has(ev, 'alert'));
  // Rüther-Typen quatschen auch ohne nofight
  const fam = Q(ROOM, [{ type: 'christian', at: [6, 1], dir: 180 }], { nofight: false });
  until(fam, () => fam.units[0].held);
  assert.equal(fam.alarm, 0);
});

// ---------- §6.2 Zurücksetzer ----------
test('v18 Zurücksetzer: macht erledigte Ziele rückgängig, Ziel zählt nur, was gleichzeitig erledigt ist', () => {
  const map = withObj([4, 0, 's'], [8, 0, 's']);
  const legend = { s: { art: 'q-sign', goal: true, ms: 1000 } };
  const st = Q(map, [{ type: 'detektiv', at: [10, 4], dir: 180, resets: true, resetAfter: 6000 }], { legend });
  assert.equal(st.objective.total, 2);
  st.units[0].immuneUntil = 1e9; // der Detektiv soll hier nur aufräumen
  tick(st, 0, [use(0, objAt(st, 4, 0))]);
  until(st, () => st.objective.done === 1);
  // Der Detektiv steht weit weg: erst nach resetAfter geht er hin
  place(st.units[0], 1, 4);
  const ev = until(st, () => st.objective.done === 0, 20_000);
  assert.ok(has(ev, 'task', e => e.kind === 'reset'));
  assert.ok(has(ev, 'reset'));
  assert.equal(objAt(st, 4, 0).count, 0);
  // passiv: ohne resetAfter nur im Vorbeigehen (RESET_R)
  const p = Q(map, [{ type: 'detektiv', at: [10, 4], dir: 0, resets: 's' }], { legend });
  objAt(p, 4, 0).count = 1; objAt(p, 8, 0).count = 1;
  run(p, 3000);
  assert.equal(p.objective.done, 2, 'weit weg: bleibt');
  p.units[0].immuneUntil = 1e9;
  post(p.enemies[0], 8, 1, 0);
  until(p, () => p.objective.done === 1);
  assert.equal(objAt(p, 4, 0).count, 1);
});

// ---------- §6.3 Wecken ----------
test('v18 Wecken: knarzende Dielen füllen die Weck-Leiste, voll = gescheitert; schlafender Gegner sieht nichts', () => {
  const map = withObj([3, 1, 'k'], [4, 1, 'k'], [5, 1, 'k'], [6, 1, 'k']);
  const st = Q(map, [{ type: 'hildegard', at: [9, 1], dir: 180, sleeps: true }], { wake: { step: 0.4, decay: 0.05 }, texts: { success: 'ok', fail: 'nein', wake: 'Hildegard ist wach.' } });
  assert.equal(st.enemies[0].state, 'sleep');
  assert.deepEqual(visibleCone(st, 0), []);
  let ev = tick(st, 0, [move(0, 3, 1)]);
  ev = until(st, () => st.wake > 0);
  assert.ok(has(ev, 'creak'));
  const w = st.wake;
  run(st, 2000);
  assert.ok(st.wake < w, 'klingt ab');
  assert.equal(st.units[0].held, null, 'Schlafende quatscht nicht fest');
  ev = run(st, 8000, [move(0, 6, 1)]);
  const end = find(ev, 'end');
  assert.equal(end.result, 'fail');
  assert.equal(end.reason, 'wake');
  assert.equal(end.text, 'Hildegard ist wach.');
  assert.equal(ev.filter(e => e.type === 'end').length, 1);
});

test('v18 Wecken: mit wake.avoid führt ein Tipp um die Dielen herum, wenn es geht; sonst und ohne den Schalter quer drüber', () => {
  const map = withObj([4, 1, 'k'], [4, 2, 'k'], [4, 3, 'k']);
  const sleeper = [{ type: 'hildegard', at: [9, 4], dir: 0, sleeps: true }];
  const creaks = (wake, m = map) => { const st = Q(m, sleeper, { wake }); return run(st, 6000, [move(0, 8, 1)]).filter(e => e.type === 'creak').length; };
  assert.equal(creaks({ step: 0.1 }), 1, 'ohne Schalter: kürzester Weg');
  assert.equal(creaks({ step: 0.1, avoid: true }), 0, 'Umweg über Zeile 4');
  assert.equal(creaks({ step: 0.1, avoid: true }, withObj([4, 1, 'k'], [4, 2, 'k'], [4, 3, 'k'], [4, 4, 'k'])), 1, 'kein anderer Weg: einmal drüber');
  // Tipp auf eine Diele selbst: er geht hin
  const st = Q(map, sleeper, { wake: { step: 0.1, avoid: true } });
  assert.equal(run(st, 4000, [move(0, 4, 2)]).filter(e => e.type === 'creak').length, 1);
});

test('v18 always: ein confiscate-Gegner mit always quatscht auch Leerhände fest (ohne nimmt er nur Trägern etwas ab)', () => {
  const mk = always => Q(ROOM, [{ type: 'hildegard', at: [6, 1], dir: 180, confiscate: true, always, talks: 2000 }], { things: { geschenk: { art: 'q-gift' } } });
  const a = mk(false);
  run(a, 6000);
  assert.equal(a.caught, 0);
  const b = mk(true);
  const t = find(until(b, () => b.units[0].held), 'talk');
  assert.equal(t.took, null);
  assert.ok(ENEMY_TYPES.hildegard.lines.help.includes(t.say), 'Tischdecken');
  b.units[0].held = null; b.units[0].immuneUntil = 0; b.units[0].thing = 'geschenk'; b.enemies[0].calmUntil = 0;
  assert.equal(find(until(b, () => b.units[0].held), 'talk').took, 'geschenk');
});

test('v18 Viktor: zwei Einheiten neben ihm stellen ihn, auch wenn eine gerade festgequatscht ist; flee.speed stellt sein Tempo', () => {
  const st = Q(FLAT, [vik], fleeOpts());
  const [a, b] = st.units, v = st.enemies[0];
  post(v, 13, 3, 0); // steht in der Badtür
  place(a, 12, 3); place(b, 12, 4);
  a.held = { until: 1e9, by: v.i }; // A steckt (noch) in der Diskussion
  const ev = run(st, 3000);
  assert.ok(!has(ev, 'talk'), 'keine neue Diskussion: sie sind zu zweit');
  assert.ok(has(ev, 'cornered') && inZone(st, v), 'gestellt');
  assert.equal(b.held, null);
  // Tempo: gleiche Strecke, doppelt so schnell
  const dist = speed => { const q = Q(FLAT, [{ ...vik, at: [3, 6] }], fleeOpts({ flee: speed ? { speed } : {} })); place(q.units[0], 1, 5); place(q.units[1], 1, 6); q.units[0].held = q.units[1].held = { until: 1e9, by: 0 }; q.units.forEach(u => { u.held = null; }); const e = q.enemies[0]; run(q, 1000); return e.x - 3.5; };
  assert.ok(Math.abs(dist(5.6) / dist(0) - 2) < 0.15, `${dist(5.6)} gegen ${dist(0)}`);
});

test('v18 geplatzte Dose: nach dem Knall ist die getragene Zutat weg', () => {
  const map = withObj([2, 0, 'b'], [5, 0, 'h']);
  const legend = { b: { art: 'q-dose', gives: 'dose', ms: 200 }, h: { art: 'q-heizluefter', needs: 'dose', goal: true, n: 3, ms: 500, hold: { over: 500, noise: 3 } } };
  const st = Q(map, [], { legend, things: { dose: { art: 'q-dose' } } });
  run(st, 300, [use(0, objAt(st, 2, 0))]);
  assert.equal(st.units[0].thing, 'dose');
  place(st.units[0], 5, 1);
  const ev = run(st, 1500, [use(0, objAt(st, 5, 0))]);
  assert.ok(has(ev, 'bang'));
  assert.equal(st.units[0].thing, null, 'Dose geplatzt');
  assert.equal(objAt(st, 5, 0).count, 0);
  assert.equal(find(tick(st, 0, [use(0, objAt(st, 5, 0))]), 'fail').reason, 'needs');
  // rechtzeitig weg: zählt, Dose verbraucht
  place(st.units[0], 2, 1); run(st, 300, [use(0, objAt(st, 2, 0))]);
  place(st.units[0], 5, 1); run(st, 700, [use(0, objAt(st, 5, 0))]); run(st, 100, [{ type: 'stop', unit: 0 }]);
  assert.equal(objAt(st, 5, 0).count, 1);
  assert.equal(st.units[0].thing, null);
});

// ---------- §6.4 Lärm ----------
test('v18 Lärm-Aktion: Sägen lockt Wachen im Umkreis an, außerhalb nicht', () => {
  const map = withObj([5, 0, 't']);
  const legend = { t: { art: 'q-tanne', goal: true, ms: 4000, noise: 5 } };
  const st = Q(map, [{ type: 'ranger', at: [8, 4], dir: 0 }, { type: 'ranger', at: [10, 4], dir: 0 }], { legend });
  place(st.enemies[1], 10, 4); st.enemies[1].x = 30; // weit weg (außerhalb der Karte egal: nur Abstand zählt)
  place(st.units[0], 5, 1);
  const ev = run(st, 1000, [use(0, objAt(st, 5, 0))]);
  const n = find(ev, 'noise', e => e.kind === 'work');
  assert.deepEqual(n.enemies, [0]);
});

test('v18 Tragelast: wer zu lange am Stück läuft, klirrt; in Etappen bleibt es still; slow bremst', () => {
  const things = { baum: { art: 'q-tanne-deko', label: 'Baum', slow: 0.5, clink: { ms: 1000, r: 6, rest: 400 } } };
  const mk = () => { const st = Q(ROOM, [{ type: 'ranger', at: [10, 4], dir: 0 }], { things }); st.units[0].thing = 'baum'; return st; };
  let st = mk();
  let ev = run(st, 3000, [move(0, 9, 1)]);
  assert.ok(has(ev, 'noise', e => e.kind === 'clink'));
  assert.ok(st.units[0].x < 7, 'halbes Tempo');
  st = mk();
  ev = [];
  for (let x = 2; x <= 5; x++) { ev.push(...run(st, 700, [move(0, x, 1)]), ...run(st, 600)); }
  assert.ok(!has(ev, 'noise'));
});

// ---------- §6.5 Suchen ----------
test('v18 Suchen: Inhalt aus dem Seed (Treffer, Niete, Falle mit Zeitverlust)', () => {
  const map = withObj([3, 0, 'c'], [4, 0, 'c'], [5, 0, 'c'], [6, 0, 'c'], [7, 0, 'c']);
  const legend = { c: { kind: 'search', art: 'q-kiste', goal: true, hits: 1, traps: 2, trapMs: 3000, ms: 500, trap: 'Alte Controller!' } };
  const st = Q(map, [], { legend });
  const kinds = st.objs.map(o => o.content).sort();
  assert.deepEqual(kinds, ['empty', 'empty', 'hit', 'trap', 'trap']);
  assert.equal(st.objective.total, 1);
  assert.deepEqual(Q(map, [], { legend }).objs.map(o => o.content), st.objs.map(o => o.content), 'gleicher Seed, gleicher Inhalt');
  const open = o => { place(st.units[0], o.x, 1); st.units[0].held = null; return run(st, 800, [use(0, o)]); };
  const trap = st.objs.find(o => o.content === 'trap'), empty = st.objs.find(o => o.content === 'empty'), hit = st.objs.find(o => o.content === 'hit');
  let e = find(open(trap), 'use');
  assert.equal(e.content, 'trap'); assert.equal(e.text, 'Alte Controller!');
  assert.ok(st.units[0].held.until >= st.time + 2000);
  e = find(open(empty), 'use');
  assert.equal(e.content, 'empty');
  assert.equal(st.objective.done, 0);
  assert.equal(find(open(empty), 'fail').reason, 'done');
  e = find(open(hit), 'use');
  assert.equal(e.content, 'hit');
  run(st, 50);
  assert.equal(st.objective.done, 1);
  // anderer Seed der Mission (neues Format): andere Verteilung möglich, aber immer hits/traps
  const m = { id: 't2', name: 'T', theme: 'keller', timeMs: null, nofight: true, legend, objective: { type: 'do', label: 'x' }, texts: { success: '', fail: '' }, layouts: [{ id: 'a', name: 'A', gate: [1, 1], map, variants: [{ id: 'v', name: 'V', desc: '', enemies: [] }] }] };
  const seen = new Set();
  for (let seed = 1; seed < 12; seed++) {
    const q = createQuest({ mission: m, setup: { layoutId: 'a', variantId: 'v', mirror: false, seed }, team: [F('micha')] });
    assert.equal(q.objs.filter(o => o.content === 'hit').length, 1);
    seen.add(q.objs.findIndex(o => o.content === 'hit'));
  }
  assert.ok(seen.size > 1, 'Treffer wandert mit dem Seed');
});

// ---------- §6.6 Wettrennen ----------
test('v18 Wettrennen: Trollkids am Ziel = verloren; zuerst da = gewonnen; Wachen halten sie auf', () => {
  const map = withObj([10, 0, 'r']);
  const legend = { r: { art: 'q-controller', goal: true, ms: 500 } };
  const kid = { type: 'trollkid', at: [1, 4], to: [9, 4] };
  let st = Q(map, [kid], { legend, finish: 'goal', texts: { success: 'ok', fail: 'nein', race: 'Die Trollkids waren schneller.' } });
  assert.equal(st.enemies[0].state, 'run');
  let ev = run(st, 20_000);
  assert.equal(find(ev, 'end').reason, 'race');
  assert.equal(find(ev, 'end').text, 'Die Trollkids waren schneller.');
  // schneller sein
  st = Q(map, [{ ...kid, start: 4000 }], { legend, finish: 'goal' });
  place(st.units[0], 8, 1);
  ev = run(st, 10_000, [use(0, objAt(st, 10, 0))]);
  assert.equal(find(ev, 'end').result, 'success');
  assert.equal(find(ev, 'end').reason, 'goal');
  // Detektiv im Weg: hält das Kind auf, es läuft danach weiter
  st = Q(map, [kid, { type: 'detektiv', at: [6, 4], dir: 180 }], { legend, finish: 'goal' });
  place(st.units[0], 1, 1);
  ev = until(st, () => st.enemies[0].state === 'stunned');
  assert.ok(has(ev, 'runnerHeld', e => e.by === 1));
  until(st, () => st.enemies[0].state === 'run');
  assert.ok(st.time >= 3000);
});

// ---------- §6.7 Fliehender Viktor ----------
const FLAT = [
  '#################',
  '#PP##############',
  '#..###########ZZ#',
  '#............DZZ#',
  '#.##########.#ZZ#',
  '#.##########.####',
  '#............####',
  '#################',
];
const fleeOpts = (over = {}) => ({
  team: ['christian', 'micha'], closable: true, soap: 3, finish: 'goal', flee: {}, objective: { type: 'flee', label: 'Viktor ins Bad' },
  texts: { success: 'Er duscht.', fail: 'nein', half: 'Stefan hat ihn zum Kieser geholt.' }, ...over,
});
const vik = { type: 'viktor', at: [7, 3], flee: true };
const inZone = (st, e) => tileAt(st, e.x, e.y) === 'Z';

test('v18 Viktor: läuft nie von selbst ins Ziel und rührt sich ohne Verfolger nicht', () => {
  const st = Q(FLAT, [vik], fleeOpts());
  const v = st.enemies[0];
  assert.equal(v.state, 'flee');
  for (let t = 0; t < 60_000; t += 50) { tick(st, 50); assert.ok(!inZone(st, v)); }
  assert.equal(Math.floor(v.x), 7);
  // ein einzelner Verfolger: Viktor weicht aus (Rundweg über den Balkon), geht aber nicht ins Bad; der Verfolger landet in der Diskussion
  let talks = 0;
  for (let t = 0; t < 90_000 && !st.over; t += 50) {
    const ev = tick(st, 50, t % 1000 === 0 && !st.units[0].held ? [move(0, Math.floor(v.x), Math.floor(v.y))] : []);
    talks += ev.filter(e => e.type === 'talk').length;
    assert.ok(!st.fleeDone);
  }
  assert.ok(talks >= 1, 'Diskussion hält den Einzelnen fest');
  assert.equal(st.over, false);
});

test('v18 Viktor: Seife zählt für ihn als Wand, Rüther laufen drüber; auslegen und aufheben', () => {
  const st = Q(FLAT, [vik], fleeOpts());
  const [a] = st.units, v = st.enemies[0];
  place(a, 12, 4);
  let ev = tick(st, 0, [{ type: 'soap', unit: 0 }]);
  assert.ok(has(ev, 'soap', e => e.placed && e.left === 2));
  assert.equal(find(tick(st, 0, [{ type: 'soap', unit: 0 }]), 'fail').reason, 'target');
  const soap = objAt(st, 12, 4);
  assert.equal(soap.kind, 'soap');
  // von links gejagt: der Weg nach unten ist verseift, er sitzt an der Ecke fest und muss ins Bad
  place(a, 4, 3); place(st.units[1], 5, 3);
  for (let t = 0; t < 30_000 && !inZone(st, v); t += 50) {
    tick(st, 50, t % 500 === 0 ? [move(0, Math.floor(v.x) - 1, 3), move(1, Math.floor(v.x) - 2, 3)].filter((c, i) => !st.units[i].held) : []);
    assert.ok(!(Math.floor(v.x) === 12 && Math.floor(v.y) >= 4), 'nicht an der Seife vorbei');
  }
  assert.ok(inZone(st, v), 'eingekreist: ins Bad');
  // Seife wieder aufheben
  place(a, 12, 5);
  ev = run(st, 1500, [use(0, soap)]);
  assert.ok(has(ev, 'soap', e => !e.placed && e.left === 3));
  assert.equal(soap.gone, true);
  for (let k = 0; k < 3; k++) { place(a, 2 + k, 6); tick(st, 0, [{ type: 'soap', unit: 0 }]); }
  assert.equal(find(tick(st, 0, [{ type: 'soap', unit: 0 }]), 'fail').reason, 'noSoap');
});

test('v18 Viktor: mit 2 Einheiten (Zange) ins Bad getrieben, Tür zu = geschafft', () => {
  const st = Q(FLAT, [vik], fleeOpts());
  const [a, b] = st.units, v = st.enemies[0];
  // B über den Balkon nach unten rechts, A wartet links
  for (const [x, y] of [[1, 6], [12, 6], [12, 5]]) { tick(st, 0, [move(1, x, y)]); until(st, () => Math.floor(b.x) === x && Math.floor(b.y) === y && !b.path.length); }
  assert.ok(!inZone(st, v));
  tick(st, 0, [move(0, 10, 3)]);
  until(st, () => Math.floor(a.x) === 10 && !a.path.length);
  run(st, 1500);
  assert.ok(!inZone(st, v), 'noch ein freies Feld: bleibt draußen');
  assert.deepEqual([Math.floor(v.x), Math.floor(v.y)], [13, 3], 'steht in der Badtür');
  // beide rücken auf: kein freies Feld mehr
  const ev = [...tick(st, 0, [move(1, 12, 4), move(0, 12, 3)]), ...until(st, () => inZone(st, v) && !v.path.length)];
  assert.ok(has(ev, 'cornered'));
  // Tür ist offen: noch nicht geschafft
  run(st, 2000);
  assert.equal(st.fleeDone, false);
  const door = st.doors[0];
  const ev2 = run(st, 6000, [{ type: 'door', unit: 0, door: door.id }]);
  assert.ok(has(ev2, 'doorToggle', e => e.closed));
  assert.equal(tileAt(st, door.x, door.y), 'L');
  assert.ok(has(ev2, 'fleeDone'));
  const end = find(ev2, 'end');
  assert.equal(end.result, 'success');
  assert.equal(end.text, 'Er duscht.');
});

test('v18 Viktor: läuft aus dem offenen Bad wieder heraus, wenn alle weggehen; Tür lässt sich nicht auf jemandem schließen', () => {
  const st = Q(FLAT, [vik], fleeOpts());
  const v = st.enemies[0];
  place(v, 14, 3); v.home = { x: 7, y: 3, wait: 0, dir: 0 };
  place(st.units[0], 1, 6); place(st.units[1], 2, 6);
  until(st, () => !inZone(st, v));
  assert.equal(st.fleeDone, false);
  place(v, 13, 3);
  place(st.units[0], 12, 4);
  assert.equal(find(tick(st, 0, [{ type: 'door', unit: 0, door: 0 }]), 'fail').reason, 'blocked');
  // ohne closable keine Türen
  const q = Q(FLAT, [], fleeOpts({ closable: false, objective: { type: 'do', label: 'x' } }));
  assert.equal(find(tick(q, 0, [{ type: 'door', unit: 0, door: 0 }]), 'fail').reason, 'noDoor');
});

test('v18 Viktor-Varianten: Besetzt (blocker räumt erst nach Auslöser), Eingeschlossen (Schlüssel), Verstärkung (halb)', () => {
  // Besetzt: Tante im Bad, Glocke 'g' räumt sie
  const map = FLAT.map((r, y) => (y === 7 ? r.slice(0, 3) + 'g' + r.slice(4) : r));
  const st = Q(map, [vik, { type: 'tante', at: [15, 2], dir: 180, blocker: true }], fleeOpts({ legend: { g: { art: 'q-schuessel', ms: 300, clears: true, clearSay: 'Kuchen!' } } }));
  const [a, b] = st.units, v = st.enemies[0];
  place(b, 12, 5); place(a, 9, 3);
  tick(st, 0, [move(0, 10, 3)]);
  run(st, 3000);
  run(st, 4000, [move(1, 12, 4)]);
  assert.ok(!inZone(st, v), 'besetzt: er kann nicht rein');
  place(a, 3, 6);
  const ev = run(st, 1000, [use(0, objAt(st, 3, 7))]);
  assert.ok(has(ev, 'task', e => e.kind === 'leave' && e.say === 'Kuchen!'));
  until(st, () => st.enemies[1].gone, 40_000);
  // Eingeschlossen: Schlüssel aus der Kiste öffnet die L-Tür
  const lock = FLAT.map((r, y) => (y === 3 ? r.replace('D', 'L') : y === 7 ? r.slice(0, 3) + 'c' + r.slice(4) : r));
  const q = Q(lock, [], fleeOpts({ key: 'schluessel', things: { schluessel: { art: 'q-key', label: 'Schlüssel' } }, legend: { c: { kind: 'search', art: 'q-kiste', hits: 1, ms: 300, gives: 'schluessel' } }, objective: { type: 'reach', label: 'x' }, finish: undefined }));
  place(q.units[0], 12, 4);
  const zu = find(tick(q, 0, [{ type: 'door', unit: 0, door: 0 }]), 'fail'); assert.equal(zu.reason, 'locked'); assert.match(zu.text, /Abgeschlossen.*Schlüssel/, 'sagt, was fehlt');
  place(q.units[0], 3, 6);
  run(q, 800, [use(0, objAt(q, 3, 7))]);
  assert.equal(q.units[0].thing, 'schluessel');
  place(q.units[0], 12, 4);
  const ev2 = run(q, 500, [{ type: 'door', unit: 0, door: 0 }]);
  assert.ok(has(ev2, 'doorToggle', e => e.unlocked && !e.closed));
  assert.equal(tileAt(q, 13, 3), 'D');
  assert.equal(q.units[0].thing, null);
  // Verstärkung: Stefan fängt Viktor zuerst → halb, Kieser +1
  const h = Q(FLAT, [vik, { type: 'bernd', at: [1, 6], hunts: true, start: 2000 }], fleeOpts());
  const ev3 = run(h, 60_000);
  const end = find(ev3, 'end');
  assert.equal(end.result, 'half');
  assert.equal(end.reason, 'kieser');
  assert.equal(end.text, 'Stefan hat ihn zum Kieser geholt.');
  assert.equal(end.summary.kieser, 1);
  assert.ok(h.time > 2000);
});

test('v18 Viktor: Giftgas-Wand hält Rüther auf, ihn selbst nicht', () => {
  const st = Q(FLAT, [vik], fleeOpts({ flee: { gas: { every: [500, 600], ms: 5000, len: 3 } } }));
  const [a, b] = st.units, v = st.enemies[0];
  place(a, 3, 3); place(b, 2, 3);
  const ev = [];
  for (let t = 0; t < 8000 && !has(ev, 'stink'); t += 50) ev.push(...tick(st, 50, t % 500 === 0 ? [move(0, Math.floor(v.x) - 1, 3), move(1, Math.floor(v.x) - 2, 3)].filter((c, i) => !st.units[i].held) : []));
  const s = find(ev, 'stink');
  assert.ok(s, 'Gas-Wand');
  const g = s.tiles[0], i = g.y * st.w + g.x;
  assert.ok(st.stink[i] > st.time && st.gas[i] > st.time);
  assert.notEqual(v.state, 'stunned');
  // Weg durch die Wand: Rüther bleiben davor stehen
  place(a, g.x - 2, g.y); a.tile = undefined;
  run(st, 2500, [move(0, g.x + 2, g.y)]);
  assert.ok(a.x < g.x, 'kommt nicht durch');
});

// ---------- §6.8 Eis ----------
test('v18 Eisplatten: tragen einmal, danach Wasser; Gegner gehen nicht aufs Eis', () => {
  const map = [
    '##########',
    '#PP.iii.Z#',
    '#WWWWWWWW#',
    '##########',
  ];
  const st = Q(map, [{ type: 'bernd', at: [8, 1], dir: 0 }], { objective: { type: 'reach', label: 'rüber' }, finish: 'goal', team: ['christian', 'micha'] });
  st.enemies[0].dir = 0;
  let ev = tick(st, 0, [move(0, 7, 1)]);
  ev = until(st, () => Math.floor(st.units[0].x) === 7 && !st.units[0].path.length);
  assert.equal(ev.filter(e => e.type === 'iceBreak').length, 3);
  assert.equal(tileAt(st, 5, 1), 'W');
  assert.deepEqual(st.broken.length, 3);
  // der Zweite kommt nicht mehr rüber
  assert.equal(find(tick(st, 0, [move(1, 3, 1)]), 'fail'), undefined);
  run(st, 2000);
  const f = tick(st, 0, [{ type: 'interact', unit: 1, obj: { unit: 0 } }]);
  assert.ok(f.length); // irgendein Fehlschlag, kein Weg
  assert.equal(st.objective.done, 0, 'nicht alle im Ziel');
  // Schnappschuss trägt das gebrochene Eis mit
  const guest = Q(map, [{ type: 'bernd', at: [8, 1], dir: 0 }], { objective: { type: 'reach', label: 'rüber' }, finish: 'goal', team: ['christian', 'micha'] });
  applyQuestSnapshot(guest, JSON.parse(JSON.stringify(questSnapshot(st))));
  assert.equal(tileAt(guest, 5, 1), 'W');
  // allein: Ziel erreicht = Ende
  const solo = Q(map, [], { objective: { type: 'reach', label: 'rüber' }, finish: 'goal' });
  ev = run(solo, 8000, [move(0, 8, 1)]);
  assert.equal(find(ev, 'end').result, 'success');
});

// ---------- §6.9 Ofen-Uhr ----------
test('v18 Ofen-Uhr: verbrannt = gescheitert; runterdrehen verlängert, höchstens bis voll', () => {
  const map = withObj([5, 0, 'o']);
  const legend = { o: { art: 'q-oven', oven: true, ms: 1000, cd: 3000, add: 4000 } };
  const opts = { legend, oven: { ms: 6000, add: 4000 }, texts: { success: 'ok', fail: 'nein', burnt: 'Die Nuggets sind schwarz.' } };
  let st = Q(map, [], opts);
  let ev = run(st, 8000);
  assert.equal(find(ev, 'end').reason, 'burnt');
  assert.equal(find(ev, 'end').text, 'Die Nuggets sind schwarz.');
  assert.equal(st.time, 6000);
  st = Q(map, [], opts);
  place(st.units[0], 5, 1);
  run(st, 3000);
  ev = run(st, 1500, [use(0, objAt(st, 5, 0))]);
  assert.equal(find(ev, 'use').oven, 10_000);
  assert.equal(st.oven.until, 10_000);
  assert.equal(find(tick(st, 0, [use(0, objAt(st, 5, 0))]), 'fail').reason, 'wait');
  run(st, 3000);
  ev = run(st, 1500, [use(0, objAt(st, 5, 0))]);
  assert.equal(st.oven.until, 14_000);
  assert.ok(st.oven.until <= st.time + 6000, 'nie mehr als eine volle Uhr');
  assert.equal(st.over, false);
});

// ---------- §6.10 Takt ----------
test('v18 Takt: Gegner schauen im festen Wechsel weg (Kegel aus), eigener Takt oder der der Mission', () => {
  const st = Q(ROOM, [{ type: 'kollege', at: [6, 1], dir: 180, takt: true }, { type: 'hildegard', at: [6, 4], dir: 180, takt: { a: 1000, b: 1000, dir: 0 } }], { takt: { a: 2000, b: 3000, at: [10, 3], label: 'Karaoke' } });
  place(st.units[0], 1, 3); st.units[0].immuneUntil = 1e9;
  run(st, 500);
  assert.equal(st.taktB, false);
  assert.ok(visibleCone(st, 0).length > 0);
  run(st, 1000);
  assert.equal(st.enemies[1].away, true);
  assert.deepEqual(visibleCone(st, 1), []);
  run(st, 1500);
  assert.equal(st.taktB, true);
  assert.deepEqual(visibleCone(st, 0), []);
  // dreht sich zur Bühne (10,3)
  const e = st.enemies[0];
  assert.ok(Math.abs(e.dir - Math.atan2(3.5 - e.y, 10.5 - e.x)) < 0.1);
  run(st, 2100);
  assert.equal(st.taktB, false);
  assert.ok(visibleCone(st, 0).length > 0);
});

test('v18 Takt: wer im Kegel steht, wird nur in der wachen Phase erwischt', () => {
  const st = Q(ROOM, [{ type: 'kollege', at: [5, 1], dir: 180, takt: { a: 400, b: 60_000 } }]);
  run(st, 10_000);
  assert.equal(st.units[0].held, null);
  assert.equal(st.caught, 0);
});

// ---------- §6.11 Ware abnehmen ----------
test('v18 Ware abnehmen: confiscate nimmt die getragene Sache, sie liegt wieder an der Quelle; ohne Sache lässt er einen in Ruhe', () => {
  const map = withObj([2, 0, 'a'], [10, 2, 'b']);
  const legend = { a: { art: 'q-auto', gives: 'geschenk', ms: 300 }, b: { art: 'q-tanne-deko', needs: 'geschenk', goal: true, n: 3, ms: 300 } };
  const things = { geschenk: { art: 'q-gift', label: 'Geschenk', slow: 0.8 } };
  const st = Q(map, [{ type: 'hildegard', at: [6, 1], dir: 180, confiscate: true, talks: 2000 }], { legend, things, objective: { type: 'do', min: 2, label: 'Geschenke' } });
  assert.equal(st.objective.total, 3);
  assert.equal(st.objective.min, 2);
  run(st, 6000);
  assert.equal(st.caught, 0, 'ohne Geschenk uninteressant');
  assert.equal(find(tick(st, 0, [use(0, objAt(st, 10, 2))]), 'fail').reason, 'needs');
  const ev = run(st, 400, [use(0, objAt(st, 2, 0))]);
  assert.equal(find(ev, 'use').gives, 'geschenk');
  assert.equal(st.units[0].thing, 'geschenk');
  assert.equal(find(tick(st, 0, [use(0, objAt(st, 2, 0))]), 'fail').reason, 'hands');
  const ev2 = until(st, () => st.units[0].held);
  const t = find(ev2, 'talk');
  assert.equal(t.took, 'geschenk');
  assert.ok(ENEMY_TYPES.hildegard.lines.take.includes(t.say));
  assert.equal(st.units[0].thing, null);
  assert.equal(st.units[0].hp, st.units[0].maxHp);
  // abliefern, mindestens 2
  st.enemies[0].opt.confiscate = false; st.enemies[0].state = 'ko';
  for (let k = 0; k < 2; k++) {
    st.units[0].held = null;
    place(st.units[0], 2, 1); run(st, 400, [use(0, objAt(st, 2, 0))]);
    place(st.units[0], 9, 2); run(st, 400, [use(0, objAt(st, 10, 2))]);
  }
  assert.equal(st.objective.done, 2);
  assert.equal(st.units[0].thing, null);
});

test('v18 Abgenommenes aus endlicher Quelle liegt wieder dort (Säge, dann Baum: Zutat ist bezahlt)', () => {
  const map = withObj([2, 0, 's'], [6, 0, 't']);
  const legend = { s: { art: 'q-saw', gives: 'saege', n: 1, ms: 200 }, t: { art: 'q-tanne', needs: 'saege', gives: 'baum', n: 1, ms: 200, tall: true } };
  const st = Q(map, [{ type: 'ranger', at: [10, 4], dir: 0, confiscate: true }], { legend, things: { saege: { art: 'q-saw' }, baum: { art: 'q-tanne' } }, objective: { type: 'bring', thing: 'baum', label: 'Baum raus' } });
  assert.equal(tileAt(st, 6, 0), 'Q');
  assert.equal(tileAt(st, 2, 0), 'O');
  run(st, 300, [use(0, objAt(st, 2, 0))]);
  place(st.units[0], 6, 1);
  run(st, 300, [use(0, objAt(st, 6, 0))]);
  assert.equal(st.units[0].thing, 'baum');
  assert.equal(objAt(st, 6, 0).done, true);
  // Ranger nimmt den Baum ab
  post(st.enemies[0], 9, 1, 180);
  until(st, () => st.units[0].held);
  assert.equal(st.units[0].thing, null);
  assert.equal(objAt(st, 6, 0).count, 0);
  st.enemies[0].state = 'ko'; st.units[0].held = null;
  run(st, 300, [use(0, objAt(st, 6, 0))]);
  assert.equal(st.units[0].thing, 'baum', 'ohne zweite Säge');
  // zur Plattform bringen
  const ev = run(st, 8000, [move(0, 1, 1)]);
  assert.ok(has(ev, 'bring', e => e.total === 1));
  assert.equal(st.objective.done, 1);
  assert.equal(st.units[0].thing, null);
});

// ---------- Türchen-Bausteine ----------
test('v18 Stehenbleiben: n-mal benutzen; Dose wärmen: rechtzeitig weg = geschafft, zu lange = Knall mit Lärm', () => {
  const map = withObj([5, 0, 'h'], [8, 0, 'p']);
  const legend = { h: { art: 'q-dose', goal: true, n: 3, ms: 1000, hold: { over: 1500, noise: 9, text: 'PENG!' } }, p: { art: 'q-brenner', goal: true, n: 2, ms: 800 } };
  const st = Q(map, [{ type: 'pinguin', at: [10, 4], dir: 0 }], { legend });
  assert.equal(st.objective.total, 5);
  place(st.units[0], 5, 1);
  let ev = run(st, 1200, [use(0, objAt(st, 5, 0))]);
  assert.ok(has(ev, 'holdReady'));
  assert.equal(st.objective.done, 0, 'zählt erst beim Weggehen');
  ev = run(st, 100, [{ type: 'stop', unit: 0 }]);
  assert.ok(has(ev, 'use', e => e.count === 1 && e.n === 3));
  assert.equal(st.objective.done, 1);
  // zu früh weg: nichts
  run(st, 500, [use(0, objAt(st, 5, 0))]);
  run(st, 100, [{ type: 'stop', unit: 0 }]);
  assert.equal(objAt(st, 5, 0).count, 1);
  // zu lange: Knall
  ev = run(st, 3000, [use(0, objAt(st, 5, 0))]);
  assert.equal(find(ev, 'bang').text, 'PENG!');
  assert.deepEqual(find(ev, 'noise', e => e.kind === 'bang').enemies, [0]);
  assert.equal(objAt(st, 5, 0).count, 1);
  assert.equal(st.units[0].busy, null);
  // Rohlinge brennen: zweimal am selben Gerät
  st.enemies[0].state = 'ko';
  place(st.units[0], 8, 1);
  run(st, 900, [use(0, objAt(st, 8, 0))]); run(st, 900, [use(0, objAt(st, 8, 0))]);
  assert.equal(objAt(st, 8, 0).count, 2);
  assert.equal(find(tick(st, 0, [use(0, objAt(st, 8, 0))]), 'fail').reason, 'done');
});

test('v18 Runden durchs Bild: zählt nur bei laufender Kamera und ganz hindurch; Wachen sehen danach weiter', () => {
  const map = [
    '############',
    '#PP.ZZZ....#',
    '#..........#',
    '############',
  ];
  const st = Q(map, [{ type: 'berater', at: [10, 2], dir: 0 }], { takt: { a: 3000, b: 60_000, label: 'Kamera' }, objective: { type: 'laps', n: 3, takt: true, alert: 0.5, label: 'Durchs Bild' } });
  assert.equal(st.objective.total, 3);
  const len = () => Math.max(...visibleCone(st, 0).slice(1).map(p => Math.hypot(p.x - st.enemies[0].x, p.y - st.enemies[0].y)));
  // Kamera aus: zählt nicht
  let ev = run(st, 2500, [move(0, 8, 1)]);
  assert.ok(has(ev, 'lap', e => !e.ok));
  assert.equal(st.laps, 0);
  run(st, 1000);
  assert.equal(st.taktB, true);
  // nur rein und auf derselben Seite raus: zählt nicht
  run(st, 1500, [move(0, 6, 1)]); run(st, 1500, [move(0, 8, 1)]);
  assert.equal(st.laps, 0);
  ev = run(st, 3000, [move(0, 3, 1)]);
  assert.ok(has(ev, 'lap', e => e.ok && e.n === 1));
  run(st, 3000, [move(0, 8, 1)]);
  assert.equal(st.objective.done, 2);
  // im Schatten der Wand gemessen: Kegel hat keine Wand vor sich nach Osten? Der Berater schaut nach Osten an die Wand, also Sichtweite über coneOf
  st.enemies[0].dir = Math.PI;
  const two = len();
  st.laps = 0;
  assert.ok(two > len() * 1.5, 'wachsamer je Runde');
});

test('v18 start-Parameter und Schalter: speedMult, dark halbiert die Sicht, winter, over der Variante, Mission aus EVENT_BY_ID-Form', () => {
  const a = Q(ROOM), b = Q(ROOM, [], { speedMult: 1.5 });
  run(a, 1000, [move(0, 9, 1)]); run(b, 1000, [move(0, 9, 1)]);
  assert.ok(Math.abs((b.units[0].x - 1.5) / (a.units[0].x - 1.5) - 1.5) < 0.05);
  const m = {
    id: 'neu', name: 'N', theme: 'haus', timeMs: null, nofight: true, winter: true, mirror: false, objective: { type: 'reach', label: 'x' }, texts: { success: '', fail: '' },
    layouts: [{ id: 'a', name: 'A', gate: [1, 1], map: ROOM, variants: [{ id: 'hell', name: 'H', desc: '', enemies: [{ type: 'tante', at: [6, 3], dir: 180 }] }, { id: 'dunkel', name: 'D', desc: '', over: { dark: true }, enemies: [{ type: 'tante', at: [6, 3], dir: 180 }] }] }],
  };
  const mk = variantId => createQuest({ mission: m, setup: { layoutId: 'a', variantId, mirror: false, seed: 1 }, team: [F('micha')] });
  const len = st => Math.max(...visibleCone(st, 0).slice(1).map(p => Math.hypot(p.x - st.enemies[0].x, p.y - st.enemies[0].y)));
  const hell = mk('hell'), dunkel = mk('dunkel');
  assert.equal(hell.winter, true);
  assert.equal(hell.dark, false);
  assert.equal(dunkel.dark, true);
  assert.equal(dunkel.mission.id, 'neu');
  assert.ok(Math.abs(len(dunkel) / len(hell) - 0.5) < 0.05);
  for (let k = 0; k < 20; k++) assert.equal(pickSetup(m, seededRng(k)).mirror, false, 'mirror: false');
  // Spiegeln dreht Wettlauf-Ziel und Takt-Richtung mit
  const lay = { id: 'x', name: 'X', gate: [1, 1], map: ROOM, variants: [{ id: 'v', name: 'V', desc: '', enemies: [{ type: 'trollkid', at: [1, 4], to: [9, 4] }, { type: 'kollege', at: [5, 3], dir: 0, takt: { a: 1, b: 1, dir: 0 } }] }] };
  const built = buildSetup({ ...m, layouts: [lay] }, { layoutId: 'x', variantId: 'v', mirror: true, seed: 0 });
  assert.deepEqual(built.enemies[0].to, [2, 4]);
  assert.equal(built.enemies[1].takt.dir, 180);
});

test('v18 Trinker torkelt: gleicher Seed, gleicher Weg; anderer Seed, anderer Weg; kommt trotzdem an', () => {
  const m = seed => {
    const mission = { id: 't', name: 'T', theme: 'markt', timeMs: null, nofight: true, objective: { type: 'reach', label: 'x' }, texts: { success: '', fail: '' },
      layouts: [{ id: 'a', name: 'A', gate: [1, 1], map: ROOM, variants: [{ id: 'v', name: 'V', desc: '', enemies: [{ type: 'trinker', at: [2, 4], patrol: [[2, 4, 500], [9, 2, 500]] }] }] }] };
    const st = createQuest({ mission, setup: { layoutId: 'a', variantId: 'v', mirror: false, seed }, team: [F('micha')], rng: seededRng(3) });
    st.units[0].immuneUntil = 1e9;
    const trail = [];
    let reached = false;
    for (let t = 0; t < 30_000; t += 50) { tick(st, 50); const e = st.enemies[0]; trail.push(`${Math.floor(e.x)},${Math.floor(e.y)}`); if (Math.floor(e.x) === 9 && Math.floor(e.y) === 2) reached = true; }
    assert.ok(reached, 'kommt am Wegpunkt an');
    return trail.join(' ');
  };
  assert.equal(m(5), m(5));
  const all = new Set([1, 2, 3, 4, 5, 6].map(m));
  assert.ok(all.size > 1, 'Schlenker hängen am Seed');
  assert.equal(ENEMY_TYPES.trinker.opt.torkel, true);
});

test('v18 Typen: Rüther mit echtem Gesicht, anonyme mit den verabredeten Sprite-Namen, Stefan redet nur über Kieser und Kaffee', () => {
  for (const id of ['hildegard', 'viktor', 'ramona', 'micha', 'christian']) {
    assert.equal(ENEMY_TYPES[id].face, id);
    assert.ok(ENEMY_TYPES[id].lines.talk.length >= 3);
    assert.ok(ENEMY_TYPES[id].opt.talks > 0);
  }
  const sprites = Object.values(ENEMY_TYPES).map(T => T.sprite);
  for (const s of ['q-trinker', 'q-security', 'q-nikolaus', 'q-budenmann', 'q-tante', 'q-kollege', 'q-chef', 'q-wachmann', 'q-putzkraft', 'q-berater-xmas', 'q-trollkid']) assert.ok(sprites.includes(s), s);
  for (const l of ENEMY_TYPES.bernd.lines.talk) assert.match(l, /Kieser|Coffee/);
  assert.ok(ENEMY_TYPES.hildegard.lines.talk.includes('Junge, komm mal her!'));
  assert.ok(ENEMY_TYPES.ramona.lines.talk.some(l => l.startsWith('Feierabend!')));
  assert.ok(ENEMY_TYPES.christian.lines.talk.some(l => l.includes('Plus 70 Prozent')));
  assert.ok(ENEMY_TYPES.kollege.lines.talk.some(l => l.includes('Zinsen')));
});

test('v18 Schnappschuss: neue Zustandsfelder laufen mit (Koop-Technik bleibt heil)', () => {
  const map = withObj([5, 0, 's'], [3, 1, 'k']);
  const mk = () => Q(map, [{ type: 'hildegard', at: [9, 4], dir: 0, sleeps: true }], { legend: { s: { art: 'q-sign', goal: true, ms: 200 } }, wake: {}, soap: 3, closable: true, oven: { ms: 60_000 }, team: ['christian', 'micha'] });
  const host = mk(), guest = mk();
  run(host, 1500, [move(0, 4, 1)]);
  run(host, 400, [use(0, objAt(host, 5, 0))]);
  tick(host, 0, [{ type: 'soap', unit: 1 }]);
  host.units[1].held = { until: 9999, by: 0 };
  applyQuestSnapshot(guest, JSON.parse(JSON.stringify(questSnapshot(host))));
  assert.equal(guest.wake, Math.round(host.wake * 1000) / 1000);
  assert.equal(guest.soap, 2);
  assert.equal(guest.objs.length, host.objs.length);
  assert.equal(guest.objs.find(o => o.kind === 'soap').gone, false);
  assert.equal(objAt(guest, 5, 0).count, 1);
  assert.deepEqual(guest.units[1].held, { until: 9999, by: 0 });
  assert.equal(guest.enemies[0].state, 'sleep');
  assert.equal(guest.oven.until, 60_000);
  assert.equal(typeof guest.legend.s, 'object', 'Legende bleibt lokal');
});

test('v18 distField: Wegabstand mit Wänden, unerreichbar = Infinity', () => {
  const g = ['.....', '.###.', '...#.'];
  const d = distField(5, 3, (x, y) => g[y][x] === '.', [{ x: 0, y: 0 }]);
  assert.equal(d[0], 0);
  assert.equal(d[4], 4);
  assert.equal(d[2 * 5 + 2], 4);
  assert.equal(d[2 * 5 + 4], 6);
  assert.equal(d[1 * 5 + 2], Infinity);
});
