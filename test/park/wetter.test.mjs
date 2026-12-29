// Park-Welt: Februarwetter (js/park/wetter.js), Gewitter (js/park/gewitter.js) und was die Simulation davon hört.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as PARK from '../../js/park/index.js';
import * as U from '../../js/ibiza/uhr.js';
import * as G from '../../js/ibiza/chaos/gewitter.js';
import { kommentar } from '../../js/ibiza/chaos/gewitter-welt.js';
import { TAG0, TAG1 } from '../../js/ibiza/kern.js';
import { park } from '../../js/park/simwelt.js';
import { wetter, tagesart, schauer, schneefall, frostmorgen, gewitterZeiten } from '../../js/park/wetter.js';
import { bei } from '../../js/park/gewitter.js';

const FEB = U.uhr(Date.UTC(2027, 1, 1)).tag, TAGE = Array.from({ length: 12 * 28 }, (_, i) => FEB + i), um = (tag, min) => wetter(0, { tag, min }), erster = art => TAGE.find(t => tagesart(t) === art);
const frei = f => { U.setWetter(null); try { return f(); } finally { U.setWetter('schoen'); } };

test('Jede Woche: ein Gewittertag, drei schöne, dazu Regen und Schnee; die Reihenfolge wechselt', () => {
  const folgen = new Set();
  for (let w = Math.ceil(FEB / 7); w < Math.ceil(FEB / 7) + 40; w++) { const l = Array.from({ length: 7 }, (_, i) => tagesart(w * 7 + i)), n = a => l.filter(x => x === a).length; assert.deepEqual([n('gewitter'), n('sonne'), n('regen') + n('schnee')], [1, 3, 3]); assert.ok(n('regen') && n('schnee')); folgen.add(l.join()); }
  assert.ok(folgen.size > 30);
});

test('Nichts springt: Schnee, Nebel, Wolken und Regen ändern sich über zwölf Wochen in jeder Minute nur wenig, auch über die Nacht hinweg; Schnee und Regen nie zugleich, nie Hochwasser', () => frei(() => {
  let alt = null; const gesehen = { regen: 0, schnee: 0, nebel: 0, sonne: 0 };
  for (const tag of TAGE.slice(0, 84)) for (let m = TAG0; m < TAG1; m++) {
    const w = um(tag, m), q = [w.rain, w.dark, w.mehr.faellt, w.mehr.decke, w.mehr.nebel];
    for (const v of q) assert.ok(v >= 0 && v <= 1, `Tag ${tag}, ${m}`); assert.equal(w.level, 0); assert.ok(!(w.rain > 0.1 && w.mehr.faellt > 0.1));
    if (alt) q.forEach((v, i) => assert.ok(Math.abs(v - alt[i]) < (i ? 0.13 : 0.3), `Tag ${tag} (${tagesart(tag)}), Minute ${m}: ${['Regen', 'Wolken', 'Schneefall', 'Schneedecke', 'Nebel'][i]} ${alt[i].toFixed(2)} → ${v.toFixed(2)}`));
    alt = q; gesehen.regen += w.rain > 0.3; gesehen.schnee += w.mehr.schnee; gesehen.nebel += w.mehr.frost; gesehen.sonne += w.dark < 0.1;
  }
  assert.ok(Object.values(gesehen).every(n => n > 500), JSON.stringify(gesehen));
}));

test('Schnee bleibt liegen: am Abend alles weiß, am nächsten Morgen noch da, bis zum Nachmittag geschmolzen', () => frei(() => {
  let n = 0;
  for (const tag of TAGE) { const F = schneefall(tag); if (!F) continue; n++; assert.ok(F.von >= 350 && F.von + F.dauer < 1200); assert.equal(um(tag, 1300).mehr.decke, 1); assert.equal(um(tag + 1, TAG0).mehr.decke, 1); if (tagesart(tag + 1) === 'sonne') { assert.ok(um(tag + 1, 800).mehr.decke > 0.3 && um(tag + 1, 1000).mehr.decke === 0); assert.ok(frostmorgen(tag + 1)); assert.equal(um(tag + 1, 400).mehr.nebel, 1); assert.equal(um(tag + 1, 700).mehr.nebel, 0); } }
  assert.ok(n > 40); const r = erster('regen'); assert.ok(schauer(r).length >= 1 && schauer(r).every((s, i, l) => s.bis > s.von && (!i || s.von > l[i - 1].bis)));
}));

test('Lage der Welt: Schneefall ist schön genug, um draußen zu bleiben, und hat einen Namen; von Hand gestelltes Wetter gilt für Bild, Leute und Simulation', () => {
  const T = testWelt({ wetter: null });
  for (const [name, soll] of [['schnee', { schoen: true, schnee: true, regen: false, name: 'Schneefall' }], ['frost', { schoen: true, frost: true, schnee: false, name: 'Frostnebel' }], ['gewitter', { gewitter: true, regen: true, schoen: false }], ['regen', { regen: true, gewitter: false }], ['schoen', { schoen: true, klar: true }]]) {
    U.setWetter(name); try { const w = U.lage(T.e?.t ?? 0, 0).wetter; for (const [k, v] of Object.entries(soll)) assert.equal(w[k], v, `${name}: ${k}`); } finally { U.setWetter('schoen'); }
  }
  frei(() => { const t = U.tagBeginn(erster('schnee')) + (schneefall(erster('schnee')).von + 120 - TAG0) * 5000, w = U.lage(t, t).wetter; assert.ok(w.schnee && w.faellt > 0.5 && w.key.includes('s')); assert.equal(U.wetter(t).schnee, true); });
});

test('Die Simulation hört Schnee, Gewitter und wie weit es weg ist: Bevor es das erste Mal blitzt, sind es unter 20 Kilometer', () => {
  const T = testWelt({ wetter: 'schoen' }), P = () => park(T.welt.kontext()).lies('wetter'), sieht = x => { const k = T.welt.kontext(); return park({ ...k, l: { ...k.l, wetter: x } }).lies('wetter'); };
  assert.deepEqual([P().sorte, P().gewitterKm], ['sonne', null]); assert.equal(sieht({ schnee: true }).sorte, 'schnee'); assert.deepEqual([sieht({ regen: true, gewitter: true, gewitterKm: 1 }).sorte, sieht({ gewitterKm: 14 }).gewitterKm], ['gewitter', 14]);
  frei(() => { const tag = erster('gewitter'), von = gewitterZeiten(tag)[0].von, B = G.blitze(G.imPlan(tag, von + 40)), kurz = von + B[0].t / 5000; assert.ok(um(tag, von - 1).mehr.gewitterKm == null); assert.ok(um(tag, kurz).mehr.gewitterKm < 26); const laut = B.find(b => b.art !== 'leuchten').t / 5000; assert.ok(um(tag, von + laut).mehr.gewitterKm < 10); assert.equal(um(tag, von + 50).mehr.gewitterKm, 1); assert.equal(um(tag, von + 142).mehr.gewitterKm, null); });
});

test('Gewitter in fünf Akten: an jedem Gewittertag, 24 Einschläge an den acht Gegenden; alles hat einen Blitzableiter (keine Brandflecken), nichts liegt neben der Karte', () => frei(() => {
  for (const tag of TAGE.filter(t => tagesart(t) === 'gewitter').slice(0, 20)) {
    const [{ von }] = gewitterZeiten(tag); assert.ok(von >= 780 && von <= 1140); assert.deepEqual([5, 25, 50, 75, 90].map(m => G.imPlan(tag, von + m).akt), G.AKTE);
    assert.equal(um(tag, von + 10).phase, 'build'); assert.ok(um(tag, von + 50).rain === 1 && um(tag, von + 50).storm === 1); assert.equal(G.imPlan(tag + 1, 700), null);
    const E = G.einschlaege(G.imPlan(tag, von + 40)); assert.equal(E.length, 24); assert.equal(new Set(E.map(b => b.ziel.id)).size, 24); assert.ok(E.every(b => ['dach', 'meer'].includes(b.ziel.art) && b.ziel.at.every(v => v > 0 && v < 560)));
  }
  assert.equal(G.kanteY(G.imPlan(erster('gewitter'), gewitterZeiten(erster('gewitter'))[0].von)), 570, 'die Wolke kommt vom unteren Kartenrand');
}));

test('Wer irgendwo im Park steht, sieht Bolzen einschlagen: im Mittel vier bis vierzehn je Gewitter, im Bild, für zwei Spieler am selben Ort dieselben', () => frei(() => {
  const orte = [[254, 325], [186, 215], [354, 178], [396, 250], [280, 396], [213, 130], [320, 178], [175, 110]], n = {};
  const tage = TAGE.filter(t => tagesart(t) === 'gewitter').slice(0, 12);
  for (const tag of tage) { const g = G.imPlan(tag, gewitterZeiten(tag)[0].von + 40); for (const b of G.blitze(g)) for (const [x, y] of orte) { const v = { x0: x - 6.5, x1: x + 6.5, y0: y - 12, y1: y + 12 }, q = bei(b, v, 'park', g.saat); assert.deepEqual(q, bei(b, v, 'park', g.saat)); if (q) { n[x] = (n[x] || 0) + 1; assert.ok(q.at[0] > v.x0 && q.at[0] < v.x1 && q.at[1] - q.hoch > v.y0 + 2.5 && q.at[1] < v.y1); } assert.equal(bei(b, v, 'park-kassen', g.saat), null); } }
  for (const [x] of orte) assert.ok(n[x] / tage.length >= 2.5 && n[x] / tage.length <= 14, `${x}: ${(n[x] / tage.length).toFixed(1)}`); const alle = Object.values(n).reduce((a, b) => a + b, 0) / tage.length / orte.length; assert.ok(alle > 4, alle.toFixed(1));
}));

test('Höchstens drei helle Wechsel je Sekunde, mit prefers-reduced-motion nur ein weiches Aufhellen', () => frei(() => {
  for (const tag of TAGE.filter(t => tagesart(t) === 'gewitter').slice(0, 6)) {
    const g = G.imPlan(tag, gewitterZeiten(tag)[0].von + 40), B = G.blitze(g), ende = g.von.danach;
    for (const sanft of [false, true]) { const l = []; let i = 0; for (let t = 0; t < ende; t += 20) { while (i < B.length - 1 && B[i + 1].t - G.LEIT <= t) i++; l.push(Math.max(...[B[i], B[i - 1]].filter(Boolean).map(b => G.helligkeit(b, t - b.t, sanft)))); }
      for (let a = 0; a + 50 < l.length; a += 10) assert.ok(G.spruenge(l.slice(a, a + 50)) <= (sanft ? 0 : 3), `Tag ${tag}, ${a * 20} ms`); }
  }
}));

test('Die Rüthers kommentieren das Gewitter mit eigenen Sätzen, jeder Satz einmal', () => {
  const T = testWelt({ wetter: 'schoen' }), k = { ...T.welt.kontext(), l: { ...T.welt.lage, fest: false }, alle: ['viktor', 'christian', 'hildegard', 'micha', 'ramona'], rng: () => 0.5 }, rufe = PARK.WELT.gewitter.rufe;
  for (const p of k.alle) for (const a of ['nah', 'mittel', 'innen', 'dunkel']) for (const t of rufe[p][a]) { assert.ok(t.length < 80, t); assert.doesNotMatch(t, /Hotel|Strand|Insel|Pool|Palme/, t); }
  const s = kommentar(k, 'nah', false); assert.ok(rufe[s.wer].nah.includes(s.text));
});
