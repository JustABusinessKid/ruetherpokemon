// Bildebenen der gebackenen Karten (js/quest/boden.js) und der billige Farbton der Ibiza-Zustände (js/ibiza/kern.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stufeFuer, stuecke, kartenEbene } from '../js/quest/boden.js';
import { filterFuer, tonFuer } from '../js/ibiza/kern.js';

const bake = { chunk: 512, levels: 4, top: { 0: [101] } }, M = { w: 1500, h: 1100 };
test('Kartenebene: richtige Stufe, genau die Stücke des Ausschnitts, nie außerhalb der Karte', () => {
  assert.deepEqual([4, 1, 0.5, 0.25, 0.01].map(s => stufeFuer(bake, s)), [0, 0, 1, 2, 3]);
  assert.deepEqual(stuecke(bake, 'base', 0, M, { x0: 0, y0: 0, x1: 512, y1: 512 }), [[0, 0]]);
  assert.deepEqual(stuecke(bake, 'base', 0, M, { x0: 500, y0: 600, x1: 520, y1: 700 }), [[0, 1], [1, 1]]);
  assert.equal(stuecke(bake, 'base', 0, M, { x0: -900, y0: -900, x1: 9000, y1: 9000 }, 1).length, 9);
  assert.deepEqual(stuecke(bake, 'top', 0, M, { x0: 0, y0: 0, x1: 1500, y1: 1100 }), [[1, 1]], 'Kronen nur, wo es welche gibt');
});
// „Teile laden beim Zoomen nicht“: Ein Ladefehler ist nie endgültig, und die alte Stufe bleibt liegen, bis die neue vollständig da ist
test('Kartenebene: lädt nach Fehlern neu, räumt die alte Stufe erst weg, wenn die neue liegt; ohne Wasser ist die Ebene obj leer', async () => {
  const alt = { Image: globalThis.Image, window: globalThis.window }; let netz = false; const liegt = new Set();
  globalThis.window = { devicePixelRatio: 1 };
  globalThis.Image = class { constructor() { this.style = {}; this.naturalWidth = this.naturalHeight = 512; } async decode() { if (!netz && this.src.includes('obj-0-')) throw new Error('Netz weg'); } remove() { liegt.delete(this); } };
  try {
    const E = kartenEbene({ style: {}, classList: { toggle() {} }, append: i => liegt.add(i) }, 'obj'), B = { dir: 'x', v: 't', chunk: 512, levels: 2, obj: { 0: [0], 1: [0] } }, da = () => [...liegt].map(i => i.src).join(), W = ms => new Promise(r => setTimeout(r, ms));
    const zeige = zoom => E.zeige(B, { w: 512, h: 512 }, { tx: 0, ty: 0, zoom, dpr: 1, x0: 0, y0: 0, x1: 512, y1: 512 });
    zeige(0.5); await W(5); assert.equal(da(), 'x/obj-1-0-0.webp?v=t');
    zeige(1); await W(50); zeige(1); assert.equal(da(), 'x/obj-1-0-0.webp?v=t', 'das feine Stück fehlt noch: das grobe bleibt'); assert.equal(E.stand().warten, 1);
    netz = true; for (let i = 0; i < 40 && E.stand().warten; i++) await W(50);
    zeige(1); assert.equal(da(), 'x/obj-0-0-0.webp?v=t', 'der Neuversuch kommt von selbst'); E.weg(); assert.equal(liegt.size, 0);
  } finally { Object.assign(globalThis, alt); }
});
test('Gebackene Kartenstücke kommen in keine Zeichenfläche (Firefox auf Android zerlegt sie dort)', () => {
  for (const f of ['quest/draw.js', 'quest/view.js', 'ibiza/ui.js']) assert.ok(!/(base|top|obj)-\$?\{?\w*\}?-?.*\.webp/.test(readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8')), f);
});
test('Zustände: was lange anhält, kommt ohne Filter aus; starke kurze Wirkung behält ihn', () => {
  const n = { saett: 1, hell: 1, kontrast: 1, farbton: 0, unscharf: 0 };
  assert.deepEqual([filterFuer(n), tonFuer(n)], ['none', 'none']);
  const hitze = { ...n, saett: 1.15, hell: 1.12, kontrast: 1.05 };
  assert.equal(filterFuer(hitze), 'none'); assert.match(tonFuer(hitze), /linear-gradient/);
  const grau = { ...n, saett: 0.08 };
  assert.match(filterFuer(grau), /saturate\(0\.08\)/); assert.equal(tonFuer(grau), 'none');
});
