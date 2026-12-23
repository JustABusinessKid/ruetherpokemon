// Ibiza-Welt, Mission „Duschpflicht vor der Sauna“: echte Engine, Bot bis zum Erfolg je Variante, Niederlage, Regeln der Mechanik.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { findPath, lineOfSight } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { GLUT, HAHN_MS, SCHONUNG } from '../../js/ibiza/missionen/pool/sauna.js';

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
  for (const seed of [7, 1, 2, 3, 4, 5]) { const st = los(vi, seed), log = bot(st); out.push(`${st.result}/${st.reason} ${Math.round(st.time / 1000)} s, Leiste bis ${Math.round(log.max * 100)} %, ${log.zutaten}, ${log.talk}× festgequatscht, ${obj(st, 'o')[0].count}/3`); }
  console.log(`  ${V.id}: ${out.join(' | ')}`);
  assert.ok(out.filter(t => t.startsWith('success')).length >= 3, out.join(' | ')); // der Bot benutzt weder Haupthahn noch Fähigkeiten
});

const lauf = (st, ms, cmds = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) ev.push(...tick(st, T, t ? [] : cmds)); return ev; };
const stell = (u, x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5, path: [], goal: null, intent: null, busy: null });
const wache = (st, typ, x, y, dir) => { for (const e of st.enemies) if (e.type !== typ) Object.assign(e, { state: 'ko', gone: true }); const e = st.enemies.find(q => q.type === typ); for (const q of st.enemies) if (q !== e) Object.assign(q, { state: 'ko', gone: true }); Object.assign(e, { x: x + 0.5, y: y + 0.5, dir, patrol: [], look: [], path: [], goal: null, home: { x, y, wait: 0, dir } }); return e; };

test('Sauna: am Eingang ist man in keiner Variante gleich nass', () => {
  for (const vi of [0, 1]) for (const seed of [1, 2, 3, 4, 5, 6]) { const st = los(vi, seed); lauf(st, 15_000); assert.ok(st.meter < 0.01 && !st.caught, `${vi}/${seed}: ${st.meter}`); }
});

test('Sauna: im Strahl läuft die Leiste voll, der Schlauch läuft hinterher, volle Leiste ist verloren', () => {
  const st = los(0), u = st.units[0], e = wache(st, 'iw-spa', 24, 9, Math.PI / 2);
  stell(u, 24, 13); lauf(st, 2000);
  assert.ok(st.meter > 0.08, `Leiste ${st.meter}`); assert.equal(st.caught, 0, 'niemand quatscht');
  assert.ok(e.y > 10.5 && e.state === 'investigate', 'läuft hinterher');
  stell(u, 30, 10); lauf(st, 6000); assert.ok(e.state === 'patrol' && st.meter < 0.05, 'hinter der Wand ist Ruhe, am Ofen trocknet er');
  let warnung = 0;
  for (let k = 0; k < 160 && !st.over; k++) { stell(u, 24, 13); Object.assign(e, { state: 'patrol', x: 24.5, y: 10.5, dir: Math.PI / 2, path: [] }); if (lauf(st, 500).some(q => /Verwarnung/.test(q.text || ''))) { warnung++; assert.ok(st.time < SCHONUNG && st.meter < 0.5); } }
  assert.equal(warnung, 1, 'in der ersten Minute gibt es genau eine Verwarnung');
  assert.deepEqual([st.result, st.reason], ['fail', 'meter']);
});

test('Sauna: eine Wand schützt, Wärme trocknet, und solange Hildegard redet, spritzt keine', () => {
  const st = los(0), u = st.units[0]; wache(st, 'iw-spa', 24, 10, 0);
  stell(u, 30, 10); st.meter = 0.6; lauf(st, 2000);
  assert.ok(st.meter < 0.4, `am Ofen trocknet er: ${st.meter}`);
  const b = los(0), v = b.units[0]; wache(b, 'iw-spa', 24, 9, Math.PI / 2);
  stell(v, 24, 13); v.held = { until: 3000, by: 0 }; lauf(b, 2500);
  assert.equal(b.meter, 0);
});

test('Sauna: jeder Aufguss braucht eine Zutat, danach lockt der Gong alle, nach dem zweiten kommt der Saunameister', () => {
  const st = los(0), u = st.units[0], ofen = obj(st, 'o')[0]; u.immuneUntil = 1e9;
  stell(u, 29, 10);
  assert.ok(lauf(st, 200, [{ type: 'interact', unit: 0, obj: ofen.id }]).some(e => e.type === 'fail'), 'ohne Zutat geht nichts');
  const meister = st.enemies.find(e => e.type === 'iw-saunameister');
  for (let k = 1; k <= 2; k++) {
    u.thing = 'aufguss'; const ev = lauf(st, 6000, [{ type: 'interact', unit: 0, obj: ofen.id }]); assert.equal(ofen.count, k); assert.ok(meister.gone);
    ev.push(...lauf(st, 3600)); assert.ok(ev.some(e => e.type === 'bang') && ev.some(e => e.type === 'noise' && e.enemies.length >= 2), 'der Gong lockt an');
  }
  lauf(st, 4000); assert.ok(!meister.gone, 'der Saunameister ist da');
  assert.equal('abcde'.split('').flatMap(c => obj(st, c)).length, 5);
});

test('Sauna: der Haupthahn stellt Duschen und Sprinkler ab, bis das Wasser wieder läuft', () => {
  const st = los(1), hahn = obj(st, 'h')[0], nass = () => st.objs.filter(o => 'sp'.includes(o.ch)); assert.ok(nass().length >= 5);
  lauf(st, 200); assert.ok(nass().every(o => !o.done));
  hahn.count = 1; lauf(st, 200); assert.ok(nass().every(o => o.done));
  for (const e of st.enemies) Object.assign(e, { state: 'ko', gone: true });
  lauf(st, HAHN_MS + 200); assert.ok(nass().every(o => !o.done));
});

test('Sauna: Nichtstun endet, wenn die Glut aus ist; jeder Aufguss heizt nach, nach dem zweiten drängt es am meisten', () => {
  for (const vi of [0, 1]) {
    const st = los(vi), ev = lauf(st, 900_000); assert.deepEqual([st.result, st.reason], ['fail', 'time']); assert.ok(Math.abs(st.time - GLUT[0]) < 200, `${st.time}`);
    assert.match(ev.find(e => e.type === 'end').text, /Ofen ist kalt/); assert.ok(['Noch eine Minute', 'Noch dreißig', 'ZEHN'].every(t => ev.some(e => e.text?.includes(t))), 'es wird angesagt');
  }
  const st = los(0), u = st.units[0], ofen = obj(st, 'o')[0]; u.immuneUntil = 1e9; for (const e of st.enemies) Object.assign(e, { state: 'ko', gone: true });
  stell(u, 29, 10); lauf(st, 150_000);
  for (let k = 1; k <= 2; k++) { u.thing = 'aufguss'; const ev = lauf(st, 6000, [{ type: 'interact', unit: 0, obj: ofen.id }]); assert.equal(ofen.count, k); assert.ok(st.timeLimit - st.time > GLUT[k] - 3000 && st.timeLimit - st.time <= GLUT[k]); if (k === 2) assert.ok(ev.some(e => /Feierabend/.test(e.text || ''))); }
  assert.ok(GLUT[2] < GLUT[1] && GLUT[1] < GLUT[0]); lauf(st, 900_000); assert.equal(st.reason, 'time', 'auch kurz vor dem Ziel läuft die Uhr ab');
  assert.ok(GLUT.reduce((a, b) => a + b) <= 510_000, 'länger als achteinhalb Minuten dauert es nie');
});
