// Rahmen-Ergänzung, die das Paket nacht braucht: ziel-ort nimmt die Kennung eines Punkts (dieselben Zeilen wie im Paket dschungel). Gemessen daran, was gemalt wird
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/kern.js';
import { welt, geh, bild } from './nacht-hilfe.mjs';

test('Rahmen: Die goldene Spur führt bis genau vor einen Punkt und bleibt im selben Ort liegen; ein Ort gilt weiter, sobald man ihn betritt', () => {
  const T = welt({ zeit: '21:00' }), F = () => T.S().flags, PU = 'nacht-ventil', hin = (x, y) => { geh(T, 'park', x, y); bild(T); return F()['ziel-ort']; };
  const [x, y] = K.ortDaten(PU).spots.treff[0]; assert.deepEqual([K.ortDaten(PU).map, x, y], ['park', 250.5, 296.5]); assert.equal(K.ortDaten('gibt-es-nicht'), null);
  F()['ziel-ort'] = PU; assert.equal(hin(265.5, 306), PU, 'schon auf dem Kesselplatz, die Spur bleibt'); assert.equal(T.welt.hud().ziel, K.REG.punkte.get(PU).name);
  assert.equal(hin(x + 3, y), PU); assert.equal(hin(x + 1, y), undefined, 'davor ist sie weg');
  F()['ziel-ort'] = 'park.kesselplatz'; assert.equal(hin(265.5, 306), undefined);
});
