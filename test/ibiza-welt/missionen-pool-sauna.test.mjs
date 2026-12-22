// Ibiza-Welt, Mission „Duschpflicht vor der Sauna“: echte Engine, Bot bis zum Erfolg je Variante, Niederlage, Regeln der Mechanik.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { findPath, lineOfSight } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { HAHN_MS } from '../../js/ibiza/missionen/pool/sauna.js';

const M = EVENT_BY_ID['iw-sauna'], T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const los = (vi, seed = 7) => createQuest({ mission: M, setup: { layoutId: 'zentropia', variantId: M.layouts[0].variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.viktor)], rng: rngOf(seed) });
const d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mitte = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), obj = (st, ch) => st.objs.filter(o => o.ch === ch);

// Kosten eines Felds für den Bot: im Strahl oder bald darin (Kegel, Sichtlinie), Dusche an
function gefahr(st, x, y) {
  const p = { x: x + 0.5, y: y + 0.5 };
  let k = 0;
  for (const e of st.enemies) {
    if (e.gone || e.state === 'ko') continue;
    const w = d(e, p), wasser = e.type.startsWith('iw-'), sicht = wasser ? 5.6 : 6;
    if (w > sicht || !lineOfSight((a, b) => '#Q'.includes(st.tiles[b * st.w + a]), e.x, e.y, p.x, p.y)) continue;
    const winkel = Math.cos(e.dir - Math.atan2(p.y - e.y, p.x - e.x));
    if (winkel > 0.75 || w < 1.6) k += 14; else if (w < 4) k += 3;
  }
  for (const o of st.objs) { const Z = st.legend[o.ch]?.zone; if (Z?.a && !o.done && d(mitte(o), p) < Z.r + 0.2) { const t = st.time % (Z.a + Z.b); if (t >= Z.a - 900) k += 9; } }
  return k;
}
// Der Bot läuft Etappen von zwei Feldern auf dem trockensten Weg, wartet, wenn es vor ihm nass wird, und wärmt sich auf, wenn die Leiste voll läuft
function bot(st) {
  const u = st.units[0], log = { talk: 0, max: 0, zutaten: '' }, frei = (x, y) => st.walk.has(st.tiles[y * st.w + x]);
  const weg = o => findPath(st.w, st.h, frei, Math.floor(u.x), Math.floor(u.y), o.x, o.y, 1.5, (x, y) => gefahr(st, x, y));
  while (!st.over && st.time < 900_000) {
    let cmd = null;
    const ofen = obj(st, 'o')[0], gongt = ofen.bangAt > st.time || (ofen.count && ofen.count < 3 && st.time - ofen.doneAt < 30_000);
    if (!u.busy && !u.held && !(st.time % 300)) {
      let ziel;
      if (gongt) ziel = { x: 33, y: 12, warte: true }; // Dampfbad
      else if (st.meter > 0.55) ziel = { x: 16, y: 23, warte: true };
      else if (u.thing) ziel = ofen;
      else ziel = 'abcde'.split('').flatMap(c => obj(st, c)).filter(o => !o.count).map(o => ({ o, l: (weg(o) || { length: 1e9 }).length })).sort((a, b) => a.l - b.l)[0].o;
      const p = weg(ziel);
      if (p && !p.length) { if (!ziel.warte) cmd = { type: 'interact', unit: 0, obj: ziel.id }; }
      else if (p) {
        const n = p[Math.min(1, p.length - 1)], hier = gefahr(st, Math.floor(u.x), Math.floor(u.y));
        if (gefahr(st, n.x, n.y) <= Math.max(3, hier)) cmd = { type: 'move', unit: 0, to: { x: n.x, y: n.y } };
        else if (hier > 3) { // weg hier: das trockenste erreichbare Feld in der Nähe
          let best = null;
          for (let y = Math.floor(u.y) - 4; y <= u.y + 4; y++) for (let x = Math.floor(u.x) - 4; x <= u.x + 4; x++) if (x > 0 && y > 0 && frei(x, y)) { const q = findPath(st.w, st.h, frei, Math.floor(u.x), Math.floor(u.y), x, y); if (q && q.length < 7) { const w = gefahr(st, x, y) * 3 + q.length; if (!best || w < best.w) best = { x, y, w }; } }
          if (best) cmd = { type: 'move', unit: 0, to: best };
        }
      }
    }
    for (const e of tick(st, T, cmd ? [cmd] : [])) { if (e.type === 'talk') log.talk++; if (e.type === 'use' && e.gives) log.zutaten += e.ch; }
    log.max = Math.max(log.max, st.meter);
  }
  return log;
}

for (const [vi, V] of M.layouts[0].variants.entries()) test(`Sauna, ${V.name}: der Bot schafft drei Aufgüsse`, () => {
  const out = [];
  for (const seed of [7, 1, 2, 3]) { const st = los(vi, seed), log = bot(st); out.push(`${st.result}/${st.reason} ${Math.round(st.time / 1000)} s, Leiste bis ${Math.round(log.max * 100)} %, ${log.zutaten}, ${log.talk}× festgequatscht, ${obj(st, 'o')[0].count}/3`); }
  console.log(`  ${V.id}: ${out.join(' | ')}`);
  assert.ok(out.filter(t => t.startsWith('success')).length >= 3, out.join(' | '));
});
