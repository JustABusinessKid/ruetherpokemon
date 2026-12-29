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
