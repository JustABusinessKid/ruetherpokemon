// Paket eigentuemer: Was an den Preisen gedreht wird, sieht man draußen (Kassen, Gesichter, leere Tische, Preistafel); die Urkunde tauft den Park um; die Alarmstufe steht im Merker.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { testWelt } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as F from '../../js/ibiza/figuren.js';
import { artVon } from '../../js/ibiza/zeichen.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { park, dichte, vorfaelle, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { CHEF } from '../../js/park/leitstand/seiten.js';
import { miene, leereTische, freie, folgen } from '../../js/park/eigentuemer/folgen.js';

const welt = (zeit = '12:40') => { const T = testWelt({ wetter: 'schoen' }); T.v = T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit }); T.vor(1); T.k = () => T.welt.kontext(); T.b = b => park(T.k()).befehl('leitung', b); return T; };
const tut = T => { const W = T.welt.figuren, l = W.figs.filter(f => /^eigentuemer-(kunde|zahler|sparer)$/.test(f.def.id)).map(f => F.stand(W, f, T.welt.lage)?.e?.tut).filter(Boolean); return l.reduce((n, t) => ({ ...n, [t]: (n[t] || 0) + 1 }), {}); };
const wo = T => { const W = T.welt.figuren, n = { kasse: 0, auto: 0, weg: 0 }; for (const f of W.figs) if (/^eigentuemer-(kunde|zahler)$/.test(f.def.id)) { const p = F.stand(W, f, T.welt.lage); if (p) n[p.karte !== 'park' ? 'weg' : !p.geht && p.y > 430 ? 'auto' : !p.geht && Math.abs(p.x - 254.5) < 3 && p.y > 388 && p.y < 406 ? 'kasse' : 'weg']++; } return n; }; // wo sie stehen, nicht was sie vorhaben
const gemalt = T => { const t = [], g = { set font(x) {}, fillRect() {}, fillText: s => t.push(s) }, c = { L: T.welt.lage, s: T.welt.stand, W: T.welt.figuren, karte: 'park', v: T.v, u: { x: 262, y: 392 }, TILE: 32, t: 0, echt: 5e6 + T.e.t, view: { x0: 250, y0: 378, x1: 285, y1: 400 }, kx: T.k }; folgen.geht(); folgen.takt(c); folgen.figuren(g, c); folgen.kronen(g, c); return t; };

test('Plus 70 Prozent: Fünf von sieben stehen nach gut einer Minute bei den Autos, die Tafel zeigt es, die Gesichter auch; eine Minute nach dem Listenpreis stehen alle wieder an der Kasse', () => {
  const T = welt(), ZAHLT = 'wartet auf die Eintrittskarten', minuten = n => { for (let i = 0; i < n; i++) { T.vor(1); wo(T); } }; /* wer zusieht, sieht sie gehen: Eine Figur rechnet ihren Weg ab dem ersten Blick */ T.vor(1); assert.deepEqual(tut(T), { [ZAHLT]: 7 }); assert.deepEqual(wo(T), { kasse: 7, auto: 0, weg: 0 }); assert.ok(gemalt(T).includes('59 €')); assert.ok(!gemalt(T).some(t => /IMAGINELANE|RÜTHERLAND/i.test(t)), 'das Namensschild malt nur das Paket einzug');
  const l0 = park(T.k()).lies('leitung'), n = l => [...Array(400)].filter((_, i) => ['teuer', 'sauer', 'wartet'].includes(miene(l, i * 7919 + 3))).length, vorher = n(l0);
  assert.ok(T.b({ art: 'plus70' }).ok); minuten(18); assert.deepEqual(wo(T), { kasse: 2, auto: 5, weg: 0 }, '90 Sekunden danach'); minuten(22); assert.ok(T.welt.lage.ereignisse.includes('eigentuemer-teuer')); assert.deepEqual(tut(T), { 'geht wieder zum Auto': 5, [ZAHLT]: 2 });
  const bild = gemalt(T); assert.ok(bild.includes('100,30 €') && bild.includes('+70 %'), bild.join(' ')); assert.ok(n(park(T.k()).lies('leitung')) > vorher + 60, 'mehr saure Gesichter');
  T.b({ art: 'listenpreis' }); minuten(12); assert.deepEqual(wo(T), { kasse: 7, auto: 0, weg: 0 }, '60 Sekunden danach'); assert.deepEqual(tut(T), { [ZAHLT]: 7 });
  T.b({ art: 'preis', was: 'erwachsene', wert: 35 }); for (let i = 0; i < 40; i++) T.vor(1); assert.equal(tut(T)['hat vom Sparpreis gehört'], 7);
});

test('Preistafel: Das Gespräch nennt die Zahl, wie sie gemalt ist, und nur, was man dort sieht', () => {
  const T = welt(), P = K.REG.pakete.get('eigentuemer').punkte.find(p => p.id === 'eigentuemer-preistafel'), sagt = () => { T.vor(1); const s = K.rede({ id: P.id, name: P.name, rede: P.rede }, T.k()).sagt; assert.doesNotMatch(s, /Familie|jemand|Jemand|Euro/); return [s, gemalt(T)]; };
  for (const [b, soll, farbe] of [[{ art: 'listenpreis' }, '59 €', /Prospekt/], [{ art: 'plus70' }, '100,30 €', /Rot.*\+70 %/], [{ art: 'preis', was: 'erwachsene', wert: 35 }, '35 €', /Grün/], [{ art: 'listenpreis' }, '59 €', /Prospekt/], [{ art: 'preis', was: 'erwachsene', wert: 62.5 }, '62,50 €', /Rot/]]) { T.b(b); const [s, bild] = sagt(); assert.ok(s.includes(soll) && bild.includes(soll), `${s} | ${bild}`); assert.match(s, farbe); assert.equal(/Schild/.test(s), bild.some(t => /^\+\d+ %$/.test(t)), s); }
});

test('Durchsage: Man hört sie überall, und die Gäste im Bild sagen etwas dazu; auch die der Zentrale', () => {
  const T = welt(), S = park(T.k()); T.vor(1); T.e.gesagt.length = 0;
  const lausche = () => { const g = { set font(x) {}, fillRect() {}, fillText() {} }, c = { L: T.welt.lage, s: T.welt.stand, W: T.welt.figuren, karte: 'park', v: T.v, u: { x: 262, y: 392 }, TILE: 32, t: 0, echt: 9e6 + T.e.t, view: { x0: 230, y0: 370, x1: 300, y1: 410 }, kx: T.k, l: [], blase(p, t) { this.l.push(t); } }; folgen.geht(); for (let i = 0; i < 60; i++) { c.echt += 1100; folgen.takt(c); } folgen.figuren(g, c); return c.l; };
  assert.deepEqual(lausche(), [], 'ohne Durchsage sagt keiner etwas');
  assert.ok(S.befehl('sicherheit', { art: 'durchsage', text: 'ponchos' }).ok); T.vor(1); assert.ok(T.e.gesagt.some(t => /Durchsage: „An den Informationspunkten gibt es kostenlose Regenponchos\.“/.test(t)), T.e.gesagt.join(' | '));
  const l = lausche(); assert.ok(l.length >= 4 && l.length <= 8, `${l.length} in einer knappen Minute: ${l.join(' | ')}`); assert.ok(l.some(t => /drei|Infopunkt|Gelb/.test(t)), l.join(' | ')); assert.deepEqual(lausche(), [], 'danach ist wieder Ruhe');
  S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }); T.e.gesagt.length = 0; for (let i = 0; i < 15; i++) T.vor(1); assert.ok(T.e.gesagt.some(t => /Durchsage: „Ein Gewitter zieht auf/.test(t)), T.e.gesagt.join(' | '));
  T.e.gesagt.length = 0; S.befehl('gaeste', { art: 'durchsage', text: CHEF }); T.vor(1); assert.ok(T.e.gesagt.some(t => t.includes(`„${CHEF}“`)), T.e.gesagt.join(' | ')); assert.ok(lausche().some(t => /Chef|Prozent|teuer/.test(t)));
  T.e.gesagt.length = 0; S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'raeumung', echt: true }); const raus = []; for (let i = 0; i < 12; i++) { T.vor(1); raus.push(...lausche()); } assert.ok(vorfaelle(T.k()).some(v => /schließt jetzt/.test(v.text) && v.art === 'sicherheit-durchsage')); assert.deepEqual(T.e.gesagt.filter(t => /Durchsage: „/.test(t)), [], 'bei Rot nur die Tafel der Zentrale'); assert.deepEqual(lausche(), [], 'sie sind gegangen'); assert.ok(raus.length && raus.every(t => /rennen|Durchzählen|Weste/.test(t)), raus.join(' | '));
});

test('Durchsage gleich nach dem Laden und Stellen geht nicht verloren', () => {
  welt(); const T = testWelt({ wetter: 'schoen' }); T.k = () => T.welt.kontext(); T.view(undefined, undefined, undefined, 3); T.welt.stelle({ zeit: '12:40' }); T.e.gesagt.length = 0; assert.ok(park(T.k()).befehl('gaeste', { art: 'durchsage', text: CHEF }).ok); T.vor(1); assert.ok(T.e.gesagt.some(t => t.includes(`„${CHEF}“`)), T.e.gesagt.join(' | '));
});

test('Teure Lokale haben nach dem Mittagsandrang sichtbar mehr freie Tische, Lokale zum Listenpreis zeigen nichts', () => {
  const leer = teuer => { const T = welt('11:30'); T.e.save.flags[MODUS] = 'simulation'; if (teuer) T.b({ art: 'plus70' }); for (let i = 0; i < 180; i++) T.vor(1); const D = dichte(T.k(), 'park.kesselhaus'); return [leereTische(T.k(), 'park-kesselhaus'), D.frei, leereTische(T.k(), 'park-kesselhaus-og1'), leereTische(T.k(), 'park-hafenhotel')]; };
  const [nichts, frei0] = leer(false), [a, frei1, oben, hotel] = leer(true); assert.equal(nichts, 0); assert.ok(frei1 > frei0, `${frei0} → ${frei1} freie Plätze`); assert.ok(a > 0.3 && a <= 1, `${a}`); assert.equal(oben, a, 'das Haus zählt als eines'); assert.equal(hotel, 0);
  assert.deepEqual([freie('park-kesselhaus', 0, 3).length, freie('park-kesselhaus', 0.1, 3).length, freie('park-kesselhaus', 0.5, 3).length, freie('park-kesselhaus', 1, 3).length], [0, 1, 4, 8]);
});

test('Urkunde und Leitstand im Büro: verschiedene Zeichen, zwei Felder auseinander, jedes erreichbar, und auf der Staffelei steht, was es ist', () => {
  const T = welt(), pk = id => K.REG.punkte.get(id), st = p => F.stelleVon(p, ORTE), [u, l] = [pk('eigentuemer-gerahmt'), pk('leitstand-buero')], G = T.welt.figuren.N.G['park-gaenge'];
  assert.notEqual(artVon(u), artVon(l)); assert.equal(st(u).karte, st(l).karte); assert.ok(Math.hypot(st(u).x - st(l).x, st(u).y - st(l).y) >= 2);
  for (const p of K.REG.punkte.values()) if (p !== u) { const s = st(p); assert.ok(!s || s.karte !== 'park-gaenge' || Math.hypot(s.x - st(u).x, s.y - st(u).y) > 1.1, p.id); }
  assert.ok([[0, 1], [1, 0], [-1, 0], [0, 0]].some(([dx, dy]) => G.frei(Math.floor(st(u).x) + dx, Math.floor(st(u).y) + dy)), 'jemand kommt hin');
  const t = [], g = { set font(x) {}, fillRect() {}, fillText: s => t.push(s) }, c = { L: T.welt.lage, s: T.welt.stand, W: T.welt.figuren, karte: 'park-gaenge', TILE: 32, t: 0, view: { x0: 266, y0: 188, x1: 280, y1: 200 } }; folgen.geht(); folgen.figuren(g, c); assert.ok(t.includes('URKUNDE')); assert.ok(!t.includes('Rütherland')); T.e.save.flags['eigentuemer-umbenannt'] = true; folgen.figuren(g, c); assert.ok(t.includes('Rütherland'));
});

test('Urkunde: Sie hängt erst nach dem Festakt gerahmt im Büro; getauft wird nur dort, kein anderes Paket setzt den Merker', () => {
  const T = welt(), P = K.REG.punkte.get('eigentuemer-gerahmt'); assert.equal(K.REG.punkte.get('eigentuemer-urkunde'), undefined); assert.ok(!K.gilt(P.wenn, T.k())); T.e.save.flags['eigentuemer-umbenannt'] = true; assert.ok(K.gilt(P.wenn, T.k())); assert.match(K.rede({ id: P.id, name: P.name, rede: P.rede }, T.k()).sagt, /Rütherland/);
  const tauft = readdirSync('js/park', { recursive: true }).map(f => String(f).replaceAll('\\', '/')).filter(f => f.endsWith('.js') && /wirk(ung|e)[^\n]{0,80}'eigentuemer-umbenannt': true|\['eigentuemer-umbenannt'\] = /.test(readFileSync(`js/park/${f}`, 'utf8'))); assert.deepEqual(tauft, ['einzug/auftakt.js']);
});

test('Der Merker eigentuemer-alarm folgt der Sicherheitszentrale; ohne Simulation bleibt alles still', () => {
  const T = welt(); T.vor(1); assert.equal(T.e.save.flags['eigentuemer-alarm'], 'gruen'); park(T.k()).befehl('sicherheit', { art: 'alarm', stufe: 'gelb' }); T.vor(1); assert.equal(T.e.save.flags['eigentuemer-alarm'], 'gelb');
  setSimulation(null); try { const U = welt(); U.vor(1); assert.deepEqual(tut(U), { 'wartet auf die Eintrittskarten': 7 }); assert.ok(!gemalt(U).some(t => /€/.test(t))); assert.equal(leereTische(U.k(), 'park-kesselhaus'), 0); } finally { setSimulation(); }
});
