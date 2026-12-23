// Ibiza-Welt, Paket „entdecken“: Pflichtprüfung des Rahmens. Diese Datei bleibt stehen; eigene Tests kommen in weitere Dateien
// test/ibiza-welt/entdecken-*.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { pruefePaket } from './hilfe.mjs';

test('Paket entdecken: Pflichtprüfungen des Welt-Rahmens', () => pruefePaket('entdecken'));

test('Bei Regen und Flut sitzt oder arbeitet keine der beiden draußen: Dr. Seidel und Chema bleiben unter Dach', async () => {
  const { ORTE } = await import('../../js/ibiza/index.js'), F = await import('../../js/ibiza/figuren.js'), { testWelt } = await import('./hilfe.mjs'), { stelle } = await import('../../js/ibiza/uhr.js');
  for (const wetter of ['regen', 'flut']) { stelle({ versatz: 0 }); const T = testWelt({ wetter }); T.view('out', 60, 60); T.welt.stelle({ zeit: '05:50', tag: 'di', wetter });
    for (let i = 0; i < 100; i++) { T.vor(10); for (const id of ['entdecken-seidel', 'entdecken-paco']) { const p = F.stand(T.welt.figuren, F.figur(T.welt.figuren, id), T.welt.lage, { n: 20 }); if (p?.e?.ort) assert.notEqual(ORTE[p.e.ort].map, 'out', `${id} ${T.welt.lage.zeit} ${wetter}: ${p.e.ort}`); } } }
});
