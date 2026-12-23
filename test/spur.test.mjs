import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tritte, spurAn, spurSchalten } from '../js/quest/spur.js';

test('Spur: Tritte links und rechts im Wechsel, gleicher Abstand, liegen fest am Boden, wenn der Anfang näher rückt', () => {
  const lang = tritte([[0, 0], [10, 0], [10, 8]]), kurz = tritte([[4, 0], [10, 0], [10, 8]]);
  assert.ok(lang.length > 20 && lang.every((t, i) => t.links === (i % 2 === 0)));
  for (let i = 0; i < 8; i++) assert.ok(Math.hypot(lang[i].x - kurz[i].x, lang[i].y - kurz[i].y) < 0.35, `Tritt ${i} wandert`);
  assert.ok(Math.abs(lang[0].w - Math.PI / 2) < 0.2, 'zeigt zum Ziel');
});
test('Spur: an und aus', () => { const a = spurAn(); assert.equal(spurSchalten(), !a); assert.equal(spurAn(), !a); spurSchalten(); assert.equal(spurAn(), a); });
