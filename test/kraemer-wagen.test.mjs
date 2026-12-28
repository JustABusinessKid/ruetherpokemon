// Termin mit Krämers, „Der neue Wagen“: was über test/kraemer-missions.test.mjs hinausgeht (Kette der Papiere, langer Schritt, zweiter Weg, Durchsage, Verkleidung).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import wagen from '../js/quest/kraemer/wagen.js';
import { spieleNachAnzeige, rngOf } from './anzeige.mjs';

const T = 50, L = wagen.layouts[0];
const start = (vi = 0, seed = 7) => createQuest({ mission: wagen, setup: { layoutId: L.id, variantId: L.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.ramona)], rng: rngOf(seed) });
const lauf = (st, ms, c = []) => { const ev = []; for (let t = 0; t < ms; t += T) { ev.push(...tick(st, T, t ? [] : c)); } return ev; };
const obj = (st, ch) => st.objs.find(o => o.ch === ch);
const neben = (st, o, dx = 0, dy = 1) => Object.assign(st.units[0], { x: o.x + dx + 0.5, y: o.y + dy + 0.5, path: [], intent: null, busy: null, held: null, immuneUntil: Infinity });

test('Der neue Wagen: fünf Schritte in dieser Reihenfolge, die Einweisung ist der längste', () => {
  const r = spieleNachAnzeige(wagen, { seed: 5, variante: 1 });
  assert.deepEqual(r.auftraege, [...'eaksw'].map((ch, i) => wagen.regie && ['Ausweis und Klemmbrett: Empfang, links', 'Abholschein holen: Büro 2, oben links', 'Schein stempeln lassen: Kasse, nebenan', 'Schlüssel holen: Werkstatt, unten rechts', 'Einweisung durchstehen: am Wagen, Halle'][i]).concat('Geschafft!'));
  assert.equal(r.st.result, 'success');
  const ms = Object.fromEntries(Object.entries(wagen.legend).map(([ch, D]) => [ch, D.ms]));
  assert.ok(ms.w >= 8000 && Object.entries(ms).every(([ch, v]) => ch === 'w' || v < ms.w), 'Einweisung dauert am längsten');
});

test('Der neue Wagen: ohne Schein kein Stempel, ohne Stempel kein Schlüssel, ohne Schlüssel keine Einweisung', () => {
  const st = start(), u = st.units[0];
  for (const [ch, braucht, gibt] of [['k', 'schein', 'stempel'], ['s', 'stempel', 'schluessel'], ['w', 'schluessel', null]]) {
    const o = obj(st, ch); neben(st, o, 0, ch === 's' ? -1 : 1); u.thing = null;
    assert.ok(lauf(st, 500, [{ type: 'interact', unit: 0, obj: o.id }]).some(e => e.type === 'fail' && e.reason === 'needs'), `${ch} ohne ${braucht}`);
    u.thing = braucht; lauf(st, wagen.legend[ch].ms + 1500, [{ type: 'interact', unit: 0, obj: o.id }]);
    assert.equal(o.count, 1, `${ch} mit ${braucht}`); assert.equal(u.thing, gibt);
  }
  assert.equal(st.result, null, 'Ausweis und Abholschein fehlen noch: Die Mission zählt alle fünf Schritte');
});

test('Der neue Wagen: zweiter Weg. Sind Ausstellung und Flur zu, geht es durch Werkstatt und Hof zum Wagen', () => {
  const rows = L.map.map(r => r.split('')), leg = wagen.legend;
  for (const [x, y] of [[29, 45], [30, 45], [59, 25], [59, 40], [59, 12]]) { assert.equal(rows[y][x], 'D'); rows[y][x] = '#'; } // Eingang und alle Türen zwischen Werkstatt und Haus
  const walk = (x, y) => { const c = rows[y]?.[x]; return c != null && !'#WT'.includes(c) && !leg[c]; };
  const seen = new Set(['30,47']), q = [[30, 47]];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
  assert.ok(seen.has('65,44') && seen.has('65,6') && seen.has('43,8'), 'Werkstatttor, Hof, Rolltor');
  for (const ch of 'eaksw') { const y = rows.findIndex(r => r.includes(ch)), x = rows[y].indexOf(ch); assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${leg[ch].name} bleibt erreichbar`); }
});

test('Der neue Wagen: Die Durchsage lockt Maita vom Wagen weg zur Kasse', () => {
  const st = start(1), g = obj(st, 'g'), maita = st.enemies.find(e => e.type === 'maita');
  neben(st, g, 0, -1);
  const ev = lauf(st, 6000, [{ type: 'interact', unit: 0, obj: g.id }]);
  assert.ok(ev.some(e => e.type === 'bang' && /KASSE/.test(e.text)), 'Durchsage'); assert.equal(maita.state, 'distracted');
  assert.equal(st.objective.done, 0, 'zählt nicht zum Ziel');
});

test('Der neue Wagen: Mit Ausweis und Klemmbrett beachtet einen das Haus nicht mehr, Verkaufsleiter und Krämers schon', () => {
  const st = start(0), u = st.units[0];
  const quatscht = typ => { const e = st.enemies.find(x => x.type === typ), w = e.dir; Object.assign(u, { x: e.x + 1.5 * Math.cos(w), y: e.y + 1.5 * Math.sin(w), path: [], intent: null, busy: null, held: null, immuneUntil: 0 }); e.calmUntil = 0; const n = st.caught; for (let t = 0; t < 3000 && st.caught === n; t += T) tick(st, T, []); return st.caught > n; };
  assert.ok(quatscht('autoverkaeufer'), 'ohne Ausweis wird Ramona ein Auto angeboten');
  obj(st, 'e').count = 1; lauf(st, 6000);
  assert.ok(st.regie.tarn); for (const typ of ['autoverkaeufer', 'autokasse', 'kfzmeister', 'wartekundin']) assert.ok(!quatscht(typ), typ);
  for (const typ of ['verkaufsleiter', 'maita', 'joerg']) assert.ok(quatscht(typ), `${typ} stutzt`);
});
