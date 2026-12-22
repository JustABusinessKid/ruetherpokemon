// Ibiza-Welt: was die Prüfung der ganzen Welt gefunden hat (Durchgang nach der Zusammenführung). Je Fehler ein Test an der Ursache.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { testWelt, fakeG } from './hilfe.mjs';

test('Gespräch: Auch in einer Liste darf eine Zeile eine Funktion sein (Christian rechnet freitags im Nassau um)', () => {
  const T = testWelt({}); T.view('nassau', 10, 10); T.welt.stelle({ zeit: '11:15', tag: 'fr' });
  for (let i = 0; i < 6; i++) { T.welt.zu(); const b = T.welt.sprich('familie-christian'); assert.equal(typeof b.text, 'string'); assert.match(b.text, /Sats/); assert.doesNotMatch(b.text, /=>/); }
});
test('Gespräch: Wer eine gesperrte Option sieht, liest auch, warum', () => {
  const T = testWelt({ sats: 5000 }); T.view('xtra-time', 10, 10); T.welt.stelle({ zeit: '13:00', tag: 'mo', flag: { 'familie-anlage': 1 } });
  const o = T.welt.sprich('familie-christian').wahl.find(q => q.text === '500 Sats anlegen');
  assert.ok(o.aus && o.grund, JSON.stringify(o));
});
test('Runden: Kollegen einer Gruppe verteilen sich auf die Stationen', () => {
  const T = testWelt({}); T.view('out', 60, 60); T.welt.stelle({ zeit: '13:20', tag: 'fr' });
  const orte = new Set(T.welt.figuren.figs.filter(f => f.def.id === 'gaeste-kellner').map(f => F.stand(T.welt.figuren, f, T.welt.lage)?.e?.ort));
  assert.ok(orte.size >= 3, [...orte].join());
});
test('Sprechblasen: Reden zwei zugleich, liegen die Blasen übereinander statt aufeinander, und Namen darunter weichen', () => {
  const T = testWelt({}), v = T.view('out', 46.5, 117.5, 3), rects = []; T.welt.stelle({ zeit: '13:30', tag: 'fr' });
  v.decke = (x0, y0, x1, y1) => rects.push([x0, y0, x1, y1]);
  const G = new Proxy({}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 160 }) : k in t ? t[k] : () => {}), set: (t, k, w) => { t[k] = w; return true; } }), B = { x0: 36, y0: 107, x1: 57, y1: 128 };
  v.ebene.male('figuren', G, B, 0);
  const da = F.sichtbar(T.welt.figuren, T.welt.lage, 'out', B, { n: 1 }).slice(0, 2);
  T.welt.blasen.push(...da.map(o => ({ fig: o.fig, text: 'Der Cocktail kostet hier nichts.', ab: 0, bis: 1e9 }))); da[1].p.x = da[0].p.x;
  v.ebene.male('ganz-oben', G, B, 0);
  assert.ok(rects.length >= 2);
  for (const a of rects) for (const b of rects) if (a !== b) assert.ok(a[0] >= b[2] || a[2] <= b[0] || a[1] >= b[3] || a[3] <= b[1], JSON.stringify([a, b]));
  assert.ok(K.REG && fakeG());
});
