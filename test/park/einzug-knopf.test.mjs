// Rahmen: Ein Knopf im Kopf der Welt (knoepfe) darf seinen Namen rechnen (k => Text), damit er den nächsten Schritt nennt
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { REG } from '../../js/park/index.js';

test('Knopf im Kopf: der Name darf eine Funktion sein, fester Text bleibt', () => {
  const T = testWelt(), alt = REG.knoepfe; T.view();
  try {
    REG.knoepfe = [{ id: 'x-rechnet', name: k => `Weiter: ${k.s.flags.x}`, wenn: { flag: 'x' } }, { id: 'x-fest', name: 'Fest' }];
    assert.deepEqual(T.welt.knoepfe().map(x => x.name), ['Fest']);
    T.welt.stand.flags.x = 'Check-in';
    assert.deepEqual(T.welt.knoepfe().map(x => x.name), ['Weiter: Check-in', 'Fest']);
  } finally { REG.knoepfe = alt; }
});
