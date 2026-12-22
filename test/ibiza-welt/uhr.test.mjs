// Ibiza-Welt: Weltuhr (Urlaubszeit, Phasen, Themenabende, Ereignisse, Wetter mit „nach der Flut“)
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import { uhr, lage, stelle, setWetter, wetter, ereignisZeit, ereignisZeiten, ereignisseAm, tagBeginn, tageslicht, PHASEN, TAG_MS, NACHFLUT_MS } from '../../js/ibiza/uhr.js';
import { showers, rainDay } from '../../js/quest/ibiza-weather.js';
import probe from './probe/paket.js';

K.installiere(probe);
const T0 = Date.UTC(2027, 7, 3, 9, 0);

test('Urlaubszeit: ein Tag von 05:30 bis 00:30 dauert 95 Minuten, hängt nur an der Uhr, verschiebt sich von Tag zu Tag', () => {
  stelle({ versatz: 0 });
  assert.equal(TAG_MS, 95 * 60_000);
  const a = uhr(tagBeginn(12)), b = uhr(tagBeginn(12) + TAG_MS - 1), c = uhr(tagBeginn(12) + TAG_MS);
  assert.deepEqual([a.tag, a.zeit, a.phase, b.tag, b.zeit, b.phase, c.tag, c.zeit], [12, '05:30', 'frueh', 12, '00:29', 'nacht', 13, '05:30']);
  assert.equal(uhr(T0).zeit, uhr(T0).zeit, 'gleiche Uhr, gleiche Zeit (beide Spieler, jeder Neustart)');
  assert.equal(uhr(tagBeginn(12) + 5 * 60_000).zeit, '06:30', 'eine Urlaubsstunde = fünf echte Minuten');
  const tage = [0, 1, 2, 3, 4, 5, 6].map(d => uhr(T0 + d * 86_400_000).phase);
  assert.ok(new Set(tage).size >= 4, `wer immer zur selben echten Zeit spielt, sieht verschiedene Tageszeiten: ${tage}`);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7].map(d => uhr(tagBeginn(d)).wt), [0, 1, 2, 3, 4, 5, 6, 0]);
  // Phasen decken den Tag lückenlos ab
  for (let i = 1; i < PHASEN.length; i++) assert.equal(PHASEN[i].a, PHASEN[i - 1].b);
  assert.deepEqual([PHASEN[0].a, PHASEN[PHASEN.length - 1].b], [K.TAG0, K.TAG1]);
});

test('Stellen zum Testen: Uhrzeit und Wochentag springen vorwärts', () => {
  stelle({ versatz: 0 });
  const vor = uhr(T0), u = stelle({ zeit: '18:30', tag: 'sa' }, T0);
  assert.deepEqual([u.zeit, K.WT[u.wt], u.phase], ['18:30', 'sa', 'abendessen']);
  assert.ok(u.ms > vor.ms);
  assert.equal(stelle({ zeit: '00:15' }, T0).zeit, '00:15');
  stelle({ versatz: 0 });
});

test('Themenabend und Ereignisse: je Tag aus dem Seed, für beide gleich; die Lage trägt sie und ihr Kennzeichen', () => {
  stelle({ versatz: 0 }); setWetter('schoen');
  // gewürfelt, bis zu dreimal am Tag (mal: 3, chance 0,5), jedes Mal in seinem Drittel des Fensters
  const E = K.REG.ereignisse.get('probe-regenbogen'), tage = Array.from({ length: 200 }, (_, i) => ereignisZeiten(E, i));
  const n = tage.flat().length;
  assert.ok(n > 240 && n < 360, `im Schnitt anderthalbmal am Tag (${n} in 200 Tagen)`);
  assert.ok(tage.some(t => t.length === 0) && tage.some(t => t.length === 3));
  assert.deepEqual(ereignisZeiten(E, 17), ereignisZeiten(E, 17));
  for (const t of tage) t.forEach((z, i) => assert.ok(z.von >= 9 * 60 && z.bis <= 18 * 60 && z.bis - z.von === 20 && (!i || z.von >= t[i - 1].bis), 'im Fenster, hintereinander'));
  // geplant, mehrmals am Tag (um als Liste)
  assert.deepEqual(ereignisZeiten(K.REG.ereignisse.get('probe-bus'), 5), [{ von: 570, bis: 600 }, { von: 930, bis: 960 }]);
  // Augenblicke im Ereignis: zwei bis vier Tore je Spiel, im Spiel, nie zwei zugleich
  const Tor = K.REG.ereignisse.get('probe-tor'), zahlen = new Set();
  for (let tag = 0; tag < 60; tag++) {
    const tore = ereignisZeiten(Tor, tag);
    zahlen.add(tore.length);
    tore.forEach((z, i) => assert.ok(z.von >= 1200 && z.bis <= 1290 && z.bis - z.von === 2 && (!i || z.von > tore[i - 1].bis), `Tag ${tag}: Tor ${i}`));
    assert.deepEqual(ereignisseAm(tag).filter(x => x.E.id === 'probe-tor').map(x => x.z), tore);
  }
  assert.deepEqual([...zahlen].sort(), [2, 3, 4]);
  assert.deepEqual(ereignisZeit(Tor, 3), ereignisZeiten(Tor, 3)[0]);
  assert.deepEqual(ereignisseAm(3).find(x => x.E.id === 'probe-alarm').z, { von: 840, bis: 885 });
  stelle({ zeit: '14:10', tag: 'mo' }, T0);
  const L = lage(T0, T0);
  assert.deepEqual([L.ereignisse, L.thema], [['probe-alarm'], null]);
  stelle({ zeit: '19:00' }, T0);
  const A = lage(T0, T0);
  assert.deepEqual([A.ereignisse, A.thema], [[], 'probe-weiss']);
  assert.notEqual(L.sig, A.sig);
  stelle({ zeit: '19:00', tag: 'di' }, T0);
  assert.equal(lage(T0, T0).thema, null, 'nur montags');
  // Ereignis mit Bedingung der Welt: bei Regen kein Regenbogen
  const tag = tage.findIndex(t => t.length), z = ereignisZeit(E, tag), ms = tagBeginn(tag) + (z.von + 5 - K.TAG0) * K.MIN_MS;
  stelle({ versatz: 0 });
  assert.ok(lage(ms, ms).ereignisse.includes('probe-regenbogen'));
  setWetter('regen'); assert.ok(!lage(ms, ms).ereignisse.includes('probe-regenbogen')); setWetter('schoen');
  // die eigene Uhr kann der Welt voraus sein (Schlafen): dritter Wert von lage, steht in vor
  const vor = lage(ms, ms, 3_600_000);
  assert.deepEqual([vor.ms - lage(ms, ms).ms, vor.vor], [3_600_000, 3_600_000]);
});

test('Wetter: schließt an das vorhandene Unwetter an, danach gilt „nach der Flut“', () => {
  setWetter(null);
  const off = new Date(T0).getTimezoneOffset() * 60_000;
  let tag = Math.floor(T0 / 86_400_000) + 1, s;
  for (; !s; tag++) s = rainDay(tag) && showers(tag).find(x => x.peak >= 0.45) ? { tag, sh: showers(tag).find(x => x.peak >= 0.45) } : null;
  const t0 = s.tag * 86_400_000 + off + s.sh.at, ende = s.sh.build + s.sh.pour + s.sh.ease + s.sh.drain;
  const guss = wetter(t0 + s.sh.build + s.sh.pour - 1000), nach = wetter(t0 + ende + 60_000), spaeter = wetter(t0 + ende + NACHFLUT_MS + 60_000);
  assert.ok(guss.regen && guss.flut && guss.nass && !guss.schoen, 'Guss: Regen und Land unter');
  assert.ok(nach.nachflut && nach.klar && !nach.schoen && nach.nass && nach.nach > 0.9, 'nach der Flut: klar, aber nicht schön');
  assert.ok(!spaeter.nachflut || showers(s.tag).length > 1, 'danach wieder schön');
  setWetter('nachflut'); assert.equal(wetter().key, 'n'); setWetter('schoen');
  for (const m of [330, 600, 1100, 1300, 1469]) { const l = tageslicht(m); assert.ok(l.every(Number.isFinite) && l[3] >= 0 && l[3] <= 0.5); }
  assert.equal(tageslicht(700)[3], 0, 'mittags kein Schleier');
});
