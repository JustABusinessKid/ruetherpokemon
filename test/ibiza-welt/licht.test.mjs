// Ibiza-Welt: Tag und Nacht (js/ibiza/licht.js). Was leuchtet, wie hell es wann ist, und dass sich nichts ruckartig ändert.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tageslicht, lichtFuer, istTag, lichtquellen, AUFGANG, UNTERGANG } from '../../js/ibiza/licht.js';
import { KARTEN } from './hilfe.mjs';

test('Der Tag läuft ohne Sprung: dunkel, Morgenrot, hell, Abendrot, dunkel', () => {
  const flach = l => [...l.sonne, ...l.schatten, ...l.oben, ...l.horizont, l.lampen, l.glut, l.himmel];
  for (let m = 330; m < 1470; m++) { const a = flach(tageslicht(m)), b = flach(tageslicht(m + 1)); a.forEach((v, i) => { assert.ok(v >= 0 && v <= 1, `${m}/${i}: ${v}`); assert.ok(Math.abs(v - b[i]) < 0.06, `${m}/${i}: springt von ${v} auf ${b[i]}`); }); }
  for (const m of [475, 720, 1085]) { const l = tageslicht(m); assert.ok(istTag(l) && !l.lampen && !l.himmel, `${m}: heller Tag, nichts zu zeichnen`); }
  for (const m of [AUFGANG, UNTERGANG]) { const l = tageslicht(m); assert.ok(l.glut === 1 && l.sonne[0] - l.sonne[2] > 0.3 && l.himmel === 1, `${m}: warmes Licht, Himmel zu sehen`); }
  for (const m of [335, 1300, 1460]) { const l = tageslicht(m); assert.ok(l.hell < 0.55 && l.lampen > 0.95 && l.schatten[2] > l.schatten[0], `${m}: blaue Nacht mit Lampen`); }
});
test('Regen macht Farben trüb, Räume bleiben hell und werden abends warm, ohne Strom sind alle Lampen aus', () => {
  const satt = c => Math.max(...c) - Math.min(...c), klar = tageslicht(UNTERGANG), regen = tageslicht(UNTERGANG, { grau: 1 });
  assert.ok(satt(regen.sonne) < satt(klar.sonne) * 0.5 && regen.glut < klar.glut * 0.5, 'im Regen kein Sonnenuntergang');
  const innen = lichtFuer(1400, { draussen: false }), dunkel = lichtFuer(1400, { draussen: false, strom: false });
  assert.ok(innen.sonne[0] > 0.9 && innen.sonne[2] < innen.sonne[0] && innen.drin && !innen.lampen);
  assert.ok(dunkel.sonne[0] < 0.5 && lichtFuer(1400, { strom: false }).lampen === 0, 'Stromausfall');
  assert.ok(istTag(lichtFuer(720, { draussen: false })) && istTag(lichtFuer(1400, { draussen: false, licht: 0 })), 'mittags und ohne Fenster unverändert');
});
test('Was leuchtet: Laternen, Ketten und Becken liegen auf der Karte; das Meer ist kein Becken', () => {
  const M = KARTEN.out.layouts[0].map, w = M[0].length, h = M.length, feld = (x, y) => M[y]?.[x] ?? '#', Q = lichtquellen('out', w, h, feld);
  assert.ok(Q.lampen.length > 100 && Q.koepfe.length > 20 && Q.ketten.length > 5 && Q.becken.size > 200 && Q.meer.size > Q.becken.size, JSON.stringify([Q.lampen.length, Q.koepfe.length, Q.ketten.length, Q.becken.size, Q.meer.size]));
  for (const [x, y] of Q.lampen) assert.ok(x > -1 && y > -1 && x < w + 1 && y < h + 1, `${x},${y}`);
  for (const i of Q.becken) assert.ok(!Q.meer.has(i) && feld(i % w, (i / w) | 0) === 'W');
  assert.equal(lichtquellen('lobby-palace', 10, 10, () => 'W').becken.size, 0, 'drinnen leuchtet nichts Eigenes');
});
