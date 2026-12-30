// Parkplan: Namen, Maße, Wege sieht jeder, auch ohne Generalschlüssel; Aufschriften liegen nie aufeinander, herangeholt stehen mehr da
import test from 'node:test';
import assert from 'node:assert/strict';
import { welt } from './nacht-hilfe.mjs';

test('Plan: Namen, Maße und Wege als Ebenen, für jeden; keine Aufschrift über einer anderen, „Näher heran“ zeigt mehr', async () => {
  globalThis.document ??= { getElementById: () => null, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [] }; const { maleTexte } = await import('../../js/ibiza/ui.js');
  const T = welt({ zeit: '11:00' }); delete T.S().tasche.generalschluessel; T.welt.plan(); const E = T.welt.blatt.ebenen.filter(e => e.id.startsWith('leitstand-')); assert.deepEqual(E.map(e => e.name), ['Namen', 'Maße', 'Wege']);
  const male = (id, W, nah) => { const l = []; maleTexte({ measureText: t => ({ width: t.length * 11 }), strokeText() {}, fillText: (t, x, y) => l.push([t, x, y]) }, E, new Set([id]), W / T.welt.blatt.b, nah, W); return l; };
  for (const e of E) { const weit = male(e.id, 640, false), nah = male(e.id, 1600, true); assert.ok(nah.length > weit.length && weit.length >= 4, `${e.name}: ${weit.length}, ${nah.length}`);
    for (const l of [weit, nah]) l.forEach(([t, x, y], i) => { const w = t.length * 5.5; assert.ok(x >= w && !/undefined|NaN/.test(t), t); for (const [u, a, b] of l.slice(i + 1)) assert.ok(Math.abs(a - x) >= w + u.length * 5.5 || Math.abs(b - y) >= 20, `${t} über ${u}`); }); }
  const hat = (id, t) => assert.ok(E.find(e => e.id === id).texte.some(q => q[2] === t), t); hat('leitstand-namen', 'Hafenstadt'); hat('leitstand-masse', '9,5 m breit'); hat('leitstand-masse', '5,2 Hektar'); hat('leitstand-masse', '45 m hoch, 722 m lang'); hat('leitstand-wege', 'Dampfgasse');
});
