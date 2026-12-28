import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createQuest, tick, tileAt } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { KRAEMER_MISSIONS } from '../js/quest/kraemer-missions.js';
import { rngOf } from './anzeige.mjs';

// „Die Prüfung“ (js/quest/kraemer/pruefung.js): was über die allgemeinen Tests in kraemer-missions.test.mjs hinausgeht.
const m = KRAEMER_MISSIONS.find(x => x.id === 'kr-pruefung'), alt = KRAEMER_MISSIONS.find(x => x.id === 'kr-apotheke'), L = m.layouts[0], T = 50;
const start = (vi = 0, seed = 7) => createQuest({ mission: m, setup: { layoutId: L.id, variantId: L.variants[vi].id, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID.christian)], rng: rngOf(seed) });
const obj = (st, ch) => st.objs.find(o => o.ch === ch);
const ruhe = (st, ausser = []) => { for (const e of st.enemies) if (!ausser.includes(e.type)) e.opt = { ...e.opt, blind: true }; };
// Christian neben das Objekt stellen und es benutzen; liefert alle Ereignisse bis zum Ergebnis (use oder fail)
function nutze(st, ch) {
  const o = obj(st, ch), u = st.units[0], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => '.~DP'.includes(tileAt(st, o.x + a, o.y + b)));
  Object.assign(u, { x: o.x + dx + 0.5, y: o.y + dy + 0.5, path: [], intent: null, busy: null, held: null });
  const alle = tick(st, T, [{ type: 'interact', unit: 0, obj: o.id }]);
  for (let t = 0; t < 8000 && !alle.some(e => (e.type === 'use' && e.ch === ch) || e.type === 'fail'); t += T) alle.push(...tick(st, T, []));
  return alle;
}
const grund = ev => ev.find(e => e.type === 'fail')?.reason;

test('Die Prüfung: dieselbe Apotheke wie in Mission 1, aber Start im Hof, mit Labor und Beratungsraum; die alte Karte bleibt, wie sie war', () => {
  assert.deepEqual([L.map[0].length, L.map.length], [alt.layouts[0].map[0].length, alt.layouts[0].map.length]);
  assert.equal(m.theme, alt.theme); assert.equal(m.solo, 'christian');
  const pads = (l, y0, y1) => l.map.slice(y0, y1).join('').split('P').length - 1;
  assert.equal(pads(L, 1, 8), 9, 'Start im Hof'); assert.equal(pads(alt.layouts[0], 46, 51), 9, 'Mission 1 startet auf der Straße');
  for (const name of ['Personalraum', 'Rezeptur', 'Lager', 'Jörgs Büro', 'Kopierer', 'Flur', 'Verkaufsraum', 'Nachtdienst', 'Hof']) assert.ok(m.labels.some(l => l[2] === name) && alt.labels.some(l => l[2] === name), name);
  for (const name of ['Labor', 'Beratung']) assert.ok(m.labels.some(l => l[2] === name) && !alt.labels.some(l => l[2] === name), name);
  assert.notDeepEqual(L.map, alt.layouts[0].map);
});

test('Die Prüfung: sechs Schritte, Ordner, Protokoll und Laufzettel gehen der Reihe nach durch Christians Hände', () => {
  const st = start(), u = st.units[0]; ruhe(st); tick(st, T, []);
  assert.deepEqual([st.objective.done, st.objective.total], [0, 6]);
  assert.equal(grund(nutze(st, 'p')), 'needs', 'ohne Laufzettel nimmt der Prüfer nichts an');
  assert.equal(grund(nutze(st, 'b')), 'needs'); assert.equal(grund(nutze(st, 'k')), 'needs');
  nutze(st, 's'); nutze(st, 'o'); assert.equal(u.thing, 'ordner');
  assert.equal(grund(nutze(st, 'w')), 'hands', 'mit den Ordnern im Arm stellt keiner eine Waage');
  nutze(st, 'b'); assert.equal(u.thing, 'protokoll');
  assert.equal(grund(nutze(st, 'p')), 'needs');
  nutze(st, 'k'); assert.equal(u.thing, null);
  const w = nutze(st, 'w').find(e => e.type === 'use'); assert.equal(u.thing, 'laufzettel'); assert.match(w.text, /geprüft/);
  for (let t = 0; t < 1000; t += T) tick(st, T, []);
  assert.deepEqual([st.objective.done, st.over], [5, false]); assert.match(m.regie.auftrag(st), /Laufzettel abgeben/); assert.equal(st.regie.ziel.ch, 'p');
  nutze(st, 'p'); for (let t = 0; t < 1000 && !st.over; t += T) tick(st, T, []);
  assert.deepEqual([st.result, st.reason, st.caught, st.thrown], ['success', 'goal', 0, 0]);
});

test('Die Prüfung: Fundstücke und Kasse zählen nicht zum Ziel, jeder Gegenstand hat einen Spruch', () => {
  const st = start(); ruhe(st); tick(st, T, []);
  for (const [ch, D] of Object.entries(m.legend)) { assert.ok(D.say && D.done && D.name && D.quiet, ch); assert.ok(!/["']/.test(D.name + D.say + D.done), `${ch}: gerade Anführungszeichen`); }
  const funde = Object.entries(m.legend).filter(([, D]) => !D.goal && !D.gives && !D.needs && !D.fuse && D !== m.legend.s).map(([ch]) => ch);
  assert.deepEqual(funde.sort(), ['r', 'u', 'x']);
  for (const ch of [...funde, 'e']) assert.equal(nutze(st, ch).find(e => e.type === 'use').say, m.legend[ch].say);
  for (let t = 0; t < 1000; t += T) tick(st, T, []);
  assert.deepEqual([st.objective.done, st.objective.total], [0, 6]); assert.match(m.regie.auftrag(st), /Kittel/);
});

test('Die Prüfung: Die Kasse klingelt, Jörg kommt aus seinem Büro und Maita lässt die Schnittchen stehen', () => {
  for (const [vi, typ] of [[0, 'joerg'], [1, 'maita']]) {
    const st = start(vi), u = st.units[0], e = st.enemies.find(x => x.type === typ), k = obj(st, 'e'), weit = () => Math.hypot(e.x - k.x - 0.5, e.y - k.y - 0.5);
    ruhe(st, [typ]); u.immuneUntil = Infinity;
    assert.equal(nutze(st, 'e').find(x => x.type === 'use').fuse, 3000);
    let bang = null; for (let t = 0; t < 4000 && !bang; t += T) bang = tick(st, T, []).find(x => x.type === 'bang');
    assert.equal(bang?.text, 'KA-TSCHING!'); assert.equal(e.state, 'distracted', typ);
    const d0 = weit(); for (let t = 0; t < 7000; t += T) tick(st, T, []);
    assert.ok(weit() < d0 - 6, `${typ} läuft zur Kasse: ${d0.toFixed(1)} → ${weit().toFixed(1)}`);
    assert.ok(obj(st, 'e').cdUntil > st.time, 'die Kasse klingelt nicht pausenlos');
  }
});

test('Die Prüfung: Im Kittel fragt das Personal nicht mehr, Jörg und Maita schon, und sie reden von der Prüfung', () => {
  for (const [vi, kennt] of [[0, 'joerg'], [1, 'maita']]) {
    const st = start(vi), u = st.units[0]; let spruch = null;
    const quatscht = typ => { const e = st.enemies.find(x => x.type === typ); Object.assign(u, { x: e.x + 0.6 * Math.cos(e.dir), y: e.y + 0.6 * Math.sin(e.dir), path: [], intent: null, busy: null, held: null, immuneUntil: 0 }); e.calmUntil = 0; const n = st.caught; for (let t = 0; t < 3000 && st.caught === n; t += T) for (const x of tick(st, T, [])) if (x.type === 'talk') spruch = x; return st.caught > n; };
    assert.ok(quatscht('pta'), 'ohne Kittel fällt er auf'); assert.ok(m.lines.pta.talk.includes(spruch.say)); assert.ok(spruch.ms <= 3500);
    nutze(st, 's'); for (let t = 0; t < 1000; t += T) tick(st, T, []);
    assert.ok(st.regie.tarn, 'verkleidet');
    for (const typ of ['pta', 'kundin', 'bote']) assert.ok(!quatscht(typ), `${typ} beachtet ihn nicht mehr`);
    assert.ok(quatscht(kennt), `${kennt} kennt ihn`); assert.ok(m.lines[kennt].talk.includes(spruch.say), spruch.say); assert.ok(spruch.ms <= 3500);
    assert.equal(st.thrown, 0); assert.equal(st.over, false);
  }
});

test('Die Prüfung: zweiter Weg. Zum Prüfer kommt man am Flur vorbei über Hof, Lieferantengang und Straße, und ohne den Haupteingang durch den Flur', () => {
  const rows = L.map.map(r => r.split('')), leg = m.legend, w = rows[0].length, h = rows.length;
  const erreicht = zu => {
    const frei = (x, y) => { const c = rows[y]?.[x]; return c != null && !'#WT'.includes(c) && !leg[c] && !zu(x, y); };
    const s = [36, 4], seen = new Set([s.join()]), q = [s];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && frei(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    return ch => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (rows[y][x] === ch) return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)); return false; };
  };
  const ohneFlur = erreicht((x, y) => y >= 26 && y <= 28 && x >= 3), ohneEingang = erreicht((x, y) => y === 45 && (x === 35 || x === 36)), ohneTuerenOben = erreicht((x, y) => (x === 15 || x === 32) && y === 13);
  for (const ch of 'skwbpex') assert.ok(ohneFlur(ch), `${leg[ch].name} ohne Flur`);
  assert.ok(!ohneFlur('o'), 'Jörgs Büro hat nur die Tür zum Flur: Dort muss man an ihm vorbei');
  for (const ch of Object.keys(leg)) { assert.ok(ohneEingang(ch), `${leg[ch].name} ohne Haupteingang`); assert.ok(ohneTuerenOben(ch), `${leg[ch].name} ohne die neuen Türen`); }
});

test('Die Prüfung: zwei Varianten mit anderer Aufstellung. Maita kommt nur mit den Schnittchen, Jana und Finn sind immer da, in der Apotheke ist alles in Ordnung', () => {
  const [a, b] = L.variants;
  assert.ok(a.desc && b.desc && a.desc !== b.desc);
  assert.ok(!a.enemies.some(e => e.type === 'maita') && b.enemies.some(e => e.type === 'maita'));
  for (const v of [a, b]) for (const typ of ['joerg', 'jana', 'finn', 'pta', 'kundin', 'bote']) assert.ok(v.enemies.some(e => e.type === typ), `${v.id}: ${typ}`);
  const weg = v => JSON.stringify(v.enemies.find(e => e.type === 'joerg').patrol);
  assert.notEqual(weg(a), weg(b));
  // Vorgabe: keine Mängel, keine Verstöße. Ein paar Wörter, die hier nichts zu suchen haben
  const text = JSON.stringify([m.intro, m.hint, m.texts, m.lines, Object.values(m.legend).map(D => [D.name, D.say, D.done]), L.variants.map(v => v.desc)]);
  for (const wort of ['abgelaufen', 'Mangel', 'Mängel', 'Verstoß', 'Bußgeld', 'Strafe', 'gefälscht', 'Schulden', 'beanstandet']) assert.ok(!text.includes(wort), wort);
  assert.match(m.texts.success, /Ohne Beanstandung/);
});
