import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, ENEMY_TYPES } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { KRAEMER_MISSIONS } from '../js/quest/kraemer-missions.js';
import { EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { EVENT_SATS } from '../js/progress.js';
import { THEMES } from '../js/quest/draw.js';
import { wegweiser } from '../js/quest/flut.js';
import { existsSync } from 'node:fs';

// Der Spieler im Test weiß nichts: Er tippt nur auf das Ziel, das die Anzeige gerade nennt (st.regie.ziel, dieselbe Quelle wie Spur und Pfeil).
// Vorher kannte der Test Reihenfolge und Orte, deshalb fiel nicht auf, dass ein Mensch ohne dieses Wissen keine Chance hatte.
const M = Object.fromEntries(KRAEMER_MISSIONS.map(m => [m.id, m])), IDS = ['kr-apotheke', 'kr-termin', 'kr-resort', 'kr-gaeste', 'kr-treffen'];
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const T = 50, frei = u => !u.busy && !u.intent && !u.path.length && !u.held;
function start(id, seed = 7, vi = 0) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID[m.solo])], rng: rngOf(seed) });
}
// pause: so lange überlegt er nach jedem Tipp
function spiele(id, seed, vi, { pause = 1500, max = 900_000 } = {}) {
  const st = start(id, seed, vi), u = st.units[0], log = { auftraege: [], ev: {} };
  let ab = 0;
  while (!st.over && st.time < max) {
    const cmd = frei(u) && st.time >= ab && st.regie.ziel ? [{ type: 'interact', unit: 0, obj: st.regie.ziel.id }] : [];
    if (cmd.length) ab = st.time + pause;
    for (const e of tick(st, T, cmd)) log.ev[e.type] = (log.ev[e.type] || 0) + 1;
    const a = st.mission.regie.auftrag(st); if (log.auftraege.at(-1) !== a) log.auftraege.push(a);
  }
  return { st, log };
}

test('Krämer-Missionen: fünf Stück, angemeldet, mit Belohnung, Schauplatz, Solo-Rüther und allen Bildern', () => {
  assert.deepEqual(KRAEMER_MISSIONS.map(m => m.id), IDS);
  for (const m of KRAEMER_MISSIONS) {
    assert.equal(EVENT_BY_ID[m.id], m);
    assert.ok(EVENT_SATS[m.id]?.base > 0, `${m.id}: Belohnung`);
    assert.ok(THEMES[m.theme], `${m.id}: Schauplatz ${m.theme}`);
    assert.ok(RUETHER_BY_ID[m.solo], `${m.id}: solo`);
    assert.ok(m.nofight && m.timeMs === null && m.finish === 'goal' && m.mirror === false && !m.strikes && !m.key, `${m.id}: kein Rauswurf, keine Schlüsseltür`);
    for (const D of Object.values(m.legend)) { assert.ok(existsSync(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`); if (D.needs) assert.ok(m.things[D.needs]); if (D.gives) assert.ok(m.things[D.gives]); }
    for (const t of Object.values(m.things || {})) assert.ok(existsSync(`art/${t.art}.png`), `${m.id}: art/${t.art}.png`);
    for (const e of m.layouts[0].variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(existsSync(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); }
  }
});

test('Krämer-Missionen: Briefing kurz, jeder Schritt sagt was und wo', () => {
  for (const m of KRAEMER_MISSIONS) {
    assert.ok(m.intro.length <= 220, `${m.id}: Geschichte ${m.intro.length} Zeichen`); assert.ok(m.hint.length <= 190, `${m.id}: Hinweis ${m.hint.length} Zeichen`);
    const { log } = spiele(m.id, 1, 0);
    for (const a of log.auftraege) assert.ok(a.length <= 42, `${m.id}: „${a}“ passt nicht in zwei Zeilen`);
    assert.ok(log.auftraege.length >= 4 && new Set(log.auftraege).size === log.auftraege.length, `${m.id}: ${log.auftraege.join(' / ')}`);
  }
});

test('Krämer-Missionen: Karten sind dicht, Türen führen durch, alle Objekte und Standorte sind vom Start erreichbar', () => {
  for (const m of KRAEMER_MISSIONS) for (const V of m.layouts[0].variants) {
    const L = m.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = m.legend;
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${m.id}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DPWT~'.includes(c) || leg[c], `${m.id}: Zeichen ${c}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${m.id}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${m.id}: Plattform`);
    const seen = new Set([pads[0].join()]), q = [pads[0]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${m.id}: gate`);
    for (const ch of Object.keys(leg)) assert.equal(rows.flat().filter(c => c === ch).length, 1, `${m.id} ${V.id}: ${ch} genau einmal auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${m.id}: ${at(x, y)} ${x},${y} unerreichbar`);
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${m.id}: ${e.type} ${p[0]},${p[1]}`);
  }
});

for (const id of IDS) {
  test(`${id}: Wer nur der Anzeige folgt, schafft die Mission in jeder Variante, in vernünftiger Zeit und selten festgequatscht`, () => {
    const out = [];
    for (let vi = 0; vi < M[id].layouts[0].variants.length; vi++) for (const seed of [1, 2, 3, 4]) {
      const { st } = spiele(id, seed, vi);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}×)`);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} bei „${st.mission.regie.auftrag(st)}“`);
      assert.ok(st.time < 300_000 && st.caught <= 6, `${id} Variante ${vi} Seed ${seed}: ${st.time / 1000} s, ${st.caught}× festgequatscht`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

test('Führung: ein Schritt nach dem anderen, Spur vom Rüther bis ans Ziel, Pfeil am Rand zeigt dasselbe', () => {
  const st = start('kr-apotheke'); tick(st, T, []);
  assert.match(st.mission.regie.auftrag(st), /Kittel/); assert.equal(st.regie.ziel.ch, 's');
  const p = st.regie.spur; assert.ok(p.length > 20 && Math.hypot(p[0].x - st.units[0].x, p[0].y - st.units[0].y) < 2.5 && Math.hypot(p.at(-1).x - st.regie.ziel.x, p.at(-1).y - st.regie.ziel.y) <= 1.5);
  assert.deepEqual(wegweiser(st).map(q => q.art), ['q-spind']);
  assert.deepEqual([st.objective.done, st.objective.total], [0, 4]);
});

test('Verkleidung: Nach dem ersten Schritt beachtet einen das Personal nicht mehr, Jörg schon', () => {
  const st = start('kr-apotheke'), u = st.units[0], neben = typ => { const e = st.enemies.find(x => x.type === typ); return e; };
  const quatscht = typ => { const e = neben(typ); Object.assign(u, { x: e.x + 1.5 * Math.cos(e.dir * Math.PI / 180), y: e.y + 1.5 * Math.sin(e.dir * Math.PI / 180), path: [], held: null, immuneUntil: 0 }); const n = st.caught; for (let t = 0; t < 3000 && st.caught === n; t += T) tick(st, T, []); return st.caught > n; };
  assert.ok(quatscht('kundin'), 'ohne Kittel fällt er auf');
  st.objs.find(o => o.ch === 's').count = 1; for (let t = 0; t < 6000; t += T) tick(st, T, []);
  assert.ok(st.regie.tarn && !quatscht('kundin'), 'mit Kittel nicht'); assert.ok(quatscht('joerg'), 'Jörg kennt ihn');
});

test('Kein Ziel liegt in der oberen rechten Ecke der Karte: Dort verdecken es die Knöpfe zum Zoomen und für die Karte', () => {
  for (const m of KRAEMER_MISSIONS) for (const V of m.layouts[0].variants) {
    const rows = m.layouts[0].map.map(r => r.split('')); for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    rows.forEach((r, y) => r.forEach((ch, x) => { if (m.legend[ch]) assert.ok(x < r.length - 6 || y >= 5, `${m.id}: ${m.legend[ch].name} ${x},${y}`); }));
  }
});

test('Festgequatscht dauert höchstens dreieinhalb Sekunden und wirft nie zurück', () => {
  for (const id of IDS) { const st = start(id); assert.ok(st.enemies.every(e => e.opt.talks <= 3500), id); const { st: s } = spiele(id, 9, 0); assert.equal(s.thrown, 0); }
});

test('Das Treffen: ohne Gesprächsthemen läuft Krämers Geduld nach 75 Sekunden ab', () => {
  const st = start('kr-treffen');
  for (let t = 0; t < 95_000 && !st.over; t += T) tick(st, T, []);
  assert.deepEqual([st.result, st.reason], ['fail', 'burnt']); assert.ok(st.time >= 74_000 && st.time <= 76_000);
});
