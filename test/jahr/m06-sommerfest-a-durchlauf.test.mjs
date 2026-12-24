// Sommerfest auf der Schanze, Agent A: je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg, dazu je Mission
// die Mechanik, um die sie sich dreht (Sprenger und Feuer, Wettlauf mit Gartentoren, Nachschlag, Mücken und Viktor, Pavillon-Uhr und
// Ramona, Finale mit fünf Rüthern). Die Bots spielen den gedachten Weg, ohne zu schleichen: Wer sie anspricht, hält sie auf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as J from '../../js/jahr/index.js';
import a from '../../js/jahr/m06-sommerfest/missionen.js';
import { createQuest, tick, canExtract, questSummary } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { emptySaveV3 } from '../../js/progress.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const T = 50, SEEDS = [1, 7, 13];
const ALLE = ['christian', 'hildegard', 'micha', 'viktor', 'ramona'];
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
function start(id, vi, seed, team, mission = M[id]) {
  const l = mission.layouts[0];
  return createQuest({ mission, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(x => makeFighter(RUETHER_BY_ID[x])), rng: rngOf(seed), maxUnits: mission.units || 3 });
}
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
const d = (u, o) => Math.hypot(u.x - o.x - 0.5, u.y - o.y - 0.5);
const near = (u, x, y, r = 0.8) => Math.hypot(u.x - x - 0.5, u.y - y - 0.5) < r;
const use = o => ({ type: 'interact', obj: o.id });
const mv = (x, y) => ({ type: 'move', to: { x: x + 0.5, y: y + 0.5 } });
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const at = (st, x, y) => st.objs.find(o => o.x === x && o.y === y);
// Spielt, bis die Mission endet: policy(st, u) gibt je freier Einheit einen Befehl (höchstens alle 300 ms). Zählt die Ereignisse.
function run(st, policy, maxMs = 400_000, extra = () => null) {
  const log = {}, last = st.units.map(() => -1e9), end = st.time + maxMs;
  while (!st.over && st.time < end) {
    const cmds = [extra(st)].filter(Boolean);
    if (!cmds.length) for (const u of st.units) if (idle(u) && st.time - last[u.i] >= 300) { const c = policy(st, u); if (c) { cmds.push({ ...c, unit: u.i }); last[u.i] = st.time; } }
    for (const e of tick(st, T, cmds)) { log[e.type] = (log[e.type] || 0) + 1; if (e.type === 'end') log.text = e.text; }
  }
  return log;
}
const steps = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t === 0 ? cmds : [])); return ev; };
const place = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null });
// Figur als Posten an einen Platz stellen (ohne Runde), Blick in Grad
const post = (e, x, y, deg = 0) => Object.assign(place(e, x, y), { dir: deg * Math.PI / 180, patrol: [], look: [], home: { x, y, wait: 0, dir: deg * Math.PI / 180 }, calmUntil: 0, state: e.base || 'patrol' });
const weg = (st, ...bleibt) => { for (const e of st.enemies) if (!bleibt.includes(e)) post(e, 2, 2, 180); };

// ---------- Woche 1: Grillkohle ----------
const sprengerAn = (st, t) => st.objs.find(o => o.kind === 'obj' && st.legend[o.ch].zone && Math.hypot(o.x - t.x, o.y - t.y) <= 1.5);
// trockene Bäume sofort; ein nasser nur in der Pause seines Sprengers, bis dahin drei Kacheln daneben warten
function grillkohle(st, u) {
  const trees = st.objs.filter(o => o.kind === 'tree' && !o.done).sort((p, q) => d(u, p) - d(u, q));
  const dry = trees.find(t => !sprengerAn(st, t));
  if (dry) return use(dry);
  const t = trees[0];
  if (!t) return null;
  const z = sprengerAn(st, t), Z = st.legend[z.ch].zone, ph = (st.time + (Z.offset || 0)) % (Z.a + Z.b), wx = t.x + (t.x - z.x) * 3, wy = t.y + (t.y - z.y) * 3;
  if (ph < 900 && d(u, t) < 4.6) return use(t);
  return near(u, wx, wy, 1.2) ? null : mv(wx, wy);
}
test('Grillkohle: beide Varianten bis zum Erfolg; Feuer springt auf die nassen Bäume über, Hildegard löscht dazwischen', () => {
  const out = [];
  let spread = 0, doused = 0;
  for (const vi of [0, 1]) for (const seed of [...SEEDS, 2]) {
    const st = start('m06-woche1', vi, seed, ['christian']), log = run(st, grillkohle);
    assert.deepEqual([st.result, st.reason], ['success', 'goal'], `Variante ${vi} Seed ${seed}: ${st.result} ${st.reason}`);
    assert.deepEqual([st.objective.done, st.objective.total], [8, 8]);
    assert.ok(st.time < 300_000 && st.meter < 1);
    spread += log.fireSpread || 0; doused += log.doused || 0;
    out.push(`${Math.round(st.time / 1000)} s (${log.ignite}× gezündet, ${log.fireSpread || 0}× übergesprungen, ${log.doused || 0}× gelöscht)`);
  }
  assert.ok(spread >= 8 && doused >= 1, 'Überspringen und Löschen kommen in den Durchläufen vor');
  console.log(`  m06-woche1: ${out.join(' / ')}`);
});
test('Grillkohle: Wer im Rasensprenger steht, wird nass und scheitert; in der Pause bleibt er trocken; Dosenbier beschleunigt das Feuer', () => {
  const st = start('m06-woche1', 0, 7, ['christian']), u = st.units[0], s = at(st, 38, 12);
  weg(st); // Hildegard, Viktor und der Dackel stehen für diesen Test in der Ecke
  place(u, 37, 13); u.immuneUntil = 1e9;
  const ev = steps(st, 4900); // Sorte s: fünf Sekunden Pause
  assert.equal(st.meter, 0, 'in der Pause trocken');
  assert.equal(ev.some(e => e.type === 'zone' && e.obj === s.id && e.on), false);
  const end = steps(st, 6000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason], ['fail', 'meter']);
  assert.match(end.text, /nass bis auf die Socken/);
  assert.equal(st.legend[s.ch].zone.a, 5000);
  // Dosenbier neben dem brennenden trockenen Baum: der nasse Nachbar brennt gut drei statt neun Sekunden nach dem Anzünden
  const zeit = beer => {
    const q = start('m06-woche1', 0, 7, ['christian']), c = q.units[0], dry = at(q, 34, 12), wet = at(q, 37, 12);
    weg(q);
    place(c, 33, 13); c.immuneUntil = 1e9;
    steps(q, 3200, [{ type: 'interact', unit: 0, obj: dry.id }]);
    assert.equal(dry.done, true);
    const t0 = q.time;
    if (beer) steps(q, 50, [{ type: 'ability', unit: 0, ability: 'beer', target: { x: 35.5, y: 13.5 } }]);
    while (!wet.done && q.time < 30_000) tick(q, T, []);
    return q.time - t0;
  };
  const ohne = zeit(false), mit = zeit(true);
  assert.ok(ohne > 8000 && ohne < 9500, `ohne Bier: ${ohne}`);
  assert.ok(mit < 3000, `mit Bier: ${mit}`);
});
test('Grillkohle: Hildegard mit dem Schlauch löscht einen brennenden Baum wieder, das Ziel zählt live', () => {
  const st = start('m06-woche1', 0, 7, ['christian']), u = st.units[0], dry = at(st, 34, 12), H = st.enemies.find(e => e.type === 'm06-hildegard');
  weg(st, H); post(H, 30, 14);
  place(u, 33, 13); u.immuneUntil = 1e9;
  steps(st, 3200, [{ type: 'interact', unit: 0, obj: dry.id }]);
  assert.equal(st.objective.done, 1);
  place(u, 3, 25);
  // Zusammenführung: Seit dem Block jahr:m04-ostern-a in js/quest/engine.js (spotFires) löscht Hildegard einen Baum nach dem anderen, und
  // die zwei Bäume stecken sich wieder an. Der Stand nach festen 30 s hängt deshalb am Takt; geprüft wird der Moment des Löschens selbst.
  const ev = [], brennt = () => [dry, at(st, 37, 12)].filter(o => o.done).length;
  let geloescht = null;
  for (let t = 0; t < 30_000 && !geloescht; t += T) {
    const vorher = [st.objective.done, brennt()], e = tick(st, T, []);
    ev.push(...e);
    if (e.some(x => x.type === 'doused')) geloescht = { vorher, nachher: [st.objective.done, brennt()] };
  }
  assert.ok(ev.some(e => e.type === 'fireSpread'), 'inzwischen brennt der nasse Nachbar mit');
  assert.ok(ev.some(e => e.type === 'fireSpotted' && /Garten|zündelt|Lagerfeuer/.test(e.say)), 'Hildegard sieht das Feuer und sagt ihren Spruch');
  assert.ok(geloescht, 'Hildegard löscht');
  assert.deepEqual([geloescht.vorher, geloescht.nachher], [[2, 2], [1, 1]], 'einer von beiden ist wieder aus, das Ziel zählt live mit');
});

// ---------- Woche 2: Das Planschbecken ----------
// Lüfter suchen, beide Gartentore von der Wiesenseite schließen, drei Kammern pumpen
const planschbecken = tore => (st, u) => {
  if (u.thing !== 'luefter') { const b = objs(st, 's').find(o => !o.open); return b ? use(b) : null; }
  if (tore) for (const [x, y] of [[31, 15], [31, 23]]) { const q = st.doors.find(t => t.x === x && t.y === y); if (!q.closed) return near(u, x - 1, y, 0.6) ? { type: 'door', door: q.id } : mv(x - 1, y); }
  const v = ['c', 'b', 'a'].map(ch => objs(st, ch)[0]).find(o => !o.count);
  return v ? use(v) : null;
};
test('Das Planschbecken: beide Varianten bis zum Erfolg, wenn Micha die zwei Gartentore schließt; die Familie hält Viktor zweimal auf', () => {
  const out = [];
  for (const vi of [0, 1]) for (const seed of [...SEEDS, 2, 3, 19]) {
    const st = start('m06-woche2', vi, seed, ['micha']), log = run(st, planschbecken(true));
    assert.deepEqual([st.result, st.reason], ['success', 'goal'], `Variante ${vi} Seed ${seed}: ${st.result} ${st.reason}`);
    assert.equal(st.objective.done, 3);
    assert.equal(log.doorToggle, 2);
    out.push(`${Math.round(st.time / 1000)} s`);
  }
  console.log(`  m06-woche2: ${out.join(' / ')}`);
});
test('Das Planschbecken: Viktor braucht durch ein offenes Tor 11 s, außen herum an der Familie vorbei 23 s; ohne Tore sitzt er im Becken', () => {
  for (const vi of [0, 1]) {
    const lauf = zu => {
      const st = start('m06-woche2', vi, 7, ['micha']), V = st.enemies.find(e => e.opt.runner);
      assert.equal(V.opt.start, Infinity, 'vor der ersten Kammer wartet Viktor');
      V.opt.start = 0;
      if (zu) for (const [x, y] of [[31, 15], [31, 23]]) { const q = st.doors.find(t => t.x === x && t.y === y); q.closed = true; st.tiles[y * st.w + x] = 'L'; }
      const log = run(st, () => null, 120_000);
      assert.deepEqual([st.result, st.reason], ['fail', 'race']);
      assert.match(log.text, /Viktor sitzt drin/);
      return { ms: st.time - V.opt.start, held: log.runnerHeld || 0 };
    };
    const offen = lauf(false), zu = lauf(true);
    assert.ok(offen.ms > 9000 && offen.ms < 13_000, `offen: ${offen.ms}`);
    assert.ok(zu.ms > 21_000 && zu.ms < 26_000 && zu.held === 2, `zu: ${zu.ms} mit ${zu.held}× aufgehalten`);
    // derselbe Bot ohne Tore: Viktor ist vor der dritten Kammer da
    const st = start('m06-woche2', vi, 13, ['micha']); run(st, planschbecken(false));
    assert.deepEqual([st.result, st.reason], ['fail', 'race'], `Variante ${vi} ohne Tore`);
  }
});
test('Das Planschbecken: in einem Karton steckt der Lüfter, im anderen die Falle; ohne Lüfter pumpt niemand; der Lüfter bleibt in der Hand', () => {
  const st = start('m06-woche2', 0, 7, ['micha']), u = st.units[0];
  assert.deepEqual(objs(st, 's').map(o => o.content).sort(), ['hit', 'trap']);
  u.immuneUntil = 1e9; place(u, 22, 18);
  assert.match(steps(st, 200, [{ type: 'interact', unit: 0, obj: objs(st, 'a')[0].id }]).find(e => e.type === 'fail').text, /PS3-Lüfter/);
  u.thing = 'luefter';
  const ev = steps(st, 6000, [{ type: 'interact', unit: 0, obj: objs(st, 'a')[0].id }]);
  assert.ok(ev.some(e => e.type === 'use' && e.ch === 'a'));
  assert.ok(ev.some(e => e.type === 'noise'), 'der Lüfter ist laut');
  assert.equal(u.thing, 'luefter');
});

// ---------- Woche 3: Die Rubberts kommen ----------
// Portion nur holen, wenn Mutter Rubbert zum Grill schaut, bis dahin hinter ihrem Rücken warten; weg damit links von der Tafel
function rubberts(st, u) {
  const frei = st.teller.left - st.units.filter(x => x.thing === 'fisch').length, tk = st.mission.takt, ph = st.time % (tk.a + tk.b);
  if (u.thing === 'fisch') {
    const sicher = st.variantId === 'kaffeetafel' ? 'cbk' : 'ck', w = [[14, 17], [13, 18], [12, 19]][u.i % 3];
    const o = st.objs.filter(q => q.kind === 'obj' && sicher.includes(q.ch) && q.count < st.legend[q.ch].n && q.cdUntil <= st.time).sort((p, q) => d(u, p) - d(u, q))[0];
    return o ? use(o) : near(u, ...w) ? null : mv(...w);
  }
  const w = [[16, 14], [16, 15], [16, 16]][u.i % 3];
  if (frei > 0 && ph >= tk.a && ph < tk.a + 1500 && d(u, { x: 20, y: 15 }) < 5) return use(at(st, 20, 15));
  return near(u, ...w) ? null : mv(...w);
}
test('Die Rubberts kommen: beide Varianten bis zum Erfolg, zu dritt und allein; die Platte wird leer, höchstens mit etwas Nachschlag', () => {
  const out = [];
  for (const vi of [0, 1]) for (const team of [['christian', 'hildegard', 'ramona'], ['micha']]) for (const seed of SEEDS) {
    const st = start('m06-woche3', vi, seed, team); run(st, rubberts);
    assert.deepEqual([st.result, st.reason], ['success', 'goal'], `Variante ${vi} ${team.length} Seed ${seed}: ${st.result} ${st.reason}`);
    const s = questSummary(st);
    assert.ok(s.teller.total >= 8 && s.teller.total <= 14 && st.teller.left === 0);
    out.push(`${Math.round(st.time / 1000)} s (${team.length}, +${s.teller.more})`);
  }
  console.log(`  m06-woche3: ${out.join(' / ')}`);
});
test('Die Rubberts kommen: gesehen werden heißt Nachschlag, über vierzehn Portionen ist Schluss; Ramona packt eine ein', () => {
  const st = start('m06-woche3', 0, 7, ['ramona', 'micha']), [R, Mi] = st.units;
  assert.deepEqual([st.objective.type, st.teller.total], ['teller', 8]);
  // Ramona nimmt an der Tafel eine Portion direkt mit (einmal), Micha trägt seine
  weg(st);
  place(R, 20, 16); place(Mi, 22, 16);
  let ev = steps(st, 1000, [{ type: 'interact', unit: 0, obj: at(st, 20, 15).id }, { type: 'interact', unit: 1, obj: at(st, 22, 15).id }]);
  assert.match(ev.find(e => e.type === 'use' && e.unit === 0).text, /Ramona packt eine ein/);
  assert.deepEqual([R.thing, Mi.thing, st.teller.left], [null, 'fisch', 7]);
  // Micha steht mit der Portion vor Mutter Rubbert: Nachschlag mit ihrem Spruch
  const mutter = st.enemies.find(e => e.type === 'mutter-rubbert');
  post(mutter, 18, 15, 0); mutter.opt.takt = null; Mi.immuneUntil = 0;
  ev = steps(st, 6000);
  const talk = ev.find(e => e.type === 'talk');
  assert.ok(talk && talk.more === 1 && st.teller.total === 9, 'Nachschlag');
  assert.match(talk.say, /Nachschlag|Nimm noch|leeren Händen/);
  // bis das Maß voll ist
  st.teller.total = 14; st.teller.left = 13; Mi.immuneUntil = 0; Mi.held = null; mutter.calmUntil = 0; mutter.state = 'patrol';
  const end = steps(st, 12_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason], ['fail', 'teller']);
  assert.match(end.text, /eine Woche lang Fisch/);
});

// ---------- Woche 4: Mückenabwehr ----------
const HALTER = [[28, 13], [36, 22], [24, 23], [16, 19], [10, 12]];
// im Geleit: alle holen eine Fackel, dann gemeinsam von Halter zu Halter, Viktor immer mit
const geleit = (st, u) => {
  const order = HALTER.map(([x, y]) => at(st, x, y)).filter(q => !q.count), box = objs(st, 'f')[0], V = st.units[0];
  if (!order.length) return null;
  const tr = st.units.filter(x => x.thing === 'fackel'), need = order.length - tr.length;
  if (!tr.length || (need > 0 && !u.thing && d(u, box) < 6)) return u.thing ? null : use(box);
  const ziel = order[0];
  if (u === tr[0]) return u === V || d(V, ziel) < 4.5 ? use(ziel) : d(u, ziel) > 3 ? mv(ziel.x, ziel.y + 1) : null;
  return d(u, ziel) > 2.5 ? mv(ziel.x + (u.i - 1), ziel.y + 1) : null;
};
// jeder für sich: Fackel holen und zum nächsten freien Halter
const einzeln = (st, u) => {
  const todo = objs(st, 'h').filter(q => !q.count), tr = st.units.filter(x => x.thing === 'fackel');
  if (!todo.length) return null;
  if (u.thing === 'fackel') return use(todo.sort((p, q) => d(u, p) - d(u, q))[Math.min(tr.indexOf(u), todo.length - 1)]);
  return todo.length > tr.length ? use(objs(st, 'f')[0]) : null;
};
test('Mückenabwehr: beide Varianten bis zum Erfolg, wenn alle bei Viktor bleiben; jeder für sich wird zerstochen und scheitert', () => {
  const out = [];
  for (const vi of [0, 1]) {
    const st = start('m06-woche4', vi, 7, ['viktor', 'hildegard', 'ramona']); run(st, geleit);
    assert.deepEqual([st.result, st.reason], ['success', 'goal'], `Variante ${vi}: ${st.result} ${st.reason}`);
    assert.equal(st.objective.done, 5);
    assert.ok(st.caught <= 5, `im Geleit kaum Stiche: ${st.caught}`);
    const solo = start('m06-woche4', vi, 7, ['viktor', 'hildegard', 'ramona']), log = run(solo, einzeln);
    assert.deepEqual([solo.result, solo.reason], ['fail', 'burnt'], `Variante ${vi} jeder für sich`);
    assert.ok(solo.caught >= 15, `zerstochen: ${solo.caught}`);
    assert.match(log.text, /Viktor sitzt als Einziger noch draußen/);
    out.push(`${Math.round(st.time / 1000)} s mit ${st.caught} Stichen (jeder für sich: ${solo.caught} Stiche, ${solo.objective.done} von 5)`);
  }
  console.log(`  m06-woche4: ${out.join(' / ')}`);
});
test('Mückenabwehr: Mücken stechen, wer allein steht, lassen in Ruhe, wer bei Viktor steht, und gehen an Viktor selbst nie', () => {
  const st = start('m06-woche4', 1, 7, ['viktor', 'hildegard', 'ramona']), [V, H, R] = st.units;
  assert.deepEqual(st.units.map(u => u.id), ['viktor', 'hildegard', 'ramona']);
  assert.equal(st.enemies.length, 7);
  assert.ok(st.enemies.every(e => e.type === 'm06-muecke' && e.state === 'stalk' && e.opt.avoids.unit === 'viktor' && e.opt.avoids.r === 3.5));
  place(V, 21, 14); place(H, 22, 15); place(R, 8, 12); // Hildegard bei Viktor, Ramona allein am anderen Ende der Wiese
  const ev = steps(st, 30_000);
  const stiche = ev.filter(e => e.type === 'talk');
  assert.ok(stiche.length >= 3 && stiche.every(e => e.unit === 2), `nur Ramona wird gestochen: ${stiche.map(e => e.unit)}`);
  assert.ok(stiche.every(e => e.ms === 3500 && /Bss|Sss/.test(e.say)));
  assert.deepEqual([stiche[0].tag, stiche[0].tagLabel, R.slowK], ['stich', 'Mückenstich', 0.9]);
  assert.ok(st.enemies.every(e => Math.hypot(e.x - V.x, e.y - V.y) >= 3.4), 'keine Mücke näher als dreieinhalb Kacheln an Viktor');
  // Ramona läuft zu Viktor: Ruhe
  place(R, 20, 15); R.held = null;
  const n = st.caught;
  steps(st, 20_000);
  assert.equal(st.caught, n);
});

// ---------- 26.6.: Gewitter ----------
// Bein halten, wenn die Uhr unter 25 s fällt (wer am nächsten steht); sonst Kette abhängen und in die Küche tragen
function gewitter(st, u) {
  const rest = st.oven.until - st.time, bein = x => st.legend[st.objs[x.busy?.obj ?? x.intent?.obj]?.ch]?.oven;
  if (rest < 25_000 && !st.units.some(bein)) {
    const b = objs(st, 'b').filter(q => q.cdUntil <= st.time).sort((p, q) => d(u, p) - d(u, q))[0];
    if (b && st.units.filter(x => idle(x) || x === u).sort((p, q) => d(p, b) - d(q, b))[0] === u) return use(b);
  }
  if (u.thing === 'kette') return use(objs(st, 'k')[0]);
  const weg = new Set(st.units.filter(x => x !== u && x.intent?.obj != null).map(x => x.intent.obj));
  const h = objs(st, 'l').filter(q => !q.count && !weg.has(q.id)).sort((p, q) => d(u, p) - d(u, q))[0];
  return h ? use(h) : null;
}
test('Gewitter: beide Varianten bis zum Erfolg, zu dritt und zu zweit; der Pavillon muss dabei festgehalten werden', () => {
  const out = [];
  let gehalten = 0;
  for (const vi of [0, 1]) for (const team of [['christian', 'micha', 'viktor'], ['micha', 'viktor']]) for (const seed of SEEDS) {
    const st = start('m06-gewitter', vi, seed, team);
    assert.equal(st.dark, vi === 1, 'Stromausfall nur in der zweiten Variante');
    run(st, gewitter);
    assert.deepEqual([st.result, st.reason], ['success', 'goal'], `Variante ${vi} ${team.length} Seed ${seed}: ${st.result} ${st.reason}`);
    assert.equal(st.objective.done, 5);
    const n = objs(st, 'b').reduce((s, o) => s + o.count, 0); gehalten += n;
    out.push(`${Math.round(st.time / 1000)} s (${team.length}, ${n}× gehalten, ${st.caught}× aufgehalten)`);
  }
  assert.ok(gehalten >= 12, 'in den Durchläufen wird der Pavillon gehalten');
  console.log(`  m06-gewitter: ${out.join(' / ')}`);
});
test('Gewitter: ohne Festhalten hebt der Pavillon nach 60 s ab; ein Bein bringt 20 s und braucht dann 15 s Pause', () => {
  const st = start('m06-gewitter', 0, 7, ['micha', 'viktor']);
  weg(st);
  const end = steps(st, 65_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason], ['fail', 'burnt']);
  assert.ok(st.time >= 60_000 && st.time < 60_200);
  assert.match(end.text, /landet beim Nachbarn im Gemüsebeet/);
  const q = start('m06-gewitter', 0, 7, ['micha', 'viktor']), u = q.units[0], b = at(q, 18, 13);
  weg(q);
  place(u, 19, 12); steps(q, 22_000);
  const ev = steps(q, 3000, [{ type: 'interact', unit: 0, obj: b.id }]);
  assert.ok(ev.some(e => e.type === 'use' && e.oven === 80_000), 'von 60 auf 80 s');
  assert.equal(steps(q, 200, [{ type: 'interact', unit: 0, obj: b.id }]).find(e => e.type === 'fail').reason, 'wait');
  steps(q, 15_000);
  assert.ok(steps(q, 3000, [{ type: 'interact', unit: 0, obj: b.id }]).some(e => e.type === 'use' && e.oven > 80_000), 'nach der Pause wieder');
});
test('Gewitter: Ramona nimmt die Lichterkette ab und drückt die M&M-Schüssel in den Arm; die Böe hält fest', () => {
  const st = start('m06-gewitter', 0, 7, ['micha', 'viktor']), u = st.units[0], haken = at(st, 15, 11), R = st.enemies.find(e => e.type === 'ramona');
  weg(st);
  place(u, 16, 12);
  steps(st, 3200, [{ type: 'interact', unit: 0, obj: haken.id }]);
  assert.deepEqual([u.thing, haken.count], ['kette', 1]);
  post(R, 19, 12, 180);
  const talk = steps(st, 5000).find(e => e.type === 'talk');
  assert.deepEqual([talk.took, talk.tag, talk.tagLabel, talk.ms], ['kette', 'mms', 'M&M-Schüssel', 3500]);
  assert.match(talk.say, /Kette ist egal|Erst die Schüssel/);
  assert.deepEqual([u.thing, haken.count, u.slowK], [null, 0, 0.85], 'die Kette hängt wieder am Haken, Micha ist langsamer');
  // mit leeren Händen: sie spricht trotzdem an (always)
  const v = st.units[1]; place(v, 16, 12);
  place(u, 40, 26);
  const t2 = steps(st, 12_000).find(e => e.type === 'talk' && e.unit === 1);
  assert.ok(t2 && t2.took == null && /Hände frei|Schüssel/.test(t2.say));
  // Windschneise: in der Böe steht man
  const q = start('m06-gewitter', 0, 7, ['micha', 'viktor']), m = q.units[0];
  weg(q);
  place(m, 13, 15);
  const ev = steps(q, 9000);
  assert.ok(ev.some(e => e.type === 'zoneHit' && e.text === 'BÖE!'));
});

// ---------- Finale: Das Sommerfest ----------
const PLAN = { christian: ['k', 'g'], hildegard: ['e', 'l'], micha: ['s', 'd'], viktor: ['v', 'p'], ramona: ['f', 'b'] };
const amGrill = st => st.enemies.some(e => e.opt.blocker && !e.gone && Math.hypot(e.x - 27.5, e.y - 12.5) <= 1.7);
// jeder Rüther hat seine Station: Zutat holen, Station starten; Hildegard läutet die Glocke, damit der Grill frei wird. Dann zur Raketenkiste.
function finale(st, u) {
  for (const ch of PLAN[u.id]) {
    const D = st.legend[ch], list = objs(st, ch), fertig = D.gives && (u.thing === D.gives || st.objs.some(q => q.kind === 'obj' && st.legend[q.ch].needs === D.gives && q.count));
    if (fertig) continue;
    if (D.kind === 'search') { const o = list.find(q => !q.open); if (o) return use(o); continue; }
    if (D.gives) return use(list[0]);
    if (D.fuse) { if (list[0].count || !amGrill(st)) continue; return use(list[0]); }
    if (!list[0].count) return ch === 'g' && amGrill(st) ? (near(u, 24, 10, 1.5) ? null : mv(24, 10)) : use(list[0]);
  }
  const pad = st.pads[u.i];
  return near(u, pad.x, pad.y, 0.3) ? null : mv(pad.x, pad.y);
}
const zuenden = st => (canExtract(st) ? { type: 'extract' } : null);
test('Das Sommerfest: beide Varianten mit allen fünf Rüthern bis zum Feuerwerk, auch ohne einen einzigen Bauplan', () => {
  const out = [];
  for (const vi of [0, 1]) for (const seed of [...SEEDS, 2, 5]) {
    const st = start('m06-finale', vi, seed, ALLE);
    assert.deepEqual(st.units.map(u => u.id), ALLE, 'alle fünf spielen');
    assert.equal(st.oven.ms, 120_000);
    run(st, finale, 400_000, zuenden);
    assert.deepEqual([st.result, st.reason], ['success', 'extract'], `Variante ${vi} Seed ${seed}: ${st.result} ${st.reason}`);
    assert.deepEqual([st.objective.done, st.objective.total], [6, 6]);
    assert.ok(st.units.every(u => st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P'), 'alle stehen an der Raketenkiste');
    out.push(`${Math.round(st.time / 1000)} s (${st.caught}× aufgehalten, Moshe kassiert ${st.cost})`);
  }
  console.log(`  m06-finale: ${out.join(' / ')}`);
});
test('Das Sommerfest: sechs Stationen, eine je Stück des Schanzen-Ausbaus; Feuerwerk erst, wenn alles läuft und alle an der Kiste stehen', () => {
  const m = M['m06-finale'], L = m.legend;
  assert.deepEqual('vgpbld'.split('').map(ch => L[ch].name), ['Pavillon', 'Grill', 'Planschbecken', 'Bierwagen', 'Lichterkette', 'DJ-Pult']);
  assert.ok('vgpbld'.split('').every(ch => L[ch].goal && L[ch].oven && L[ch].n === 1));
  assert.deepEqual([m.units, m.exitLabel, m.padArt, m.finish], [5, 'Feuerwerk zünden', 'jahr/m06-sommerfest/a/pad-feuerwerk', undefined]);
  const st = start('m06-finale', 0, 7, ALLE);
  assert.equal(st.units.every(u => st.tiles[Math.floor(u.y) * st.w + Math.floor(u.x)] === 'P'), true);
  assert.equal(canExtract(st), false, 'am Anfang stehen zwar alle an der Kiste, aber nichts läuft');
  assert.equal(steps(st, 50, [{ type: 'extract' }]).find(e => e.type === 'fail').reason, 'extract');
  // ohne etwas zu tun, gehen die Gäste nach 120 s
  const end = steps(st, 125_000).find(e => e.type === 'end');
  assert.deepEqual([end.result, end.reason], ['fail', 'burnt']);
  assert.match(end.text, /Moshe hat als Einziger etwas verkauft/);
});
test('Das Sommerfest: Vater Rubbert besetzt den Grill, bis die Essensglocke läutet; Moshe verkauft jedem etwas, den er erwischt', () => {
  const st = start('m06-finale', 0, 7, ALLE), [C, H] = st.units, grill = objs(st, 'g')[0], vater = st.enemies.find(e => e.type === 'vater-rubbert'), moshe = st.enemies.find(e => e.type === 'moshe');
  weg(st, vater);
  C.thing = 'kohle'; C.immuneUntil = 1e9; H.immuneUntil = 1e9; place(C, 28, 11); place(H, 21, 10);
  assert.equal(steps(st, 100, [{ type: 'interact', unit: 0, obj: grill.id }]).find(e => e.type === 'fail').reason, 'occupied');
  const ev = steps(st, 12_000, [{ type: 'interact', unit: 1, obj: objs(st, 'e')[0].id }]);
  assert.ok(ev.some(e => e.type === 'bang' && /ESSEN/.test(e.text)));
  assert.ok(ev.some(e => e.say === 'Essen? Ich hol schnell die Kühlbox aus dem Auto!'), 'Vater Rubbert geht');
  steps(st, 30_000);
  assert.equal(vater.gone, true);
  assert.ok(steps(st, 4500, [{ type: 'interact', unit: 0, obj: grill.id }]).some(e => e.type === 'use' && e.ch === 'g' && e.text === 'Der Grill brennt!'));
  // Moshe: 499 Sats je Gespräch, mit seinen Sprüchen fürs Fest
  assert.equal(questSummary(st).cost, undefined, 'bis hierher hat Moshe niemanden erwischt');
  post(moshe, 20, 12, 0); moshe.coffeeAt = 1e9;
  H.immuneUntil = 0; place(H, 23, 12);
  const talk = steps(st, 6000).find(e => e.type === 'talk' && e.enemy === moshe.i);
  assert.deepEqual([talk.cost, talk.ms], [499, 3500]);
  assert.match(talk.say, /Angebot|Investment-Code|GRILL|bestellen/);
  assert.equal(questSummary(st).cost, 499);
});
test('Das Sommerfest skaliert mit den Bauplänen: je Bauplan 10 s mehr Geduld der Gäste, höchstens sechs zählen', () => {
  const save = emptySaveV3();
  J.setEnv({ getSave: () => save });
  assert.equal(J.missionFor(save, 'm06-finale'), M['m06-finale'], 'ohne Bauplan die Mission, wie sie ist');
  for (const [n, ms] of [[1, 130_000], [2, 140_000], [6, 180_000], [9, 180_000]]) {
    J.monthSave(save, 'm06-sommerfest').inv.bauplan = n;
    const q = J.missionFor(save, 'm06-finale');
    assert.deepEqual([q.oven.ms, q.oven.add, q.oven.labels[3], q.id], [ms, 20_000, 'Gäste: gehen!', 'm06-finale']);
    assert.equal(start('m06-finale', 0, 7, ALLE, q).oven.ms, ms);
  }
  // mit allen sechs Bauplänen reicht die Zeit auch für ein gemächliches Fest: derselbe Bot, nur halb so schnell (Befehle alle 300 ms, 60 % Tempo)
  const q = J.missionFor(save, 'm06-finale'), l = q.layouts[0];
  const st = createQuest({ mission: q, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed: 7 }, team: ALLE.map(x => makeFighter(RUETHER_BY_ID[x])), rng: rngOf(7), maxUnits: 5, speedMult: 0.6 });
  run(st, finale, 400_000, zuenden);
  assert.deepEqual([st.result, st.reason], ['success', 'extract']);
});

// ---------- Verständlich ohne Vorwissen ----------
// Wer nur tut, was Schrittzeile und Spur sagen, kommt ans Ziel: je Variante, Besetzung und Seed. tu = Handgriffe, die auf dem Schirm stehen:
// das Gartentor antippen, unten „Alle“ wählen und das Ziel antippen (wie js/quest/view.js: der Nächste, der es kann, fasst an, die anderen kommen mit),
// der Knopf „Feuerwerk zünden“.
const tor = (st, z) => { const u = st.units[0]; return z?.tor != null && !st.doors[z.tor].closed && !u.intent && !u.busy && !u.held ? { type: 'door', unit: 0, door: z.tor } : null; };
const zusammen = (st, z) => {
  if (!z || st.units.some(u => u.busy || u.intent || u.path.length)) return null;
  const D = st.legend[z.ch], k = st.units.filter(u => !u.held && (!D.needs || u.thing === D.needs)).sort((p, q) => d(p, z) - d(q, z))[0];
  return k ? st.units.map(u => (u === k ? { type: 'interact', unit: u.i, obj: z.id } : { ...mv(z.x, z.y), unit: u.i })) : null;
};
// [Mission, Besetzungen, höchstens Sekunden, höchstens erwischt (alle zusammen), tu]
const NACH = [
  ['m06-woche1', [['christian']], 100, 6], ['m06-woche2', [['micha']], 70, 3, tor], ['m06-woche3', [['christian', 'micha', 'viktor'], ['micha'], ['ramona', 'viktor']], 160, 3],
  ['m06-woche4', [['viktor', 'hildegard', 'ramona']], 120, 8, zusammen], ['m06-gewitter', [['christian', 'micha', 'viktor'], ['micha', 'viktor']], 200, 11],
  ['m06-finale', [ALLE], 90, 18, (st, z) => zuenden(st) || (z?.alle && st.units.every(u => !u.path.length && !u.held) ? st.units.map(u => ({ ...mv(z.x, z.y), unit: u.i })) : null)],
];
for (const [id, teams, sek, fang, tu] of NACH) test(`${id}: nach der Anzeige zu schaffen, in jeder Variante`, () => {
  const m = M[id], out = [];
  for (const team of teams) for (const [variante, V] of m.layouts[0].variants.entries()) for (const seed of [1, 2, 3, 4, 5, 6]) {
    const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team, tu }), wo = `${id}/${V.id}, Seed ${seed}, zu ${team.length}`;
    assert.equal(st.units.length, team.length, `${wo}: alle spielen mit`);
    assert.equal(st.result, 'success', `${wo}: ${st.reason} nach ${st.time / 1000} s, zuletzt „${auftraege.at(-1)}“`);
    assert.ok(st.time <= sek * 1000 && st.caught <= fang, `${wo}: ${st.time / 1000} s, ${st.caught}× erwischt`);
    for (const t of auftraege) assert.ok(t.length <= 42, `${wo}: zu lang „${t}“`);
    out.push(`${Math.round(st.time / 1000)}/${st.caught}`);
  }
  console.log(`  ${id} (s/erwischt): ${out.join(' ')}`);
});
test('Das Planschbecken: Viktor läuft erst los, wenn die erste Kammer voll ist', () => {
  const st = start('m06-woche2', 0, 7, ['micha']), u = st.units[0], V = st.enemies.find(e => e.opt.runner), x0 = V.x;
  weg(st, V); u.immuneUntil = 1e9;
  steps(st, 60_000);
  assert.equal(V.x, x0, 'ohne Luft wartet er');
  u.thing = 'luefter'; place(u, 22, 18);
  steps(st, 6500, [{ type: 'interact', unit: 0, obj: objs(st, 'a')[0].id }]);
  assert.ok(V.opt.start <= st.time + 2000 && st.objective.done === 1);
  steps(st, 4000);
  assert.ok(V.x < x0, 'jetzt läuft er');
});
test('Grillkohle: Nach dem Löschen ist der Schlauch verknotet, und der Nachbar steckt den Baum wieder an', () => {
  const st = start('m06-woche1', 0, 7, ['christian']), u = st.units[0], dry = at(st, 34, 12), H = st.enemies.find(e => e.type === 'm06-hildegard');
  weg(st, H); post(H, 30, 14); place(u, 33, 13); u.immuneUntil = 1e9;
  steps(st, 3200, [{ type: 'interact', unit: 0, obj: dry.id }]);
  place(u, 3, 25);
  const ev = []; let ab = 0;
  while (st.time < 90_000 && ev.filter(e => e.type === 'doused').length < 2) for (const e of tick(st, T, [])) { ev.push({ ...e, t: st.time }); if (e.type === 'doused') ab ||= st.time; }
  const [a1, a2] = ev.filter(e => e.type === 'doused');
  assert.ok(ev.some(e => e.type === 'fireSpread' && e.t > a1.t), 'brennt wieder');
  assert.ok(!a2 || a2.t - a1.t >= 25_000, `zweites Löschen nach ${a2?.t - a1.t} ms`);
});
test('Juni A: kurze Briefings, der Rest kommt als Tipp im Spiel', () => {
  for (const m of a.missions) {
    assert.ok(m.intro.length <= 220 && m.hint.length <= 190, `${m.id}: ${m.intro.length}/${m.hint.length}`);
    assert.ok(m.tipps.length >= 4 && new Set(m.tipps.map(t => t.id)).size === m.tipps.length, m.id);
    for (const t of m.tipps) assert.ok(t.sagt.length <= 130, `${m.id}/${t.id}: ${t.sagt.length}`);
  }
});

test('m06-finale: laufen alle Stationen, steht die Uhr der Gäste', () => { // ohne Stationen gehen sie nach 120 s, siehe oben
  const st = start('m06-finale', 0, 7, ALLE); for (const o of st.objs) if ('bdglpv'.includes(o.ch)) Object.assign(o, { count: 1, done: true }); st.objective.done = 6;
  assert.equal(steps(st, 300_000).find(e => e.type === 'end'), undefined);
});
