// Kleine Ergänzungen am Bild, die das Paket hafenstadt braucht und jedes andere benutzen darf: hell().turmAus, hell().schnee, blick().zoom
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './hilfe.mjs';
import leben from '../../js/park/bild/leben.js';
import { umriss } from '../../js/park/bild/lagen.js';

test('hell().turmAus: Der Leuchtturm geht aus, der Rest leuchtet weiter', () => {
  const c = hell => ({ L: { min: 1180, tag: 3, wetter: {} }, t: 1e6, view: { x0: 170, y0: 180, x1: 194, y1: 220 }, hell: { dunkel: 0.9, feuer: 1, ...hell } });
  const an = leben.licht(c({})), aus = leben.licht(c({ turmAus: true }));
  assert.equal(an.length - aus.length, 12, 'zwei Kegel zu sechs Punkten'); assert.deepEqual(leben.licht(c({ ohneStrom: true })), aus);
});
test('hell().schnee: Der Umriss wandert mit dem Ausschnitt mit', () => {
  assert.equal(umriss([[1, 2], [3, 2], [3, 4]], 0.5), 'polygon(16.0px 32.0px,48.0px 32.0px,48.0px 64.0px)');
});
test('blick().zoom: Die Kamera nimmt den Ausschnitt der Schicht, in Grenzen', () => {
  assert.match(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), /if \(q\.zoom\) zoom = clamp\(q\.zoom, 0\.1, ZOOM_MAX\)/);
});
