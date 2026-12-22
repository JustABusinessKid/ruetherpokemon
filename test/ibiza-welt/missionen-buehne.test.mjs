import test from 'node:test';
import assert from 'node:assert/strict';
import { buehne } from '../../js/ibiza/missionen/buehne.js';
import { INTERIORS } from '../../js/quest/ibiza.js';

const basis = { id: 'iw-probe', variants: [{ id: 'v', name: 'v', desc: '', enemies: [] }] };

test('buehne: echte Karte mit eigenem Start und Objekten, Türen sind zu', () => {
  const L = INTERIORS['la-sal'].layouts[0], [gx, gy] = L.gate;
  const m = buehne('la-sal', { ...basis, start: [gx, gy - 2], setze: { A: [[gx + 3, gy - 2]] }, legend: { A: { name: 'Teller' } } }), map = m.layouts[0].map;
  assert.equal(map.length, L.map.length); assert.ok(map.every(r => r.length === L.map[0].length));
  assert.equal(map[gy - 2].slice(gx, gx + 2), 'PP'); assert.equal(map[gy - 2][gx + 3], 'A');
  assert.equal([...map.join('')].filter(c => c === 'P').length, 4);
  for (const ch of Object.keys(INTERIORS['la-sal'].legend)) assert.ok(!map.join('').includes(ch), `Tür ${ch} ist noch offen`);
  assert.equal(m.bake, INTERIORS['la-sal'].bake);
});

test('buehne: Start in der Wand und Objekte außerhalb werden abgelehnt', () => {
  assert.throws(() => buehne('la-sal', { ...basis, start: [0, 0] }), /Wand/);
  assert.throws(() => buehne('gibtsnicht', { ...basis, start: [0, 0] }), /gibt es nicht/);
  assert.throws(() => buehne('la-sal', { ...basis, start: [23, 26], setze: { A: [[99, 99]] } }), /außerhalb/);
});
