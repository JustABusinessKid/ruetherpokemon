// Ungefragt geht kein Blatt auf: Wer etwas will, ruft es und kommt herüber (welt.js sprichtAn), das Gespräch öffnet erst, wer ihn antippt.
// Nach einem Kartenwechsel ist Ruhe, zwei Anliegen kommen nie kurz hintereinander, Überhörtes lässt sich im Gespräch nachholen.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall, fakeG } from './hilfe.mjs';
ohneZufall('weltlauf');
const { REG } = K, WER = 'entdecken-seidel', SU = 'entdecken-su-namensschild';
const lauf = (T, sek) => { for (let i = 0; i < sek * 4; i++) { T.e.t += 250; T.welt.takt(250); } };
const neben = (T, id) => { const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage, { n: 1 }); if (!p) return null; if (T.karte !== p.karte) { T.v = T.view(p.karte, p.x + 0.9, p.y + 0.4); T.karte = p.karte; } T.v.u.x = p.x + 0.9; T.v.u.y = p.y + 0.4; return p; };
// eine Welt, in der heute genau dieser Suchauftrag ansteht
function auftrag() {
  stelle({ versatz: 0 });
  const R = REG.wachen.get(SU); REG.wachen.set(SU, { ...R, wenn: [{ einmal: SU }] });
  for (const [id, W] of REG.wachen) if (W.nebenbei && id !== SU) REG.wachen.set(id, { ...W, wenn: () => false });
  REG.stand++;
  const T = testWelt(); T.view('out', 60, 60); T.welt.stelle({ zeit: '11:30', tag: 'di' }); T.vor(1);
  return T;
}

test('Suchauftrag: erst Ruhe, dann eine Sprechblase, kein Blatt; der Tipp auf die Figur öffnet es, überhört kommt er heute nicht noch einmal von selbst', () => {
  const T = auftrag(); assert.ok(neben(T, WER), 'sie ist da'); T.v.ebene.male('figuren', fakeG(), { x0: 0, y0: 0, x1: 300, y1: 300 }, 100);
  for (let i = 0; i < 7; i++) { neben(T, WER); lauf(T, 1); assert.ok(!T.welt.blatt && !T.welt.anliegen, `Sekunde ${i} nach der Ankunft: Ruhe`); }
  for (let i = 0; i < 12 && !T.welt.anliegen; i++) { neben(T, WER); lauf(T, 1); }
  assert.ok(T.welt.anliegen && !T.welt.blatt, 'sie ruft'); assert.ok(T.welt.blasen.some(b => /Namensschild/.test(b.text)));
  T.v.ebene.male('figuren', fakeG(), { x0: 0, y0: 0, x1: 300, y1: 300 }, 100);
  const p = F.stand(T.welt.figuren, T.welt.anliegen.fig, T.welt.lage, { n: 1 }); T.v.ebene.tipp(p.x, p.y - 1.6);
  assert.equal(T.welt.blatt?.art, 'rede'); assert.match(T.welt.blatt.text, /Namensschild gefunden/); assert.equal(T.welt.stand.einmal[SU], T.welt.lage.tag);
  // überhört: sie geht wieder, heute kein zweiter Ruf; im Gespräch steht die Frage noch bereit
  const U = auftrag(); for (let i = 0; i < 20 && !U.welt.anliegen; i++) { neben(U, WER); lauf(U, 1); }
  assert.ok(U.welt.anliegen); lauf(U, 15); assert.ok(!U.welt.anliegen && !U.welt.blatt);
  for (let i = 0; i < 70; i++) { neben(U, WER); lauf(U, 1); assert.ok(!U.welt.anliegen && !U.welt.blatt, 'kein zweites Mal'); }
  U.welt.sprich(WER); const i = U.welt.blatt.wahl.findIndex(o => o.text === 'Was wolltest du?'); assert.ok(i >= 0); U.welt.waehle(i); assert.match(U.welt.blatt.text, /Namensschild gefunden/);
});

test('Zwei, die etwas wollen, kommen nie kurz hintereinander: mindestens 45 Sekunden dazwischen', () => {
  const T = auftrag(); const andere = REG.wachen.get(SU);
  REG.wachen.set('test-zweiter', { ...andere, id: 'test-zweiter', wenn: { einmal: 'nie-gesetzt' } }); REG.stand++;
  const zeiten = []; let war = null;
  for (let i = 0; i < 480 && zeiten.length < 2; i++) { neben(T, WER); lauf(T, 0.25); if (T.welt.anliegen && T.welt.anliegen !== war) { war = T.welt.anliegen; zeiten.push(T.e.t); } assert.ok(!T.welt.blatt); }
  REG.wachen.delete('test-zweiter'); REG.stand++;
  assert.equal(zeiten.length, 2); assert.ok(zeiten[1] - zeiten[0] >= 45_000, `${zeiten[1] - zeiten[0]} ms`);
});

test('Gestellt werden bleibt sofort: Eine Wache öffnet ihr Gespräch weiter von selbst', () => {
  assert.ok([...REG.wachen.values()].filter(R => !R.nebenbei).length >= 25);
  stelle({ versatz: 0 }); const T = testWelt({ rng: () => 0.99 }), v = T.view('kongress', 28.5, 5.5); T.welt.stelle({ zeit: '15:00', tag: 'di' }); T.vor(1);
  let da = false; for (let i = 0; i < 400 && !da; i++) { v.u.x = 28.5; v.u.y = 5.5; lauf(T, 0.5); da = T.welt.blatt?.art === 'rede'; }
  assert.ok(da && T.welt.stand.zaehler.erwischt >= 1, 'der Saaldiener stellt einen');
});
