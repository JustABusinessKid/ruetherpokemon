// Ibiza-Welt, Mission „Liegen-Krieg“: echte Engine, Bot bis zum Erfolg je Variante, Niederlage, Regeln der eigenen Mechanik.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { gehalten, beute, MEHRHEIT, BIER_VOLL, ALARM_AB, ALARM_AUS, HALTEN } from '../../js/ibiza/missionen/pool/liegen.js';

const M = EVENT_BY_ID['iw-liegenkrieg'], T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const los = (vi, seed = 7, team = ['christian', 'hildegard', 'micha']) => createQuest({ mission: M, setup: { layoutId: 'pool', variantId: M.layouts[0].variants[vi].id, mirror: false, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: rngOf(seed) });
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mitte = o => ({ x: o.x + 0.5, y: o.y + 0.5 });
const liegen = st => st.objs.filter(o => 'efrsmn'.includes(o.ch));

// Der Bot spielt wie ein aufmerksamer Mensch: Handtuch holen, eine Liege aussuchen, an der gerade keiner von denen hinschaut, tauschen,
// das fremde Handtuch sofort loswerden (am Wagen, wenn einer nah ist, sonst werfen). Fähigkeiten und Bier benutzt er nicht.
const WEM = { 'iw-tuchtrupp': 'ef', 'mutter-rubbert': 'rs', 'vater-rubbert': 'rs', maita: 'mn', 'iw-poolboy': 'efrsmn' };
const gefahr = (st, o, r = 6.5) => st.enemies.some(e => !e.gone && !e.away && e.state !== 'sleep' && e.state !== 'task' && (WEM[e.type] || '').includes(o.ch) && d(e, mitte(o)) < r && (d(e, mitte(o)) < 2 || Math.cos(e.dir - Math.atan2(o.y + 0.5 - e.y, o.x + 0.5 - e.x)) > 0.6));
function bot(st) {
  const log = { talk: 0, reset: 0 };
  while (!st.over) {
    const cmds = [], ziele = new Set(st.units.filter(u => u.ziel != null).map(u => u.ziel));
    for (const u of st.units) {
      if (u.ziel != null && !u.busy && u.path.length && d(mitte(st.objs[u.ziel]), u) < 4 && gefahr(st, st.objs[u.ziel])) { ziele.delete(u.ziel); u.ziel = null; cmds.push({ type: 'stop', unit: u.i }); continue; }
      if (!frei(u)) continue;
      const nah = chs => st.objs.filter(o => chs.includes(o.ch)).sort((a, b) => d(mitte(a), u) - d(mitte(b), u))[0];
      u.ziel = null;
      const wecker = st.objs.find(o => o.ch === 'k');
      if (u.i === st.units.length - 1 && !wecker.count) { cmds.push({ type: 'interact', unit: u.i, obj: wecker.id }); continue; } // einer stellt zuerst den Wecker der Engländer um
      if (u.thing === 'fremd') {
        const w = nah('w'), her = st.objs[u.thingFrom];
        if (d(mitte(w), u) < 8 && !gefahr(st, her, 8)) cmds.push({ type: 'interact', unit: u.i, obj: w.id });
        else cmds.push({ type: 'throw', unit: u.i, to: { x: u.x + (u.x < 53 ? -3 : 3), y: u.y + 1 } });
      } else if (u.thing === 'eigen') {
        const offen = liegen(st).filter(o => !o.count && !ziele.has(o.id) && !gefahr(st, o)).sort((a, b) => d(mitte(a), u) - d(mitte(b), u))[0];
        if (offen) { u.ziel = offen.id; ziele.add(offen.id); cmds.push({ type: 'interact', unit: u.i, obj: offen.id }); }
      } else if (!u.thing) cmds.push({ type: 'interact', unit: u.i, obj: nah('h').id });
    }
    for (const e of tick(st, T, cmds)) if (e.type in log) log[e.type]++;
  }
  return log;
}

for (const [vi, V] of M.layouts[0].variants.entries()) for (const n of [3, 2, 1]) test(`Liegen-Krieg, ${V.name}: der Bot gewinnt mit ${n} Rüthern`, () => {
  const out = [];
  for (const seed of [7, 1, 2, 3]) {
    const st = los(vi, seed, ['christian', 'hildegard', 'micha'].slice(0, n)), log = bot(st);
    out.push(`${st.result}/${st.reason} ${Math.round(st.time / 1000)} s, ${gehalten(st)} Liegen, ${log.talk}× erwischt, ${log.reset}× nachgelegt`);
  }
  console.log(`  ${V.id}, ${n}: ${out.join(' | ')}`);
  assert.ok(out.filter(t => t.startsWith('success')).length >= 2, out.join(' | ')); // der Bot benutzt weder Bier noch Glocke noch Fähigkeiten
});

const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t ? [] : cmds)); return ev; };
const stell = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null });
const nur = (st, ...typen) => { for (const e of st.enemies) if (!typen.includes(e.type)) Object.assign(e, { state: 'ko', gone: true }); };

test('Liegen-Krieg: ohne Handtücher zählt der Poolboy nach sechs Minuten für die anderen, allein gibt es zwei mehr', () => {
  const st = los(0); lauf(st, 430_000);
  assert.deepEqual([st.result, st.reason, Math.round(st.time / 1000)], ['fail', 'time', 360]);
  assert.equal(los(0, 7, ['christian']).timeLimit, 360_000); const s1 = los(0, 7, ['christian']); lauf(s1, 100); assert.equal(s1.timeLimit, 480_000);
});

test('Liegen-Krieg: die Mehrheit muss man halten, bis der Poolboy herum ist, eine weniger reicht nicht; beim Abpfiff zählt er so oder so', () => {
  const bau = n => { const st = los(1); nur(st); lauf(st, 100); st.iw.spaeter = []; st.iw.ruhe = 1e9; for (const o of liegen(st).slice(0, n)) o.count = 1; return st; }; // ohne die Bar
  const w = bau(MEHRHEIT - 1); lauf(w, 370_000); assert.deepEqual([w.result, w.reason], ['fail', 'time']);
  const st = bau(MEHRHEIT); lauf(st, HALTEN - 1000); assert.ok(!st.over, 'noch nicht herum');
  const o = liegen(st)[0]; o.count = 0; lauf(st, 100); o.count = 1; lauf(st, HALTEN - 1000); assert.ok(!st.over, 'fällt eine, fängt er von vorn an');
  lauf(st, 1500); assert.deepEqual([st.result, st.reason], ['success', 'goal']);
  const z = bau(0); lauf(z, 350_000); for (const q of liegen(z).slice(0, MEHRHEIT)) q.count = 1; lauf(z, 12_000); assert.deepEqual([z.result, z.reason], ['success', 'time'], 'am Ende zählt, wer sie hat');
});

test('Liegen-Krieg: beim Durchmarsch steht die Bar auf, so viele wie Rüther dabei sind, und geht wieder, wenn es reicht', () => {
  for (const n of [1, 2, 3]) {
    const st = los(0, 7, ['christian', 'hildegard', 'micha'].slice(0, n)), da = () => st.enemies.filter((e, i) => st.variant.enemies[i].bar && !e.gone); lauf(st, 100);
    for (const e of st.enemies) if (!e.gone) Object.assign(e, { state: 'ko', gone: true });
    const nimm = k => liegen(st).forEach((o, i) => { o.count = i < k ? 1 : 0; });
    nimm(ALARM_AB - 1); lauf(st, 500); assert.equal(da().length, 0);
    nimm(ALARM_AB); const ev = lauf(st, 500); assert.equal(da().length, n); assert.ok(ev.some(e => /An der Bossa stehen sie auf/.test(e.text || '')));
    lauf(st, 90_000); assert.ok(gehalten(st) <= ALARM_AUS, `${n}: ohne Gegenwehr legen sie nach (${gehalten(st)})`);
    lauf(st, 30_000); assert.equal(da().length, 0, 'danach sitzen sie wieder');
  }
});

test('Liegen-Krieg: herumlaufen fällt keinem auf, tauschen und fremdes Handtuch tragen schon, aber nur dem Besitzer', () => {
  const st = los(0), u = st.units[0], e = st.enemies.find(x => x.type === 'iw-tuchtrupp'); nur(st, 'iw-tuchtrupp', 'mutter-rubbert');
  Object.assign(e, { patrol: [], look: [], dir: 0, x: 52.5, y: 95.5, home: { x: 52, y: 95, wait: 0, dir: 0 } }); st.enemies[1].gone = true; st.enemies[1].state = 'ko';
  stell(u, 54, 95); lauf(st, 4000);
  assert.equal(st.caught, 0, 'leere Hände');
  const rub = liegen(st).find(o => o.ch === 'r'), eng = liegen(st).find(o => o.ch === 'e');
  u.thing = 'fremd'; u.thingFrom = rub.id; rub.count = 1;
  assert.equal(beute(st, u), 'rub'); lauf(st, 4000);
  assert.equal(st.caught, 0, 'Rubbert-Handtuch interessiert Engländer nicht');
  u.thingFrom = eng.id; eng.count = 1; eng.done = true; lauf(st, 4000);
  assert.equal(st.caught, 1, 'englisches Handtuch schon');
  assert.deepEqual([u.thing, eng.count], [null, 0], 'er nimmt es mit, die Liege ist wieder seine');
});

test('Liegen-Krieg: den Poolboy stört das Tauschen nicht, nur das fremde Handtuch in der Hand', () => {
  const st = los(0), u = st.units[0]; nur(st, 'iw-poolboy'); const e = st.enemies.find(x => x.type === 'iw-poolboy' && !x.gone);
  Object.assign(e, { patrol: [], look: [], dir: 0, x: 52.5, y: 95.5, home: { x: 52, y: 95, wait: 0, dir: 0 } });
  stell(u, 54, 95); const eng = liegen(st).find(o => o.ch === 'e'); u.busy = { kind: 'use', obj: eng.id, t: 0, ms: 1e9 };
  assert.equal(M.regie.sieht(st, e, u), false, 'tauschen');
  u.busy = null; Object.assign(u, { thing: 'fremd', thingFrom: eng.id }); eng.count = 1; eng.done = true;
  lauf(st, 4000); assert.equal(st.caught, 1, 'tragen');
});

test('Liegen-Krieg: Nachlegen, neues Handtuch nötig, Pause danach', () => {
  const st = los(0), o = liegen(st).find(x => x.ch === 'e' && x.x === 50); nur(st, 'iw-tuchtrupp');
  o.count = 1; o.done = true; o.doneAt = 1;
  const ev = lauf(st, 60_000);
  assert.ok(ev.some(e => e.type === 'reset' && e.obj === o.id), 'auf der Runde legt er nach');
  assert.equal(o.free, false, 'zurücktauschen kostet wieder ein eigenes Handtuch');
  assert.ok(Object.values(st.iw.legt).some(t => t > 0));
});

test('Liegen-Krieg: geworfenes Handtuch lockt den Besitzer, Bier nur den Trupp, und das dritte legt ihn schlafen', () => {
  const st = los(0), u = st.units[0]; nur(st, 'iw-tuchtrupp', 'mutter-rubbert');
  const m = st.enemies.find(e => e.type === 'mutter-rubbert'), e = st.enemies[0];
  for (const x of [m, e]) Object.assign(x, { patrol: [], look: [] });
  Object.assign(m, { x: 58.5, y: 113.5, home: { x: 58, y: 113, wait: 0, dir: 0 } }); Object.assign(e, { x: 60.5, y: 112.5, home: { x: 60, y: 112, wait: 0, dir: Math.PI } });
  stell(u, 56, 113); u.thing = 'fremd'; u.thingFrom = liegen(st).find(o => o.ch === 'r').id; st.objs[u.thingFrom].count = 1; u.immuneUntil = 1e9;
  lauf(st, 100);
  lauf(st, 1500, [{ type: 'throw', unit: 0, to: { x: 57.5, y: 110.5 } }]);
  assert.equal(m.task?.kind, 'handtuch'); assert.notEqual(e.state, 'task', 'der Engländer bleibt stehen');
  for (let k = 0; k < BIER_VOLL; k++) { u.thing = 'bier'; stell(u, 57, 113); lauf(st, 1500, [{ type: 'throw', unit: 0, to: { x: 59.5, y: 113.5 } }]); assert.equal(e.task?.kind, 'insider', `Bier ${k + 1}`); lauf(st, 14_000); }
  assert.equal(e.state, 'sleep'); assert.ok(!(st.iw.bier[m.i] > 0), 'Mutter Rubbert trinkt nicht mit');
});

test('Liegen-Krieg: Halbzeit bringt Verstärkung, der verstellte Wecker verhindert sie', () => {
  const da = st => st.enemies.filter(e => e.type === 'iw-tuchtrupp' && !e.gone).length;
  const a = los(0); lauf(a, 1000); assert.equal(da(a), 2); lauf(a, 211_000); assert.equal(da(a), 3);
  const b = los(0); lauf(b, 1000); b.objs.find(o => o.ch === 'k').count = 1; lauf(b, 211_000); assert.equal(da(b), 2);
});

test('Liegen-Krieg: beim Länderspiel schauen die Engländer im Takt weg, Krämers haben zwei Liegen', () => {
  const st = los(1); lauf(st, 20_000);
  assert.ok(st.enemies.filter(e => e.type === 'iw-tuchtrupp').some(e => e.away));
  assert.deepEqual(['ef', 'rs', 'mn'].map(k => liegen(st).filter(o => k.includes(o.ch)).length), [4, 2, 2]);
  assert.equal(st.enemies.find(e => e.type === 'maita').opt.confiscate, true);
});
