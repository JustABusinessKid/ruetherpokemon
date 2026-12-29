// Rahmen: look.teile = zusätzliche Kleidungsstücke einer gezeichneten Figur (js/ibiza/figuren.js), gebraucht vom Paket belegschaft (Kleidung je Welt, Detailbuch G3).
import test from 'node:test';
import assert from 'node:assert/strict';
import './hilfe.mjs';
import * as F from '../../js/ibiza/figuren.js';

const malen = (look, als, haltung = 'steht') => {
  const l = [], g = { set fillStyle(c) { this.c = c; }, fillRect(...a) { l.push([this.c, ...a]); }, save() {}, restore() {}, translate() {}, rotate() {} };
  F.male(g, { def: { look }, seed: 1 }, { haltung, dx: 1, e: als ? { als } : {} }, 100, 100, 0, { img: () => null }, 1);
  return l;
};
test('look.teile: Schürze und Mütze liegen über Körper und Kopf, auch aus als, im Sitzen tiefer und im Wasser gar nicht', () => {
  const look = { hemd: '#111111' }, teile = [['#ABCDEF', -2, -7, 4, 3]], von = l => l.filter(r => r[0] === '#ABCDEF');
  assert.equal(von(malen(look)).length, 0);
  const l = malen({ ...look, teile }); assert.deepEqual(l.at(-1), ['#ABCDEF', 96, 86, 8, 6], 'zuletzt gemalt, zwei Pixel je Rasterpunkt');
  assert.deepEqual(von(malen(look, { teile })), [['#ABCDEF', 96, 86, 8, 6]]);
  assert.deepEqual(von(malen({ ...look, teile }, null, 'sitzt')), [['#ABCDEF', 96, 92, 8, 6]]);
  assert.equal(von(malen({ ...look, teile }, null, 'schwimmt')).length, 0);
  assert.equal(malen(look).length + 1, l.length, 'ohne teile malt die Figur wie bisher');
});
