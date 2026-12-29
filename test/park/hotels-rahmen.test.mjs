// Park-Welt, Paket „hotels“: was der Rahmen dafür dazubekommen hat. Ein Bereich unter freiem Himmel auf einer Karte mit Dach, Treppen heißen Treppe
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN, ORTE } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';

test('Terrasse des Hafenhotels: im Regen wird man nass, an der Bar daneben nicht', () => {
  const nass = ort => { const T = testWelt({ wetter: 'regen' }), [x, y] = K.stellen(ort, 'sitz')[0]; T.view('park-hafenhotel', Math.floor(x), Math.floor(y) + (ort.endsWith('bar') ? 0 : 1), 1); T.welt.stelle({ zeit: '12:00', wetter: 'regen' }); T.vor(10); return [K.gilt({ draussen: true }, T.welt.kontext()), T.e.save.park?.werte?.nass ?? T.welt.stand.werte.nass]; };
  const [aussen, a] = nass('park-hafenhotel.terrasse'), [innen, b] = nass('park-hafenhotel.hotelbar');
  assert.equal(aussen, true); assert.equal(innen, false); assert.ok(a >= 30, `Terrasse: ${a}`); assert.ok(b < 1, `Bar: ${b}`);
});
test('In keinem Obergeschoss heißt die Treppe „Ausgang“', () => {
  for (const [id, M] of Object.entries(KARTEN)) if (/-(og|ug)\d?$/.test(id)) for (const d of Object.values(M.legend)) if (d.enter && d.enter !== 'back' && !d.enter.startsWith('park:')) {
    assert.notEqual(d.name, 'Ausgang', id);
    if (d.name === 'Treppe') assert.ok(!M.labels.some(l => l[2] === 'Ausgang') && ORTE[d.enter], id);
  }
  assert.equal(KARTEN['park-kesselhaus-og1'].legend.x.name, 'Treppe'); assert.equal(KARTEN['park-kesselhaus'].legend.x.name, 'Ausgang');
});
