// Ostern und Frühjahrsputz, Agent A: Karten-Prüfung aller Varianten und je Mission und Variante ein Durchlauf mit der echten Engine
// bis zum Erfolg. Die Bots kennen den Plan der Mission und reagieren einmal je Sekunde. Bis auf das Osterfeuer schleichen sie nicht:
// Sie lassen sich festquatschen, Sachen abnehmen und zurückwerfen. Das zeigt, dass jede Mission auch dann lösbar bleibt, und liefert
// eine Obergrenze für die Spieldauer. Im Osterfeuer kostet Erwischtwerden die Mission, dort spielt ein Schleich-Skript.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick, tileAt, visibleCone, canExtract, ENEMY_TYPES } from '../../js/quest/engine.js';
import { distField } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { seededRng } from '../../js/quests.js';
import { HERDE } from '../../js/jahr/m04-ostern/a/ostern.js';

const A = monat('m04-ostern').a, M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const EV = Object.assign({}, ...A.events.map(ev => ev.missions));
const T = 50, SEEDS = [7, 1, 2];
// Team wie im Spiel erlaubt: solo, sonst die ersten erlaubten Rüther
const teamOf = (id, n = 1) => (M[id].solo ? [M[id].solo] : ['christian', 'ramona', 'micha', 'viktor', 'hildegard'].filter(r => !(EV[id].team?.exclude || []).includes(r)).slice(0, n));
function start(id, seed = 7, vi = 0, n = 1) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: teamOf(id, n).map(r => makeFighter(RUETHER_BY_ID[r])), rng: seededRng(seed * 31 + 5) });
}
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held;
const use = (u, o) => ({ type: 'interact', unit: u.i, obj: o.id });
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const near = (u, list) => [...list].sort((a, b) => Math.hypot(a.x - u.x, a.y - u.y) - Math.hypot(b.x - u.x, b.y - u.y))[0];
// decide(st, u) → Befehl oder null, einmal je Sekunde für jede untätige Einheit; zählt die Ereignisse mit
function drive(st, decide, maxMs = 900_000) {
  const log = {}, last = st.units.map(() => -1e9);
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    for (const u of st.units) if (idle(u) && st.time - last[u.i] >= 1000) { last[u.i] = st.time; const c = decide(st, u); if (c) cmds.push(c); }
    for (const e of tick(st, T, cmds)) log[e.type] = (log[e.type] || 0) + 1;
  }
  return log;
}

// ---------- Karten-Prüfung ----------
test('m04 Karten: dicht, Türen führen durch, alle Objekte und Standorte sind vom Start erreichbar, Ketten haben eine Quelle, Bilder da', () => {
  assert.deepEqual(A.missions.map(m => m.id), ['m04-eierversteck', 'm04-fruehstueck', 'm04-osterfeuer', 'm04-ps3lager', 'm04-mms', 'm04-lueften', 'm04-keller']);
  for (const m of A.missions) {
    assert.ok(m.nofight && m.mirror === false && m.intro && m.hint && m.texts.success && m.texts.fail, `${m.id}: Pflichtfelder`);
    assert.equal(m.layouts.length, 1);
    const L = m.layouts[0], leg = m.legend || {};
    assert.ok(L.variants.length >= 2, `${m.id}: mindestens zwei Varianten`);
    for (const D of Object.values(leg)) { if (D.needs) assert.ok(m.things[D.needs], `${m.id}: Sache ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: Sache ${D.gives}`); }
    for (const D of Object.values(leg)) if (D.needs) assert.ok(Object.values(leg).some(S => S.gives === D.needs), `${m.id}: ${D.needs} hat keine Quelle`);
    if (m.padArt) assert.ok(existsSync(`art/${m.padArt}.png`), `${m.id}: padArt`);
    if (m.objective.art) assert.ok(existsSync(`art/${m.objective.art}.png`), `${m.id}: Bild des Ziels`);
    for (const V of L.variants) {
      const rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x];
      const walk = (x, y) => { const c = at(x, y); return c != null && !'#WTB'.includes(c) && !leg[c]; };
      assert.ok(V.name && V.desc, `${m.id}/${V.id}: Name und Beschreibung`);
      assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${m.id}: Rand`);
      const pads = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = at(x, y);
        assert.ok('#.DPWTB~'.includes(c) || leg[c], `${m.id}: Zeichen ${c} bei ${x},${y}`);
        if (c === 'P') pads.push([x, y]);
        if (c === 'D') assert.ok((walk(x, y - 1) && walk(x, y + 1) && !walk(x - 1, y) && !walk(x + 1, y)) || (walk(x - 1, y) && walk(x + 1, y) && !walk(x, y - 1) && !walk(x, y + 1)), `${m.id}: Tür ${x},${y}`);
      }
      assert.equal(pads.length, 9, `${m.id}: Plattform 3×3`);
      const seen = new Set([pads[0].join()]), q = [pads[0]];
      while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
      assert.ok(seen.has(L.gate.join()), `${m.id}: gate`);
      for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${m.id}: ${ch} fehlt auf der Karte`);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (leg[at(x, y)] || at(x, y) === 'B') assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${m.id}: ${at(x, y)} ${x},${y} unerreichbar`);
      for (const [ch, D] of Object.entries(leg)) if (D.kind === 'search') assert.ok(rows.flat().filter(c => c === ch).length >= (D.hits ?? 1) + (D.traps || 0) + 1, `${m.id}: Suchgruppe ${ch} zu klein`);
      for (const e of V.enemies) {
        assert.ok(ENEMY_TYPES[e.type], `${m.id}: ${e.type}`);
        for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`) && at(p[0], p[1]) !== 'P', `${m.id}/${V.id}: ${e.type} ${p[0]},${p[1]}`);
        // niemand schaut zum Start: kein Standort einer Wache näher als sechs Kacheln an der Plattform
        for (const p of [e.at, ...(e.patrol || [])]) assert.ok(Math.hypot(p[0] - pads[4][0], p[1] - pads[4][1]) >= 6 || m.id === 'm04-ps3lager', `${m.id}/${V.id}: ${e.type} steht am Start`);
      }
      // Rüther, die als Hindernis auf der Karte stehen, sind nicht im Team wählbar
      const faces = new Set(V.enemies.map(e => ENEMY_TYPES[e.type].face).filter(Boolean));
      for (const r of faces) assert.ok(m.solo ? m.solo !== r : EV[m.id].team.exclude.includes(r), `${m.id}/${V.id}: ${r} steht auf der Karte und wäre im Team wählbar`);
    }
    // Spaß-Regeln: eine Ablenkung, zwei Fundstücke mit Spruch (außer im Bruch: dort lenkt das Feuer selbst ab)
    if (m.id !== 'm04-osterfeuer') {
      const Ls = Object.values(leg);
      assert.equal(Ls.filter(D => D.fuse && !D.goal).length, 1, `${m.id}: Ablenkung`);
      assert.equal(Ls.filter(D => !D.goal && !D.gives && !D.needs && !D.fuse && !D.kind && !D.zone && D.say).length, 2, `${m.id}: zwei Fundstücke`);
    }
  }
});

// ---------- Eierversteck ----------
const playEier = st => drive(st, (s, u) => { const o = near(u, objs(s, 'e').filter(x => !x.count)); return o ? use(u, o) : null; });
// ---------- Osterfrühstück: der erste freie Platz, dafür die Kette rückwärts (Platz ← Person ← Sicherung) ----------
function playFruehstueck(st) {
  const src = (s, thing) => { const ch = Object.keys(s.legend).find(k => s.legend[k].gives === thing), D = s.legend[ch]; return { D, list: objs(s, ch).filter(o => (D.kind === 'search' ? !o.open || (o.content === 'hit' && !o.count) : o.count < 1)) }; };
  return drive(st, (s, u) => {
    const seat = ['c', 'm', 'v', 'r'].map(ch => objs(s, ch)[0]).find(o => !o.count);
    if (!seat) return null;
    const want = s.legend[seat.ch].needs;
    if (u.thing === want) return use(u, seat);
    const a = src(s, want);
    if (a.D.needs && u.thing !== a.D.needs && !a.list.some(o => o.free)) return use(u, near(u, src(s, a.D.needs).list));
    return use(u, near(u, a.list));
  });
}
// ---------- PS3-Lager: Schleich-Skript. Turm holen und ungesehen zum Sperrmüll tragen; vor dem Klappern kurz stehen bleiben ----------
function playPs3(st, maxMs = 900_000) {
  const u = st.units[0], log = {};
  let rest = false;
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (u.clink > 0.75) rest = true; else if (u.clink < 0.05) rest = false;
    if (st.time % 200 === 0 && !u.held && !u.busy) {
      const D = danger(st, true), here = Math.floor(u.y) * st.w + Math.floor(u.x);
      if (rest && D[here] < 2) { if (u.path.length) cmds.push({ type: 'stop', unit: u.i }); }
      else if (u.thing === 'turm') sneak(st, u, (x, y) => tileAt(st, x, y) === 'P', cmds, D);
      else { const o = near(u, objs(st, 't').filter(x => !x.count)); if (o && sneak(st, u, (x, y) => Math.hypot(x - o.x, y - o.y) <= 1.5 + 1e-9, cmds, D) === 'da') cmds.push(use(u, o)); }
    }
    for (const e of tick(st, T, cmds)) log[e.type] = (log[e.type] || 0) + 1;
  }
  return log;
}
// ---------- M&Ms: der nächste volle Jahrgang ----------
const playMms = st => drive(st, (s, u) => { const o = near(u, s.objs.filter(x => x.kind === 'obj' && s.legend[x.ch].oven && !x.count)); return o ? use(u, o) : null; });
// ---------- Lüften: Maske holen, dann das nächste geschlossene Fenster, das noch kein anderer ansteuert ----------
function playLueften(st) {
  const ziel = new Map();
  return drive(st, (s, u) => {
    if (u.thing !== 'maske') return use(u, objs(s, 'm')[0]);
    const taken = new Set([...ziel].filter(([i]) => i !== u.i).map(([, o]) => o)), o = near(u, objs(s, 'f').filter(x => !x.count && !taken.has(x.id))) || near(u, objs(s, 'f').filter(x => !x.count));
    if (!o) return null;
    ziel.set(u.i, o.id);
    return use(u, o);
  });
}
// ---------- Der Keller: erst die drei Lamellen (je ein Wedel), dann die Pyramide Etage für Etage ins Leergut ----------
const playKeller = st => drive(st, (s, u) => {
  if (u.thing === 'dosen') return use(u, near(u, objs(s, 'l')));
  const h = near(u, objs(s, 'h').filter(x => !x.count));
  if (u.thing === 'wedel') return h ? use(u, h) : null;
  if (h) return use(u, objs(s, 'w')[0]);
  const p = objs(s, 'p')[0];
  return p.count < 3 ? use(u, p) : null;
});

const BOTS = { 'm04-eierversteck': playEier, 'm04-fruehstueck': playFruehstueck, 'm04-ps3lager': playPs3, 'm04-mms': playMms, 'm04-lueften': playLueften, 'm04-keller': playKeller };
for (const [id, bot] of Object.entries(BOTS)) for (const vi of [0, 1]) {
  test(`${id}/${M[id].layouts[0].variants[vi].id}: Durchlauf mit der echten Engine bis zum Erfolg, mit jedem Seed, allein`, () => {
    const out = [];
    for (const seed of SEEDS) {
      const st = start(id, seed, vi), log = bot(st);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s`);
      assert.ok(st.objective.done >= st.objective.min);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt${log.reset ? `, ${log.reset}× zurückgesetzt` : ''}${st.thrown ? `, ${st.thrown}× raus` : ''})`);
    }
    console.log(`  ${id}/${vi}: ${out.join(' / ')}`);
  });
}
test('m04-lueften: zu dritt geht es schneller als allein (jeder holt seine eigene Maske)', () => {
  const solo = start('m04-lueften', 7, 0, 1), trio = start('m04-lueften', 7, 0, 3);
  playLueften(solo); playLueften(trio);
  assert.equal(trio.units.length, 3);
  assert.deepEqual([solo.result, trio.result], ['success', 'success']);
  assert.ok(trio.units.every(u => u.thing === 'maske'), 'jeder trägt seine Maske');
  assert.ok(trio.time < solo.time, `${trio.time} gegen ${solo.time}`);
});

// ---------- Osterfeuer XXL: Schleich-Skript (wie test/advent-silvester.test.mjs) ----------
const WALK = '.~DPZ', walk = (st, x, y) => WALK.includes(tileAt(st, x, y)), fl = e => [Math.floor(e.x), Math.floor(e.y)];
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const inPoly = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > y) !== (p[j].y > y) && x < (p[j].x - p[i].x) * (y - p[i].y) / (p[j].y - p[i].y) + p[i].x) c = !c; return c; };
// Gefahr je Kachel: 2 = wird gesehen, 1 = zu nah dran (neben einem Kegel, im Umkreis von Leuten, die herumlaufen, dort, wo ein Läufer gleich hinschaut)
function danger(st, carrying = true, R = 3.6) { // wer nur Sachen abnimmt (confiscate), zählt nur für Träger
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
    for (let y = Math.max(0, Math.floor(e.y) - 7); y <= Math.min(st.h - 1, Math.floor(e.y) + 7); y++) for (let x = Math.max(0, Math.floor(e.x) - 7); x <= Math.min(st.w - 1, Math.floor(e.x) + 7); x++) if (!d[y * st.w + x] && st.tiles[y * st.w + x] !== '~' && Math.hypot(x + 0.5 - e.x, y + 0.5 - e.y) < R) d[y * st.w + x] = 1;
    if (e.state !== 'patrol') return;
    const keep = { x: e.x, y: e.y, dir: e.dir };
    if (!e.patrol.length && e.look.length > 1 && e.lookAt - st.time < 2000) { // Posten: die nächste Blickrichtung samt dem Schwenk dorthin
      const a0 = e.dir, a1 = e.look[(e.lookI + 1) % e.look.length], dd = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0)), lvl = e.lookAt - st.time < 700 ? 2 : 1;
      for (const k of [0.33, 0.66, 1]) { e.dir = a0 + dd * k; mark(e, visibleCone(st, i), lvl); }
    } else if (e.path.length >= 2) { // Läufer: drei und sechs Kacheln weiter
      for (const k0 of [3, 6]) {
        const k = Math.min(e.path.length - 1, k0), p = e.path[k], q = e.path[k + 1] || p, o = e.path[k - 1];
        Object.assign(e, { x: p.x + 0.5, y: p.y + 0.5, dir: Math.atan2(q.y - o.y, q.x - o.x) }); mark(e, visibleCone(st, i), 1);
      }
    }
    Object.assign(e, keep);
  });
  const out = d.slice();
  for (let y = 1; y < st.h - 1; y++) for (let x = 1; x < st.w - 1; x++) if (!d[y * st.w + x] && st.tiles[y * st.w + x] !== '~') {
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (d[(y + dy) * st.w + x + dx] === 2) out[y * st.w + x] = 1;
  }
  return out;
}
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
// Ein Schritt Richtung Ziel: erst über ganz freie Kacheln, sonst über „zu nah dran“, sonst warten bzw. aus der Sicht heraus
function sneak(st, u, goal, cmds, D) {
  const [ux, uy] = fl(u), here = uy * st.w + ux, go = t => cmds.push({ type: 'move', unit: u.i, to: { x: t % st.w + 0.5, y: Math.floor(t / st.w) + 0.5 } });
  if (goal(ux, uy) && D[here] < 2) { if (u.path.length) cmds.push({ type: 'stop', unit: u.i }); return 'da'; }
  const path = bfs(st, here, goal, n => D[n] === 0) || bfs(st, here, goal, n => D[n] <= 1);
  if (path) { go(path[Math.min(1, path.length - 1)]); return 'geht'; }
  if (D[here]) { const p = bfs(st, here, (x, y) => D[y * st.w + x] === 0, () => true, false); if (p) go(p[p.length - 1]); return 'geht'; }
  if (u.path.length) cmds.push({ type: 'stop', unit: u.i });
  return 'wartet';
}
// Je Brandherd einmal zünden (den fernsten zuerst), danach nachzünden, was gelöscht wurde. Brennt genug und sind
// alle sechs Herde einmal angezündet, zurück zum Auto und abhauen. Wird er gejagt, läuft er weg.
function playFeuer(st, maxMs) {
  const u = st.units[0], trees = st.objs.filter(o => o.kind === 'tree'), lit = new Set();
  const herdOf = o => HERDE.findIndex(([x, y]) => o.x >= x && o.x <= x + 5 && o.y >= y && o.y <= y + 4);
  const pad = st.pads[4], herdWeg = HERDE.map(([x, y]) => Math.hypot(x + 3 - pad.x, y + 2 - pad.y));
  const stats = { lit: 0, spread: 0, doused: 0, peak: 0 };
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    if (st.time % 200 === 0 && !u.held && !u.busy) {
      const D = danger(st), hunter = st.enemies.find(e => e.state === 'alert' && Math.hypot(e.x - u.x, e.y - u.y) < 12);
      const enough = st.objective.done >= st.objective.min + 3 && lit.size >= 5;
      if (hunter) {
        const far = distField(st.w, st.h, (x, y) => walk(st, x, y), [{ x: Math.floor(hunter.x), y: Math.floor(hunter.y) }]), [ux, uy] = fl(u);
        const best = N8.map(([dx, dy]) => [ux + dx, uy + dy]).filter(([x, y]) => walk(st, x, y) && far[y * st.w + x] < Infinity).sort((p, q) => far[q[1] * st.w + q[0]] - far[p[1] * st.w + p[0]])[0];
        if (best) cmds.push({ type: 'move', unit: u.i, to: { x: best[0] + 0.5, y: best[1] + 0.5 } });
      } else if (enough || (canExtract(st) && tileAt(st, u.x, u.y) === 'P')) {
        if (sneak(st, u, (x, y) => tileAt(st, x, y) === 'P', cmds, D) === 'da' && canExtract(st)) cmds.push({ type: 'extract' });
      } else {
        // erst die Herde, die am weitesten vom Auto weg sind (die nahen zuletzt: Die brennen dann noch, wenn es ans Abhauen geht)
        const fresh = trees.filter(o => !o.done && !lit.has(herdOf(o))), weit = Math.max(...fresh.map(o => herdWeg[herdOf(o)]));
        const o = near(u, fresh.length ? fresh.filter(q => herdWeg[herdOf(q)] === weit) : trees.filter(q => !q.done));
        if (o && sneak(st, u, (x, y) => Math.hypot(x - o.x, y - o.y) <= 1.5 + 1e-9, cmds, D) === 'da') cmds.push(use(u, o));
      }
    }
    for (const e of tick(st, T, cmds)) {
      if (e.type === 'ignite') { stats.lit++; lit.add(herdOf(st.objs[e.obj])); }
      if (e.type === 'fireSpread') stats.spread++;
      if (e.type === 'doused') stats.doused++;
    }
    stats.peak = Math.max(stats.peak, st.objective.done);
  }
  return stats;
}
for (const vi of [0, 1]) test(`m04-osterfeuer/${M['m04-osterfeuer'].layouts[0].variants[vi].id}: schleichen, zünden, abhauen (mindestens ein Seed von dreien bis zum Erfolg, jeder Erfolg sauber)`, () => {
  const infos = [];
  let won = 0;
  for (const seed of [8020, 15939, 23858]) {
    const st = start('m04-osterfeuer', seed, vi), r = playFeuer(st, M['m04-osterfeuer'].timeMs);
    const info = `Seed ${seed}: ${st.result || 'offen'} (${st.reason}) nach ${Math.round(st.time / 1000)} s, ${r.lit}× gezündet, ${r.spread}× übergesprungen, ${r.doused}× gelöscht, Spitze ${r.peak}, am Ende ${st.objective.done}/${st.objective.total}`;
    infos.push(info);
    if (st.result !== 'success') { if (st.reason === 'caught') assert.equal(st.fine, 10_000, info); continue; }
    won++;
    assert.equal(st.reason, 'extract');
    assert.ok(st.objective.done >= 21 && st.fine === 0, info);
    assert.ok(r.spread >= r.lit, `das Feuer breitet sich selbst aus: ${info}`);
  }
  console.log(`  m04-osterfeuer/${vi}: ${infos.join(' | ')}`);
  assert.ok(won >= 1, infos.join('\n'));
});
