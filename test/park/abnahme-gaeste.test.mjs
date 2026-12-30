// Abnahme des Bereichs „Gäste, Essen, Shops, Hotels und Angebote“ (docs/park/STAND.md): was über mehrere Pakete geht, gemessen in der laufenden Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { park } from '../../js/park/simwelt.js';
import * as B from '../../js/park/besucher/bild.js';
import { HOCKER } from '../../js/park/besucher/terrasse.js';
import { frisch, waehle, wahl, punkt, fertig, S } from './hotels-hilfe.mjs';
import { heute, schick } from '../../js/park/kueche/zettel.js';
import polar from '../../js/park/hotels/polar.js';
import { ZUSATZ_ORTE as ORTE } from '../../js/park/orte/index.js';
import { BAHNEN } from '../../js/park/bahnen/plan.js';
import { kamerasVon, zustand } from '../../js/park/bild/bahnen.js';

const steh = (T, karte, x, y, zeit) => { T.v = T.view(karte, x, y, 3); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); for (let i = 0; i < 60; i++) T.welt.takt(50); };
const drin = (T, name) => park(T.welt.kontext()).lies('gaeste').orte.find(o => o.name === name).drin;

test('Terrasse am Dampfkessel: 80 Hocker, mittags sitzen so viele da, wie die Simulation zählt, nachts und bei Gewitter niemand', () => {
  assert.equal(HOCKER.flat().length, 80); const T = testWelt({ wetter: 'schoen' }), am = () => B.M.gruppen.filter(g => g.tisch), koepfe = () => am().reduce((n, g) => n + g.koepfe.length, 0);
  steh(T, 'park', 247, 315, '12:30'); const sim = drin(T, 'Der Dampfkessel'); assert.ok(sim >= 28 && Math.abs(koepfe() - Math.min(80, sim)) <= 12, `${koepfe()} am Tisch, Simulation ${sim}`);
  for (const g of am()) for (const k of g.koepfe) assert.ok(HOCKER.flat().some(([x, y]) => Math.hypot(x - k.sitz[0], y - k.sitz[1]) < 0.01), 'jeder auf einem eigenen Hocker'); assert.equal(new Set(am().flatMap(g => g.koepfe.map(k => k.sitz.join()))).size, koepfe());
  steh(T, 'park', 247, 315, '23:30'); assert.equal(koepfe(), 0);
  const G = testWelt({ wetter: 'gewitter' }); steh(G, 'park', 247, 315, '15:30'); assert.ok(G.welt.kontext().l.wetter.gewitter, 'es gewittert'); assert.equal(koepfe(), 0);
});

test('Hotelgäste: morgens ist die Schornstein-Lounge besetzt, abends nach Parkschluss Kneipe, Hotelbar und Eisbar', () => {
  const T = testWelt({ wetter: 'schoen' }); let fruehstueck = 0; for (const zeit of ['07:30', '08:00', '08:30', '09:00']) { steh(T, 'park', 247, 315, zeit); fruehstueck = Math.max(fruehstueck, drin(T, 'Schornstein-Lounge')); } assert.ok(fruehstueck >= 28, `Frühstück ${fruehstueck}`);
  const abend = {}; for (const zeit of ['20:30', '21:00', '21:30']) { steh(T, 'park', 247, 315, zeit); for (const n of ['Hafenkneipe', 'Hotelbar im Hafenhotel', 'Eisbar']) abend[n] = Math.max(abend[n] ?? 0, drin(T, n)); }
  for (const n in abend) assert.ok(abend[n] >= 28, JSON.stringify(abend));
});

test('Butlerservice im Herz der Pyramide: Bad, Getränk auf den Zettel, Sakkos, Schuhe', () => {
  const T = frisch('18:00', ['park-u-herz-der-pyramide', 14, 9]), k = () => T.welt.kontext(), los = re => { T.welt.zu(); T.welt.sprich('hotels-butler'); waehle(T, re); };
  los(/trinken/); assert.deepEqual(heute(k()).posten.map(p => [p.n, p.e]), [['Cognac vom Butler', 14]]);
  los(/Feines/); assert.ok(schick(k()), 'alle fein'); T.welt.zu(); T.welt.sprich('hotels-butler'); assert.ok(!wahl(T).some(t => /Feines/.test(t)));
  los(/Schuhe/); T.vor(1); T.welt.zu(); T.welt.sprich('hotels-butler'); assert.ok(!wahl(T).some(t => /Schuhe/.test(t)), 'einmal am Tag');
  T.welt.zu(); punkt(T, 'hotels-butlerbad'); fertig(T, 'hotels-butlerbad'); assert.equal(S(T).einmal['hotels-butlerbad'], T.welt.lage.tag);
});

test('Polarforschungsstation: In jeder der 80 Kabinen und im Funkraum hört man Funk', () => {
  const zimmer = Object.keys(ORTE).filter(o => /^park-polarhotel-og\d\.zimmer-/.test(o)), ohne = zimmer.filter(o => !polar.orte[o]?.klang?.[0].musik); assert.equal(zimmer.length, 80); assert.deepEqual(ohne, []); assert.ok(polar.orte['park-polarhotel-og1.funkraum'].klang[0].musik.noten.some(n => n > 0));
});

test('Kassenhalle: zwei Kassen und der Gästeservice sind besetzt und nennen die Preise der Dokumente', () => {
  const T = testWelt({ wetter: 'schoen' }); steh(T, 'park-kassen', 5, 4, '10:00'); T.welt.sprich('besucher-kasse-1'); waehle(T, /kostet/); assert.equal(T.welt.blatt.text, 'Erwachsene 59 Euro, Kinder 42, Familie 185. Jahreskarte 150. Premium Day 45 dazu, VIP 200. Parken 6.');
  for (const id of ['besucher-kasse-2', 'besucher-service']) { T.welt.zu(); T.welt.sprich(id); assert.ok(T.welt.blatt?.text.length > 10, id); }
});

test('Onride-Kameras: an jeder großen Achterbahn stehen zwei Masten neben der Strecke, und sie blitzen, wenn ein Zug vorbeifährt', () => {
  for (const x of ['dive', 'mlc', 'inka', 'familie', 'flug', 'eis']) { const l = kamerasVon(BAHNEN[x]); assert.equal(l.length, 2, x); assert.ok(l.every(q => Number.isFinite(q.x + q.y) && Math.hypot(q.zx, q.zy) > 0.99), x); }
  const b = BAHNEN.inka, p = ORTE[b.ein[0]].spots.einstieg[0], T = testWelt({ wetter: 'schoen', team: ['christian'] }); T.welt.stelle({ zeit: '13:00' }); T.v = T.view(b.halle, p[0], p[1], 1); T.vor(1); zustand().blitz.clear(); T.welt.starteAkt(`${b.id}-fahrt`);
  for (let i = 0; i < 900 && T.welt.akt; i++) { T.e.t += 250; T.welt.takt(250); for (const o of T.e.versetzt.splice(0)) T.v = T.view(o.karte, o.x, o.y, 1); } assert.deepEqual([...zustand().blitz.keys()].filter(q => q.startsWith('inka')), ['inka0', 'inka1']);
});
