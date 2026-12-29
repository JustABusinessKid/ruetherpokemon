// Paket „hafenstadt“: Hafenbuch, Hafenleute, Markt, Schatzsuche und Wintertraum im laufenden Spiel
import { test } from 'node:test';
import assert from 'node:assert/strict';
import paket from '../../js/park/hafenstadt/index.js';
import * as K from '../../js/ibiza/kern.js';
import { gitter } from '../../js/ibiza/figuren.js';
import { KARTEN, fakeG } from './hilfe.mjs';
import { setSimulation } from '../../js/park/simwelt.js';
import { FUNDE, FERN } from '../../js/park/hafenstadt/funde.js';
import { SEITEN, WORT, TRUHE } from '../../js/park/hafenstadt/schatz.js';
import { BUDEN, BAUM, PILZE } from '../../js/park/hafenstadt/winter.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { MOTIVE } from '../../js/park/hafenstadt/motive.js';
import { spiel, H } from './hafenstadt-hilfe.mjs';

setSimulation(null);
const G = gitter(KARTEN.park);
const ALLES = ['hering', 'tau', 'seekarte', 'laterne'];
const mitTasche = (o = {}) => { const T = spiel({ team: ['viktor', 'christian', 'micha'], ...o }); for (const d of ALLES) T.s().tasche[H(d)] = 3; return T; };

test('Funde: jeder steht auf freiem Boden, jede Antwort sagt etwas, der erste Weg führt ins Hafenbuch', () => {
  assert.ok(paket.sammlungen[H('entdeckungen')].eintraege.length >= 25);
  for (const F of FUNDE) {
    assert.ok(G.frei(...F.at), `${F.id}: ${F.at} ist nicht begehbar`);
    for (const wurf of [0, 0.99]) {
      let i = 0, n = 1, im = false;
      for (; i < n; i++) {
        const T = mitTasche({ zeit: F.id === 'kapsel' ? '18:20' : '13:30', x: F.at[0] + 0.5, y: F.at[1] + 0.5, wetter: 'schoen' }); T.wuerfel(wurf);
        if (F.id === 'schneemann') { T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.welt.stelle({ zeit: '13:31' }); T.lauf(5000); }
        assert.ok(T.punkt(`f-${F.id}`), `${F.id} sagt nichts`); const b = T.welt.blatt; n = b.wahl?.length || 0; if (b.wahl[i].aus) continue;
        T.welt.waehle(i); im ||= T.album(`e-${F.id}`);
      }
      assert.ok(im, `${F.id} kommt nicht ins Hafenbuch (Wurf ${wurf})`);
    }
  }
});

test('Fernrohr: führt die Kamera an die gewählte Stelle', () => {
  const T = mitTasche(); FERN.neu = 0; T.punkt('f-fernrohr'); T.wahl(/Maschinen/); assert.equal(FERN.neu, 1); assert.ok(FERN.x > 0 && FERN.y > 0 && FERN.breit > 20);
});

test('Hafenleute: Kater, Robbe, Taucherin, Hafenmeister, Laternenmann und Möwen stehen da und kommen ins Hafenbuch', () => {
  const T = mitTasche({ zeit: '11:30' }); T.lauf(20000);
  for (const [id, re, e] of [['kater', /Hering/, 'kater'], ['robbe', /Hering/, 'robbe'], ['taucherin', /Pokal/, 'taucherin'], ['fischfrau', /in die Luft/, 'moewen']]) { assert.ok(T.fig(id), `${id} ist nicht da`); T.sprich(id); T.wahl(re); assert.ok(T.album(`e-${e}`), e); }
  T.sprich('hafenmeister'); assert.ok(T.welt.blatt.wahl.every(o => /^\d+$/.test(o.text))); T.welt.waehle(0); assert.ok(T.album('e-boote'));
  T.zeit('17:30'); T.lauf(20000); assert.ok(T.fig('laternenmann')); T.sprich('laternenmann'); T.wahl(/Selbst/); assert.ok(T.album('e-laterne'));
});

test('Markt: vier Händler, jeder verkauft, was der Hafen braucht, alles auf den Zettel, bei Gewitter ist zu', () => {
  const T = spiel({ zeit: '11:00' }); assert.ok(T.da('markt')); T.lauf(20000);
  for (const id of ['fischfrau', 'seiler', 'kartenfrau', 'laternenmacher']) assert.ok(T.fig(id), id);
  for (const [f, karte] of [['fischfrau', 'fischstand'], ['seiler', 'seilstand'], ['kartenfrau', 'kartenstand'], ['laternenmacher', 'laternenstand']]) { const Q = K.REG.karten.get(H(karte)); assert.ok(Q.zettel && Q.posten.every(p => p.euro > 0 && !p.sats), karte); T.sprich(f); T.wahl(/gibt es/); assert.equal(T.welt.blatt?.art === 'karte' || !!T.welt.blatt, true); }
  T.zeit('11:00', { wetter: 'gewitter' }); assert.ok(!T.da('markt'));
});

test('Schatzsuche: von der Information über fünf Seiten zur Truhe und zum Kapitän, das Rätsel steht immer im Logbuch', () => {
  assert.equal([...SEITEN.map(S => S.buchstabe)].sort().join(''), [...WORT].sort().join('')); assert.ok(G.frei(...TRUHE)); assert.match(SEITEN.map(S => S.text).join(' '), /halb acht/);
  const T = spiel({ zeit: '11:00', sats: 0 });
  T.punkt('truhe'); T.wahl(/Zur Information/);
  assert.match(T.sprich('petersen'), /Logbuch/); T.wahl(/suchen/); assert.ok(T.hat('logbuch')); assert.equal(T.flag('logbuch'), 1);
  SEITEN.forEach((S, i) => {
    T.welt.zu(); T.welt.benutze?.(H('logbuch')); if (T.welt.blatt) { assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); }
    T.sprich('petersen'); T.wahl(/Rätsel noch mal/); assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); T.wahl(new RegExp(`^${S.antworten[1]}$`)); assert.match(T.text(), new RegExp(`Rätsel ${i + 1} von 5`)); T.wahl(new RegExp(`^${S.antworten[0]}$`));
    assert.equal(T.s().flags['ziel-ort'], S.ort); const O = ORTE[S.ort]; T.geh(O.map, 5.5, 5.5); T.punkt(`seite-${i + 1}`); assert.match(T.text(), new RegExp(`${S.buchstabe}\\.$`)); T.wahl(/ins Logbuch/); assert.equal(T.flag('logbuch'), i + 2);
  });
  T.geh('park', 182.5, 212.5); T.punkt('truhe'); T.wahl(/TRUMS/); T.punkt('truhe'); T.wahl(/STURM/); assert.equal(T.flag('logbuch'), 7); assert.ok(T.hat('suedwester')); assert.equal(T.e.sats, 1500);
  assert.match(T.sprich('sturmwind'), /Logbuch|Seite/); T.wahl(/oben|Lampe|hoch|Turm/i); assert.match(JSON.stringify(T.e.versetzt.at(-1)), /leuchtturm-og1/);
  T.geh('park-leuchtturm-og1', 5.5, 8.5); T.punkt('leuchtfeuer'); T.wahl(/kurbeln/); assert.ok(T.album('e-leuchtfeuer')); assert.match(T.sprich('petersen'), /wieder/);
});

test('Wintertraum: der Merker schaltet Schnee, Baum und Weihnachtsmarkt ein und den Markt am Kai aus, ohne Merker ist alles wie vorher', () => {
  for (const [x, y] of [...BUDEN.map(b => b.wer), ...PILZE.map(p => p.map(Math.floor))]) assert.ok(G.frei(x, y), `${x},${y}`); void BAUM;
  const T = spiel({ zeit: '11:00', x: 175.5, y: 116.5 }); assert.ok(!T.da('wintertraum') && T.da('markt'));
  T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum') && !T.da('markt') && !T.da('weihnachtsmarkt'));
  const W = paket.schichten.find(q => q.id === 'hafenstadt-winter'); for (let i = 0; i < 30; i++) W.takt({ L: T.welt.lage }, 100); assert.ok(W.hell({}, T.welt.lage, 'park').schnee.k > 0.8); assert.equal(W.hell({}, T.welt.lage, 'ibiza').schnee, undefined);
  T.zeit('15:00'); T.lauf(20000); assert.ok(T.da('weihnachtsmarkt')); for (const id of ['gluehwirt', 'maronenmann', 'kerzenfrau', 'marktgaeste']) assert.ok(T.fig(id), id);
  T.sprich('gluehwirt'); T.wahl(/Karte/); assert.ok(T.welt.blatt);
  T.punkt('pilz-0'); T.wahl(/Mai/); T.zeit('17:16'); assert.ok(T.da('baum-an'));
  T.zeit('19:10'); for (let i = 0; i < 14; i++) T.lauf(5000); assert.equal(T.fig('sturmwind')?.als?.ansicht, 'winter', 'der Kapitän steht im Wintermantel auf dem Steg');
  T.zeit('11:00', { tag: T.welt.lage.tag + 1 }); T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum'), 'auch am nächsten Tag');
  T.sprich('petersen'); T.wahl(/Auskunft/); T.wahl(/wieder weg/); T.lauf(5100); T.lauf(5100); assert.ok(!T.da('wintertraum') && T.da('markt'));
  T.sprich('petersen'); T.wahl(/Auskunft/); T.wahl(/kein Schnee/); assert.equal(T.s().flags['eigentuemer-jahreszeit'], 'winter'); T.lauf(5100); T.lauf(5100); assert.ok(T.da('wintertraum'), 'der Schalter unter dem Tresen');
});

test('Fotostellen: jede liegt frei, wartet auf ihren Augenblick und kommt dann ins Album', () => {
  const T = spiel({ zeit: '12:00' }); const wo = n => T.punkt(`foto-${n}`);
  for (const [id, at] of MOTIVE) { assert.ok(G.frei(...at), id); assert.ok(wo(id), id); }
  for (const [id, zeit, wetter] of [['sonne', '07:00', 'schoen'], ['regen', '12:00', 'regen'], ['blitz', '12:00', 'gewitter'], ['schnee', '12:00', 'schnee'], ['moewen', '12:00', 'schoen'], ['markt', '12:01', 'schoen'], ['bruecke', '12:02', 'schoen'], ['laternen', '18:00', 'schoen'], ['licht', '20:01', 'schoen'], ['turm', '21:30', 'schoen']]) {
    if (!['moewen', 'markt', 'bruecke'].includes(id)) { T.zeit(id === 'sonne' ? '12:00' : '07:00', { wetter: 'schoen' }); wo(id); assert.ok(!T.kann(/Abdrücken/), `${id} geht zur falschen Zeit`); }
    T.zeit(zeit, { wetter }); wo(id); T.wahl(/Abdrücken/); assert.ok(T.album(`m-${id}`, 'motive'), id); assert.match(wo(id), /habt ihr/);
  }
});

test('Klang: Wellen am Becken, jeder Akt hat seine Musik, die Möwe ruft nur, wer im Hafen steht', () => {
  const T = spiel({ zeit: '11:00', x: 176.5, y: 176.5 }); T.lauf(3000); assert.ok(T.e.kulisse?.rauschen, 'keine Wellen');
  for (let i = 0; i < 30; i++) T.lauf(5000); assert.ok(T.e.toene.some(t => Array.isArray(t) && t[0].f2 < t[0].f), 'keine Möwe');
  const n = T.e.toene.length; T.geh('park-info-ha', 5.5, 6.5); for (let i = 0; i < 30; i++) T.lauf(5000); assert.equal(T.e.toene.slice(n).filter(t => Array.isArray(t)).length, 0);
});

test('Schichten Funde und Winter: zeichnen frisch, benutzt, bei Schnee, Nacht, ohne Ansicht, ohne zu werfen; das Fernrohr führt die Kamera und lässt wieder los', () => {
  const D = paket.schichten.find(q => q.id === 'hafenstadt-dinge'), W = paket.schichten.find(q => q.id === 'hafenstadt-winter'), T = mitTasche({ zeit: '11:00' }), view = { x0: 150, y0: 90, x1: 232, y1: 244 };
  const c = (x = {}) => ({ L: T.welt.lage, t: 1000, echt: 1000, view, karte: 'park', TILE: 32, s: T.s(), hell: { dunkel: 0.8 }, v: { zoom: 1 }, blase() {}, ...x }), alles = o => { for (const S of [D, W]) for (const was of ['takt', 'boden', 'figuren', 'kronen', 'licht']) S[was]?.(...(was === 'takt' ? [o, 100] : was === 'licht' ? [o] : [fakeG(), o])); };
  alles(c()); alles(c({ view: undefined })); FERN.neu = 0;
  for (const F of FUNDE) T.s().flags[H(`t-${F.id}`)] = T.welt.lage.ms - 3000; T.s().flags[H('logbuch')] = 6; alles(c());
  T.s().flags['eigentuemer-jahreszeit'] = 'wintertraum'; T.zeit('20:30'); T.lauf(5100); T.lauf(5100); for (let i = 0; i < 20; i++) alles(c()); assert.ok(W.licht(c()).length >= 7, 'Baum, Buden, Strahler leuchten');
  Object.assign(FERN, { x: 300, y: 200, breit: 40, neu: 1 }); alles(c()); assert.equal(D.blick('park').x, 300); assert.equal(D.blick('ibiza'), null); alles(c({ echt: 7600, u: { x: 206.5, y: 187.5 } })); assert.deepEqual(D.blick('park'), { x: 206.5, y: 187.5, zoom: 1 }); alles(c({ echt: 20000 })); assert.equal(D.blick('park'), null);
});
