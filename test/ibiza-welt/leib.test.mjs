// Ibiza-Welt: jeder Rüther hat seinen eigenen Körper (satt, Pegel, Sonne, nass, Kater, Kleidung, Zustände); Laune und Erholung sind gemeinsam.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { stelle } from '../../js/ibiza/uhr.js';
import { testWelt, ohneZufall, kleide } from './hilfe.mjs';

ohneZufall();
const wert = (T, wer, g) => K.leibVon(T.welt.stand, wer).werte[g];
function spiel(x = {}) { stelle({ versatz: 0 }); const T = testWelt({ rng: () => 0.9 }); T.v = T.view('out', 60, 60, 3); T.welt.stelle({ zeit: '12:30', tag: 'di', ...x }); T.welt.takt(16); return T; }

test('Was einer trinkt, spürt nur er; zusammen trinken alle; Laune ist gemeinsam', () => {
  const T = spiel({ werte: { pegel: 10, laune: 50 } });
  T.welt.waehleWer(0); T.welt.tun({ wirkung: { pegel: 40, laune: 5 } });
  assert.ok(wert(T, 'christian', 'pegel') > 40 && wert(T, 'viktor', 'pegel') <= 10); assert.equal(Math.round(T.welt.stand.werte.laune), 55);
  T.welt.waehleWer(2); assert.ok(T.welt.stand.werte.pegel <= 10, 'der Gesteuerte zählt'); assert.ok(!K.aktivVon(T.welt.stand).includes('angeheitert') && K.aktivVon(T.welt.stand, 'christian').length >= K.aktivVon(T.welt.stand).length);
  K.wirke({ satt: -20 }, { ...T.welt.kontext(), team: ['christian', 'hildegard', 'viktor'] }); assert.ok(['christian', 'hildegard', 'viktor'].every(p => wert(T, p, 'satt') < 60));
});
test('Kleidung und Zeitzustände gehören der Person; die Tür prüft jeden und nennt, wen sie meint', () => {
  const T = spiel({ zeit: '19:20' }), s = T.welt.stand; T.welt.stelle({ gib: { 'zimmer-hose': 1, 'zimmer-strohhut': 1 } });
  K.als(s, 'hildegard', () => K.trage(s, 'zimmer-strohhut')); K.als(s, 'christian', () => K.trage(s, 'zimmer-hose'));
  assert.deepEqual([K.leibVon(s, 'hildegard').an.kopf, K.leibVon(s, 'christian').an.kopf, K.traeger(s, 'zimmer-hose')], ['zimmer-strohhut', undefined, ['christian']]);
  K.als(s, 'viktor', () => K.trage(s, 'zimmer-hose')); assert.deepEqual(K.traeger(s, 'zimmer-hose'), ['viktor'], 'eine Hose, ein Träger');
  assert.match(K.zugang('la-sal', T.welt.kontext()).grund, /Gemeint: Christian und Hildegard/); kleide(T, 'zimmer-hose'); assert.ok(K.zugang('la-sal', T.welt.kontext()).ok);
  K.wirke({ zustand: { 'zimmer-massiert': 60 } }, { ...T.welt.kontext(), team: ['hildegard'] }); K.aktive(s, T.welt.kontext());
  assert.ok(K.aktivVon(s, 'hildegard').includes('zimmer-massiert') && !K.aktivVon(s, 'viktor').includes('zimmer-massiert'));
});
test('Speichern und Laden behält die Körper; ein alter Spielstand gibt allen dasselbe', () => {
  const T = spiel(); T.welt.waehleWer(2); T.welt.tun({ wirkung: { nass: 60 } });
  const roh = JSON.parse(JSON.stringify(T.welt.stand)), neu = K.cleanStand(roh); assert.deepEqual(JSON.parse(JSON.stringify(neu)), roh);
  assert.ok(K.leibVon(neu, 'viktor').werte.nass >= 55 && K.leibVon(neu, 'christian').werte.nass < 5);
  const { leib, zustVon, ...alt } = roh; alt.werte = { ...alt.werte, satt: 33, pegel: 44 }; alt.tasche = { 'zimmer-hose': 1 }; alt.an = { beine: 'zimmer-hose' };
  const a = K.cleanStand(JSON.parse(JSON.stringify(alt))); for (const p of ['christian', 'viktor']) assert.deepEqual([K.leibVon(a, p).werte.satt, K.leibVon(a, p).werte.pegel], [33, 44], p);
  K.als(a, 'viktor', () => 0); a.wer = 'christian'; delete a.leib.christian; assert.equal(K.leibVon(a, 'christian').an.beine, 'zimmer-hose'); const b = K.cleanStand(JSON.parse(JSON.stringify(a))); assert.equal(K.leibVon(b, 'christian').an.beine, 'zimmer-hose', 'auch nach dem zweiten Laden');
});
test('Der Kater trifft am Morgen nur, wer getrunken hat', () => {
  const T = spiel({ zeit: '22:00', werte: { pegel: 0, kater: 0 } }), s = T.welt.stand;
  K.wirke({ pegel: 90 }, { ...T.welt.kontext(), team: ['christian'] }); T.welt.takt(16); T.welt.stelle({ zeit: '08:00', tag: 'mi' }); T.welt.takt(16);
  assert.ok(wert(T, 'christian', 'kater') > wert(T, 'viktor', 'kater') + 20, `${wert(T, 'christian', 'kater')} / ${wert(T, 'viktor', 'kater')}`)
});
