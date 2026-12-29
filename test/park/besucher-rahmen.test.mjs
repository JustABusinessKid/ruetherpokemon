// Haken im Rahmen für das Paket „besucher“: eine Bildschicht mit tipp(x, y, k) macht ihre Leute antippbar (js/ibiza/welt.js tipp, Form in js/ibiza/bild/index.js)
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import { setSimulation, BAHNEN, park, heimwaerts } from '../../js/park/simwelt.js';

test('Schicht mit tipp: ein Tipp darauf geht hin und öffnet das Gespräch, daneben und auf anderen Karten geschieht nichts', () => {
  const gefragt = [], probe = { id: 'besucher-probe', karten: ['park'], tipp: (x, y, k) => { gefragt.push(k.karte); return Math.hypot(x - 284, y - 418) < 0.5 ? [{ p: { id: 'besucher-probe', name: 'Gast', rede: [{ sagt: 'Tag.', wahl: [{ text: 'Tag.' }] }] }, x: 284, y: 418, d: 0.1 }] : null; } };
  setSimulation(null); SCHICHTEN.push(probe);
  try {
    const T = testWelt({ wetter: 'schoen' }), v = T.view('park', 280, 420, 1); T.vor(1);
    v.ebene.tipp(290, 418); for (let i = 0; i < 20; i++) T.welt.takt(100); assert.equal(T.welt.blatt?.name, undefined);
    v.ebene.tipp(284, 418, 0.5); assert.deepEqual(gefragt, ['park'], 'der enge zweite Versuch fragt nicht');
    v.ebene.tipp(284, 418); for (let i = 0; i < 40 && !T.welt.blatt; i++) T.welt.takt(100); assert.equal(T.welt.blatt?.name, 'Gast'); assert.equal(T.welt.blatt.text, 'Tag.');
    const D = testWelt({ wetter: 'schoen' }), n = gefragt.length, w = D.view('park-kesselhaus', 8, 8, 1); D.vor(1); w.ebene.tipp(9, 9); assert.equal(gefragt.length, n);
  } finally { SCHICHTEN.splice(SCHICHTEN.indexOf(probe), 1); setSimulation(); }
});

test('BAHNEN: Jede Bahn, die unter „bahnen-…“ zu fragen ist, heißt so wie in der Simulation', () => {
  const T = testWelt({ wetter: 'schoen' }); T.view('park', 280, 420, 1); T.vor(1); const namen = park(T.welt.kontext()).lies('gaeste').orte.filter(o => o.typ === 'fahrt').map(o => o.name); assert.deepEqual(Object.values(BAHNEN).sort(), namen.sort());
});

test('Schicht mit tippEng: Steht die eigene Gruppe unter dem Finger, wird nur dieser Haken gefragt', () => {
  const l = [], antwort = [{ p: { id: 'besucher-probe', name: 'Gast', rede: [{ sagt: 'Tag.', wahl: [{ text: 'Tag.' }] }] }, x: 284, y: 418, d: 0 }], probe = { id: 'besucher-probe', karten: ['park'], tipp: () => { l.push('weit'); return null; }, tippEng: () => { l.push('eng'); return antwort; } }; setSimulation(null); SCHICHTEN.push(probe);
  try { const T = testWelt({ wetter: 'schoen' }), v = T.view('park', 283, 420, 1); T.vor(1); v.ebene.tipp(284, 418, 0.5); assert.deepEqual(l, ['eng']); for (let i = 0; i < 40 && !T.welt.blatt; i++) T.welt.takt(100); assert.equal(T.welt.blatt?.name, 'Gast'); v.ebene.tipp(1, 1); l.length = 0; v.ebene.tipp(290, 418); assert.deepEqual(l, ['weit']); } finally { SCHICHTEN.splice(SCHICHTEN.indexOf(probe), 1); setSimulation(); }
});

test('heimwaerts: wer heute heimgeht, mit Wartezeit, Fahrten, Geld und Zufriedenheit aus der Simulation; morgens und ohne Simulation keiner', () => {
  const T = testWelt({ wetter: 'schoen' }); T.view('park', 280, 420, 1); T.welt.stelle({ zeit: '08:30' }); T.vor(1); assert.deepEqual(heimwaerts(T.welt.kontext()), []); T.welt.stelle({ zeit: '18:30' }); T.vor(1); const l = heimwaerts(T.welt.kontext()), n = f => l.map(f); assert.ok(l.length > 5);
  for (const q of l) { assert.ok(['familie', 'paar', 'gruppe'].includes(q.art) && q.personen > 0); for (const w of ['gewartet', 'fahrten', 'uebrig', 'aufpreis', 'zufrieden']) assert.ok(Number.isFinite(q[w]), `${w}: ${q[w]}`); assert.ok(q.zufrieden >= 0 && q.zufrieden <= 100 && q.gewartet >= 0 && q.gewartet < 720); }
  assert.ok(new Set(n(q => q.gewartet)).size > 3, 'nicht alle gleich'); setSimulation(null); try { assert.deepEqual(heimwaerts(testWelt({ wetter: 'schoen' }).welt.kontext()), []); } finally { setSimulation(); }
});
