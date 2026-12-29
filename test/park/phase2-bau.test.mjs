// Paket „phase2“: Rechnung mit der fehlenden Fläche, Spatenstich, acht Tafeln bis zur Einladung, Nachbar, Rückbau, Bildschicht und feste Felder
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import { PARK } from '../../js/park/daten.gen.js';
import { rechne, kurz, DA, TEILE, achterbahn, UMRISS, F } from '../../js/park/phase2/flaeche.js';
import { Q, FLAGGE, baut, stufe, laeuft, schubHoehe, grundriss, TAFEL, DAUER, schicht as S } from '../../js/park/phase2/bild.js';
import { setSimulation } from '../../js/park/simwelt.js';
import { welt, um, naechste, bild, geh, waehle, kann, punkt, sprich, steht, laufe, fertig, hatte } from './nacht-hilfe.mjs';

const PROBEN = Q('proben'), neu = (zeit = '09:00', o = {}) => welt({ zeit, x: 88.5, y: 268.5, ...o }), stich = T => { punkt(T, Q('schild')); waehle(T, /Spatenstich/); T.welt.zu(); T.vor(2); T.welt.takt(16); return T; };

test('Fläche: 24.310 m² sind da, jedes Stück misst wie sein Vorbild, die Lücke steht offen da und verschwindet nur mit Ansage', () => {
  assert.equal(DA, 24310); const A = l => Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; assert.ok(Math.abs(A(PARK.phase2.umriss) - DA) < DA * 0.015, 'Umriss (gerundete Ecken, 24.558) und Angabe passen auf gut ein Prozent zusammen');
  const r = rechne({}); assert.equal(r.fehlt, r.braucht - DA); assert.equal(r.braucht, r.teile.reduce((s, t) => s + t.m2, 0) + r.wege); assert.ok(r.fehlt > 11000 && r.fehlt < 11400); assert.match(kurz(r), /11\.\d{3}/);
  const q = achterbahn(75), s = achterbahn(45), b = P => Math.max(...P.map(p => p[0])) - Math.min(...P.map(p => p[0])); assert.ok(Math.abs(b(q) / b(s) - 75 / 45) < 1e-9); assert.ok(b(q) > Math.max(...UMRISS.map(p => p[0])) - Math.min(...UMRISS.map(p => p[0])), 'allein die Achterbahn ist breiter als die Wiese');
  const berg = TEILE.filter(t => t.berg).map(t => t.id); assert.ok(rechne({ berg }).fehlt > 0, 'im Berg stapeln reicht nicht'); assert.ok(rechne({ hoehe: 60 }).fehlt > 0, 'kürzen allein reicht nicht'); assert.ok(rechne({ berg, hoehe: 60 }).fehlt < 0); assert.equal(rechne({ geschenkt: 3 }).fehlt, r.fehlt - 3);
  const G = grundriss(r); for (const t of G.teile) assert.ok(Math.abs(A(t.form) * F * F - t.m2) < 3, `${t.id} in wahrer Größe`); assert.ok(Math.abs(A(G.fehlt) * F * F - r.fehlt) < 3); assert.equal(grundriss(rechne({ berg, hoehe: 60 })).fehlt, null);
});
test('Vor dem Spatenstich: Feld, Schild und Bauleiterin; das Schild führt zu ihr, die Tafeln gibt es noch nicht', () => {
  const T = neu(); assert.ok(!baut(T.S())); punkt(T, Q('schild')); assert.match(T.welt.blatt.text, /75 Meter.*Es fehlen 11\./); waehle(T, /Bauleitung/); T.welt.zu(); assert.equal(T.S().flags['ziel-ort'], 'park.sammelplatz-west');
  assert.equal(steht(T, Q('steinhauer')).ort, 'park.sammelplatz-west'); sprich(T, Q('steinhauer')); waehle(T, /Welche Zahl/); assert.match(T.welt.blatt.text, /11\.\d{3}/); T.welt.zu(); assert.ok(!T.welt.stellen?.().some?.(p => p.id === Q('schlot')));
});
test('Spatenstich, acht Tafeln in beliebiger Reihenfolge, Einladung, Tisch hinter dem Wasserfall', () => {
  const T = stich(neu()); assert.equal(T.S().flags[FLAGGE], 'an'); assert.ok(baut(T.S())); assert.ok(T.S().tasche[Q('helm')]); assert.ok(T.L().ereignisse.includes(Q('bau')));
  sprich(T, Q('steinhauer')); assert.match(T.welt.blatt.text, /Als Nächstes: Launch Tower/); T.welt.zu(); punkt(T, Q('hinter')); assert.ok(!kann(T, /Einladung hineingehen/)); T.welt.zu();
  punkt(T, Q('schlot')); waehle(T, /Einsteigen/); assert.equal(laeuft().art, 'schub'); laufe(T, 3); assert.equal(T.v.ebene.lichtJetzt().lampen, 0); assert.equal(schubHoehe(3), 0); bild(T); laufe(T, 5); assert.ok(schubHoehe(laeuft().t) > 25); assert.ok(S.blick('park').y < 255); bild(T); fertig(T); assert.equal(laeuft(), null); assert.ok(hatte(T, PROBEN, Q('p-schlot'))); assert.ok(T.S().werte.nass > 0 || T.S().leib);
  punkt(T, Q('boote')); waehle(T, /hineinrühren/); T.welt.zu(); assert.ok(T.L().ereignisse.includes(Q('leuchten')) || (T.welt.takt(16), T.vor(1), T.L().ereignisse.includes(Q('leuchten'))));
  punkt(T, Q('hotel')); waehle(T, /Probeliegen/); T.welt.zu(); laufe(T, 4); /* zehn Minuten im Zeitraffer */ punkt(T, Q('hotel')); assert.ok(!kann(T, /Probeliegen/)); T.welt.zu();
  punkt(T, Q('felsen')); waehle(T, /Einsteigen/); laufe(T, 4); assert.ok(T.v.st.units[0].x < 60); bild(T); fertig(T); punkt(T, Q('grotte')); waehle(T, /Steine/); T.welt.zu(); punkt(T, Q('plateau')); waehle(T, /Feuer machen/); T.welt.zu(); T.vor(1); punkt(T, Q('plateau')); waehle(T, /Trocknen/); T.welt.zu(); laufe(T, 4);
  sprich(T, Q('steinhauer')); assert.match(T.welt.blatt.text, /Hypercoaster/); T.welt.zu(); punkt(T, Q('bahn')); waehle(T, /Ballon/); laufe(T, 9); assert.ok(S.blick('park').y < 256, 'die Kamera ist 75 Meter weiter oben'); bild(T); fertig(T);
  um(T, '14:00'); sprich(T, Q('steinhauer')); waehle(T, /Einladung nehmen/); T.welt.zu(); punkt(T, Q('hinter')); waehle(T, /hineingehen/); T.welt.zu(); for (const id of ['schlot', 'boote', 'hotel', 'felsen', 'grotte', 'plateau', 'bahn', 'hinter']) assert.ok(hatte(T, PROBEN, Q(`p-${id}`)), id);
  sprich(T, Q('steinhauer')); assert.match(T.welt.blatt.text, /Alles probiert/); T.welt.zu(); punkt(T, Q('hinter')); waehle(T, /hinsetzen/);
});
test('Modell: im Büro und auf der Wiese dasselbe, jeder Griff ändert die Zahl, auf dem Schild steht die gekürzte Höhe', () => {
  const T = neu(); punkt(T, Q('buero')); waehle(T, /wie viel/); assert.match(T.welt.blatt.text, /Hypercoaster: 20\.428/); T.welt.zu(); punkt(T, Q('buero')); waehle(T, /Hotel.*Berg legen/); T.welt.zu(); assert.deepEqual(T.S().pakete.phase2.berg, ['hotel']); punkt(T, Q('buero')); waehle(T, /auf 60 Meter/); T.welt.zu(); punkt(T, Q('schild')); assert.match(T.welt.blatt.text, /60 Meter/); T.welt.zu();
  punkt(T, Q('buero')); waehle(T, /Spatenstich/); T.welt.zu(); assert.ok(baut(T.S())); punkt(T, Q('modell')); waehle(T, /Hotel.*daneben/); T.welt.zu(); assert.deepEqual(T.S().pakete.phase2.berg, []); punkt(T, Q('modell')); waehle(T, /wieder auf 75/); T.welt.zu(); assert.equal(rechne(T.S().pakete.phase2).hoehe, 75);
  punkt(T, Q('buero')); waehle(T, /zumachen/); T.welt.zu(); assert.ok(!baut(T.S())); T.vor(1); assert.ok(!T.L().ereignisse.includes(Q('bau')));
});
test('Ausblick: Die Kamera geht so weit weg, dass Wiese und Lücke in wahrer Größe zu sehen sind, und kommt zurück', () => {
  const T = stich(neu()); punkt(T, Q('ausblick')); waehle(T, /Hochsteigen/); laufe(T, 10); assert.ok(S.blick('park').zoom < 0.2); bild(T); laufe(T, 18); assert.ok(S.blick('park').x > 100, 'über dem, was fehlt'); bild(T); laufe(T, 9.5); assert.ok(S.blick('park')?.zoom > 0.95); fertig(T); assert.match(T.e.gesagt.join(' '), /Es fehlen 11\./);
  punkt(T, Q('ausblick')); waehle(T, /Hochsteigen/); laufe(T, 2); T.welt.aktKnopf('ab'); T.welt.takt(16); assert.equal(laeuft(), null); assert.equal(S.blick('park'), null); assert.ok(Object.keys(DAUER).length === 4);
});
test('Feste Stücke sind nur mit Baustelle im Weg, jede Tafel ist zu Fuß zu erreichen, der Sammelplatz bleibt frei', () => {
  const T = neu(); T.v.st.tiles ||= null; const w = 100, h = 345, st = T.v.st; st.w = w; st.h = h; st.tiles = Array(w * h).fill(','); st.paths = new Map([[1, 1]]); T.S().flags[FLAGGE] = 'an'; S.geht(); T.welt.takt(16); const wand = st.tiles.filter(c => c === 'T').length; assert.ok(wand > 100); assert.equal(st.paths.size, 0);
  for (let y = 257; y <= 267; y++) for (let x = 80; x <= 90; x++) assert.equal(st.tiles[y * w + x], ',', 'Sammelplatz West');
  const da = new Set(), q = [[85, 262]]; while (q.length) { const [x, y] = q.pop(), i = y * w + x; if (x < 1 || y < 225 || x >= w || y >= h || da.has(i) || st.tiles[i] === 'T') continue; da.add(i); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const [id, [x, y]] of Object.entries(TAFEL)) assert.ok(da.has(Math.floor(y) * w + Math.floor(x)), `Tafel ${id}`); delete T.S().flags[FLAGGE]; T.welt.takt(16); assert.equal(st.tiles.filter(c => c === 'T').length, 0);
});
test('Der Berg wächst täglich, die Kolonne macht mittags Pause, Brinkmeier gibt je Tag höchstens einen Quadratmeter', () => {
  const T = stich(neu()); assert.equal(stufe(T.S(), T.L()), 0); um(T, '12:20'); assert.equal(steht(T, Q('kolonne')).ort, 'park.sammelplatz-west'); let m = 0;
  for (let i = 1; i < 7; i++) { um(T, '15:30'); sprich(T, Q('brinkmeier')); waehle(T, /Zaun/); T.welt.zu(); const n = T.S().pakete.phase2.geschenkt || 0; assert.ok(n === m || n === m + 1); m = n; sprich(T, Q('brinkmeier')); assert.ok(!kann(T, /Zaun/)); T.welt.zu(); naechste(T, '10:00'); T.vor(1); assert.equal(stufe(T.S(), T.L()), Math.min(4, i)); geh(T, 'park', 69, 330); bild(T); }
  assert.ok(m > 0); assert.equal(rechne(T.S().pakete.phase2).da, DA + m);
});
test('Bildschicht: jede Ecke bei Tag, Nacht, Regen und Gewitter, ohne Simulation, auch wenn der Leitstand den Merker setzt; Plan-Ebenen und Reinigung', () => {
  setSimulation(null); try {
    const T = neu(); bild(T); geh(T, 'park', 92, 332); bild(T); T.welt.stelle({ flag: { [FLAGGE]: 'an' } }); T.vor(1); assert.equal(T.S().pakete.phase2.seit, T.L().tag);
    for (const [zeit, wetter] of [['10:00', 'schoen'], ['22:00', 'schoen'], ['11:00', 'regen'], ['23:00', 'gewitter']]) { T.welt.stelle({ zeit, wetter }); T.welt.takt(16); T.welt.zu(); for (const [x, y] of Object.values(TAFEL)) { geh(T, 'park', x, y + 1); bild(T); geh(T, 'park', x, y - 5); bild(T); } }
    const E = REG.pakete.get('phase2').planEbenen('park', T.welt.kontext()); assert.deepEqual(E.map(e => e.id), [Q('plan'), Q('luecke')]); assert.deepEqual(REG.pakete.get('phase2').planEbenen('park-gaenge', T.welt.kontext()), []);
  } finally { setSimulation(); }
  const c = REG.pakete.get('phase2').clean; assert.deepEqual(c({ hoehe: 60, berg: ['hotel', 'bahn', 'x'], geschenkt: 4.7, seit: 12, fremd: 1 }), { hoehe: 60, berg: ['hotel'], geschenkt: 4, seit: 12 }); assert.deepEqual(c({ hoehe: 61, geschenkt: -3 }), {}); assert.deepEqual(c(null), {});
});
