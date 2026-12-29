// Park-Welt, Paket „kueche“: zwei kleine Ergänzungen am Rahmen (js/ibiza/kern.js), die Karten und Türen des Parks brauchen. Ohne sie bleibt alles, wie es war
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { preis, zugang, REG } from '../../js/ibiza/kern.js';

test('Rahmen: nurEuro zeigt den Zettel statt Sats, sonst bleibt die Zahl; zu und sonst dürfen mit k rechnen', () => {
  const T = testWelt(); T.view(); const k = T.welt.kontext();
  assert.deepEqual(preis({ zettel: 'auf den Zettel', nurEuro: true }, { euro: 13 }, k), { sats: 0, rechnung: 0, euro: 13 });
  assert.equal(preis({ zettel: 'auf den Zettel' }, { euro: 13 }, k).rechnung, 13 * 1500);
  assert.equal(preis({}, { euro: 13 }, k).sats, 13 * 1500);
  const alt = REG.orte.get('park.heli'), stelle = o => REG.orte.set('park.heli', { id: 'park.heli', zugang: [], wirkt: {}, tags: [], klang: [], ...o });
  try {
    stelle({ offen: () => false, zu: q => `Tag ${q.l.tag}` }); assert.deepEqual(zugang('park.heli', k), { ok: false, grund: `Tag ${k.l.tag}`, art: 'zu', ort: 'park.heli' });
    stelle({ offen: () => false }); assert.equal(zugang('park.heli', k).grund, 'Geschlossen.');
    stelle({ zugang: [{ wenn: () => false, sonst: q => `Um ${q.l.zeit}.` }] }); assert.equal(zugang('park.heli', k).grund, `Um ${k.l.zeit}.`);
    stelle({ zugang: [{ wenn: () => false, sonst: 'Nein.' }] }); assert.equal(zugang('park.heli', k).grund, 'Nein.');
  } finally { if (alt) REG.orte.set('park.heli', alt); else REG.orte.delete('park.heli'); }
});
