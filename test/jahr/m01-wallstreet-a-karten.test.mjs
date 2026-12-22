// Rüther GO × Wall Street, Agent A: Karten-Prüfung aller Missionen, Karten und Varianten (gespiegelt und ungespiegelt) und je Mission,
// Karte und Variante Durchläufe mit der echten Engine bis zum Erfolg (Vorbild test/kraemer-missions.test.mjs).
// Der Bot schleicht nicht: Er arbeitet die Kette ab, wartet auf keine Blickrichtung, lässt sich festquatschen, Sachen abnehmen und
// zurückwerfen. Nur mit einer Sache in der Hand weicht er denen aus, die sie ihm abnehmen würden (sneak). Das zeigt, dass jede Variante
// lösbar bleibt (Speicherpunkte, Quellen, Schlüssel) und auch mit vielen Fehlern in ihr Zeitlimit passt. Ob sie Spaß macht, zeigt es nicht.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick, tileAt, ENEMY_TYPES } from '../../js/quest/engine.js';
import { buildSetup } from '../../js/quest/missions.js';
import { findPath, distField } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

const A = monat('m01-wallstreet').a, M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const F = id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 });
const T = 50, LOG = !!process.env.M01_LOG;

// Besetzung und Kette je Mission. Ein Schritt ist eine Kette 'quelle>ziel': Sache an der Quelle holen (Suchgruppe: bis sie gefunden ist),
// am Ziel benutzen; nimmt jemand die Sache unterwegs ab, fängt der Schritt von vorn an. Teile: 'x' = Objekt mit diesem Zeichen, 'x#1' = das
// zweite davon, 'P' = auf der Plattform abliefern, 'L#0' = die erste verschlossene Tür aufschließen. 'viktor:a>b' = diese Einheit statt der ersten.
// steps als Objekt: je Variante eine eigene Reihenfolge (was jemand zurücksetzt, kommt zuletzt).
const SPIEL = {
  'm01-dach': { team: ['christian', 'micha', 'viktor'], steps: ['w>o#0', 'w>o#1', 'w>o#2'] },
  'm01-fifth': { team: ['ramona'], steps: ['j>P', 'h>P', 'm>P', 's>P', 'p>P'] },
  'm01-meeting': { team: ['christian', 'micha'], steps: { neun: ['d>b', 'd>a', 'd>c'], pause: ['d>c', 'd>b', 'd>a'] } },
  'm01-wallet': { team: ['micha', 'christian'], steps: ['g>L#0', 'q>y', 'q>x', 'q>z'] },
  'm01-kontrolle': { team: ['viktor'], steps: ['a', 'w>x', 'j>e'] },
  'm01-essen': { team: ['hildegard', 'ramona'], steps: ['m>1', 'v>2', 'c>3'] },
  'm01-schichtplan': { team: ['christian', 'micha', 'ramona'], steps: ['g>L#0', 's', 'z>c'] },
  'm01-glocke': { team: ['viktor', 'christian', 'micha'], steps: ['r>L#0', 'z>n', 'b'] },
};

function start(id, layoutId, variantId, { mirror = false, seed = 7, team = SPIEL[id].team } = {}) {
  const m = M[id];
  return createQuest({ mission: m, setup: { layoutId, variantId, mirror, seed }, team: team.map(F), rng: rngOf(seed), maxUnits: m.units || 3 });
}
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
// Einen Befehl so oft geben, bis ok() stimmt (höchstens maxMs Spielzeit) oder stop() sagt, dass es so nichts mehr wird
function until(st, u, cmd, ok, log, maxMs = 240_000, stop = () => false) {
  const end = st.time + maxMs;
  let last = -1e9;
  while (!st.over && !ok() && st.time < end && !(idle(u) && stop())) {
    const give = idle(u) && st.time - last >= 1000;
    if (give) last = st.time;
    for (const e of tick(st, T, give ? [cmd()] : [])) {
      log[e.type] = (log[e.type] || 0) + 1;
      if (LOG && ['talk', 'thrown', 'reset', 'bang', 'bring'].includes(e.type)) console.log(`    ${(st.time / 1000).toFixed(1)} s ${e.type}${e.enemy != null ? ` ${st.enemies[e.enemy].type}#${e.enemy}` : ''}${e.unit != null && e.unit >= 0 ? ` → ${st.units[e.unit].id} bei ${st.units[e.unit].x.toFixed(0)},${st.units[e.unit].y.toFixed(0)}` : ''}${e.took ? ` nimmt ${e.took}` : ''}`);
    }
  }
  return ok() || st.over;
}
// Mit einer Sache in der Hand macht der Bot das Einzige, was jeder Spieler tut: Er läuft in Etappen und nimmt den Weg, der gerade am
// weitesten von denen wegführt, die ihm die Sache abnehmen würden (confiscate). Stehen bleiben oder Blickrichtungen abpassen kann er nicht.
const WALK = new Set('.DP~Z');
function sneak(st, u, tx, ty, log) {
  const takers = () => st.enemies.filter(e => e.opt.confiscate && e.state !== 'ko');
  if (!takers().length) return;
  const pass = (x, y) => WALK.has(tileAt(st, x, y));
  for (let k = 0; k < 80 && !st.over && u.thing && Math.hypot(u.x - tx - 0.5, u.y - ty - 0.5) > 3; k++) {
    const T0 = takers(), cost = (x, y) => T0.reduce((s, e) => s + (Math.hypot(e.x - x - 0.5, e.y - y - 0.5) < 7 ? 10 : 0), 0);
    const path = findPath(st.w, st.h, pass, Math.floor(u.x), Math.floor(u.y), tx, ty, 1.5, cost);
    if (!path?.length) return;
    const wp = path[Math.min(4, path.length - 1)];
    until(st, u, () => ({ type: 'move', unit: u.i, to: { x: wp.x + 0.5, y: wp.y + 0.5 } }), () => Math.floor(u.x) === wp.x && Math.floor(u.y) === wp.y, log, 6000, () => !u.thing);
  }
}
// Ein Teil der Kette. Liefert true, wenn er erledigt ist; false, wenn die nötige Sache fehlt (die Kette fängt dann von vorn an).
function part(st, u, name, log) {
  if (name === 'P') { // abliefern
    const p = st.pads[0], n = st.brought, thing = st.objective.thing;
    sneak(st, u, p.x, p.y, log);
    until(st, u, () => ({ type: 'move', unit: u.i, to: { x: p.x + 0.5, y: p.y + 0.5 } }), () => st.brought > n, log, 240_000, () => u.thing !== thing);
    return st.brought > n;
  }
  const [ch, k] = name.split('#');
  if (ch === 'L') {
    const d = st.doors.filter(x => x.locked || x.wasLocked)[+k || 0];
    d.wasLocked = true;
    until(st, u, () => ({ type: 'door', unit: u.i, door: d.id }), () => !d.locked, log, 240_000, () => u.thing !== st.mission.key);
    return !d.locked;
  }
  const D = st.legend[ch], all = st.objs.filter(o => o.ch === ch), list = k == null ? all : [all[+k]];
  assert.ok(D && list.every(Boolean), `Objekt ${name} fehlt`);
  const use = o => () => ({ type: 'interact', unit: u.i, obj: o.id });
  if (D.gives) { // Quelle: bis die Sache in der Hand ist; Suchgruppe der Reihe nach, der Treffer gibt sie auch ein zweites Mal her
    if (u.thing && u.thing !== D.gives) return false;
    const hit = D.kind === 'search' && all.find(o => o.content === 'hit' && o.open);
    for (const o of hit ? [hit] : list) { if (u.thing === D.gives) break; until(st, u, use(o), () => u.thing === D.gives || (D.kind === 'search' && o.open && o.content !== 'hit'), log); }
    return u.thing === D.gives;
  }
  for (const o of list) { // Ziel bzw. Fundstück: bis es einmal mehr benutzt ist
    const n = o.count;
    if (D.needs) sneak(st, u, o.x, o.y, log);
    until(st, u, use(o), () => o.count > n, log, 240_000, () => !!D.needs && !o.free && u.thing !== D.needs);
    if (o.count <= n) return false;
  }
  return true;
}
function play(id, layoutId, variantId, opts = {}) {
  const st = start(id, layoutId, variantId, opts), log = {}, who = `${id}/${layoutId}/${variantId}${opts.mirror ? '/gespiegelt' : ''} Seed ${opts.seed ?? 7}`;
  const S = SPIEL[id].steps;
  for (const raw of opts.steps || (Array.isArray(S) ? S : S[variantId])) {
    const [name, chain] = raw.includes(':') ? raw.split(':') : [null, raw], u = name ? st.units.find(x => x.id === name) : st.units[0];
    assert.ok(u, `${who}: Einheit ${name} fehlt`);
    let ok = false;
    for (let k = 0; k < 60 && !ok && !st.over; k++) {
      for (let t = (k * 3700) % 9000; t > 0 && !st.over; t -= T) tick(st, T, []); // nach einem Fehlversuch unterschiedlich lange warten (sonst läuft der Bot im Takt einer Runde immer wieder in dieselbe Wache)
      ok = chain.split('>').every(p => !st.over && part(st, u, p, log));
    }
    assert.ok(ok || st.over, `${who}: Schritt ${raw} bei ${Math.round(st.time / 1000)} s nicht geschafft (trägt ${u.thing})`);
    if (st.over) break;
  }
  for (let t = 0; t < 2000 && !st.over; t += T) tick(st, T, []);
  return { st, log, who };
}

// ---------- Karten ----------
const UNIT = new Set('.DLP~Z'), FOE = new Set('.DP~Z'), N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function checkSetup(m, layout, variant, mirror) {
  const tag = `${m.id}/${layout.id}/${variant.id}${mirror ? '/gespiegelt' : ''}`, MM = { ...m, ...layout.over, ...variant.over }, legend = { ...MM.legend, ...layout.legend }, things = MM.things || {};
  const b = buildSetup(m, { layoutId: layout.id, variantId: variant.id, mirror, seed: 7 }), rows = b.map, h = rows.length, w = rows[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '#' : legend[rows[y][x]] ? 'O' : rows[y][x]);
  const cells = f => { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f(rows[y][x], x, y)) out.push([x, y]); return out; };
  for (const k of Object.keys(legend)) assert.ok(k.length === 1 && !'#.DLPCSKX~VBWTZki'.includes(k), `${tag}: Legenden-Zeichen „${k}“ ist vergeben`);
  rows.forEach((r, y) => { assert.equal(r.length, w, `${tag}: Zeile ${y}`); for (const c of r) assert.ok('#.DLP~WTZ'.includes(c) || legend[c], `${tag}: Zeichen „${c}“`); });
  assert.ok(rows[0].split('').every(c => c === '#') && rows[h - 1].split('').every(c => c === '#') && rows.every(r => r[0] === '#' && r[w - 1] === '#'), `${tag}: Rand ist nicht dicht`);
  const pads = cells(c => c === 'P'), unit = (x, y) => UNIT.has(at(x, y)), foe = (x, y) => FOE.has(at(x, y));
  assert.equal(pads.length, 9, `${tag}: Plattform 3×3`);
  const from = distField(w, h, unit, pads.map(([x, y]) => ({ x, y }))), reach = ([x, y]) => from[y * w + x] < Infinity;
  assert.ok(unit(b.gate[0], b.gate[1]) && reach(b.gate), `${tag}: gate`);
  for (const [x, y] of cells(c => c === 'D' || c === 'L')) assert.ok((unit(x, y - 1) && unit(x, y + 1)) || (unit(x - 1, y) && unit(x + 1, y)), `${tag}: Tür ${x},${y} führt nirgends hin`);
  for (const ch of Object.keys(legend)) assert.ok(rows.some(r => r.includes(ch)), `${tag}: „${ch}“ (${legend[ch].name}) fehlt auf der Karte`);
  for (const c of cells(ch => !!legend[ch])) assert.ok(N8.some(([dx, dy]) => unit(c[0] + dx, c[1] + dy) && reach([c[0] + dx, c[1] + dy])), `${tag}: Objekt „${rows[c[1]][c[0]]}“ bei ${c} unerreichbar`);
  for (const c of cells(ch => ch === 'Z')) assert.ok(reach(c), `${tag}: Zielbereich bei ${c}`);
  const gives = new Set(Object.values(legend).map(D => D.gives).filter(Boolean));
  for (const [k, D] of Object.entries(legend)) {
    if (D.needs) assert.ok(gives.has(D.needs) && things[D.needs], `${tag}: „${k}“ braucht ${D.needs}`);
    if (D.gives) assert.ok(things[D.gives], `${tag}: Sache ${D.gives} fehlt in things`);
    if (D.kind === 'search') assert.ok(cells(ch => ch === k).length >= (D.hits ?? 1) + (D.traps || 0), `${tag}: Suchgruppe „${k}“ zu klein`);
    assert.ok(D.name && D.art, `${tag}: „${k}“ braucht name und art`);
  }
  if (MM.key) assert.ok(gives.has(MM.key), `${tag}: Schlüssel ${MM.key} gibt es nirgends`);
  if (MM.objective.type === 'bring') assert.ok(gives.has(MM.objective.thing), `${tag}: bring ohne Quelle`);
  if (MM.objective.type === 'do') assert.ok(Object.entries(legend).some(([k, D]) => D.goal && cells(ch => ch === k).length), `${tag}: do ohne Ziel-Objekt`);
  b.enemies.forEach((e, i) => {
    const who = `${tag}: Gegner ${i} (${e.type})`;
    assert.ok(ENEMY_TYPES[e.type], `${who}: unbekannt`);
    assert.ok(foe(e.at[0], e.at[1]), `${who} steht bei ${e.at} nicht auf Boden`);
    let pos = e.at;
    for (const wp of [...(e.patrol || []), ...(e.patrol?.length > 1 ? [e.patrol[0]] : [])]) {
      assert.ok(foe(wp[0], wp[1]) && findPath(w, h, foe, pos[0], pos[1], wp[0], wp[1]), `${who}: kein Weg von ${pos} nach ${wp.slice(0, 2)}`);
      pos = wp;
    }
    if (e.stalks) assert.ok(reach(e.at), `${who}: kommt nicht zu den Rüthern`);
    if (e.resets) assert.ok(Object.entries(legend).some(([k, D]) => D.goal && D.kind !== 'search' && (e.resets === true || e.resets.includes(k))), `${who}: Zurücksetzer ohne Ziel`);
    if (e.takt === true) assert.ok(MM.takt, `${who}: takt ohne mission.takt`);
  });
  return tag;
}

test('m01 A, Karten: jede Mission hat zwei Karten mit je mindestens zwei Varianten; Form, Türen, Objekte, Wege der Gegner stimmen, gespiegelt wie ungespiegelt', () => {
  let n = 0;
  for (const m of A.missions) {
    assert.equal(m.layouts.length, 2, `${m.id}: zwei Karten`);
    assert.ok(m.nofight && m.finish === 'goal' && m.mirror !== false, `${m.id}: nofight, endet mit dem Ziel, spiegelbar`);
    assert.ok(m.intro && m.hint && m.place, `${m.id}: intro, hint, place`);
    for (const l of m.layouts) {
      assert.ok(l.variants.length >= 2, `${m.id}/${l.id}: mindestens zwei Varianten`);
      for (const v of l.variants) { assert.ok(v.name && v.desc, `${m.id}/${l.id}/${v.id}: name, desc`); for (const mirror of [false, true]) { checkSetup(m, l, v, mirror); n++; } }
    }
    // Spaß-Regeln aus dem Auftrag: eine Ablenkung (Knall per fuse, Wurf-Sache oder Takt) und mindestens zwei Fundstücke mit Spruch
    const L = Object.values(m.legend), dist = L.some(D => D.fuse && !D.goal) || Object.values(m.things || {}).some(t => t.throw) || !!m.takt;
    assert.ok(dist, `${m.id}: keine Ablenkung und kein Zeitfenster`);
    assert.ok(L.filter(D => !D.goal && !D.gives && !D.fuse && !D.kind && !D.needs && D.say).length >= 2, `${m.id}: zwei Fundstücke mit Spruch`);
  }
  assert.equal(n, A.missions.length * 2 * 2 * 2);
});

test('m01 A, Karten: am Start ist man sicher: 30 s Stehen auf der Plattform, und niemand quatscht einen fest', () => {
  for (const m of A.missions) for (const l of m.layouts) for (const v of l.variants) for (const mirror of [false, true]) for (const seed of [1, 2, 3]) {
    const st = start(m.id, l.id, v.id, { mirror, seed });
    let talk = 0;
    const ms = Math.min(30_000, ...v.enemies.filter(e => e.stalks).map(e => e.start || 0)); // Verfolger (stalks) kommen nach ihrer Startzeit von selbst
    for (let t = 0; t < ms && !st.over; t += T) for (const e of tick(st, T, [])) if (e.type === 'talk') talk++;
    assert.equal(talk, 0, `${m.id}/${l.id}/${v.id}${mirror ? '/gespiegelt' : ''} Seed ${seed}: am Start erwischt`);
  }
});

// ---------- Durchläufe ----------
for (const m of A.missions) for (const l of m.layouts) for (const v of l.variants) {
  test(`${m.id} / ${l.name} / ${v.name}: die Kette führt zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    assert.ok(SPIEL[m.id], `${m.id}: kein Durchlauf hinterlegt`);
    const out = [];
    for (const [seed, mirror] of [[7, false], [1, false], [2, true], [3, true]]) {
      const { st, who } = play(m.id, l.id, v.id, { seed, mirror });
      assert.equal(st.result, 'success', `${who}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s, Ziel ${st.objective.done}/${st.objective.total}`);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt${st.thrown ? `, ${st.thrown}× zurück` : ''}${st.cost ? `, ${st.cost} Sats` : ''})`);
    }
    console.log(`  ${m.id}/${l.id}/${v.id}: ${out.join(' / ')}${m.timeMs ? `  [Limit ${m.timeMs / 1000} s]` : ''}`);
  });
}
