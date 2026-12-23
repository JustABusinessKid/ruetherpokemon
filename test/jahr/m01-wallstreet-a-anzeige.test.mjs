// Rüther GO × Wall Street, Agent A: Versteht man die Missionen ohne Vorwissen? Der Testspieler (test/anzeige.mjs) kennt weder Orte noch Reihenfolge
// und tut nur, was die Anzeige sagt. Dazu die Bausteine der Führung (js/jahr/m01-wallstreet/a/fuehrung.js) und die Länge der Texte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick, tileAt } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const MS = monat('m01-wallstreet').a.missions, M = Object.fromEntries(MS.map(m => [m.id, m]));
// Handgriff, den Antippen des Ziels allein nicht abdeckt: zur Tür laufen, dann die Tür antippen
const TU = { 'm01-glocke': (st, z) => {
  const u = st.units[st.regie.wer];
  return z?.tuer != null && !u.busy && !u.held && !u.path.length && Math.hypot(u.x - z.x - 0.5, u.y - z.y - 0.5) < 1.6 ? { type: 'door', unit: u.i, door: z.tuer } : null;
} };
// Teams, wie man sie im Spiel starten kann: das größte und das kleinste; Obergrenzen für Zeit (s) und Erwischtwerden (der Testspieler schleicht nicht)
const LAUF = {
  'm01-dach': [[['christian', 'micha', 'viktor'], ['viktor']], 150, 9], 'm01-fifth': [[['ramona']], 260, 11],
  'm01-meeting': [[['christian', 'micha'], ['christian']], 160, 10], 'm01-wallet': [[['micha', 'christian'], ['micha']], 240, 13],
  'm01-kontrolle': [[['viktor']], 150, 9], 'm01-essen': [[['hildegard', 'ramona'], ['hildegard']], 300, 13],
  'm01-schichtplan': [[['christian', 'micha', 'viktor'], ['christian']], 110, 6], 'm01-glocke': [[['viktor', 'christian', 'micha'], ['viktor']], 200, 15],
};
for (const m of MS) m.layouts.forEach((l, layout) => l.variants.forEach((v, variante) => test(`${m.id} ${l.id}/${v.id}: nur nach der Anzeige bis zum Erfolg`, () => {
  const [teams, zeit, mal] = LAUF[m.id];
  for (const team of teams) for (const seed of [1, 2, 3, 4]) {
    const { st, auftraege } = spieleNachAnzeige(m, { seed, layout, variante, team, tu: TU[m.id] });
    const w = `${team.join('+')} seed ${seed}: ${st.result} nach ${Math.round(st.time / 1000)} s, ${st.caught}× erwischt`;
    assert.equal(st.result, 'success', w);
    assert.ok(st.time <= zeit * 1000 && st.caught <= mal, w);
    assert.equal(st.thrown, 0, 'niemand wird zurückgeworfen');
    assert.ok(st.cost <= 1000, `${st.cost} Sats`);
    for (const a of auftraege) assert.ok(a.length <= 42 && !/undefined|null/.test(a), `Auftrag passt nicht: ${a}`);
  }
})));

test('Briefings: höchstens drei kurze Sätze Geschichte, ein Satz Hinweis; die Regeln kommen einzeln, wenn sie dran sind', () => {
  const saetze = t => t.replace(/„[^“]*“/g, 'x').split(/[.!?](?:\s|$)/).filter(Boolean).length;
  for (const m of MS) {
    assert.ok(saetze(m.intro) <= 3 && m.intro.length <= 200, `${m.id}: ${m.intro.length} Zeichen`);
    assert.ok(saetze(m.hint) === 1 && m.hint.length <= 100, `${m.id}: ${m.hint}`);
    assert.ok(m.tipps.length && new Set(m.tipps.map(t => t.id)).size === m.tipps.length);
    for (const t of m.tipps) assert.ok(t.sagt.length <= 130, `${m.id}/${t.id}: ${t.sagt.length}`);
    assert.equal(m.strikes, undefined);
  }
});

test('Kein Ziel liegt oben in der Ecke unter den Knöpfen, auch gespiegelt nicht', () => {
  for (const m of MS) for (const l of m.layouts) {
    const L = { ...m.legend, ...l.legend }, w = l.map[0].length, zaehlt = new Set(Object.entries(L).filter(([, D]) => D.goal || (D.gives && D.gives !== m.key)).map(([k]) => k));
    l.map.forEach((r, y) => [...r].forEach((c, x) => { if (zaehlt.has(c) && y < 5) assert.ok(x >= 6 && x < w - 6, `${m.id}/${l.id}: ${L[c].name} bei ${x},${y}`); }));
  }
});

test('tragen: Abgenommenes führt zurück zur Quelle; mit dem Schlüssel in allen Händen ist erst die Tür dran', () => {
  const m = M['m01-wallet'], l = m.layouts[0];
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[1].id, mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: () => 0.5 });
  const u = st.units[0], q = st.objs.find(o => o.ch === 'q'), sagt = () => { for (let t = 0; t < 500; t += 50) tick(st, 50); return m.regie.auftrag(st); };
  st.enemies.length = 0;
  assert.equal(sagt(), 'PS3-Karton holen: Sackkarre');
  Object.assign(u, { thing: 'karton', thingFrom: q.id });
  assert.match(sagt(), /^Karton liefern: /);
  u.thing = null;
  assert.equal(sagt(), 'PS3-Karton holen: Sackkarre');
  u.thing = 'zugang';
  assert.equal(sagt(), 'Zugangskarte: verschlossene Tür');
  assert.equal(tileAt(st, st.regie.ziel.x, st.regie.ziel.y) != null && st.doors[st.regie.ziel.tuer].locked, true);
});
