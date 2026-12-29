// Paket eigentuemer: Was an den Preisen gedreht wird, sieht man draußen (Kassen, Gesichter, leere Tische, Preistafel); die Urkunde tauft den Park um; die Alarmstufe steht im Merker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { park, dichte, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { miene, leereTische, freie, folgen } from '../../js/park/eigentuemer/folgen.js';

const welt = (zeit = '12:40') => { const T = testWelt({ wetter: 'schoen' }); T.v = T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit }); T.vor(1); T.k = () => T.welt.kontext(); T.b = b => park(T.k()).befehl('leitung', b); return T; };
const tut = T => { const W = T.welt.figuren, l = W.figs.filter(f => /^eigentuemer-(kunde|zahler|sparer)$/.test(f.def.id)).map(f => F.stand(W, f, T.welt.lage)?.e?.tut).filter(Boolean); return l.reduce((n, t) => ({ ...n, [t]: (n[t] || 0) + 1 }), {}); };
const gemalt = T => { const t = [], g = { set font(x) {}, fillRect() {}, fillText: s => t.push(s) }, c = { L: T.welt.lage, s: T.welt.stand, W: T.welt.figuren, karte: 'park', v: T.v, u: { x: 262, y: 392 }, TILE: 32, t: 0, echt: 5e6 + T.e.t, view: { x0: 250, y0: 378, x1: 285, y1: 400 }, kx: T.k }; folgen.geht(); folgen.takt(c); folgen.figuren(g, c); folgen.kronen(g, c); return t; };

test('Plus 70 Prozent: Die Kassen leeren sich, die Tafel zeigt es, die Gesichter auch; der Listenpreis holt alle zurück', () => {
  const T = welt(); T.vor(1); assert.deepEqual(tut(T), { 'steht an der Kasse an': 7 }); assert.ok(gemalt(T).includes('59 €')); assert.ok(gemalt(T).includes('IMAGINELANE'));
  const l0 = park(T.k()).lies('leitung'), n = l => [...Array(400)].filter((_, i) => ['teuer', 'sauer', 'wartet'].includes(miene(l, i * 7919 + 3))).length, vorher = n(l0);
  assert.ok(T.b({ art: 'plus70' }).ok); for (let i = 0; i < 40; i++) T.vor(1); assert.ok(T.welt.lage.ereignisse.includes('eigentuemer-teuer')); assert.deepEqual(tut(T), { 'geht wieder zum Auto': 5, 'steht an der Kasse an': 2 });
  const bild = gemalt(T); assert.ok(bild.includes('100,30 €') && bild.includes('+70 %'), bild.join(' ')); assert.ok(n(park(T.k()).lies('leitung')) > vorher + 60, 'mehr saure Gesichter');
  T.b({ art: 'listenpreis' }); for (let i = 0; i < 40; i++) T.vor(1); assert.deepEqual(tut(T), { 'steht an der Kasse an': 7 });
  T.b({ art: 'preis', was: 'erwachsene', wert: 35 }); for (let i = 0; i < 40; i++) T.vor(1); assert.equal(tut(T)['hat vom Sparpreis gehört'], 7);
});

test('Teure Lokale haben nach dem Mittagsandrang sichtbar mehr freie Tische, Lokale zum Listenpreis zeigen nichts', () => {
  const leer = teuer => { const T = welt('11:30'); T.e.save.flags[MODUS] = 'simulation'; if (teuer) T.b({ art: 'plus70' }); for (let i = 0; i < 180; i++) T.vor(1); const D = dichte(T.k(), 'park.kesselhaus'); return [leereTische(T.k(), 'park-kesselhaus'), D.frei, leereTische(T.k(), 'park-kesselhaus-og1'), leereTische(T.k(), 'park-hafenhotel')]; };
  const [nichts, frei0] = leer(false), [a, frei1, oben, hotel] = leer(true); assert.equal(nichts, 0); assert.ok(frei1 > frei0, `${frei0} → ${frei1} freie Plätze`); assert.ok(a > 0.3 && a <= 1, `${a}`); assert.equal(oben, a, 'das Haus zählt als eines'); assert.equal(hotel, 0);
  assert.deepEqual([freie('park-kesselhaus', 0, 3).length, freie('park-kesselhaus', 0.1, 3).length, freie('park-kesselhaus', 0.5, 3).length, freie('park-kesselhaus', 1, 3).length], [0, 1, 4, 8]);
});

test('Urkunde: Ein Strich, und der Park heißt Rütherland; am Tor steht es, und die Urkunde hängt gerahmt', () => {
  const T = welt(), P = K.REG.pakete.get('eigentuemer').punkte.find(p => p.id === 'eigentuemer-urkunde'), k = T.k(), n = K.rede({ id: P.id, name: P.name, rede: P.rede }, k); assert.ok(K.gilt(P.wenn, k));
  K.waehle(n, 1, k); assert.equal(T.e.save.flags['eigentuemer-umbenannt'], undefined); K.waehle(n, 0, k); assert.equal(T.e.save.flags['eigentuemer-umbenannt'], true); assert.ok(!K.gilt(P.wenn, T.k())); assert.ok(gemalt(T).includes('RÜTHERLAND'));
});

test('Der Merker eigentuemer-alarm folgt der Sicherheitszentrale; ohne Simulation bleibt alles still', () => {
  const T = welt(); T.vor(1); assert.equal(T.e.save.flags['eigentuemer-alarm'], 'gruen'); park(T.k()).befehl('sicherheit', { art: 'alarm', stufe: 'gelb' }); T.vor(1); assert.equal(T.e.save.flags['eigentuemer-alarm'], 'gelb');
  setSimulation(null); try { const U = welt(); U.vor(1); assert.deepEqual(tut(U), { 'steht an der Kasse an': 7 }); assert.ok(!gemalt(U).some(t => /€/.test(t))); assert.equal(leereTische(U.k(), 'park-kesselhaus'), 0); } finally { setSimulation(); }
});
