// Rahmen, Ergänzung aus dem Paket „maschinen“: at: [x, y] an einem gewöhnlichen Planeintrag stellt die Figur auf genau dieses Feld (js/ibiza/figuren.js baue).
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, ORTE } from './hilfe.mjs';
import { REG, installPaket } from '../../js/ibiza/kern.js';
import { baue } from '../../js/ibiza/figuren.js';

test('Planeintrag mit at: Die Figur steht auf dem genannten Feld, wer sie begleitet, daneben', () => {
  if (!REG.pakete.has('probeat')) installPaket({ id: 'probeat', figuren: [
    { id: 'probeat-a', name: 'A', tag: [{ von: '05:30', weg: true }, { von: '09:00', ort: 'park.kesselplatz', at: [257, 316] }, { von: '12:00', ort: 'park.kesselplatz', at: [240, 305] }] },
    { id: 'probeat-b', name: 'B', tag: [{ von: '05:30', weg: true }, { von: '09:00', mit: 'probeat-a' }] }] });
  const W = baue(KARTEN, ORTE), wo = id => { const f = W.figs.find(q => q.id === id), E = f.plan.filter(e => !e.weg); return E.map(e => [e.x, e.y]); };
  assert.deepEqual(wo('probeat-a'), [[257.5, 316.5], [240.5, 305.5]]);
  assert.deepEqual(wo('probeat-b').map(([x]) => Math.round(x * 10) / 10), [258.4, 241.4]);
});
