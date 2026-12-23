// Gruppe „regen“: jede Mission in jeder Variante mit der echten Engine bis zum Erfolg. Die Bots schleichen nicht, sie arbeiten stur ab und
// lassen sich festquatschen: Was sie schaffen, ist lösbar, und die Zeiten sind eine Obergrenze ohne Köpfchen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { createQuest, tick, canExtract, ENEMY_TYPES, maxUnitsOf } from '../../js/quest/engine.js';
import { findPath } from '../../js/quest/path.js';
import { seeded, buildSetup } from '../../js/quest/missions.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { torAt, sitztDrauf } from '../../js/quest/flut.js';
import { REG } from '../../js/ibiza/index.js';
import regen from '../../js/ibiza/missionen/regen.js';

const M = Object.fromEntries(regen.missions.map(m => [m.id, m])), T = 50;
export function starte(id, vi = 0, seed = 7, team = null) {
  const m = M[id], l = m.layouts[0];
  return createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: (team || m.besetzung || (m.solo ? [m.solo] : ['christian', 'hildegard', 'micha'])).map(r => makeFighter(RUETHER_BY_ID[r])), rng: seeded(seed), maxUnits: maxUnitsOf(m) });
}
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const weit = (u, o) => Math.hypot(u.x - o.x - 0.5, u.y - o.y - 0.5);
const log = [];
// lauf(st, plan): plan(u) → Befehl oder null für jede freie Einheit, höchstens jede halbe Sekunde
function lauf(st, plan, maxMs = 900_000, bis = () => false) {
  const zuletzt = st.units.map(() => -1e9);
  while (!st.over && st.time < maxMs && !bis()) {
    const cmds = [];
    for (const u of st.units) if (frei(u) && st.time - zuletzt[u.i] >= 500) { const c = plan(u); if (c) { cmds.push({ unit: u.i, ...c }); zuletzt[u.i] = st.time; } }
    for (const e of tick(st, T, cmds)) log.push(e);
  }
  return st;
}
const nimm = o => ({ type: 'interact', obj: o.id }), geh = (x, y) => ({ type: 'move', to: { x: x + 0.5, y: y + 0.5 } });
const erfolg = (st, id, vi) => { if (st.result !== 'success') console.log('  Stand:', st.units.map(u => `${u.id} ${u.x.toFixed(1)}|${u.y.toFixed(1)} ${u.thing || ''} ${u.state}`).join(' · '), st.objs.filter(o => !o.done).map(o => `${o.ch}${Math.floor(o.x)},${Math.floor(o.y)}`).join(' ')); assert.equal(st.result, 'success', `${id} Variante ${vi}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s, Ziel ${st.objective.done}/${st.objective.min}`); console.log(`  ${id} ${st.variantId}: ${Math.round(st.time / 1000)} s, ${st.caught}× erwischt${st.flut ? `, Pegel ${st.flut.basis.toFixed(2)}` : ''}`); };

test('Karten: Objekte, Wege und Standorte sind vom Start aus erreichbar, alle Bilder da', () => {
  for (const m of regen.missions) for (const [vi, V] of m.layouts[0].variants.entries()) {
    assert.ok(m.layouts[0].variants.length >= 2 && m.nofight && m.intro && m.hint && m.texts.success && m.texts.fail, m.id);
    const st = starte(m.id, vi), wer = `${m.id}/${V.id}`;
    st.tor = 0; if (st.flut) st.flut.boot = 0; // Erreichbarkeit ohne Ebbe
    const zu = new Set(Object.values(st.legend).flatMap(D => D.tor?.felder || []).map(String));
    const ok = (x, y) => st.walk.has(st.tiles[y * st.w + x]), u = st.units[0], da = (x, y, n = 0) => !!findPath(st.w, st.h, ok, Math.floor(u.x), Math.floor(u.y), x, y, n);
    for (const x of st.units) assert.ok(ok(Math.floor(x.x), Math.floor(x.y)), `${wer}: Start`);
    for (const o of st.objs) if (o.ch !== undefined) assert.ok(da(Math.floor(o.x), Math.floor(o.y), 1.5), `${wer}: ${o.ch} [${o.x}, ${o.y}] unerreichbar`);
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) { assert.ok(ENEMY_TYPES[e.type], e.type); assert.ok(da(p[0], p[1]), `${wer}: ${e.type} ${p[0]},${p[1]}`); }
    for (const D of [...Object.values(m.legend), ...Object.values(m.things || {})]) assert.ok(existsSync(`art/${D.art}.png`), `${wer}: art/${D.art}.png`);
    for (const e of V.enemies) { const E = ENEMY_TYPES[e.type]; assert.ok(existsSync(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${wer}: Bild ${e.type}`); }
    for (const [ch, D] of Object.entries(m.legend)) { if (D.needs) assert.ok(m.things[D.needs]); if (D.treibt?.wege) for (const w of D.treibt.wege) for (const [x, y] of w) assert.ok(st.tiles[y * st.w + x] === '.' || st.tiles[y * st.w + x] === 'O' || st.tiles[y * st.w + x] === 'P', `${wer}: ${ch} treibt durch [${x}, ${y}] „${st.tiles[y * st.w + x]}“`); }
    assert.ok(zu.size === 0 || [...zu].every(k => { const [x, y] = k.split(',').map(Number); return st.tiles[y * st.w + x] === '.'; }), `${wer}: Tor steht nicht auf einem Durchgang`);
    assert.ok(buildSetup(m, { layoutId: m.layouts[0].id, variantId: V.id }));
  }
});

// Land unter: einer holt die Handtasche, dann tragen alle Koffer; ohne einen einzigen Sandsack
const landUnter = (st, mitDamm) => u => {
  if (u.thing === 'koffer') return nimm(objs(st, 'w')[0]);
  if (u.thing === 'tasche') return nimm(objs(st, 'g')[0]);
  if (u.thing === 'schrank') return nimm(objs(st, 'y')[0]);
  if (u.thing === 'sandsack') return objs(st, 'e')[0].done && objs(st, 't')[0].done ? { type: 'throw', to: { x: u.x, y: u.y } } : nimm(objs(st, 'e')[0].done ? objs(st, 't')[0] : objs(st, 'e')[0]);
  if (u.thing === 'bier') return nimm(objs(st, 'v')[0]);
  const tasche = [...objs(st, 'h'), ...objs(st, 'v')][0];
  if (mitDamm && u.i === 1 && st.time < 60_000 && !objs(st, 'e')[0].done) return nimm(objs(st, 's')[0]);
  if (u.i === 2 && !tasche.count) return nimm(tasche.ch === 'v' ? objs(st, 'b')[0] : tasche);
  const x = objs(st, 'x').find(o => !o.count), tr = st.units.find(q => q.thing === 'schrank');
  if (u.i < 2 && (tr || x) && (tasche.count || u.i === 0 || tr)) return tr ? geh(objs(st, 'y')[0].x, objs(st, 'y')[0].y + 1) : u.i === 0 ? nimm(x) : weit(u, x) > 2 ? geh(x.x, x.y) : null; // Schrankkoffer zu zweit
  const c = objs(st, 'c').filter(o => !o.count && !o.verloren && !st.units.some(x => x !== u && (x.intent?.obj === o.id || x.busy?.obj === o.id))).sort((a, b) => weit(u, a) - weit(u, b))[0];
  return c && objs(st, 'w')[0].count + st.units.filter(x => x.thing === 'koffer').length < 10 ? nimm(c) : null;
};
for (const vi of [0, 1]) test(`iw-landunter Variante ${vi}: lösbar, mit und ohne Sandsäcke`, () => {
  for (const damm of [true, false]) for (const seed of [7, 1, 2]) { const st = starte('iw-landunter', vi, seed); lauf(st, landUnter(st, damm)); erfolg(st, 'iw-landunter', vi); }
});

for (const vi of [0, 1]) test(`iw-rafting Variante ${vi}: vier Runden vor den Gegnern`, () => {
  const st = starte('iw-rafting', vi); let letztes = -1;
  const plan = () => { const [x0, y0, x1, y1] = torAt(st, st.tor); return geh((x0 + x1) >> 1, (y0 + y1) >> 1); };
  while (!st.over && st.time < 900_000) { const neu = st.tor !== letztes || (frei(st.units[0]) && st.time % 1000 === 0); if (neu) letztes = st.tor; for (const e of tick(st, T, neu ? [{ unit: 0, ...plan() }] : [])) log.push(e); }
  console.log(`  Gegner: ${st.enemies.filter(e => e.tor != null).map(e => `${e.type} ${e.tor}/${st.objective.total}`).join(', ')}`);
  erfolg(st, 'iw-rafting', vi);
});

// Packen: erst alles, was kein 14er ist, dann bringt jeder seinen 14er und bleibt sitzen
for (const vi of [0, 1]) test(`iw-abreise-1 Variante ${vi}: Grundfüllung, dann fünf 14er, fünf auf dem Koffer`, () => {
  for (const seed of [7, 1, 2]) {
    const st = starte('iw-abreise-1', vi, seed), k = objs(st, 'k')[0], L = st.legend; let sprang = 0;
    lauf(st, u => {
      if (u.thing) return nimm(k);
      const mein = st.objs.filter(q => L[q.ch].vol && !q.count && (L[q.ch].only ?? u.id) === u.id && !'es'.includes(q.ch) && !st.units.some(x => x !== u && (x.intent?.obj === q.id || x.busy?.obj === q.id))).sort((a, b) => weit(u, a) - weit(u, b));
      const grund = mein.filter(q => L[q.ch].vol !== 14)[0]; if (grund) return nimm(grund);
      const offen = st.objs.some(q => L[q.ch].vol && L[q.ch].vol !== 14 && !'es'.includes(q.ch) && !q.count) || st.units.some(x => x.thing && L[st.objs[x.thingFrom].ch].vol !== 14);
      if (offen) return null;
      const v14 = mein.find(q => L[q.ch].vol === 14); if (v14 && !(st.koffer.voll + 14 > 114 && st.units.filter(x => sitztDrauf(st, x)).length * 14 + 100 < st.koffer.voll)) return nimm(v14);
      return sitztDrauf(st, u) ? null : geh(k.x, k.y);
    });
    erfolg(st, 'iw-abreise-1', vi);
  }
});

// Koffer tragen: Träger zuerst, alle anderen mit demselben Ziel
const tragen = (st, ziel) => u => {
  const k = objs(st, 'k')[0], tr = st.units.find(x => x.thing === 'koffer');
  if (!tr) return weit(u, k) > 1.5 ? geh(k.x, k.y + (u.i % 2 ? 1 : 0)) : u.i === 0 ? nimm(k) : null;
  const o = ziel();
  return u === tr ? nimm(o) : weit(u, o) > 2.4 ? geh(o.x, o.y) : null;
};
for (const vi of [0, 1]) test(`iw-abreise-2 Variante ${vi}: zum Bus und zum Lieferhof`, () => {
  const st = starte('iw-abreise-2', vi);
  const mit = tragen(st, () => { const b = objs(st, 'b')[0]; return b.done ? objs(st, 'l')[0] : b; }), j = objs(st, 'j')[0];
  lauf(st, u => (u.i === 4 && !j.done ? nimm(u.thing === 'karte' ? j : objs(st, u.thing === 'bier' ? 'r' : 'c')[0]) : u.thing === 'koffer' && objs(st, 'b')[0].done && !j.done && weit(u, objs(st, 'l')[0]) < 2.5 ? null : mit(u)));
  erfolg(st, 'iw-abreise-2', vi);
});

for (const vi of [0, 1]) test(`iw-abreise-3 Variante ${vi}: zwei halten, drei tragen`, () => {
  const st = starte('iw-abreise-3', vi), [u0, u1] = objs(st, 'u').sort((a, b) => b.y - a.y), v = objs(st, 'v')[0], q = objs(st, 'q')[0], t = objs(st, 't')[0], k = objs(st, 'k')[0], x = objs(st, 'x')[0];
  const an = (u, o) => (weit(u, o) > 1.4 ? geh(o.x, o.y) : null), draussen = u => u.y < 14;
  let phase = 0;
  lauf(st, u => {
    if (phase === 0 && st.units.slice(0, 4).every(draussen)) phase = 1;
    if (phase === 1 && st.units.every(draussen)) phase = 2;
    if (phase === 0) { // Einheit 4 hält innen, die anderen gehen mit dem Koffer in den Gang
      if (u.i === 4) return an(u, u0);
      if (!st.units.some(x => x.thing === 'koffer')) return weit(u, k) > 1.5 ? geh(k.x, k.y + (u.i % 2 ? 1 : 0)) : u.i === 0 && weit(st.units[4], u0) <= 1.6 ? nimm(k) : null;
      return draussen(u) ? null : geh(36 - u.i, 13);
    }
    if (phase === 1) return u.i === 3 ? an(u, u1) : u.i === 4 && weit(st.units[3], u1) <= 1.6 ? geh(38, 12) : null;
    if (!x.done) { // erst die Kurbel: alle suchen, der Finder braucht das Treppentor (zwei halten)
      const f = st.units.find(y => y.thing === 'kurbel'), c = objs(st, 'c').filter(o => !o.open && !st.units.some(y => y !== u && (y.intent?.obj === o.id || y.busy?.obj === o.id))).sort((a, b) => weit(u, a) - weit(u, b))[0];
      if (!f) return u.thing || !c ? null : nimm(c);
      const [h1, h2] = st.units.filter(y => y !== f && y.thing !== 'koffer');
      return u === f ? (weit(h1, v) <= 1.6 && weit(h2, q) <= 1.6 ? nimm(x) : null) : u === h1 ? an(u, v) : u === h2 ? an(u, q) : null;
    }
    if (u.i === 3) return an(u, v); if (u.i === 4) return an(u, q); // je ein Hebel des Treppentors
    if (weit(st.units[3], v) > 1.6 || weit(st.units[4], q) > 1.6) return null;
    return u.i === 0 ? (st.units.slice(1, 3).every(x => weit(x, t) <= 2.8) || u.y > 7 ? nimm(t) : null) : an(u, t);
  });
  erfolg(st, 'iw-abreise-3', vi);
});

for (const vi of [0, 1]) test(`iw-abreise-4 Variante ${vi}: Dach räumen, Haunebu landet, alle an Bord`, () => {
  const st = starte('iw-abreise-4', vi), p = objs(st, 'p')[0], k = objs(st, 'k')[0];
  assert.ok(st.units.every(u => u.y > 24), 'Start an der Treppe, nicht auf dem Landekreuz');
  const naechstes = (u, chs) => st.objs.filter(o => chs.includes(o.ch) && !o.done && !st.units.some(x => x !== u && (x.intent?.obj === o.id || x.busy?.obj === o.id))).sort((a, b) => weit(u, a) - weit(u, b))[0];
  while (!st.over && st.time < 900_000) {
    lauf(st, u => {
      if (st.haunebu) return st.pads.some(q => q.x === Math.floor(u.x) && q.y === Math.floor(u.y)) ? null : geh(st.pads[u.i].x, st.pads[u.i].y);
      if (u.i < 3 && !p.done) return u.thing || st.units.some(x => x.thing === 'koffer') ? (u.thing ? nimm(p) : weit(u, p) > 2.2 ? geh(p.x, p.y) : null) : weit(u, k) > 1.5 ? geh(k.x, k.y - (u.i % 2)) : u.i === 0 ? nimm(k) : null;
      if (u.thing === 'schnaps') { const f = naechstes(u, 'f'); return f ? nimm(f) : null; }
      const o = u.i >= 3 && naechstes(u, 'f') && st.units.filter(x => x.thing === 'schnaps').length < objs(st, 'f').filter(f => !f.done).length ? objs(st, 'o').sort((a, b) => weit(u, a) - weit(u, b))[0] : naechstes(u, 'h');
      return o ? nimm(o) : null;
    }, 900_000, () => canExtract(st));
    if (canExtract(st)) tick(st, 0, [{ type: 'extract' }]);
  }
  erfolg(st, 'iw-abreise-4', vi);
});
test('Startpunkte: jede Mission hängt an ihrem Ort', () => { for (const s of regen.starts) assert.ok(REG.starts.get(s.id) && M[s.mission], s.id); });
test('iw-abreise-1: Ein Schwan zu viel verdirbt es nicht, es springt das Kleinste heraus, das reicht', () => {
  const st = starte('iw-abreise-1'), k = objs(st, 'k')[0], L = st.legend; st.enemies.length = 0;
  st.units.forEach((u, i) => Object.assign(u, { x: k.x + [-0.5, 1.5, -0.5, 1.5, 0.5][i], y: k.y + [0.5, 0.5, 1.5, 1.5, 1.5][i], path: [], intent: null }));
  const drin = st.objs.filter(o => L[o.ch].vol && o.ch !== 'e' && !(o.ch === 's' && o !== objs(st, 's')[0])); // alles, dazu ein Schwan: 176 von höchstens 170
  for (const o of drin) { o.count = 1; o.done = true; } st.koffer.inhalt = drin.map(o => o.id); st.koffer.voll = drin.reduce((s, o) => s + L[o.ch].vol, 0); assert.equal(st.koffer.voll, 176);
  lauf(st, () => null, 20_000); assert.equal(st.result, 'success');
});
