// Blatt „Mehr“ im Park: Oberfläche ausblenden, Bildstufe, Bildschirmfoto (js/park/ansicht.js). Wie es aussieht, zeigt nur der Browser
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { weltDef } from '../../js/ibiza/kern.js';
import { mehr, dichte, mobil, setMobil, fotografiere } from '../../js/park/ansicht.js';
import { sanft } from '../../js/park/bild/leben.js';

test('Mehr: drei Knöpfe, nur in der Park-Welt; die Bildstufe schaltet Auflösung und Bewegung und bleibt am Gerät', () => {
  testWelt({}); assert.equal(weltDef().mehr, mehr); assert.deepEqual(mehr().map(q => q.name), ['Oberfläche ausblenden', 'Bildstufe: Hoch', 'Bildschirmfoto']);
  const l = {}, alt = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'); Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => l[k] ?? null, setItem: (k, v) => { l[k] = v; } } });
  try {
    assert.equal(dichte(), 2); assert.equal(sanft(), false); let neu = 0; mehr()[1].tu(null, { mehr: () => neu++ });
    assert.ok(mobil()); assert.equal(dichte(), 1); assert.equal(sanft(), true); assert.equal(l.bildstufe, 'mobil'); assert.equal(neu, 1, 'das Blatt zeigt den neuen Stand'); assert.equal(mehr()[1].name, 'Bildstufe: Mobil');
    mehr()[1].tu(null, { mehr() {} }); assert.equal(dichte(), 2); assert.equal(l.bildstufe, 'hoch');
  } finally { setMobil(false); if (alt) Object.defineProperty(globalThis, 'localStorage', alt); else delete globalThis.localStorage; }
});
test('Bildschirmfoto: alle Flächen der Welt in ihrer Reihenfolge, mit Deckkraft und Mischung; Verstecktes und was außerhalb liegt, bleibt weg', () => {
  const malt = [], stil = new Map(), alt = { document: globalThis.document, getComputedStyle: globalThis.getComputedStyle };
  const el = (tagName, r, s = {}, children = []) => { const e = { tagName, children, width: 10, height: 10, getBoundingClientRect: () => ({ left: r[0], top: r[1], width: r[2], height: r[3] }) }; stil.set(e, { display: 'block', visibility: 'visible', opacity: '1', mixBlendMode: 'normal', imageRendering: 'pixelated', filter: 'none', backgroundColor: 'rgba(0, 0, 0, 0)', ...s }); return e; };
  const karte = el('IMG', [-50, 0, 400, 400]), figuren = el('CANVAS', [10, 20, 100, 200]), nacht = el('CANVAS', [10, 20, 100, 200], { mixBlendMode: 'multiply' }), weg = el('IMG', [900, 0, 50, 50]), unsichtbar = el('CANVAS', [10, 20, 100, 200], { display: 'none' });
  const bild = el('DIV', [10, 20, 100, 200], {}, [el('DIV', [0, 0, 0, 0], { opacity: '0.5' }, [karte, weg]), figuren, unsichtbar, nacht]), buehne = { getBoundingClientRect: () => ({ left: 10, top: 20, width: 100, height: 200 }), querySelector: s => (s === '.q-bild' ? bild : null) };
  const g = { filter: 'none', setTransform() {}, fillRect() {}, drawImage: (e, ...r) => malt.push([e, r, g.globalAlpha, g.globalCompositeOperation]) };
  globalThis.document = { createElement: () => ({ getContext: () => g }) }; globalThis.getComputedStyle = e => stil.get(e);
  try { const cv = fotografiere(buehne, 2); assert.deepEqual([cv.width, cv.height], [200, 400]); } finally { Object.assign(globalThis, alt); if (!alt.document) delete globalThis.document; }
  assert.deepEqual(malt.map(q => q[0]), [karte, figuren, nacht]); assert.deepEqual(malt[0].slice(1), [[-60, -20, 400, 400], 0.5, 'source-over']); assert.equal(malt[2][3], 'multiply');
});
