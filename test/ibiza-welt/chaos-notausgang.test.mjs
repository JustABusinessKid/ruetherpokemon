// Paket „chaos“: die Notausgang-Blöcke in uhr.js (Ort am Ereignis), kern.js (Vorrang im Tagesablauf, engpaesse, Tageswechsel), figuren.js (feste Felder, Vorrang) und wind.js (sturm: true), jeder für sich geprüft.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, ortVon } from '../../js/ibiza/uhr.js';
import { windVon } from '../../js/ibiza/wind.js';
import { testWelt, ohneZufall } from './hilfe.mjs';

ohneZufall();
const welt = (zeit = '13:00') => { stelle({ versatz: 0 }); const T = testWelt({ team: ['christian'] }); T.v = T.view('out', 60, 125); T.welt.stelle({ zeit, tag: 'di' }); T.welt.takt(16); return T; }, vor = (T, n) => { for (let i = 0; i < n; i++) T.vor(1); };

test('wind.js: Ein Ereignis mit sturm: true bringt Sturm, solange es läuft, geplant oder selbst ausgelöst', () => {
  const T = welt(); const ruhig = T.welt.lage.wind.st; assert.ok(ruhig < 3); T.welt.tun({ wirkung: { loese: { 'chaos-sturm': 20 } } }); T.vor(1); assert.equal(T.welt.lage.wind.st, 3);
  const { tag, min } = T.welt.lage, [a, b] = [windVon(tag, min + 5), windVon(tag, min + 5)]; assert.deepEqual(a, b); vor(T, 22); assert.ok(T.welt.lage.wind.st < 3);
});
test('kern.js mitVorrang, figuren.js: Ein Planeintrag im anhang zieht Figuren um, jede auf ihr eigenes Feld, und danach gehen sie wieder ihren Tag', () => {
  const T = welt('15:30'), W = T.welt.figuren, tuecher = () => F.ablagen(W, T.welt.lage, 'out').map(a => a.id).sort(), vorher = W.figs.map(f => { F.besetzt(W, T.welt.lage, 'bossa', 'theke', 0); return f.c?.e?.ort; }), t0 = tuecher();
  T.welt.tun({ wirkung: { loese: { 'chaos-freibier': 45 } } }); vor(T, 42); T.welt.kontext().zaehle('bossa');
  const da = W.figs.filter(f => f.c?.e?.fest), felder = da.map(f => `${f.c.e.x},${f.c.e.y}`); assert.ok(da.length > 25, `${da.length} stehen an`); assert.equal(new Set(felder).size, felder.length, 'kein Feld doppelt'); assert.ok(da.every(f => W.N.G.out.frei(Math.floor(f.c.e.x), Math.floor(f.c.e.y))));
  assert.ok(da.some(f => vorher[W.figs.indexOf(f)] && vorher[W.figs.indexOf(f)] !== 'bossa'), 'sie waren eben noch woanders');
  const weg = t0.filter(id => !tuecher().includes(id)); assert.ok(weg.length <= t0.length * 0.2, 'ihre Handtücher bleiben liegen'); // ein paar räumen zur gewohnten Zeit
  vor(T, 30); T.welt.kontext().zaehle('bossa'); assert.equal(W.figs.filter(f => f.c?.e?.vorrang && /anstehen|Bier/.test(f.c.e.tut || '')).length, 0, 'die Schlange ist aufgelöst');
});
test('kern.js mitVorrang: Wer gar nicht da ist, wird nicht herbeigezaubert', () => {
  const T = welt('12:00'); T.welt.tun({ wirkung: { loese: { 'chaos-freibier': 120 } } }); vor(T, 40); T.welt.kontext().zaehle('bossa'); assert.ok(T.welt.figuren.figs.some(f => f.c?.e?.vorrang));
  for (const f of T.welt.figuren.figs) if (f.c?.e?.vorrang) assert.ok(f.plan.some(e => !e.vorrang && !e.weg && e.von <= T.welt.lage.min), f.def.id);
});
test('kern.js engpaesse: Der Posten steht auf der Karte, ist aus, nennt den Grund und lässt sich nicht bestellen; danach wieder', () => {
  K.REG.engpaesse.push({ wenn: { ereignis: 'chaos-hitze' }, trifft: p => p.id === 'chaos-fass-klein', grund: k => `Test um ${k.l.phase}` });
  const T = welt(), posten = () => K.karte('chaos-zapf', T.welt.kontext()).posten.find(x => x.p.id === 'chaos-fass-klein'); assert.equal(posten().aus, false);
  T.welt.tun({ wirkung: { loese: { 'chaos-hitze': 5 } } }); T.vor(1); assert.deepEqual([posten().aus, posten().grund], [true, 'Test um mittag']); assert.equal(K.bestelle('chaos-zapf', 'chaos-fass-klein', T.welt.kontext()).ok, false);
  vor(T, 6); assert.equal(posten().aus, false); K.REG.engpaesse.pop();
});
test('kern.js Tageswechsel: Ausgelöstes von vorgestern verschwindet, Speichern und Laden verliert nichts', () => {
  const T = welt(), S = () => T.welt.stand, morgen = () => { const t = S().tag; for (let i = 0; i < 200 && S().tag === t; i++) T.vor(12); assert.equal(S().tag, t + 1); };
  T.welt.tun({ wirkung: { loese: { 'chaos-hitze': 5 } } }); T.vor(1); morgen(); assert.ok(S().eigen['chaos-hitze'], 'gestern zählt noch');
  morgen(); assert.equal(S().eigen['chaos-hitze'], undefined); assert.deepEqual(K.cleanStand(JSON.parse(JSON.stringify(S()))).eigen, S().eigen);
});
test('uhr.js ortVon: ort am Ereignis steht im Programm, die Tabelle des Rahmens geht vor', () => {
  const T = welt(), L = T.welt.lage; for (const E of K.REG.ereignisse.values()) if (E.paket === 'chaos' && E.ort) assert.ok(K.ORTE[E.ort], E.id);
  assert.deepEqual(['chaos-sturm', 'chaos-wischtag', 'strand-show', 'gibt-es-nicht'].map(id => ortVon(id, L)), ['bossa', 'lobby-palace', 'the-stage', null]);
});
