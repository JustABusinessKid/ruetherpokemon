// Paket belegschaft, wagen.js: Mannschaftswagen zum Schichtwechsel, Warenfahrten der Simulation, Bogdans Enten
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { flotte, auf, entenListe } from '../../js/park/belegschaft/wagen.js';

function unten(zeit, x, y) {
  const T = testWelt(); T.welt.stelle({ zeit }); const v = T.view('park-gaenge', x, y); v.st.objs = []; v.st.legend = {}; T.v = v;
  T.bild = ms => { T.e.t += ms; const r = { x0: v.u.x - 9, y0: v.u.y - 14, x1: v.u.x + 9, y1: v.u.y + 14 }; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), r, T.e.t); T.welt.takt(16); }; T.bild(16); T.bild(16); return T;
}
test('Schichtwechsel: Die Wagen fahren mit Leuten in Weltkleidung los, nie ineinander, nie durch die Gruppe, und kommen an', () => {
  const T = unten('06:36', 330.5, 371.5), G = T.welt.figuren.N.G['park-gaenge']; let naechster = 9, frei = 0, n = 0;
  for (let i = 0; i < 700; i++) {
    T.bild(100); const l = flotte().l.filter(w => w.q && w.s > 0 && w.s < w.bahn.l);
    for (const a of l) { n++; if (G.frei(a.q.x, a.q.y)) frei++; naechster = Math.min(naechster, Math.hypot(a.q.x - T.v.u.x, a.q.y - T.v.u.y)); for (const b of l) if (a !== b && a.s > 6 && b.s > 6 && a.q.dx * b.q.dx + a.q.dy * b.q.dy > 0.9) assert.ok(Math.hypot(a.q.x - b.q.x, a.q.y - b.q.y) > 1.5, `Bild ${i}: ${a.id} in ${b.id}`); }
  }
  assert.ok(flotte().l.length > 15, `${flotte().l.length} Wagen`); assert.ok(flotte().l.every(w => w.wer.filter(Boolean).length >= 3 && w.wer.length <= 8)); assert.ok(naechster > 0.9, `${naechster} Felder an der Gruppe`); assert.ok(frei / n > 0.9, `${frei} von ${n} auf befahrbarem Boden`);
  T.v.u.x = 340.5; T.v.u.y = 392.5; for (let i = 0; i < 700; i++) T.bild(100); assert.ok(flotte().l.filter(w => w.s >= w.bahn.l).length > 10, 'sie kommen an');
});
test('Wer später dazukommt, sieht die Wagen da, wo sie jetzt sind; außerhalb des Schichtwechsels fährt keiner', () => {
  const T = unten('06:42', 330.5, 371.5); assert.ok(flotte().l.some(w => w.s > 60)); const U = unten('10:30', 330.5, 371.5); assert.equal(flotte().l.length, 0); assert.ok(T && U);
});
test('Die Hotelwäsche fährt, wenn die Simulation sie meldet', () => {
  unten('11:31', 330.5, 371.5); const l = [...flotte().ware.values()]; assert.ok(l.some(w => /Hotelwäsche/.test(w.text))); assert.ok(l.every(w => w.bahn.l > 30 && Number.isFinite(auf(w.bahn, 20).x)));
});
test('Um halb zwölf nachts fährt der Müll aus den Welten ins Lager, und am Steuer sitzt jemand', () => {
  unten('23:31', 330.5, 371.5); const l = [...flotte().ware.values()].filter(w => /^Müll/.test(w.text)); assert.ok(l.length >= 3, `${l.length} Wagen`); assert.ok([...flotte().ware.values()].every(w => w.fahrer.hemd && w.fahrer.haut));
});
test('361 Enten liegen im Wasser', () => { const T = testWelt(); T.view(); T.welt.takt(16); const G = T.welt.figuren.N.G.park, l = entenListe(G); assert.equal(l.length, 361); assert.ok(l.every(([x, y]) => G.wasser(x, y))); });
