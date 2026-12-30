// Abnahme des Bereichs „Gäste, Essen, Shops, Hotels und Angebote“ (docs/park/STAND.md): was über mehrere Pakete geht, gemessen in der laufenden Welt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { park } from '../../js/park/simwelt.js';
import * as B from '../../js/park/besucher/bild.js';
import { HOCKER } from '../../js/park/besucher/terrasse.js';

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
