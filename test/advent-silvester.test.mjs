import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, tileAt, visibleCone, ENEMY_TYPES } from '../js/quest/engine.js';
import { findPath, distField } from '../js/quest/path.js';
import { buildSetup } from '../js/quest/missions.js';
import { NEWYEAR_MISSIONS, EVENT_BY_ID } from '../js/quest/advent-missions.js';
import silvester from '../js/quest/advent/silvester.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v19 §4.3/§4.4: „To the Moon“ und „Kieser-Neujahrsansturm“, mit der echten Engine durchgespielt. Der Spieler ist ein Schleich-Skript:
// Es geht nur über Kacheln, die gerade keiner sieht (mit einer Kachel Abstand), wartet sonst, und kennt den Plan der Mission
// (Lockvogel werfen, Schlüssel holen, Container öffnen, Rakete tragen bzw. Besetzer weglocken, trainieren). Es spielt grob:
// Es reagiert fünfmal je Sekunde und plant nicht voraus. Was es schafft, schafft ein Mensch mit Pause-Taste auch.
const BY = Object.fromEntries(silvester.map(m => [m.id, m])), M = BY.moon, K = BY['kieser-neujahr'];
const SEEDS = [8020, 15939, 23858];
const start = (m, layoutId, variantId, mirror = false, seed = SEEDS[0], team = ['micha']) =>
  createQuest({ mission: m, setup: { layoutId, variantId, mirror, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: seededRng(seed * 31 + 5) });
const each = (m, f) => { for (const l of m.layouts) for (const v of l.variants) for (const mirror of [false, true]) f(l, v, mirror, `${m.id}/${l.id}/${v.id}${mirror ? '/gespiegelt' : ''}`); };
const fl = e => [Math.floor(e.x), Math.floor(e.y)];
const place = (o, x, y) => Object.assign(o, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null, tile: undefined });
const post = (e, x, y, deg) => Object.assign(e, { x: x + 0.5, y: y + 0.5, dir: deg * Math.PI / 180, patrol: [], look: [], path: [], goal: null, home: { x, y, wait: 0, dir: deg * Math.PI / 180 } });
const run = (st, ms, cmds = []) => { const ev = tick(st, 0, cmds); for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50)); return ev; };
const find = (ev, type, f = () => true) => ev.find(e => e.type === type && f(e));
const objAt = (st, ch) => st.objs.find(o => o.ch === ch);
const only = (st, ...types) => { for (const e of st.enemies) if (!types.includes(e.type)) e.state = 'ko'; };
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };

// ---------- Aufbau und Texte ----------
test('Silvester: zwei Missionen, je zwei Karten mit je zwei Varianten, verlangte Bausteine, Texte ohne Emojis und Marken', () => {
  assert.deepEqual(silvester.map(m => m.id), ['moon', 'kieser-neujahr']);
  assert.equal(NEWYEAR_MISSIONS, silvester);
  for (const m of silvester) {
    assert.equal(EVENT_BY_ID[m.id], m);
    assert.equal(m.nofight, true);
    assert.equal(m.mirror, undefined, 'große Missionen werden gespiegelt gewürfelt');
    assert.ok(m.timeMs >= 300_000 && m.timeMs <= 420_000 && m.intro && m.hint && m.texts.success && m.texts.fail && m.texts.time);
    assert.equal(m.layouts.length, 2);
    const ids = m.layouts.flatMap(l => l.variants.map(v => v.id));
    assert.equal(new Set(ids).size, ids.length, `${m.id}: Varianten-ids eindeutig`);
    for (const l of m.layouts) {
      assert.ok(l.variants.length >= 2 && l.variants.length <= 3, `${m.id}/${l.id}: 2–3 Varianten`);
      assert.ok(l.map[0].length >= 28 && l.map.length >= 18, `${m.id}/${l.id}: große Karte`);
      for (const v of l.variants) assert.ok(v.name && v.desc.length > 60, `${m.id}/${v.id}: Name und Beschreibung`);
    }
    const text = JSON.stringify(m);
    assert.doesNotMatch(text, /\p{Extended_Pictographic}/u, 'keine Emojis');
    assert.doesNotMatch(text, /nugget|Aldi|Lidl|Rewe|Edeka|Penny|Netto|Kaufland|Obi\b|Hornbach|Bauhaus|McFit/i, 'keine Dinonuggets, keine Marken');
    assert.match(text, /[äöüß]/);
  }
  assert.deepEqual(M.layouts.map(l => l.name), ['Parkplatz bei Nacht', 'Hinterhof']);
  assert.deepEqual(K.layouts.map(l => l.name), ['Gerätefläche', 'Umkleide mit Empfang']);
  assert.deepEqual(M.layouts.flatMap(l => l.variants.map(v => v.name)), ['Kurz vor Ladenschluss', 'Kontrolle', 'Stromsparlaternen', 'Bewegungsmelder']);
  assert.deepEqual(K.layouts.flatMap(l => l.variants.map(v => v.name)), ['Zweiter Januar', 'Dreikönigstag', 'Zweiter Januar', 'Dreikönigstag']);
  // moon: Parkplatz bei Nacht, Rakete zum Auto, Blindgänger zum Werfen, Rüther mit echtem Gesicht als Hindernis, Christian nie
  assert.equal(M.theme, 'parkplatz'); assert.equal(M.dark, true); assert.equal(M.objective.type, 'bring'); assert.equal(M.objective.thing, 'rakete');
  assert.ok(M.things.blindgaenger.throw && M.things.rakete.slow < 1 && M.padArt === 'q-auto' && M.finish === 'goal');
  assert.match(JSON.stringify(M.lines.hildegard), /Denkt an eure Finger!/);
  assert.match(JSON.stringify(M.lines.micha), /seit fünf Uhr/);
  assert.match(JSON.stringify(M.lines.ramona), /2019/); assert.match(JSON.stringify(M.lines.ramona), /Abgelaufen/); assert.match(JSON.stringify(M.lines.ramona), /Feierabend/);
  assert.match(JSON.stringify(M.lines.viktor), /Feinstaub/);
  assert.match(M.texts.success, /Plus 70 Prozent|plus 70 Prozent/); assert.match(M.texts.success, /To the moon/);
  for (const v of M.layouts.flatMap(l => l.variants)) {
    const types = v.enemies.map(e => e.type);
    for (const t of ['hildegard', 'ramona', 'micha', 'ordnungsamt']) assert.ok(types.includes(t), `moon/${v.id}: ${t} fehlt`);
    assert.ok(!types.includes('christian'), 'Christian ist die Hauptfigur, kein Hindernis');
    assert.ok(v.enemies.find(e => e.type === 'hildegard').confiscate && v.enemies.find(e => e.type === 'hildegard').patrol.length >= 3, 'Hildegard läuft und sammelt ein');
    assert.ok(!v.enemies.find(e => e.type === 'micha').patrol && !v.enemies.find(e => e.type === 'ramona').patrol, 'Micha steht an, Ramona steht am Stand');
  }
  assert.ok(M.layouts.flatMap(l => l.variants).some(v => v.enemies.some(e => e.type === 'viktor')) && M.layouts.flatMap(l => l.variants).some(v => v.enemies.some(e => e.type === 'kunde')));
  assert.ok(M.layouts[1].variants.some(v => v.over?.dark === false), 'eine Variante ist taghell: alle sehen doppelt so weit');
  // kieser: drei verschiedene Geräte, Besetzer, Stefan nur über Kieser und Bulletproof Coffee
  assert.equal(K.theme, 'kieser'); assert.equal(K.objective.type, 'do'); assert.ok(!K.finish, 'nach dem Training zurück zur Fußmatte');
  for (const ch of 'abc') assert.ok(K.legend[ch].goal && K.legend[ch].ms >= 6000 && K.legend[ch].ms <= 8000 && K.legend[ch].quiet);
  assert.equal(new Set([...'abc'].map(ch => K.legend[ch].art)).size, 3);
  assert.ok(K.legend.s.clears && K.things.dose.throw.ms >= K.legend.a.ms + 4000, 'die Dose lockt deutlich länger, als ein Gerät dauert');
  for (const l of [...K.lines.bernd.talk, ...K.lines.bernd.sus, ...K.lines.bernd.calm, ...Object.values(ENEMY_TYPES.bernd.lines).flat()]) assert.doesNotMatch(l, /riech|stink|Geruch|müffel|dusch/i, 'Stefan redet nie über Viktors Geruch');
  for (const l of K.lines.bernd.talk) assert.match(l, /Kieser|Bulletproof Coffee/);
  assert.match(JSON.stringify(K.lines.christian), /Bitcoin/); assert.match(JSON.stringify(K.lines.christian), /Plus 70 Prozent/);
  for (const v of K.layouts.flatMap(l => l.variants)) {
    const B = v.enemies.filter(e => e.blocker).map(e => e.type);
    assert.ok(B.includes('hildegard') && B.includes('micha'), `kieser/${v.id}: Hildegard und Micha besetzen ein Gerät`);
    assert.equal(B.length, v.name === 'Zweiter Januar' ? 3 : 2, 'rappelvoll: alle drei Geräte besetzt');
    assert.equal(v.enemies.filter(e => e.type === 'bernd' && e.patrol.length >= 4).length, 1, 'Stefan dreht seine Runde');
    assert.equal(v.enemies.filter(e => e.type === 'christian' && !e.blocker).length, 1, 'Christian steht am Empfang');
  }
});

// ---------- Karten-Prüfung (wie test/maps.test.mjs, das die Neujahrsmissionen noch nicht kennt) ----------
const BASE = '#.DLPCSKX~VBWTZki', UNIT = new Set('.DLPX~Zki'), FOE = new Set('.DPX~Zk');
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
function checkSetup(m, layout, variant, mirror, tag) {
  const Mi = { ...m, ...layout.over, ...variant.over }, legend = { ...Mi.legend, ...layout.legend }, things = Mi.things || {};
  const b = buildSetup(m, { layoutId: layout.id, variantId: variant.id, mirror, seed: 7 }), rows = b.map, h = rows.length, w = rows[0].length;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '#' : legend[rows[y][x]] ? 'O' : rows[y][x]);
  for (const k of Object.keys(legend)) assert.ok(k.length === 1 && !BASE.includes(k), `${tag}: Legenden-Zeichen „${k}“`);
  rows.forEach((r, y) => {
    assert.equal(r.length, w, `${tag}: Zeile ${y} hat ${r.length} statt ${w} Zeichen`);
    for (let x = 0; x < w; x++) {
      assert.ok(BASE.includes(r[x]) || legend[r[x]], `${tag}: unbekanntes Zeichen „${r[x]}“ bei ${x},${y}`);
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) assert.equal(r[x], '#', `${tag}: Rand bei ${x},${y}`);
    }
  });
  const cells = f => { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f(rows[y][x], x, y)) out.push([x, y]); return out; };
  const pads = cells(c => c === 'P'), unit = (x, y) => UNIT.has(at(x, y)), foe = (x, y) => FOE.has(at(x, y));
  assert.ok(pads.length >= 3, `${tag}: Plattform für drei Einheiten`);
  const from = distField(w, h, unit, pads.map(([x, y]) => ({ x, y }))), reach = ([x, y]) => from[y * w + x] < Infinity;
  assert.ok(unit(b.gate[0], b.gate[1]) && reach(b.gate), `${tag}: gate ${b.gate}`);
  for (const c of cells(ch => !!legend[ch])) assert.ok(N8.map(([dx, dy]) => [c[0] + dx, c[1] + dy]).filter(q => unit(q[0], q[1]) && reach(q)).length, `${tag}: Objekt „${rows[c[1]][c[0]]}“ bei ${c} nicht erreichbar`);
  const gives = new Set(Object.values(legend).map(D => D.gives).filter(Boolean));
  for (const [k, D] of Object.entries(legend)) {
    for (const n of [D.needs, D.gives]) if (n) assert.ok(things[n], `${tag}: Sache „${n}“ fehlt`);
    if (D.kind === 'search') assert.ok(cells(ch => ch === k).length >= (D.hits ?? 1) + (D.traps || 0), `${tag}: Suchgruppe „${k}“ zu klein`);
  }
  if (Mi.key) { assert.ok(gives.has(Mi.key) && things[Mi.key], `${tag}: Schlüssel ${Mi.key}`); assert.ok(cells(ch => legend[ch]?.gives === Mi.key).length, `${tag}: ${Mi.key} liegt nirgends auf der Karte`); }
  if (Mi.objective.type === 'bring') assert.ok(cells(ch => legend[ch]?.gives === Mi.objective.thing).length === 1, `${tag}: genau eine Rakete`);
  if (Mi.objective.type === 'do') for (const ch of 'abc') assert.equal(cells(c => c === ch).length, 1, `${tag}: Gerät ${ch} genau einmal`);
  b.enemies.forEach((e, i) => {
    const who = `${tag}: Gegner ${i} (${e.type})`;
    assert.ok(ENEMY_TYPES[e.type], `${who}: unbekannter Typ`);
    assert.ok(foe(e.at[0], e.at[1]), `${who} steht bei ${e.at} nicht auf begehbarem Boden`);
    let pos = e.at;
    for (const wp of [...(e.patrol || []), ...(e.patrol?.length > 1 ? [e.patrol[0]] : [])]) {
      assert.ok(foe(wp[0], wp[1]) && findPath(w, h, foe, pos[0], pos[1], wp[0], wp[1]), `${who}: Wegpunkt ${wp.slice(0, 2)}`);
      pos = wp;
    }
    if (e.blocker) assert.ok(findPath(w, h, foe, e.at[0], e.at[1], b.gate[0], b.gate[1]), `${who}: kommt nicht zum Ausgang`);
  });
}
for (const m of silvester) test(`Karten: ${m.id} (jede Karte, jede Variante, gespiegelt und ungespiegelt; startet und rechnet)`, () => each(m, (l, v, mirror, tag) => {
  checkSetup(m, l, v, mirror, tag);
  const st = start(m, l.id, v.id, mirror, 7, ['christian', 'micha', 'ramona']);
  assert.equal(st.units.length, 3);
  assert.equal(st.dark, m === M && v.over?.dark !== false);
  for (let t = 0; t < 5000; t += 50) tick(st, 50);
  assert.equal(st.over, false);
}));

// ---------- Das Schleich-Skript ----------
const WALK = '.~DPZ', walk = (st, x, y) => WALK.includes(tileAt(st, x, y));
// Gefahr je Kachel: 2 = wird gesehen (oder gleich: ein Posten dreht sich in 0,7 s hierher), 1 = zu nah dran (eine Kachel neben einem
// Kegel, im Umkreis von Leuten, die herumlaufen, dort, wo ein Läufer in drei Kacheln hinschaut). Wer nur Ware abnimmt, zählt nur für Träger.
function danger(st, carrying) {
  const d = new Uint8Array(st.w * st.h);
  const mark = (e, p, lvl) => {
    if (!p.length) return;
    const ex = Math.floor(e.x), ey = Math.floor(e.y);
    for (let y = Math.max(0, ey - 9); y <= Math.min(st.h - 1, ey + 9); y++) for (let x = Math.max(0, ex - 9); x <= Math.min(st.w - 1, ex + 9); x++) {
      const cover = st.tiles[y * st.w + x] === '~', dd = Math.hypot(x + 0.5 - e.x, y + 0.5 - e.y);
      if ((dd < 1.2 || (!cover && inPoly(p, x + 0.5, y + 0.5))) && d[y * st.w + x] < lvl) d[y * st.w + x] = lvl;
    }
  };
  st.enemies.forEach((e, i) => {
    if (e.state === 'ko' || (e.opt.confiscate && !e.opt.always && !carrying)) return;
    mark(e, visibleCone(st, i), 2);
    if (e.patrol.length || e.state === 'distracted') {
      for (let y = Math.max(0, Math.floor(e.y) - 4); y <= Math.min(st.h - 1, Math.floor(e.y) + 4); y++) for (let x = Math.max(0, Math.floor(e.x) - 4); x <= Math.min(st.w - 1, Math.floor(e.x) + 4); x++) if (!d[y * st.w + x] && st.tiles[y * st.w + x] !== '~' && Math.hypot(x + 0.5 - e.x, y + 0.5 - e.y) < 3.6) d[y * st.w + x] = 1;
    }
    if (e.state !== 'patrol') return;
    const keep = { x: e.x, y: e.y, dir: e.dir };
    if (!e.patrol.length && e.look.length > 1 && e.lookAt - st.time < 2000) { // Posten: die nächste Blickrichtung samt dem Schwenk dorthin
      const a0 = e.dir, a1 = e.look[(e.lookI + 1) % e.look.length], dd = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), lvl = e.lookAt - st.time < 700 ? 2 : 1;
      for (const k of [0.33, 0.66, 1]) { e.dir = a0 + dd * k; mark(e, visibleCone(st, i), lvl); }
    } else if (e.path.length >= 2) { // Läufer: drei Kacheln weiter
      const k = Math.min(e.path.length - 1, 3), p = e.path[k], q = e.path[k + 1] || p, o = e.path[k - 1];
      Object.assign(e, { x: p.x + 0.5, y: p.y + 0.5, dir: Math.atan2(q.y - o.y, q.x - o.x) }); mark(e, visibleCone(st, i), 1);
    }
    Object.assign(e, keep);
  });
  const out = d.slice();
  for (let y = 1; y < st.h - 1; y++) for (let x = 1; x < st.w - 1; x++) if (!d[y * st.w + x] && st.tiles[y * st.w + x] !== '~') {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (d[(y + dy) * st.w + x + dx] === 2) out[y * st.w + x] = 1;
  }
  return out;
}
// Breitensuche von der Kachel der Einheit zur nächsten Kachel mit goal, nur über Kacheln mit Gefahr ≤ lim (diag: auch schräg)
function bfs(st, here, goal, ok, diag = true) {
  const prev = new Int32Array(st.w * st.h).fill(-1), q = [here]; prev[here] = here;
  for (let k = 0; k < q.length; k++) {
    const c = q[k], cx = c % st.w, cy = (c - cx) / st.w;
    if (c !== here && goal(cx, cy)) { const path = []; for (let j = c; j !== here; j = prev[j]) path.push(j); return path.reverse(); }
    for (const [dx, dy] of diag ? N8 : N8.slice(0, 4)) {
      const nx = cx + dx, ny = cy + dy, n = ny * st.w + nx;
      if (prev[n] >= 0 || !walk(st, nx, ny) || !ok(n) || (dx && dy && (!walk(st, cx + dx, cy) || !walk(st, cx, cy + dy)))) continue;
      prev[n] = c; q.push(n);
    }
  }
  return null;
}
// Ein Schritt Richtung Ziel: erst über ganz freie Kacheln, sonst über „zu nah dran“, sonst warten (aus der Sicht heraus). 'da' | 'geht' | 'wartet'
function sneak(st, u, goal, cmds, D) {
  const [ux, uy] = fl(u), here = uy * st.w + ux, go = t => cmds.push({ type: 'move', unit: u.i, to: { x: t % st.w + 0.5, y: Math.floor(t / st.w) + 0.5 } });
  if (goal(ux, uy) && D[here] < 2) { if (u.path.length) cmds.push({ type: 'stop', unit: u.i }); return 'da'; }
  const path = bfs(st, here, goal, n => D[n] === 0) || bfs(st, here, goal, n => D[n] <= 1);
  if (path) { go(path[Math.min(1, path.length - 1)]); return 'geht'; }
  if (D[here]) { const p = bfs(st, here, (x, y) => D[y * st.w + x] === 0, () => true, false); if (p) go(p[p.length - 1]); return 'geht'; }
  if (u.path.length) cmds.push({ type: 'stop', unit: u.i });
  return 'wartet';
}
const near = (o, r = 1.5) => (x, y) => Math.hypot(x - o.x, y - o.y) <= r + 1e-9, onTile = (tx, ty) => (x, y) => x === tx && y === ty;
const use = (st, u, o, cmds, D) => { if (sneak(st, u, near(o), cmds, D) === 'da') cmds.push({ type: 'interact', unit: u.i, obj: o.id }); };

// ---------- To the Moon: Durchspielen ----------
// Was Micha bewacht, bekommt man nur, solange er weg ist. Je Variante: womit man ihn lockt (Blindgänger: von wo, wohin; oder die Hupe).
const MOON_PLAN = {
  ladenschluss: { via: 'dud', stand: [12, 12], at: [15, 9] }, kontrolle: { via: 'dud', stand: [12, 12], at: [15, 9] },
  stromsparen: { via: 'horn' }, bewegungsmelder: null,
};
function playMoon(st, plan, maxMs = M.timeMs) {
  const X = x => (st.mirror ? st.w - 1 - x : x), u = st.units[0], key = st.mission.key;
  const door = st.doors.find(d => d.locked), rocket = objAt(st, 'm'), stand = objAt(st, 'r'), horn = objAt(st, 'g');
  const micha = st.enemies.find(e => e.type === 'micha'), amt = st.enemies.filter(e => e.type === 'ordnungsamt');
  const access = o => { const out = []; for (let y = o.y - 1; y <= o.y + 1; y++) for (let x = o.x - 1; x <= o.x + 1; x++) if (walk(st, x, y)) out.push({ x, y }); return out; };
  const guarded = o => access(o).every(t => Math.hypot(t.x - micha.home.x, t.y - micha.home.y) <= 1.5); // nur Kacheln direkt vor Michas Nase
  const lured = () => micha.state === 'distracted' && Math.hypot(micha.x - micha.home.x - 0.5, micha.y - micha.home.y - 0.5) > 1.3;
  const stats = { talks: 0, took: 0, lures: 0 };
  let lureAt = -1e9;
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time % 200 === 0 && !u.held && !u.busy) {
      const D = danger(st, !!u.thing), here = fl(u);
      if (u.thing === 'rakete') sneak(st, u, (x, y) => tileAt(st, x, y) === 'P', cmds, D);
      // die Rakete erst holen, wenn die Streife weit weg ist
      else if (!door.locked) { if (sneak(st, u, near(rocket), cmds, D) === 'da' && amt.every(e => Math.hypot(e.x - door.x, e.y - door.y) > 10)) cmds.push({ type: 'interact', unit: 0, obj: rocket.id }); }
      else if (u.thing === key) { if (sneak(st, u, near(door), cmds, D) === 'da') cmds.push({ type: 'door', unit: 0, door: door.id }); }
      else { // Schlüssel bzw. Bolzenschneider: die nächste Quelle, die nicht bewacht ist; die bewachte zuletzt und nur mit Lockvogel
        const src = st.objs.filter(o => o.kind === 'obj' && st.legend[o.ch].gives === key && (st.legend[o.ch].kind !== 'search' || !o.open || (o.content === 'hit' && !o.count)))
          .sort((a, b) => (guarded(a) - guarded(b)) || Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
        if (!guarded(src) || lured()) use(st, u, src, cmds, D);
        else if (st.time - lureAt < 3000) { if (D[here[1] * st.w + here[0]]) sneak(st, u, (x, y) => !D[y * st.w + x], cmds, D); }
        else if (plan.via === 'horn') { if (horn.cdUntil <= st.time && sneak(st, u, near(horn), cmds, D) === 'da') { cmds.push({ type: 'interact', unit: 0, obj: horn.id }); lureAt = st.time; stats.lures++; } }
        else if (u.thing !== 'blindgaenger') use(st, u, stand, cmds, D);
        else if (sneak(st, u, onTile(X(plan.stand[0]), plan.stand[1]), cmds, D) === 'da') { cmds.push({ type: 'throw', unit: 0, to: { x: X(plan.at[0]) + 0.5, y: plan.at[1] + 0.5 } }); lureAt = st.time; stats.lures++; }
      }
    }
    for (const e of tick(st, 50, cmds)) if (e.type === 'talk') { stats.talks++; if (e.took) stats.took++; }
  }
  return stats;
}

each(M, (l, v, mirror, tag) => test(`To the Moon ${tag}: Schlüssel bzw. Bolzenschneider, Container, Rakete zum Auto (drei Seeds)`, () => {
  for (const seed of SEEDS) {
    const st = start(M, l.id, v.id, mirror, seed);
    assert.equal(st.mission.key, l.id === 'parkplatz' && v.id === 'ladenschluss' ? 'schluessel' : 'bolzenschneider');
    const r = playMoon(st, MOON_PLAN[v.id]);
    const info = `${tag} Seed ${seed}: ${st.result || 'offen'} (${st.reason}) nach ${st.time / 1000} s, ${r.talks}× erwischt, ${r.took}× abgenommen`;
    if (process.env.SILV_TIMES) console.log(info); // gemessene Zeiten: SILV_TIMES=1 node --test test/advent-silvester.test.mjs
    assert.equal(st.result, 'success', info);
    assert.equal(st.reason, 'goal');
    assert.equal(st.brought, 1);
    assert.equal(st.doors.find(d => d.x === (mirror ? st.w - 1 - (l.id === 'parkplatz' ? 28 : 26) : l.id === 'parkplatz' ? 28 : 26)).locked, false, 'Container offen');
    assert.ok(st.time < M.timeMs * 0.6, `${info}: mehr als ein Drittel der Zeit muss übrig bleiben`);
    assert.ok(r.talks <= 4, info);
    if (MOON_PLAN[v.id] && v.id !== 'kontrolle') assert.ok(r.lures >= 1, `${tag}: ohne Lockvogel kommt keiner an Micha vorbei`);
  }
}));

// ---------- Kieser: Durchspielen ----------
// Je Gerät: von wo man die Dose wirft und wohin (stand, at), und auf welchen Kacheln man trainiert (spot; fehlt = egal)
const KIESER_PLAN = {
  flaeche: { a: { stand: [5, 7], at: [9, 5], spot: [[4, 1], [4, 2]] }, b: { stand: [28, 5], at: [24, 4], spot: [[26, 1], [28, 1]] }, c: { stand: [25, 12], at: [26, 16] } },
  umkleide: { a: { stand: [27, 5], at: [31, 4], spot: [[26, 1], [26, 2]] }, b: { stand: [26, 9], at: [28, 13], spot: [[31, 9], [32, 9], [32, 10]] }, c: { stand: [26, 9], at: [28, 13] } },
};
// mic = true: statt Dosen die Durchsage am Empfang (alle Besetzer gehen), sonst jedes besetzte Gerät einzeln freiwerfen
function playKieser(st, plan, mic, maxMs = K.timeMs) {
  const X = x => (st.mirror ? st.w - 1 - x : x), u = st.units[0], box = objAt(st, 'h'), mike = objAt(st, 's');
  const occ = o => st.enemies.some(e => e.opt.blocker && e.state !== 'ko' && Math.hypot(e.x - o.x - 0.5, e.y - o.y - 0.5) <= 1.6);
  // Stefan (und wer sonst herumläuft) muss weit genug weg sein, sonst kommt er zur Dose mit bzw. mitten ins Training
  const roamers = st.enemies.filter(e => e.patrol.length), clear = (x, y, r) => roamers.every(e => Math.hypot(e.x - x - 0.5, e.y - y - 0.5) > r);
  const stats = { talks: 0, lures: 0, mic: 0 };
  let lureAt = -1e9;
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time % 200 === 0 && !u.held && !u.busy) {
      const D = danger(st, false), todo = [...'abc'].map(ch => objAt(st, ch)).filter(o => !o.count), here = fl(u);
      const hide = () => { if (D[here[1] * st.w + here[0]]) sneak(st, u, (x, y) => !D[y * st.w + x], cmds, D); };
      if (!todo.length) { if (sneak(st, u, (x, y) => tileAt(st, x, y) === 'P', cmds, D) === 'da') cmds.push({ type: 'extract' }); }
      else if (mic && !mike.count && todo.some(occ)) use(st, u, mike, cmds, D);
      else {
        const o = todo.find(x => !occ(x)) || todo[0], p = plan[o.ch], spots = p.spot?.map(([x, y]) => [X(x), y]);
        if (!occ(o)) { if (sneak(st, u, (x, y) => near(o)(x, y) && (!spots || spots.some(s => s[0] === x && s[1] === y)), cmds, D) === 'da' && clear(o.x, o.y, 11)) cmds.push({ type: 'interact', unit: 0, obj: o.id }); }
        else if (mic || st.time - lureAt < 4000) hide();
        else if (u.thing !== 'dose') use(st, u, box, cmds, D);
        else if (sneak(st, u, onTile(X(p.stand[0]), p.stand[1]), cmds, D) === 'da' && clear(X(p.at[0]), p.at[1], 9)) { cmds.push({ type: 'throw', unit: 0, to: { x: X(p.at[0]) + 0.5, y: p.at[1] + 0.5 } }); lureAt = st.time; stats.lures++; }
      }
    }
    for (const e of tick(st, 50, cmds)) { if (e.type === 'talk') stats.talks++; if (e.type === 'use' && e.ch === 's') stats.mic++; }
  }
  return stats;
}
const kieserRun = (l, v, mirror, seed, mic) => { const st = start(K, l.id, v.id, mirror, seed), r = playKieser(st, KIESER_PLAN[l.id], mic); return { st, r, info: `${st.result || 'offen'} (${st.reason}) nach ${st.time / 1000} s, ${r.talks}× erwischt, ${r.lures} Dosen` }; };

// „Zweiter Januar“ mit Dosen (jedes Gerät einzeln freiwerfen), „Dreikönigstag“ mit der Durchsage. Beides über drei Seeds, gespiegelt und ungespiegelt.
each(K, (l, v, mirror, tag) => test(`Kieser ${tag}: drei Geräte ${v.name === 'Zweiter Januar' ? 'mit Dosen freigeworfen' : 'nach der Durchsage'}, zurück zur Fußmatte (drei Seeds)`, () => {
  const mic = v.name !== 'Zweiter Januar';
  for (const seed of SEEDS) {
    const { st, r, info } = kieserRun(l, v, mirror, seed, mic);
    if (process.env.SILV_TIMES) console.log(`${tag} Seed ${seed}: ${info}`);
    assert.equal(st.result, 'success', `${tag} Seed ${seed}: ${info}`);
    assert.equal(st.reason, 'extract');
    assert.equal(st.objective.done, 3);
    assert.equal(st.kieser, 0, 'nofight: kein Kieser-Training, nur Beratungsgespräche');
    assert.ok(st.time < K.timeMs * 0.6, `${tag} Seed ${seed}: ${info}`);
    assert.ok(r.talks <= 7, `${tag} Seed ${seed}: ${info}`);
    if (mic) { assert.equal(r.mic, 1); assert.equal(r.lures, 0); assert.ok(st.enemies.filter(e => e.opt.blocker).every(e => e.gone), 'alle Besetzer sind gegangen'); }
    else { assert.equal(r.mic, 0); assert.ok(r.lures >= 3, 'drei besetzte Geräte, mindestens drei Dosen'); }
  }
}));

test('Kieser: der jeweils andere Weg geht auch (Durchsage am zweiten Januar, Dosen am Dreikönigstag)', () => {
  for (const l of K.layouts) for (const v of l.variants) {
    const { st, info } = kieserRun(l, v, false, SEEDS[0], v.name === 'Zweiter Januar');
    if (process.env.SILV_TIMES) console.log(`anderer Weg ${l.id}/${v.id}: ${info}`);
    assert.equal(st.result, 'success', `${l.id}/${v.id}: ${info}`);
    assert.ok(st.time < K.timeMs * 0.8, `${l.id}/${v.id}: ${info}`);
  }
});

// ---------- Der Start liegt in keinem Sichtkegel ----------
test('Silvester: die Plattform wird 60 s lang von niemandem gesehen (alle Karten, Varianten, Spiegelungen, drei Seeds)', () => {
  for (const m of silvester) each(m, (l, v, mirror, tag) => {
    for (const seed of SEEDS) {
      const st = start(m, l.id, v.id, mirror, seed);
      for (const u of st.units) place(u, -5, -5); // keiner da: alle laufen nur ihre Runde
      for (let t = 0; t < 60_000; t += 50) {
        tick(st, 50);
        if (t % 250) continue;
        st.enemies.forEach((e, i) => {
          const p = visibleCone(st, i);
          for (const q of st.pads) assert.ok(Math.hypot(e.x - q.x - 0.5, e.y - q.y - 0.5) > 1.5 && !(p.length && inPoly(p, q.x + 0.5, q.y + 0.5)), `${tag} Seed ${seed}: ${e.type} sieht die Plattform ${q.x},${q.y} nach ${t / 1000} s`);
        });
      }
    }
  });
});

// ---------- Jedes Hindernis greift ----------
test('To the Moon: Hildegard nimmt Rakete und Blindgänger ab (mit ihrem Spruch), wer nichts trägt, darf weiter; die Rakete liegt wieder im Container', () => {
  for (const l of M.layouts) {
    const st = start(M, l.id, l.variants[0].id), u = st.units[0], h = st.enemies.find(e => e.type === 'hildegard'), rocket = objAt(st, 'm');
    only(st, 'hildegard');
    post(h, 8, 4, 0); place(u, 10, 4);
    assert.ok(h.opt.confiscate && !h.opt.always);
    assert.ok(!find(run(st, 5000), 'talk') && !u.held, 'leere Hände: sie schaut durch einen hindurch');
    Object.assign(u, { thing: 'rakete', thingFrom: rocket.id }); rocket.count = 1; rocket.done = true;
    const talk = find(run(st, 4000), 'talk');
    assert.ok(talk && u.held, 'mit Rakete gesehen');
    assert.equal(talk.took, 'rakete'); assert.equal(talk.ms, 6000);
    assert.ok(M.lines.hildegard.take.includes(talk.say)); assert.match(talk.say, /Finger|neun/);
    assert.equal(u.thing, null);
    assert.equal(rocket.count, 0, 'die Rakete liegt wieder im Container');
    assert.equal(st.brought, 0);
    run(st, 9000);
    u.thing = 'blindgaenger'; u.thingFrom = objAt(st, 'r').id; h.calmUntil = 0; u.immuneUntil = 0;
    assert.equal(find(run(st, 4000), 'talk').took, 'blindgaenger', 'Böller sammelt sie auch ein');
  }
});

test('To the Moon: ohne Lockvogel hält Micha jeden auf, der sich vordrängelt; der Blindgänger holt ihn von der Kasse, dann hängt der Schlüssel frei', () => {
  for (const mirror of [false, true]) {
    const st = start(M, 'parkplatz', 'ladenschluss', mirror), u = st.units[0], X = x => (mirror ? st.w - 1 - x : x);
    const micha = st.enemies.find(e => e.type === 'micha'), brett = objAt(st, 'e');
    only(st, 'micha', 'kunde');
    place(u, X(10), 11);
    let ev = run(st, 6000, [{ type: 'interact', unit: 0, obj: brett.id }]);
    const talk = find(ev, 'talk');
    assert.ok(talk && st.enemies[talk.enemy] === micha, 'Micha sieht jeden, der vor die Kasse tritt');
    assert.ok(M.lines.micha.talk.includes(talk.say)); assert.match(talk.say, /fünf Uhr|Hinten anstellen/);
    assert.equal(talk.ms, 5000); assert.equal(u.thing, null); assert.equal(brett.count, 0);
    // jetzt mit Ramonas Böller von 2019: vom Parkplatz über das Gitter in die Schlange
    run(st, 12_000);
    place(u, X(12), 12); u.thing = 'blindgaenger'; u.held = null;
    ev = run(st, 2500, [{ type: 'throw', unit: 0, to: { x: X(15) + 0.5, y: 9.5 } }]);
    const fizz = find(ev, 'noise', e => e.kind === 'fizz');
    assert.ok(find(ev, 'throw') && fizz.enemies.includes(micha.i) && fizz.enemies.length >= 2, 'Micha und die halbe Schlange gehen nachsehen');
    assert.equal(micha.state, 'distracted');
    ev = run(st, 3500, [{ type: 'interact', unit: 0, obj: brett.id }]);
    assert.equal(u.thing, 'schluessel', 'in der Zeit durch die Lücke im Gitter ans Schlüsselbrett');
    assert.ok(!find(ev, 'talk'));
    run(st, 3000, [{ type: 'move', unit: 0, to: { x: X(10) + 0.5, y: 12.5 } }]);
    run(st, 9000);
    assert.deepEqual(fl(micha), [X(11), 8], 'danach steht er wieder vorn');
    assert.ok(!u.held && u.thing === 'schluessel');
  }
});

test('To the Moon: das Ordnungsamt kontrolliert jeden 5 s und beschlagnahmt; der Bolzenschneider liegt danach wieder in seiner Kiste', () => {
  const st = start(M, 'parkplatz', 'kontrolle'), u = st.units[0], amt = st.enemies.find(e => e.type === 'ordnungsamt');
  only(st, 'ordnungsamt'); st.enemies.filter(e => e.type === 'ordnungsamt' && e !== amt).forEach(e => { e.state = 'ko'; });
  const kiste = st.objs.find(o => o.ch === 'w' && o.content === 'hit');
  assert.equal(st.objs.filter(o => o.ch === 'w').map(o => o.content).sort().join(), 'empty,hit,trap', 'eine von drei Kisten, eine mit Knallerbsen');
  post(amt, 20, 20, 0); place(u, 22, 20);
  let talk = find(run(st, 4000), 'talk');
  assert.ok(talk && talk.took === null && talk.ms === 5000, 'auch mit leeren Händen: Ausweis, bitte');
  assert.ok(ENEMY_TYPES.ordnungsamt.lines.help.includes(talk.say));
  post(amt, 1, 20, 180); run(st, 9000);
  const side = [[kiste.x - 1, kiste.y], [kiste.x + 1, kiste.y], [kiste.x, kiste.y + 1], [kiste.x, kiste.y - 1]].find(([x, y]) => walk(st, x, y));
  place(u, side[0], side[1]);
  run(st, 3000, [{ type: 'interact', unit: 0, obj: kiste.id }]);
  assert.equal(u.thing, 'bolzenschneider');
  post(amt, 20, 20, 0); place(u, 22, 20); amt.calmUntil = 0; u.immuneUntil = 0;
  talk = find(run(st, 4000), 'talk');
  assert.equal(talk.took, 'bolzenschneider');
  assert.ok(ENEMY_TYPES.ordnungsamt.lines.take.includes(talk.say));
  post(amt, 1, 20, 180); run(st, 9000);
  place(u, side[0], side[1]);
  run(st, 1500, [{ type: 'interact', unit: 0, obj: kiste.id }]);
  assert.equal(u.thing, 'bolzenschneider', 'noch mal holen geht (sonst wäre die Mission nach einer Kontrolle verloren)');
  // und damit geht der Container auf
  const door = st.doors.find(d => d.locked);
  place(u, door.x - 1, door.y);
  run(st, 500, [{ type: 'door', unit: 0, door: door.id }]);
  assert.equal(door.locked, false); assert.equal(u.thing, null);
  // nur von der Türkachel aus kommt man an die Rakete
  const rocket = objAt(st, 'm');
  assert.deepEqual([...N8.map(([dx, dy]) => [rocket.x + dx, rocket.y + dy]).filter(([x, y]) => walk(st, x, y))], [[door.x, door.y]]);
});

test('To the Moon, Hinterhof: die Hupe vom Gabelstapler holt Micha von der Rampe, dann ist die Werkzeugkiste frei; ohne Hupe hält er einen auf', () => {
  for (const mirror of [false, true]) {
    const st = start(M, 'hinterhof', 'stromsparen', mirror), u = st.units[0], X = x => (mirror ? st.w - 1 - x : x);
    const micha = st.enemies.find(e => e.type === 'micha'), kiste = objAt(st, 'b'), horn = objAt(st, 'g');
    only(st, 'micha', 'kunde');
    place(u, X(13), 15);
    let ev = run(st, 6000, [{ type: 'interact', unit: 0, obj: kiste.id }]);
    assert.ok(find(ev, 'talk', e => st.enemies[e.enemy] === micha) && u.thing === null, 'vordrängeln an der Rampe: Micha');
    run(st, 10_000);
    place(u, X(11), 10);
    ev = run(st, 1500, [{ type: 'interact', unit: 0, obj: horn.id }]);
    assert.ok(find(ev, 'noise', e => e.kind === 'work' && e.enemies.includes(micha.i)), 'die Hupe trägt bis zur Rampe');
    assert.equal(find(ev, 'use', e => e.ch === 'g').text, 'TÜÜÜT!');
    // links um den Container herum zur Rampe, während Micha rechts herum zum Stapler kommt
    for (const [x, y] of [[9, 12], [9, 15], [12, 16]]) run(st, 1400, [{ type: 'move', unit: 0, to: { x: X(x) + 0.5, y: y + 0.5 } }]);
    ev = run(st, 3500, [{ type: 'interact', unit: 0, obj: kiste.id }]);
    assert.equal(u.thing, 'bolzenschneider', `${mirror ? 'gespiegelt' : 'ungespiegelt'}: Micha ist bei ${fl(micha)}`);
    assert.ok(!u.held);
    assert.equal(find(tick(st, 0, [{ type: 'interact', unit: 0, obj: horn.id }]), 'fail').reason, 'wait', 'die Hupe braucht eine Pause');
  }
});

test('Kieser: ein besetztes Gerät geht erst nach dem Weglocken; die Dose reicht für ein ganzes Training, dann kommt Hildegard zurück', () => {
  for (const l of K.layouts) for (const mirror of [false, true]) {
    const st = start(K, l.id, l.variants[0].id, mirror), u = st.units[0], X = x => (mirror ? st.w - 1 - x : x), p = KIESER_PLAN[l.id].a;
    const hilde = st.enemies.find(e => e.type === 'hildegard'), presse = objAt(st, 'a'), home = fl(hilde);
    only(st, 'hildegard', 'tante');
    assert.ok(hilde.opt.blocker && Math.hypot(hilde.x - presse.x - 0.5, hilde.y - presse.y - 0.5) <= 1.6);
    place(u, X(p.spot[0][0]), p.spot[0][1]);
    const f = find(tick(st, 0, [{ type: 'interact', unit: 0, obj: presse.id }]), 'fail');
    assert.equal(f.reason, 'occupied'); assert.match(f.text, /Besetzt/);
    assert.ok(!find(run(st, 6000), 'talk'), 'hinter der Stellwand sieht einen an der Beinpresse keiner');
    // Dose von der Deckung aus werfen: Hildegard und die Tante gehen nachsehen
    place(u, X(p.stand[0]), p.stand[1]); u.thing = 'dose';
    let ev = run(st, 2000, [{ type: 'throw', unit: 0, to: { x: X(p.at[0]) + 0.5, y: p.at[1] + 0.5 } }]);
    assert.ok(find(ev, 'noise', e => e.kind === 'fizz').enemies.includes(hilde.i));
    place(u, X(p.spot[0][0]), p.spot[0][1]);
    ev = run(st, 6300, [{ type: 'interact', unit: 0, obj: presse.id }]);
    assert.ok(find(ev, 'use', e => e.ch === 'a') && presse.count === 1 && st.objective.done === 1, `${l.id}: trainiert, solange sie weg ist`);
    assert.ok(!find(ev, 'talk'));
    assert.ok(Math.hypot(hilde.x - home[0] - 0.5, hilde.y - home[1] - 0.5) > 1.6, 'und sie ist danach immer noch weg (Luft zum Weggehen)');
    run(st, 12_000);
    assert.deepEqual(fl(hilde), home, 'dann sitzt sie wieder an der Beinpresse');
    assert.equal(st.objective.done, 1, 'das Training bleibt gezählt');
  }
});

test('Kieser: Stefan hält fürs Beratungsgespräch fest, das Gerät fängt von vorn an; er redet nur über Kieser und Bulletproof Coffee', () => {
  for (const [lid, vid, ms] of [['flaeche', 'zweiter-januar', 7000], ['umkleide', 'dreikoenig-umkleide', 9000]]) {
    const st = start(K, lid, vid), u = st.units[0], stefan = st.enemies.find(e => e.type === 'bernd'), c = objAt(st, 'c');
    only(st, 'bernd');
    stefan.coffeeAt = 1e9;
    post(stefan, 20, 1, 0);
    place(u, c.x - 1, c.y);
    run(st, 3000, [{ type: 'interact', unit: 0, obj: c.id }]);
    assert.ok(u.busy, 'mitten im Training');
    post(stefan, c.x - 4, c.y, 0);
    const ev = run(st, 3000), talk = find(ev, 'talk');
    assert.ok(talk && u.held && !u.busy);
    assert.equal(talk.ms, ms, 'am Dreikönigstag hat er Zeit');
    assert.ok(K.lines.bernd.talk.includes(talk.say)); assert.match(talk.say, /Kieser|Bulletproof Coffee/);
    assert.equal(c.count, 0); assert.equal(st.objective.done, 0);
    assert.equal(st.kieser, 0); assert.equal(st.paused, null, 'kein Kieser-Training, das Spiel läuft weiter');
    post(stefan, 20, 1, 0); run(st, ms + 500);
    run(st, 6300, [{ type: 'interact', unit: 0, obj: c.id }]);
    assert.equal(c.count, 1, 'danach die vollen 6 s noch einmal');
  }
});

test('Kieser: Christian fängt am Empfang jeden ab; das Mikrofon erreicht man nur von hinter dem Tresen, die Durchsage räumt alle Besetzer ab', () => {
  for (const l of K.layouts) {
    const st = start(K, l.id, l.variants[0].id), u = st.units[0], chris = st.enemies.find(e => e.type === 'christian'), mike = objAt(st, 's');
    only(st, 'christian', 'hildegard', 'micha', 'kunde');
    // vor dem Tresen steht Christian
    post(chris, chris.home.x, chris.home.y, 90);
    place(u, chris.home.x, chris.home.y + 2);
    const talk = find(run(st, 4000), 'talk');
    assert.ok(talk && st.enemies[talk.enemy] === chris && talk.ms === 7000);
    assert.ok(K.lines.christian.talk.includes(talk.say));
    // das Mikrofon: keine Kachel vor dem Tresen reicht hin
    const tresen = st.objs.filter(o => o.ch === 't'), spots = N8.map(([dx, dy]) => [mike.x + dx, mike.y + dy]).filter(([x, y]) => walk(st, x, y));
    assert.ok(spots.length && spots.every(([, y]) => y < tresen[0].y), `${l.id}: Mikrofon nur von hinten`);
    run(st, 8000);
    place(u, spots[0][0], spots[0][1]);
    const ev = run(st, 3000, [{ type: 'interact', unit: 0, obj: mike.id }]);
    const blockers = st.enemies.filter(e => e.opt.blocker);
    assert.equal(blockers.length, 3);
    assert.equal(ev.filter(e => e.type === 'task' && e.kind === 'leave' && e.say === 'Gratis? Ich komme!').length, 3);
    assert.ok(!find(ev, 'talk'), 'hinter dem Tresen schaut Christian nie hin');
    for (let t = 0; t < 45_000 && !blockers.every(e => e.gone); t += 50) tick(st, 50);
    assert.ok(blockers.every(e => e.gone), 'alle drei sind gegangen');
    for (const ch of 'abc') { const o = objAt(st, ch); place(u, o.x - 1, o.y); assert.ok(!find(tick(st, 0, [{ type: 'interact', unit: 0, obj: o.id }]), 'fail'), `Gerät ${ch} ist frei`); }
  }
});

test('Silvester: ohne Zutun läuft die Zeit ab, mit eigenem Text', () => {
  for (const m of silvester) {
    const st = start(m, m.layouts[0].id, m.layouts[0].variants[0].id);
    let end = null;
    while (!st.over) end = tick(st, 50).find(e => e.type === 'end') || end;
    assert.equal(st.result, 'fail'); assert.equal(st.reason, 'time'); assert.equal(st.time, m.timeMs);
    assert.equal(end.text, m.texts.time);
  }
  assert.match(M.texts.time, /Feierabend!/);
  assert.match(K.texts.time, /Bulletproof Coffee/);
});
