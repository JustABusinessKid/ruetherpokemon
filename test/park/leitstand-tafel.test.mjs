// Rahmen: eigene Oberfläche eines Pakets (js/ibiza/welt.js tafel, js/ibiza/ui.js RENDER.tafel): tun: { tafel: { male, tipp } }
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';

const offen = () => { const l = [], T = testWelt({ ui: () => new Proxy({ blatt: b => l.push(b), gedrueckt: () => l.finger }, { get: (t, k) => t[k] ?? (() => {}) }) }); T.view(); T.welt.stelle({ zeit: '10:00' }); return { T, l }; };
const probe = { male: (k, zu) => ({ titel: `Seite ${zu.nr ?? 1}`, html: `<button data-a="tafel" data-id="weiter">${k.l.zeit}</button>` }),
  tipp: (k, zu, id) => { if (id === 'weiter') zu.nr = (zu.nr ?? 1) + 1; if (id === 'zu') return false; if (id === 'geh') { k.meld.push({ art: 'text', text: 'Weg da.' }); k.s.flags['leitstand-probe'] = 1; } } };

test('Tafel: tun öffnet sie, ein Tipp ändert ihren Zustand und zeichnet neu, false macht sie zu, Wirkungen laufen', () => {
  const { T, l } = offen(); T.welt.tun({ tafel: probe });
  assert.equal(T.welt.blatt.art, 'tafel'); assert.equal(l.at(-1).titel, 'Seite 1'); assert.match(l.at(-1).html, /10:00/);
  T.welt.tafel('weiter'); assert.equal(l.at(-1).titel, 'Seite 2');
  T.welt.tafel('geh'); assert.equal(T.e.save.flags['leitstand-probe'], 1); assert.ok(T.e.gesagt.includes('Weg da.')); assert.equal(l.at(-1).titel, 'Seite 2', 'sie bleibt auf ihrer Seite');
  T.welt.tafel('zu'); assert.equal(T.welt.blatt, null); assert.equal(T.welt.tafel('weiter'), undefined, 'zu ist zu');
});
test('Tafel: jede Urlaubsminute neu, außer ein Finger liegt auf einem Knopf', () => {
  const { T, l } = offen(); T.welt.tun({ tafel: probe }); T.welt.tafel('weiter');
  T.vor(2); assert.match(l.at(-1).html, /10:02/); assert.equal(l.at(-1).titel, 'Seite 2', 'die Seite bleibt'); const n = l.length;
  l.finger = true; T.vor(1); assert.equal(l.length, n); l.finger = false; T.vor(1); assert.match(l.at(-1).html, /10:04/);
});
test('Kopfknöpfe der Pakete: Nach einem Blatt sind sie sofort wieder da, auch wenn sich sonst nichts geändert hat', async () => {
  const dom = () => { const p = new Proxy(function () {}, { get: (t, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => '' : key in t && !(key in Function.prototype) ? t[key] : p), set: (t, key, v) => { t[key] = v; return true; }, apply: () => p, construct: () => p }); return p; };
  const alt = Object.fromEntries(['document', 'window', 'ResizeObserver', 'Image'].map(n => [n, globalThis[n]])), made = [], doc = dom(); doc.createElement = () => { const d = dom(); made.push(d); return d; };
  Object.assign(globalThis, { document: doc, window: dom(), ResizeObserver: dom(), Image: dom() });
  try {
    const { createUi } = await import('../../js/ibiza/ui.js'), { T } = offen(), h = { ...T.welt.hud(), leute: [] }; let knoepfe = [];
    const ui = createUi(dom(), { knoepfe: () => knoepfe }); ui.hud(h); assert.equal(made[0].h, ''); // dataset.h der Knopfleiste: in dieser Attrappe ist jedes Kind das eine Objekt
    knoepfe = [{ id: 'leitstand-offen', name: 'Leitstand' }]; ui.hud(h); assert.match(made[0].h, /data-k="leitstand-offen">Leitstand</);
  } finally { for (const [n, v] of Object.entries(alt)) if (v === undefined) delete globalThis[n]; else globalThis[n] = v; }
});
