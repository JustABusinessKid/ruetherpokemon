// Paket „bekannte“: der Tageslauf der fünf Rüthers im Park (js/park/bekannte/ruethers.js) und was er mit einem macht.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spiel, K, F } from './bekannte-hilfe.mjs';
import { ORTE, testWelt } from './hilfe.mjs';
import bekannte from '../../js/park/bekannte/index.js';
import { setSimulation } from '../../js/park/simwelt.js';
import { TISCH, HI, CH, MI, RA, VI, PLATZ } from '../../js/park/bekannte/ruethers.js';

const kurz = id => id.slice(9);
const sim = (leitung, ablaeufe = []) => setSimulation(() => ({ tick() {}, lies: m => (m === 'leitung' ? leitung : m === 'sicherheit' ? { ablaeufe } : null), befehl: () => ({ ok: true }), speichern: () => ({}) }));

test('Um Punkt sechs sitzt Hildegard am langen Tisch im Tempelsaal; Micha ist vorher am Serverraum, Christian im Büro, Ramona in vier Läden, Viktor nirgends am Wasser', () => {
  const T = spiel({ zeit: '14:50' }), wo = id => K.REG.figuren.get(id).tag.filter(e => !e.weg).map(e => e.ort);
  assert.equal(T.fig('christian').e.ort, 'park-gaenge.buero'); assert.equal(T.fig('micha').e.ort, 'park-gaenge.serverraum');
  T.zeit('18:00'); const p = T.fig('hildegard'); assert.equal(p.karte, 'park-pyramide'); assert.equal(p.haltung, 'sitzt'); assert.ok(Math.hypot(p.x - TISCH.x, p.y - TISCH.y) < 1.7);
  for (const id of [MI, RA, VI]) assert.equal(T.fig(kurz(id)).haltung, 'sitzt', id); assert.doesNotMatch(T.sprich('hildegard'), /Alle anderen sind zu spät/);
  assert.ok(new Set(wo(RA).filter(o => /schiffskammer|mechanikerladen|tempelwaechter|arktisstation/.test(o)).map(o => o.split('.')[0])).size >= 4);
  assert.equal(new Set(Object.values(PLATZ)).size, 5);
  const NASS = /hafenbecken|hafenrundfahrt|sturmbucht|rafting|wildwasser|kanal|steg|grotte|leuchtturm|einstieg|wc-/;
  for (const o of wo(VI)) { assert.ok(!NASS.test(o) && !ORTE[o].tags.some(t => /wasser|kanal/.test(t)), `Viktor am Wasser: ${o}`); }
});
test('Hildegards Auftrag: Wer Christian Bescheid sagt, sieht ihn um sechs am Tisch, isst mit und bekommt Stullen; wer es vertrödelt, hört am nächsten Tag davon', () => {
  const T = spiel({ zeit: '14:30' }), karte = ORTE['park-gaenge.buero'].rect;
  T.sprich('hildegard'); T.wahl(/zu tun/); assert.match(T.text(), /Tempelsaal in der Pyramide/); assert.equal(T.s().flags['ziel-ort'], 'park-gaenge.buero'); T.wahl(/nachher/);
  T.geh('park-gaenge', karte[0] + 3, karte[1] + 6); T.sprich('christian'); assert.match(T.wahl(/Um sechs ist Essen/), /Wecker/); assert.ok(!T.kann(/Um sechs ist Essen/));
  T.zeit('18:05'); T.geh('park-pyramide', 9, 9); const p = T.fig('christian'); assert.equal(p.karte, 'park-pyramide'); assert.equal(p.haltung, 'sitzt');
  assert.match(T.sprich('hildegard'), /Konfirmation/); assert.equal(T.hat('bekannte-stulle'), 2); assert.ok(T.album('sechs'));
  T.welt.stelle({ zeit: '18:06', werte: { satt: 30 } }); const satt = 30; T.sprich('hildegard'); T.wahl(/dazu/); T.welt.weiter(); assert.equal(T.welt.akt?.id, 'bekannte-abendessen'); for (let i = 0; i < 80 && T.welt.akt; i++) T.lauf(250);
  assert.ok(!T.welt.akt && T.s().werte.satt > satt + 40); assert.ok(T.buch(/Alle fünf/)); T.sprich('hildegard'); assert.ok(!T.kann(/dazu/), 'einmal am Tag');
  T.zeit('19:40'); T.geh('park', 300, 200); assert.notEqual(T.fig('christian').karte, 'park-pyramide', 'danach ist er wieder in seinem Tag');
  const O = spiel({ zeit: '17:55' }), da = () => K.zugang(TISCH.ort, O.welt.kontext()).ok; assert.ok(!da(), 'ohne Tisch und ohne Hildegard kommt keiner hinein'); O.sprich('hildegard'); O.wahl(/um sechs mit/); assert.ok(da()); O.zeit('19:20'); assert.ok(!da(), 'danach gilt wieder das Buch');
  const V = spiel({ zeit: '14:30' }); V.sprich('hildegard'); V.wahl(/zu tun/); V.wahl(/nachher/); V.zeit('18:20'); V.sprich('christian'); assert.match(V.wahl(/Um sechs ist Essen/), /nach sechs/); V.nacht(); assert.match(V.sprich('hildegard'), /leer/);
});
test('Erster Abend: „Man hört“ sagt nach der ersten Stunde, wo um sechs gegessen wird; wer Hildegard fragt oder eingeladen ist, tippt am Tisch auf den Tisch', () => {
  const T = testWelt({ team: ['christian', 'hildegard', 'micha'] }), S = T.welt.stand, hoert = () => (bekannte.gehoert(T.welt.kontext())[0]?.ort ?? null); T.view('park-pyramide', 10, 10);
  T.welt.stelle({ zeit: '12:30' }); T.vor(1); assert.equal(hoert(), null); { const O = T.welt.kontext(); assert.match(bekannte.gehoert({ ...O, l: { ...O.l, min: 1000 } })[0].text, /sagt es vorher Hildegard/); } (S.merk[HI] ||= {}).tisch = T.welt.lage.tag; assert.equal(hoert(), 'park-pyramide.empfang'); S.flags['einzug-schritt'] = 4; assert.equal(hoert(), null, 'erst der Rundgang'); delete S.flags['einzug-schritt'];
  T.welt.stelle({ zeit: '17:58', werte: { satt: 30 } }); T.vor(1); T.welt.zu(); assert.ok(K.zugang(TISCH.ort, T.welt.kontext()).ok, 'Madame Zineb lässt die Gruppe durch'); assert.equal(hoert(), TISCH.ort); T.welt.punkt('bekannte-tafel'); assert.equal(T.welt.akt?.id, 'bekannte-abendessen'); for (let i = 0; i < 80 && T.welt.akt; i++) T.welt.takt(250);
  assert.equal(S.zaehler['bekannte-tisch'], 1); assert.equal(hoert(), null); assert.ok(S.werte.satt > 60);
});
test('Sie reagieren auf Preise und Störfälle, und ohne Simulation reden sie auch', () => {
  try {
    sim({ preise: { erwachsene: 99, premium: 90 }, listenpreise: { erwachsene: 59, premium: 45 }, gaeste: { imPark: 3210 } }, [{ id: 1, art: 'strom', name: 'Stromausfall', schwere: 2, ort: { x: 10, y: 10, name: 'Umspannwerk', sektor: 'betrieb' }, schritt: 'x', schrittNr: 1, schritte: 3 }]);
    const T = spiel({ zeit: '14:30' }); T.s();
    assert.match(T.sprich('micha'), /Strom weg/); assert.match(T.sprich('christian'), /Strom ist weg/); T.sprich('christian'); assert.match(T.wahl(/ein bisschen hoch/), /99 Euro/); T.sprich('christian'); assert.match(T.wahl(/Wie läuft/), /Stromausfall/);
    T.sprich('hildegard'); T.sprich('hildegard'); assert.match(T.wahl(/Bratwurst/), /aufgeschlagen/);
  } finally { setSimulation(null); }
  const T = spiel({ zeit: '14:30' }); for (const w of ['hildegard', 'christian', 'micha', 'ramona', 'viktor']) assert.ok(T.sprich(w).length > 20, w); T.sprich('christian'); assert.ok(!T.kann(/Preise/)); assert.match(T.wahl(/Wie läuft/), /Läuft/);
});
test('Jeder Planeintrag hat seinen eigenen Spruch, den man auch zu hören bekommt, bei Sonne wie bei Regen', () => {
  const M = z => +z.slice(0, 2) * 60 + +z.slice(3), Z = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; let n = 0;
  for (const wetter of ['schoen', 'regen']) { const T = spiel({ wetter }); for (const id of [HI, CH, MI, RA, VI, 'bekannte-moshe']) { const tag = K.REG.figuren.get(id).tag, zeiten = [...new Set(tag.map(e => e.von))];
    for (const [i, von] of zeiten.entries()) { const e = tag.find(q => q.von === von && (!q.wenn || q.wenn.wetter === wetter)); if (!e || e.weg) continue;
      T.zeit(Z(Math.min(M(von) + 41, i + 1 < zeiten.length ? M(zeiten[i + 1]) - 2 : 1439)), { wetter }); // quer durch den Park geht man eine halbe Stunde
      const p = T.fig(kurz(id)); assert.equal(p?.e?.tut, e.tut, `${id} ${von} ${wetter}`); assert.ok(T.sprich(kurz(id)).length > 15); n++; } } }
  assert.ok(n >= 80, `${n} Einträge`);
});
