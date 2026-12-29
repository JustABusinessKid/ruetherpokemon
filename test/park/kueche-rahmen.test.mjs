// Park-Welt, Paket „kueche“: zwei kleine Ergänzungen am Rahmen (js/ibiza/kern.js), die Karten und Türen des Parks brauchen. Ohne sie bleibt alles, wie es war
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt } from './hilfe.mjs';
import { schreibeAn } from '../../js/park/kueche/zettel.js';
import { preis, zugang, stellen, REG } from '../../js/ibiza/kern.js';
import { stand } from '../../js/ibiza/figuren.js';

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

test('Rahmen: isst setzt die Gruppe an nahe Plätze, die nicht zur Theke gehören; weit weg bleibt sie stehen', () => {
  const T = testWelt(); T.welt.stelle({ zeit: '12:00' });
  REG.karten.set('probe-isst', { id: 'probe-isst', name: 'Probe', isst: { ort: 'park-kesselhaus.gastraum', platz: 'sitz' }, posten: [{ id: 'probe-x', name: 'x', wirkung: { laune: 1 } }] });
  try {
    const p = stellen('park-kesselhaus.gastraum', 'sitz')[0];
    T.view('park-kesselhaus', p[0] + 1, p[1]); T.welt.oeffneKarte('probe-isst');
    assert.equal(T.welt.pose?.art, 'sitzt'); assert.ok(Math.hypot(T.welt.pose.pl[0].x - p[0], T.welt.pose.pl[0].y - p[1]) < 5);
    const U = testWelt(); U.welt.stelle({ zeit: '12:00' }); U.view('park', 280.5, 420.5); U.welt.oeffneKarte('probe-isst');
    assert.equal(U.welt.blatt.art, 'karte'); assert.equal(U.welt.pose, null);
  } finally { REG.karten.delete('probe-isst'); }
});

test('Rahmen: Besuch mit frei kommt nur, wenn nichts offen ist, und im Freien aus der nächsten Tür', () => {
  const T = testWelt(); T.welt.stelle({ zeit: '21:45' }); const v = T.view('park', 280.5, 420.5), k = T.welt.kontext();
  schreibeAn(k, { name: 'Pils', wo: 'Hafenkneipe', euro: 4 }); // abends bringt Frau Quittek den Zettel: besuch mit frei, jede Minute neu versucht
  T.welt.tasche(); T.vor(3); assert.equal(T.welt.blatt.art, 'tasche', 'die Tasche bleibt offen');
  T.welt.zu(); T.vor(2); assert.equal(T.welt.blatt?.name, 'Frau Quittek');
  const l = T.welt.figuren.figs.find(f => f.id === 'kueche-quittek').lokal.leg, d = (x, y) => Math.hypot(x - v.u.x, y - v.u.y);
  assert.ok(d(l.x0, l.y0) <= Math.min(...T.welt.figuren.N.kanten.park.map(q => d(q.x, q.y))) + 3, 'aus der nächsten Tür');
  const steht = () => { const f = T.welt.figuren.figs.find(q => q.id === 'kueche-quittek'), p = stand(T.welt.figuren, f, T.welt.lage); return d(p.x, p.y); };
  assert.ok(steht() < 9, `sie ist gleich zu sehen, auch wenn die Tür weit weg ist: ${steht()}`); T.welt.takt(16); T.e.t += 6000; T.welt.takt(16); assert.ok(steht() < 4, `und kommt heran: ${steht()}`);
});

test('Beschriftung der Figuren: „fi“ bleibt lesbar (der Abstand schaltet die Ligatur der Pixelschrift ab, bevor gemessen wird)', async () => {
  const { readFile } = await import('node:fs/promises'), t = await readFile(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), f = t.slice(t.indexOf('function pixelText('), t.indexOf('function pixelText(') + 900);
  assert.ok(f.indexOf('g.letterSpacing') > 0 && f.indexOf('g.letterSpacing') < f.indexOf('measureText'));
});
