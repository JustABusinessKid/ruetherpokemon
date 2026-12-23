// Briefing und Regeln der elf Missionen: vorher höchstens drei kurze Sätze und eine Aufgabe, jede Regel im Spiel, wenn sie zum ersten Mal gebraucht wird
// (js/quest/tipps.js), einmal je Spieler, unter „Pause“ nachlesbar. Missionen ohne tipps bleiben, wie sie sind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import missionen from '../../js/ibiza/missionen/index.js';
import '../../js/ibiza/index.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { MISSIONS } from '../../js/quest/missions.js';
import { faellig, tippsVon, trifft, lesezeit } from '../../js/quest/tipps.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { cleanStand } from '../../js/ibiza/index.js';

const M = missionen.quest.missions, arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
const los = (m, vi = 0) => createQuest({ mission: m, setup: { layoutId: m.layouts[0].id, variantId: m.layouts[0].variants[vi].id, mirror: false, seed: 3 }, team: (m.solo ? [m.solo] : m.besetzung || ['christian', 'micha', 'viktor']).map(id => makeFighter(RUETHER_BY_ID[id])), maxUnits: 5, rng: () => 0.4 });
const saetze = t => t.replace(/[„“]/g, '').split(/(?<=[.!?…])\s+/).filter(Boolean);

test('Briefing: höchstens drei kurze Sätze Geschichte und ein Satz Aufgabe, in jeder Variante; passt ohne Blättern auf ein kleines Handy', () => {
  assert.equal(M.length, 16);
  for (const m of M) for (const v of m.layouts[0].variants) {
    const intro = v.over?.intro || m.intro, s = saetze(intro), a = saetze(m.hint);
    assert.ok(s.length <= 3, `${m.id}/${v.id}: ${s.length} Sätze`); assert.ok(intro.length <= 235, `${m.id}/${v.id}: ${intro.length} Zeichen`);
    assert.ok(a.length === 1 && m.hint.length <= 100, `${m.id}: Aufgabe „${m.hint}“`); assert.ok(m.tipps.length >= 6, m.id);
  }
});

test('Regeln: kurz, eindeutig, die Auslöser kennen die Objekte, Gegner und Sachen ihrer Mission; wo es losgeht, steht gleich am Anfang', () => {
  for (const m of M) {
    const ids = new Set(), L = { ...m.legend, ...m.layouts[0].legend }, typen = new Set(Object.keys(ENEMY_TYPES));
    for (const t of m.tipps) {
      assert.ok(!ids.has(t.id), `${m.id}: ${t.id} doppelt`); ids.add(t.id); assert.ok(t.sagt.length <= 160, `${m.id} ${t.id}: ${t.sagt.length} Zeichen`); assert.ok(t.wann && Object.keys(t.wann).length, `${m.id} ${t.id}: ohne Auslöser`);
      assert.ok(`tipp:${m.id}:${t.id}`.length <= 64);
      for (const ch of [...(t.wann.nah || ''), ...(t.wann.getan || '')]) assert.ok(L[ch], `${m.id} ${t.id}: Objekt ${ch}`);
      for (const g of arr(t.wann.gegner)) assert.ok(typen.has(g), `${m.id} ${t.id}: ${g}`);
      for (const h of arr(t.wann.hand)) if (h !== true) assert.ok(m.things[h], `${m.id} ${t.id}: ${h}`);
      if (t.wann.nach) assert.ok(m.tipps.some(q => q.id === t.wann.nach)); if (t.variante) assert.ok(arr(t.variante).every(x => m.layouts[0].variants.some(v => v.id === x)));
      assert.ok(lesezeit(t.sagt) >= 4500 && lesezeit(t.sagt) <= 10_000);
    }
    m.layouts[0].variants.forEach((v, vi) => { // im echten Lauf: in den ersten sechs Sekunden kommt der erste Hinweis, jeder nur einmal
      const st = los(m, vi), g = new Set(); let erst = null;
      for (let t = 0; t < 6000 && !st.over; t += 50) { tick(st, 50); const f = faellig(st, g); if (f) { erst ??= f.tipp.id; g.add(f.tipp.id); } }
      assert.ok(erst, `${m.id}/${v.id}: kein Hinweis am Anfang`); for (const id of g) assert.ok(tippsVon(st).some(t => t.id === id));
      const alle = new Set(tippsVon(st).map(t => t.id)); assert.equal(faellig(st, alle), null, 'was man kennt, kommt nicht wieder');
    });
  }
});

test('Auslöser: Nähe, Gegner, Sache in der Hand, Leiste, Uhr, Benutztes; die Stelle kommt mit', () => {
  const m = M.find(x => x.id === 'iw-sauna'), st = los(m), u = st.units[0], stell = (x, y) => Object.assign(u, { x: x + 0.5, y: y + 0.5 }), ofen = st.objs.find(o => o.ch === 'o');
  stell(4, 22); assert.equal(trifft(st, { nah: 'o' }), null); stell(ofen.x, ofen.y + 2); assert.deepEqual(trifft(st, { nah: 'o' }), { x: ofen.x + 0.5, y: ofen.y + 0.5 });
  assert.equal(trifft(st, { hand: 'aufguss' }), null); u.thing = 'aufguss'; assert.ok(trifft(st, { hand: 'aufguss' }).x);
  assert.equal(trifft(st, { leiste: 0.1 }), null); st.meter = 0.2; assert.equal(trifft(st, { leiste: 0.1 }), true);
  assert.equal(trifft(st, { getan: 'o', n: 2 }), null); ofen.count = 2; assert.ok(trifft(st, { getan: 'o', n: 2 }).x);
  assert.equal(trifft(st, { rest: 60_000 }), null); st.time = st.timeLimit - 50_000; assert.equal(trifft(st, { rest: 60_000 }), true);
  assert.equal(trifft(st, { nach: 'gong' }, new Set()), null); assert.equal(trifft(st, { nach: 'gong' }, new Set(['gong'])), true);
  const e = st.enemies.find(q => q.type === 'iw-spa'); stell(1, 14); Object.assign(e, { x: u.x + 3, y: u.y }); assert.ok(trifft(st, { gegner: 'iw-spa', r: 4 })); for (const q of st.enemies) if (q.type === 'iw-spa') q.gone = true; assert.equal(trifft(st, { gegner: 'iw-spa', r: 4 }), null);
});

test('Einmal je Spieler: Der Spielstand behält gesehene Regeln; andere Missionen haben weiter ihr altes Briefing', () => {
  const s = cleanStand({}); s.einmal['tipp:iw-sauna:gong'] = 1e9; assert.equal(cleanStand(JSON.parse(JSON.stringify(s))).einmal['tipp:iw-sauna:gong'], 1e9);
  assert.ok(MISSIONS.every(m => !m.tipps && m.intro && m.hint));
  const view = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), app = readFileSync(new URL('../../js/app.js', import.meta.url), 'utf8');
  assert.match(view, /m\.tipps \?/); assert.match(view, /Regeln nachlesen/); assert.match(app, /tipp:\$\{id\}:\$\{t\}/);
});
