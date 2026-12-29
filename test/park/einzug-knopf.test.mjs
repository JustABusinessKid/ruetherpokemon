// Zwei Ergänzungen des Rahmens für dieses Paket. Ein Knopf im Kopf der Welt (knoepfe) darf seinen Namen rechnen (k => Text), damit er den nächsten Schritt nennt;
// ein Planeintrag darf sein Feld nennen (at: [x, y])
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { F } from './einzug-spiel.mjs';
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
test('Tagesablauf: at nennt genau das Feld am Ort, die Figur steht dort sofort, wenn sie vorher weg war', () => {
  const T = testWelt(); T.view('park', 280, 400); T.vor(1); assert.equal(F(T, 'einzug-rost'), null);
  Object.assign(T.welt.stand.flags, { 'ankunft-schritt': 7 }); T.vor(1); T.vor(1); const p = F(T, 'einzug-rost'); assert.deepEqual([p.karte, p.x, p.y], ['park', 280.5, 390.5]);
});
