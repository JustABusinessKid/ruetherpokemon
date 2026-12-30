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

test('Plan: Baufelder für neue Attraktionen, alle fünf Jahre eines: nur Wald, kein Weg, keine Bahn, kein Ort darauf; nur mit Generalschlüssel', async () => {
  const { BAUFELDER } = await import('../../js/park/leitstand/plan.js'), { PARK } = await import('../../js/park/daten.gen.js'), { ZUSATZ_ORTE } = await import('../../js/park/orte/index.js'), karte = (await import('../../js/park/karten/park.gen.js')).default.layouts[0].map;
  const T = welt({ zeit: '11:00' }), E = () => { T.welt.plan(); return T.welt.blatt.ebenen.find(e => e.id === 'leitstand-baufelder'); };
  delete T.S().tasche.generalschluessel; assert.equal(E(), undefined); T.S().tasche.generalschluessel = 1; const B = E(); assert.equal(B.linien.length, BAUFELDER.length); assert.deepEqual(B.texte.filter(t => !t[3]).map(t => t[2]), ['Baufeld 2032', 'Baufeld 2037', 'Baufeld 2042', 'Baufeld 2047']);
  const strecken = [...PARK.bahnen, ...PARK.wasserfahrten, ...PARK.wege].map(b => [b.name, b.linie.map(p => [p[0] / PARK.karte.feld, p[1] / PARK.karte.feld])]), orte = Object.entries(ZUSATZ_ORTE).filter(([id, o]) => /^park\.[a-z0-9-]+$/.test(id) && o.rect && o.kind !== 'zone');
  for (const [x, y, b, t] of BAUFELDER) {
    for (let j = y; j < y + t; j++) assert.match([...karte[j]].slice(x, x + b).join(''), /^T+$/, `${x}/${j}`);
    const drin = (u, v) => u >= x && u <= x + b && v >= y && v <= y + t;
    for (const [name, l] of strecken) for (let i = 1; i < l.length; i++) for (let q = 0; q <= 40; q++) assert.ok(!drin(l[i - 1][0] + (l[i][0] - l[i - 1][0]) * q / 40, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * q / 40), `${name} über ${x}/${y}`);
    for (const [id, o] of orte) assert.ok(o.rect[2] < x || o.rect[0] >= x + b || o.rect[3] < y || o.rect[1] >= y + t, `${id} auf ${x}/${y}`);
  }
});
