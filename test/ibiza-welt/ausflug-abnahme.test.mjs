// Abnahme auf dem zusammengeführten Stand (26.12.2026): was erst mit der fertigen Karte und allen Paketen zusammen auffiel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { REG, ORTE } from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { KARTEN } from '../../js/quest/karten/index.js';
import { ohneZufall } from './hilfe.mjs';
import { welt, punkt, waehle, laufe, folge, geh, A } from './ausflug-hilfe.mjs';

const mitTaxiHin = () => { const T = welt({ zeit: '10:40' }); punkt(T, A('taxi')); waehle(T, /Einsteigen/); waehle(T, /Zuhören/); folge(T); T.e.gesagt.length = 0; return T; };

test('Bus zurück: Die Gruppe steigt an der Haltestelle aus, nicht auf der Insel mitten im Kreisel', () => {
  ohneZufall();
  const T = mitTaxiHin(); T.welt.stelle({ zeit: '13:04' }); punkt(T, A('s-halt')); waehle(T, /nstellen|einsteigen/); laufe(T, 30);
  assert.equal(T.welt.blatt?.name, 'Busfahrer'); waehle(T, /Beim Fahrer/); T.welt.waehle(0); T.welt.takt(16);
  const o = folge(T), halt = ORTE.kreisel.spots.halt[0], insel = ORTE.kreisel.spots.treff[0];
  assert.equal(o.karte, 'out');
  assert.ok(Math.hypot(o.x + 0.5 - halt[0], o.y + 0.5 - halt[1]) < 2.5, `an der Haltestelle: ${JSON.stringify(o)}`);
  assert.ok(Math.hypot(o.x + 0.5 - insel[0], o.y + 0.5 - insel[1]) > 5, 'nicht auf der Verkehrsinsel');
});

test('Durchgemacht: Der Satz mit dem ersten Bus kommt an, auch wenn sich zum Tageswechsel andere Pakete melden', () => {
  ohneZufall();
  const T = mitTaxiHin(); T.welt.stelle({ zeit: '04:56' }); T.welt.takt(16); geh(T, 'stadt', 373.5, 318.5); T.e.gesagt.length = 0;
  laufe(T, 40);
  const satz = T.e.gesagt.find(x => /erste Bus zum Hotel fährt um 06:10/.test(x));
  assert.ok(satz, `Morgen danach fehlt: ${JSON.stringify(T.e.gesagt)}`);
  assert.match(satz, /^Halb sechs am Hafen/, 'als eigene Meldung, nicht hinter drei anderen');
  assert.equal(T.S().flags[A('morgen')], undefined, 'der Merker ist verbraucht');
  assert.ok(T.S().alben[A('album')]?.[A('s-durch')], 'Eintrag „Durchgemacht“');
});

test('Fertige Stadtkarte: Halte, Ankunft und Schlange stehen auf begehbaren Feldern, nicht unter Bus, Taxis oder im Wasser', () => {
  const T = welt({ zeit: '13:04' }), map = KARTEN.stadt.layouts[0].map, leg = KARTEN.stadt.legend;
  const frei = (x, y) => '.,:_=+P'.includes(map[Math.floor(y)]?.[Math.floor(x)]) || !!leg[map[Math.floor(y)]?.[Math.floor(x)]];
  for (const id of ['s-halt', 's-boot', 's-taxi']) { const s = F.stelleVon(REG.punkte.get(A(id)), ORTE); assert.equal(s.karte, 'stadt'); assert.ok(frei(s.x, s.y), `${id} auf ${s.x}/${s.y}: „${map[Math.floor(s.y)][Math.floor(s.x)]}“`); }
  for (const ort of ['stadt.bushalt', 'stadt.anleger', 'stadt.taxistand']) for (const platz of ['treff', 'halt', 'schlange']) for (const [x, y] of ORTE[ort].spots[platz] || []) assert.ok(frei(x, y), `${ort} ${platz} ${x}/${y}`);
  const Q = T.welt.figuren.schlangen.get(A('bus-stadt'));
  assert.equal(Q.karte, 'stadt'); assert.equal(Q.slots.length, 8, 'die Schlange hat Platz für acht');
  for (const [x, y] of Q.slots) assert.ok(frei(x, y), `Stellplatz der Schlange ${x}/${y}: „${map[Math.floor(y)][Math.floor(x)]}“`);
});
