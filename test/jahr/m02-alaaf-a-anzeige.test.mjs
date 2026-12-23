// Alaaf & Ahoi, Agent A: Versteht man die Missionen ohne Vorwissen? Der Testspieler (test/anzeige.mjs) kennt weder Orte noch Reihenfolge
// und tut nur, was die Anzeige sagt. Dazu die Teller-Führung und die Länge der Texte.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { readFileSync } from 'node:fs';
import { treffer } from '../../js/quest/tippen.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const MS = monat('m02-alaaf').a.missions, M = Object.fromEntries(MS.map(m => [m.id, m]));
// Handgriff, den Antippen des Ziels allein nicht abdeckt: zur Tür laufen, dann die Tür antippen
const tuerAuf = (st, z) => {
  const u = st.units[st.regie.wer];
  return z?.tuer != null && !u.busy && !u.held && !u.path.length && Math.hypot(u.x - z.x - 0.5, u.y - z.y - 0.5) < 1.6 ? { type: 'door', unit: u.i, door: z.tuer } : null;
};
const TU = { 'm02-zoch': tuerAuf, 'm02-kurkonzert': tuerAuf };
// Teams, wie man sie im Spiel starten kann: das größte und das kleinste; Obergrenzen für Zeit (s) und Erwischtwerden (der Testspieler schleicht nicht
// und wartet auch nicht, bis die Rubberts nachbestellen). Steht einer aus dem Team auf der Karte, gibt es die Variante für dieses Team nicht.
const LAUF = {
  'm02-koelsch': [[['christian']], 240, 12], 'm02-kamelle': [[['micha']], 200, 8],
  'm02-zoch': [[['hildegard', 'micha', 'ramona'], ['viktor', 'micha'], ['hildegard']], 150, 10], 'm02-nubbel': [[['christian', 'micha', 'viktor'], ['micha']], 200, 13],
  'm02-tisch': [[['christian', 'micha', 'viktor'], ['ramona']], 190, 11], 'm02-strandkorb': [[['hildegard']], 130, 6],
  'm02-fischbroetchen': [[['viktor']], 285, 12], 'm02-kurkonzert': [[['christian', 'micha']], 200, 10], 'm02-abschied': [[['christian', 'micha', 'viktor', 'ramona'], ['micha']], 280, 11],
};
for (const m of MS) m.layouts.forEach((l, layout) => l.variants.forEach((v, variante) => test(`${m.id} ${l.id}/${v.id}: nur nach der Anzeige bis zum Erfolg`, () => {
  const [teams, zeit, mal] = LAUF[m.id];
  for (const team of teams.filter(t => !v.enemies.some(e => t.includes(e.type)))) for (const seed of [1, 2, 3, 4]) {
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
    const L = { ...m.legend, ...l.legend }, w = l.map[0].length, zaehlt = new Set(Object.entries(L).filter(([, D]) => D.goal || D.ablage || (D.gives && D.gives !== m.key)).map(([k]) => k));
    l.map.forEach((r, y) => [...r].forEach((c, x) => { if (zaehlt.has(c) && y < 5) assert.ok(x >= 6 && x < w - 6, `${m.id}/${l.id}: ${L[c].name} bei ${x},${y}`); }));
  }
});

test('Teller: Volle Kübel und satte Möwen zeigt die Führung nicht mehr; ist der Tisch leer, führt sie nur noch zur Ablage', () => {
  const m = M['m02-tisch'], l = m.layouts[1];
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[0].id, mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: () => 0.5 });
  const u = st.units[0], sagt = () => { for (let t = 0; t < 500; t += 50) tick(st, 50); return m.regie.auftrag(st); };
  st.enemies.length = 0;
  assert.equal(sagt(), 'Teller holen, wenn die Rubberts bestellen');
  Object.assign(u, { thing: 'teller' });
  for (const o of st.objs) if (o.ch === 'b') o.count = 2; else if (o.ch === 'e') o.count = 3;
  assert.equal(sagt(), 'Teller loswerden: Möwe');
  u.thing = null; st.teller.left = 0;
  assert.equal(sagt(), 'Geschafft!');
});

test('Tippen: Das gezeigte Ziel geht vor die Gesichter, die davor stehen (js/quest/view.js, pick)', () => {
  const f = 40, gesicht = { art: 'unit', ref: 'viktor', x: 100, y: 98, vor: 8 }, ziel = vor => ({ art: 'obj', ref: 'tisch', x: 104, y: 110, vor });
  assert.equal(treffer([gesicht, ziel(0)], 104, 101, f).ref, 'viktor', 'vorher: der Tipp auf den Tisch wählt Viktor');
  assert.equal(treffer([gesicht, ziel(14)], 104, 101, f).ref, 'tisch');
  const view = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8');
  assert.match(view, /st\.legend\[o\.ch\]\?\.enter \|\| zeigt\(o\) \? 14 : 0/);
  assert.match(view, /if \(imWeg\(u\)\) continue;/, 'Ladefläche: wer darauf steht, fängt den Tipp nicht ab');
});
