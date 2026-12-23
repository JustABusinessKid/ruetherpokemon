// Bildebenen der gebackenen Karten (js/quest/boden.js) und der billige Farbton der Ibiza-Zustände (js/ibiza/kern.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { stufeFuer, stuecke } from '../js/quest/boden.js';
import { filterFuer, tonFuer } from '../js/ibiza/kern.js';

const bake = { chunk: 512, levels: 4, top: { 0: [101] } }, M = { w: 1500, h: 1100 };
test('Kartenebene: richtige Stufe, genau die Stücke des Ausschnitts, nie außerhalb der Karte', () => {
  assert.deepEqual([4, 1, 0.5, 0.25, 0.01].map(s => stufeFuer(bake, s)), [0, 0, 1, 2, 3]);
  assert.deepEqual(stuecke(bake, 'base', 0, M, { x0: 0, y0: 0, x1: 512, y1: 512 }), [[0, 0]]);
  assert.deepEqual(stuecke(bake, 'base', 0, M, { x0: 500, y0: 600, x1: 520, y1: 700 }), [[0, 1], [1, 1]]);
  assert.equal(stuecke(bake, 'base', 0, M, { x0: -900, y0: -900, x1: 9000, y1: 9000 }, 1).length, 9);
  assert.deepEqual(stuecke(bake, 'top', 0, M, { x0: 0, y0: 0, x1: 1500, y1: 1100 }), [[1, 1]], 'Kronen nur, wo es welche gibt');
});
test('Zustände: was lange anhält, kommt ohne Filter aus; starke kurze Wirkung behält ihn', () => {
  const n = { saett: 1, hell: 1, kontrast: 1, farbton: 0, unscharf: 0 };
  assert.deepEqual([filterFuer(n), tonFuer(n)], ['none', 'none']);
  const hitze = { ...n, saett: 1.15, hell: 1.12, kontrast: 1.05 };
  assert.equal(filterFuer(hitze), 'none'); assert.match(tonFuer(hitze), /linear-gradient/);
  const grau = { ...n, saett: 0.08 };
  assert.match(filterFuer(grau), /saturate\(0\.08\)/); assert.equal(tonFuer(grau), 'none');
});
