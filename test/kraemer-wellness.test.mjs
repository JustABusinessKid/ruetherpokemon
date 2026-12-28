// Krämer-Mission „Das Wellness-Wochenende“: was über test/kraemer-missions.test.mjs hinausgeht (die lange Anwendung, die Reihenfolge der Stempel,
// die zweiten Wege, der Gong, die Verkleidung).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import wellness from '../js/quest/kraemer/wellness.js';
import { rngOf } from './anzeige.mjs';

const T = 50, L = wellness.layouts[0];
const start = (vi = 0, seed = 7) => createQuest({ mission: wellness, setup: { layoutId: L.id, variantId: L.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.viktor)], rng: rngOf(seed) });
const obj = (st, ch) => st.objs.find(o => o.ch === ch);
const lauf = (st, ms, c = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += T) { ev.push(...tick(st, T, t ? [] : c)); } return ev; };
// stellt Viktor neben ein Objekt (auf das Feld darunter), unsichtbar oder nicht
const neben = (st, ch, mehr = {}) => { const o = obj(st, ch), u = st.units[0]; Object.assign(u, { x: o.x + 0.5, y: o.y + 1.5, path: [], intent: null, busy: null, held: null, immuneUntil: 0, ...mehr }); return o; };
// macht aus einem Gegner einen Posten an diesem Ort mit diesem Blick (Radiant)
const stelle = (e, x, y, dir) => Object.assign(e, { x, y, dir, patrol: [], look: [], wp: 0, path: [], goal: null, calmUntil: 0, waitUntil: 0, home: { x: Math.floor(x), y: Math.floor(y), wait: 0, dir } });
// stellt den Gegner allein in den Garten und Viktor vor seine Nase: Wird er innerhalb von drei Sekunden von ihm festgequatscht?
function quatscht(st, e) {
  const u = st.units[0], ev = [];
  stelle(e, 20.5, 1.5, 0); Object.assign(u, { x: 22, y: 1.5, path: [], intent: null, busy: null, held: null, immuneUntil: 0 });
  for (let t = 0; t < 3000 && !u.held; t += T) ev.push(...tick(st, T, []));
  const r = ev.find(x => x.type === 'talk' && x.enemy === e.i);
  stelle(e, 68.5, 54.5, 0); Object.assign(u, { held: null, immuneUntil: Infinity }); for (let t = 0; t < 4000; t += T) tick(st, T, []); // Gespräch zu Ende, der Nächste
  return r;
}

test('Wellness: 72×56, sechs Schritte, zwei Varianten, drei Fundstücke und ein Gong, die nicht zum Ziel zählen', () => {
  assert.deepEqual([L.map[0].length, L.map.length, L.variants.length], [72, 56, 2]);
  const st = start(); tick(st, T, []);
  assert.deepEqual([st.objective.done, st.objective.total], [0, 6]);
  assert.match(wellness.regie.auftrag(st), /^Bademantel/);
  for (const ch of 'bpzn') assert.ok(!wellness.legend[ch].goal && wellness.legend[ch].say, ch);
  assert.ok(wellness.legend.b.fuse && ['m', 'o', 'a'].every(ch => wellness.legend[ch].ms >= 8000), 'Anwendungen dauern lang');
});

test('Wellness: Wer bei der Anwendung festgequatscht wird, fängt sie von vorn an und behält den Gutschein', () => {
  const st = start(), u = st.units[0], m = neben(st, 'm', { thing: 'gutschein', immuneUntil: Infinity });
  lauf(st, 4000, [{ type: 'interact', unit: 0, obj: m.id }]);
  assert.equal(u.busy?.obj, m.id, 'liegt'); assert.equal(m.count, 0);
  const e = st.enemies.find(x => x.type === 'liegengast'); stelle(e, u.x + 2, u.y, Math.PI); u.immuneUntil = 0;
  const ev = lauf(st, 3000);
  assert.ok(ev.some(x => x.type === 'talk' && x.enemy === e.i) && ev.some(x => x.type === 'interactCancel'), 'gestört');
  assert.deepEqual([u.busy, u.thing, m.count], [null, 'gutschein', 0]);
  stelle(e, 2.5, 1.5, 0); lauf(st, 4000); // Gespräch vorbei, der Liegenwächter ist weg
  const fertig = lauf(st, 9000, [{ type: 'interact', unit: 0, obj: m.id }]).find(x => x.type === 'use');
  assert.deepEqual([u.thing, m.count, fertig?.text], ['stempel1', 1, 'Durchgelegen. Erster Stempel!']);
});

test('Wellness: Stempel gibt es nur der Reihe nach, die volle Karte am Empfang beendet die Mission', () => {
  const st = start(), u = st.units[0];
  obj(st, 's').count = obj(st, 'g').count = 1; // Bademantel an, Gutschein geholt
  const o = neben(st, 'o', { thing: 'gutschein', immuneUntil: Infinity });
  const nein = lauf(st, 500, [{ type: 'interact', unit: 0, obj: o.id }]).find(x => x.type === 'fail');
  assert.deepEqual([nein?.reason, nein?.text], ['needs', 'Dafür brauchst du: Stempelkarte, 1 von 3.']);
  for (const [ch, hat] of [['m', 'stempel1'], ['o', 'stempel2'], ['a', 'stempel3']]) {
    const x = neben(st, ch, { immuneUntil: Infinity }); lauf(st, 10_000, [{ type: 'interact', unit: 0, obj: x.id }]);
    assert.equal(u.thing, hat, ch);
  }
  assert.equal(st.over, false);
  const e = neben(st, 'e', { immuneUntil: Infinity }); lauf(st, 5000, [{ type: 'interact', unit: 0, obj: e.id }]);
  assert.deepEqual([st.result, u.thing], ['success', null]);
});

test('Wellness: Vom Moorbad in die Sauna geht es auch durchs Schwimmbad und durch den Garten, von der Sauna zum Empfang auch durch den Technikgang', () => {
  const rows = L.map, leg = wellness.legend;
  const weg = (von, nach, zu) => { // Breitensuche, zu(x, y) = gesperrt
    const frei = (x, y) => { const c = rows[y]?.[x]; return c != null && !'#WT'.includes(c) && !leg[c] && !zu(x, y); };
    const seen = new Set([von.join()]), q = [von];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && frei(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    return seen.has(nach.join());
  };
  const moor = [4, 21], sauna = [65, 13], empfang = [26, 46];
  const flur = (x, y) => y >= 26 && y <= 28 && x <= 68, bad = (x, y) => (x === 17 || x === 45) && y === 18, technik = (x, y) => x >= 69;
  assert.ok(weg(moor, sauna, flur), 'ohne Flur: durchs Schwimmbad');
  assert.ok(weg(moor, sauna, (x, y) => flur(x, y) || bad(x, y)), 'ohne Flur und Schwimmbad: durch den Garten');
  assert.ok(!weg(moor, sauna, (x, y) => flur(x, y) || bad(x, y) || y < 10), 'mehr Wege gibt es nicht');
  assert.ok(weg(sauna, empfang, flur), 'ohne Flur: durch den Technikgang');
  assert.ok(weg(sauna, empfang, technik), 'ohne Technikgang: durch den Flur');
  assert.ok(!weg(sauna, empfang, (x, y) => flur(x, y) || technik(x, y)), 'mehr Wege gibt es nicht');
});

test('Wellness: Der Gong lockt Jörg aus dem Saunabereich ins Schwimmbad, Maita am Empfang hört ihn nicht', () => {
  const st = start(1), joerg = st.enemies.find(e => e.type === 'joerg'), maita = st.enemies.find(e => e.type === 'maita');
  const b = neben(st, 'b', { immuneUntil: Infinity }); Object.assign(st.units[0], { x: b.x - 0.5, y: b.y + 0.5 }); // der Gong hängt an der Wand, Viktor steht links davon
  assert.ok(joerg.x > 46);
  const ev = lauf(st, 5000, [{ type: 'interact', unit: 0, obj: b.id }]);
  assert.equal(ev.find(x => x.type === 'bang')?.text, 'GONG! AUFGUSS!');
  assert.deepEqual([joerg.state, maita.state], ['distracted', 'patrol']);
  lauf(st, 9000);
  assert.ok(joerg.x < 46, `Jörg steht bei ${joerg.x.toFixed(1)},${joerg.y.toFixed(1)}`);
});

test('Wellness: Im Bademantel übersieht einen das Personal, Liegenwächter und Krämers nicht; Krämers reden hier über das Hotel', () => {
  const st = start(1), typ = t => st.enemies.find(e => e.type === t);
  for (const t of ['kurempfang', 'masseurin', 'bademeister']) assert.ok(quatscht(st, typ(t)), `ohne Bademantel fällt Viktor auf: ${t}`);
  obj(st, 's').count = 1; st.units[0].immuneUntil = Infinity; lauf(st, 6000);
  assert.ok(st.regie.tarn);
  for (const t of ['kurempfang', 'masseurin', 'bademeister']) assert.ok(typ(t).opt.blind && !quatscht(st, typ(t)), `im Bademantel nicht: ${t}`);
  assert.ok(quatscht(st, typ('liegengast')), 'Liegenwächter stört jeder');
  const m = quatscht(st, typ('maita')), j = quatscht(st, typ('joerg'));
  assert.ok(wellness.lines.maita.talk.includes(m?.say), `Maita: ${m?.say}`); assert.ok(wellness.lines.joerg.talk.includes(j?.say), `Jörg: ${j?.say}`);
  assert.ok(st.enemies.every(e => e.opt.talks <= 3500));
});
