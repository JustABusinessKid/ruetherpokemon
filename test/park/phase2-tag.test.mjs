// Paket „phase2“, Eröffnungstag: umschalten und zurück, zwei Strecken, acht Stationen, Zettel, Personal, Bilder
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REG } from '../../js/park/index.js';
import { PARK } from '../../js/park/daten.gen.js';
import { BAHN, beiZeit, beiMeter, wagen, grundflaeche } from '../../js/park/phase2/strecke.js';
import { rechne, TEILE, F, UMRISS } from '../../js/park/phase2/flaeche.js';
import { Q, FLAGGE, baut, baustelle, fertig as offen, TAFEL, FEST as BAUFEST } from '../../js/park/phase2/bild.js';
import { ORT, RAUM, dauer, zustand, szeneBei, schicht as S } from '../../js/park/phase2/fertig.js';
import MASSIV from '../../js/park/phase2/massiv.gen.js';
import { summe as zettelSumme } from '../../js/park/kueche/zettel.js';
import { FEST as FERTIGFEST } from '../../js/park/phase2/fest.js';
import { reiseweg, wegVon } from '../../js/ibiza/figuren.js';
import { LISTE } from '../../js/park/phase2/tag.js';
import { welt, um, bild, geh, waehle, kann, punkt, sprich, steht, laufe, fertig, hatte } from './nacht-hilfe.mjs';

const TAG = Q('tag'), f = id => Q(`f-${id}`), flag = T => T.S().flags[FLAGGE], P = T => T.S().pakete.phase2 || {}, innen = (x, y, U = UMRISS) => { let d = false; for (let i = 0, j = U.length - 1; i < U.length; j = i++) if ((U[i][1] > y) !== (U[j][1] > y) && x < (U[j][0] - U[i][0]) * (y - U[i][1]) / (U[j][1] - U[i][1]) + U[i][0]) d = !d; return d; };
const neu = (o = {}) => welt({ zeit: '10:00', x: 88.5, y: 268.5, ...o }), auf = (T = neu()) => { punkt(T, Q('schild')); waehle(T, /Eröffnungstag ansehen/); T.welt.zu(); T.vor(1); T.welt.takt(16); return T; };
const summe = T => zettelSumme(T.welt.kontext());

test('Strecken: Hypercoaster 75 Meter, auf der geplanten Fläche und ganz auf der Wiese; beide Bahnen kommen an und halten im Bahnhof', () => {
  const plan = id => rechne({}).teile.find(t => t.id === (id === 'felsen' ? 'fels' : id)).m2; assert.ok(Math.abs(BAHN.bahn.hoch - 75) <= 2, `${BAHN.bahn.hoch} m`); for (const id of ['bahn', 'felsen']) {
    const B = BAHN[id], m2 = grundflaeche(B); assert.ok(Math.abs(m2 / plan(id) - 1) < 0.05, `${id}: ${m2} m² gegen ${plan(id)}`); let m = 0; for (let t = 0; t <= B.zeit; t += 0.25) { const n = beiZeit(B, t); assert.ok(n >= m - 1e-6, `${id} rollt nie zurück`); m = n; const p = beiMeter(B, m); assert.ok(innen(p.x, p.y), `${id} bei ${Math.round(m)} m liegt neben der Wiese`); }
    for (const p of B.S) assert.ok(p.g <= 4.5 && p.g >= -1.2, `${id} bei ${p.m} m: ${p.g.toFixed(2)} g`); assert.ok(Math.min(...B.S.filter(p => p.i > 2 && p.i < B.bremst[0]).map(p => p.v)) >= 4 - 1e-9, `${id} bleibt nirgends hängen`);
    assert.ok(B.laenge - m < 1.5, `${id} kommt an`); assert.ok(beiMeter(B, B.laenge - 0.5).v < 4, `${id} steht am Ende fast`); const W = wagen(B, B.laenge * 0.4); for (let i = 1; i < W.length; i++) assert.ok(Math.hypot(W[i].p.x - W[i - 1].p.x, W[i].p.y - W[i - 1].p.y) * F < B.wagen[1] * F * 2.2);
  }
  assert.ok(BAHN.bahn.kmh > 110 && BAHN.felsen.kmh < 60, 'für Familien ist die andere'); assert.equal(BAHN.bahn.taeler.length, 5); assert.equal(BAHN.felsen.tunnel.length, 3); assert.equal(MASSIV.fenster.length, 12, 'ein Fenster je Gipfelzimmer'); assert.equal(Object.values(RAUM).reduce((s, r) => s + r.von, 0), 80);
});
test('Umschalten: am Schild, bei Frau Steinhauer und im Büro; Boote, Hotel und Restaurants wandern in den Berg, danach liegt alles wieder wie vorher', () => {
  const T = auf(); assert.equal(flag(T), 'fertig'); assert.ok(offen(T.S()) && baut(T.S()) && !baustelle(T.S())); assert.deepEqual([...P(T).berg].sort(), TEILE.filter(t => t.berg).map(t => t.id).sort()); assert.match(T.e.gesagt.join(' '), /Boote, Hotel und Restaurants liegen im Berg.*Es fehlen 4\.608 Quadratmeter.*Hypercoaster/); assert.equal(T.S().flags['ziel-ort'], f('bahn')); assert.ok(T.L().ereignisse.includes(Q('offen')) && !T.L().ereignisse.includes(Q('bau')));
  punkt(T, Q('schild')); assert.ok(!kann(T, /Eröffnungstag ansehen/)); waehle(T, /Zurück auf heute/); T.welt.zu(); assert.equal(flag(T), undefined); assert.equal(P(T).berg, undefined); assert.equal(P(T).vorher, undefined); T.vor(1); assert.ok(!T.L().ereignisse.includes(Q('offen')));
  punkt(T, Q('schild')); waehle(T, /Spatenstich/); T.welt.zu(); T.vor(2); T.welt.takt(16); const seit = P(T).seit; assert.ok(seit != null); punkt(T, Q('modell')); waehle(T, /Hotel.*Berg legen/); T.welt.zu(); sprich(T, Q('steinhauer')); waehle(T, /Eröffnungstag ansehen/); T.welt.zu(); T.vor(1); T.welt.takt(16); assert.equal(P(T).seit, seit, 'die Baustelle wird nicht jünger'); assert.ok(!T.L().ereignisse.includes(Q('bau')));
  punkt(T, Q('buero')); assert.ok(!kann(T, /Berg legen|daneben|auf 60/), 'im fertigen Berg verschiebt keiner etwas'); T.welt.zu(); sprich(T, Q('steinhauer')); waehle(T, /Warum fehlt/); assert.match(T.welt.blatt.text, /4\.608/); T.welt.zu(); sprich(T, Q('steinhauer')); waehle(T, /Zurück auf heute/); T.welt.zu(); T.vor(1); T.welt.takt(16); assert.equal(flag(T), 'an'); assert.deepEqual(P(T).berg, ['hotel']); assert.ok(T.L().ereignisse.includes(Q('bau')));
  punkt(T, Q('modell')); waehle(T, /auf 60 Meter/); T.welt.zu(); punkt(T, Q('modell')); waehle(T, /Eröffnungstag ansehen/); assert.match(T.welt.blatt?.text || T.e.gesagt.at(-1), /geweigert/); T.welt.zu(); assert.equal(flag(T), 'an');
  const U = auf(); U.S().flags[FLAGGE] = 'an'; U.vor(1); U.welt.takt(16); assert.equal(P(U).vorher, undefined, 'auch wenn der Leitstand zurückschaltet, liegt nichts mehr im Berg, was dort nicht lag'); assert.equal(P(U).berg, undefined);
});
test('Zu Fuß: Vom Sammelplatz ist jede Station zu erreichen, der Berg steht im Weg, danach ist die Wiese wieder frei', () => {
  const T = neu(), w = 100, h = 412, st = T.v.st; st.w = w; st.h = h; st.tiles = Array(w * h).fill(','); st.paths = new Map(); T.S().flags[FLAGGE] = 'fertig'; T.welt.takt(16); assert.ok(st.tiles.filter(c => c === 'T').length > 2500, 'der Fels ist fest');
  const da = new Set(), q = [[85, 262]]; while (q.length) { const [x, y] = q.pop(), i = y * w + x; if (x < 1 || y < 215 || x >= w || y >= h || da.has(i) || st.tiles[i] === 'T') continue; da.add(i); q.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]); }
  for (const [id, [x, y]] of Object.entries(ORT)) assert.ok(da.has(Math.floor(y) * w + Math.floor(x)), id); for (const F0 of REG.figuren.values()) if (F0.id.startsWith(Q('f-'))) { const [x, y] = F0.tag[1].at; assert.ok(da.has(Math.floor(y) * w + Math.floor(x)), F0.name); } delete T.S().flags[FLAGGE]; T.welt.takt(16); assert.equal(st.tiles.filter(c => c === 'T').length, 0);
});
test('Die Spur führt um den Berg herum, an der Baustelle vorbei, und geht danach wieder geradeaus über die Wiese', () => {
  const T = neu(), W = T.welt.figuren, G = W.N.G.park, fest = { fertig: FERTIGFEST, an: BAUFEST }, durch = (a, b, art) => { const [l] = reiseweg(W, { karte: 'park', x: a[0], y: a[1] }, { karte: 'park', x: b[0], y: b[1] }); assert.ok(l, `Weg nach ${b}`); const w = wegVon(W, l); assert.ok(w.pts.length > 2, 'ein Weg, keine Luftlinie'); return w.pts.filter(([x, y]) => fest[art].some(([p, q, r, s]) => x >= p && x < r + 1 && y >= q && y < s + 1)).length; };
  let quer = 0; for (const z of Object.values(ORT)) quer += durch([85, 262], z, 'fertig'); assert.ok(quer > 50, 'über die Wiese gibt es nichts zu umgehen');
  auf(T); for (const [id, z] of Object.entries(ORT)) { assert.equal(durch([85, 262], z, 'fertig'), 0, `Sammelplatz nach ${id}`); if (id !== 'bahn') assert.equal(durch(ORT.bahn, z, 'fertig'), 0, `Bahn nach ${id}`); } assert.ok(!G.frei(42.5, 262.5));
  T.S().flags[FLAGGE] = 'an'; T.vor(1); T.welt.takt(16); for (const z of Object.values(TAFEL)) assert.equal(durch([85, 262], z, 'an'), 0); delete T.S().flags[FLAGGE]; T.vor(1); T.welt.takt(16); assert.ok(G.frei(42.5, 262.5));
});
test('Acht Stationen: jede läuft bis zum Ende, die Gruppe steht danach wieder am Eingang, der nächste Schritt wird angesagt, alles landet auf dem Zettel', () => {
  const T = auf(), h = () => REG.pakete.get('phase2').gehoert(T.welt.kontext())[0]?.ort, ganz = (id, re, tag = id) => { assert.equal(h(), f(id), 'der Stern zeigt dorthin'); punkt(T, f(id)); const U = T.v.st.units.map(u => [u.x, u.y]); T.e.gesagt.length = 0; if (re) waehle(T, re); assert.ok(zustand(), id); const t = T.e.t; laufe(T, 3); assert.ok(T.v.st.units.every(u => u.versteckt), `${id}: gemalt wird die Gruppe in der Fahrt`); bild(T); fertig(T); assert.ok(Math.abs((T.e.t - t) / 1000 - dauer(zustand()?.art || { hotel: 'zimmer', grotte: 'tisch', plateau: 'tisch', hinter: 'tisch' }[id] || id)) < 2, `${id}: ${(T.e.t - t) / 1000} s`); assert.equal(zustand(), null); assert.equal(S.blick('park'), null); assert.deepEqual(T.v.st.units.map(u => [u.x, u.y]), U); assert.ok(T.v.st.units.every(u => !u.versteckt)); assert.ok(hatte(T, TAG, Q(`t-${tag}`)), id); };
  punkt(T, f('hinter')); assert.ok(!kann(T, /Einladung hineingehen/)); waehle(T, /Wie kommt man/); assert.match(T.welt.blatt.text, /Hypercoaster/); T.welt.zu();
  ganz('bahn', /Einsteigen/); assert.match(T.e.gesagt.join(' '), /Als Nächstes: Launch Tower/); ganz('turm', /Einsteigen/); ganz('boote', /Boot steigen/); ganz('felsen', /Einsteigen/);
  let vor = summe(T); punkt(T, f('hotel')); assert.match(T.welt.blatt.text, /80 Schlüssel/); T.welt.zu(); ganz('hotel', /Gipfelzimmer/); assert.equal(summe(T) - vor, 380); punkt(T, f('hotel')); assert.ok(!kann(T, /Standardhöhle/), 'einmal am Tag'); T.welt.zu();
  for (const [id, re, euro] of [['grotte', /Forelle/, 24], ['plateau', /Rippe/, 29]]) { vor = summe(T); punkt(T, f(id)); assert.ok(!kann(T, /An den Tisch/), 'erst bestellen'); waehle(T, /Die Karte/); T.welt.bestelle(REG.karten.get(Q(`k-${id}`)).posten.find(p => re.test(p.name)).id); for (let i = 0; i < 200 && T.welt.blatt?.art === 'warte'; i++) laufe(T, 0.5); laufe(T, 1); T.welt.zu(); T.welt.takt(16); assert.ok([euro, euro * 3].includes(summe(T) - vor), `${id} steht auf dem Zettel: ${summe(T) - vor}`); assert.equal(P(T).teller, id); ganz(id, /An den Tisch/); assert.equal(P(T).teller, undefined); }
  assert.equal(h(), 'park.sammelplatz-west'); um(T, '14:00'); sprich(T, Q('steinhauer')); assert.match(T.welt.blatt.text, /Sieben von acht/); waehle(T, /Einladung nehmen/); T.welt.zu(); vor = summe(T); ganz('hinter', /Einladung hineingehen/); assert.equal(summe(T), vor, 'keine Rechnung'); assert.equal(h(), undefined); assert.match(T.e.gesagt.join(' '), /nur noch bauen/); assert.equal(LISTE.length, 8);
});
test('Aussteigen, Gewitter und Personal: Wer abbricht, steht wieder da; bei Gewitter fährt nichts; das Personal gibt es nur an diesem Tag', () => {
  const T = auf(); punkt(T, f('bahn')); waehle(T, /Einsteigen/); laufe(T, 20); T.welt.aktKnopf('ab'); T.welt.takt(16); assert.equal(zustand(), null); assert.ok(T.v.st.units.every(u => !u.versteckt)); assert.ok(!hatte(T, TAG, Q('t-bahn')), 'halb gefahren zählt nicht');
  const leute = [...REG.figuren.values()].filter(q => q.id.startsWith(Q('f-'))); assert.equal(leute.length, 7); for (const q of leute) { const p = steht(T, q.id); assert.ok(p, q.name); assert.ok(Object.values(ORT).some(([x, y]) => Math.hypot(p.x - x, p.y - y) < 5), `${q.name} steht an einem Eingang`); sprich(T, q.id); assert.ok(T.welt.blatt.text.length > 20); T.welt.zu(); }
  T.welt.stelle({ wetter: 'gewitter' }); T.welt.takt(16); T.welt.zu(); punkt(T, f('bahn')); assert.ok(!kann(T, /Einsteigen/)); T.welt.zu(); punkt(T, f('boote')); assert.ok(kann(T, /Boot steigen/), 'in der Höhle regnet es nicht'); T.welt.zu(); T.welt.stelle({ wetter: 'schoen' }); T.welt.takt(16); T.welt.zu();
  punkt(T, Q('schild')); waehle(T, /Zurück auf heute/); T.welt.zu(); T.vor(2); T.welt.takt(16); for (const q of leute) assert.equal(steht(T, q.id), null, q.name);
});
test('Bilder: jede Station und jede Fahrt bei Tag, Nacht, Regen und Gewitter; ohne Merker malt die Schicht nichts; Reinigung kennt die zwei neuen Werte', () => {
  const T = auf(); for (const [zeit, wetter] of [['10:00', 'schoen'], ['21:30', 'schoen'], ['11:00', 'regen'], ['23:00', 'gewitter']]) { T.welt.stelle({ zeit, wetter }); T.welt.takt(16); T.welt.zu(); for (const [x, y] of [...Object.values(ORT), [48, 255], [40, 380], [85, 240]]) { geh(T, 'park', x, y); bild(T); } }
  T.welt.stelle({ zeit: '20:30', wetter: 'schoen' }); T.welt.takt(16); T.welt.zu(); for (const id of ['bahn', 'felsen', 'turm', 'boote', 'hoehle', 'suite', 'gipfel', 'tisch-grotte', 'tisch-plateau', 'tisch-hinter']) { geh(T, 'park', 57, 331); T.welt.starteAkt(f(id)); T.welt.takt(16); for (let i = 0; i < 200 && T.welt.akt; i++) { laufe(T, 1); bild(T); const B = S.blick('park'); assert.ok(!B || (B.x > 0 && B.x < 110 && B.y > 190 && B.y < 412 && B.zoom >= 0.2 && B.zoom <= 1.3), `${id} ${JSON.stringify(B)}`); } assert.equal(T.welt.akt, null, id); T.welt.zu(); }
  assert.deepEqual([...new Set(Array.from({ length: 58 }, (_, t) => szeneBei(t)))], ['einfahrt', 'tropfstein', 'leuchten', 'geysire', 'wasserfall', 'ausfahrt']); assert.ok(innen(...ORT.bahn, PARK.phase2.umriss));
  const c = REG.pakete.get('phase2').clean; assert.deepEqual(c({ vorher: ['hotel', 'quatsch'], teller: 'grotte', seit: 3 }), { seit: 3, vorher: ['hotel'], teller: 'grotte' }); assert.deepEqual(c({ vorher: 5, teller: 'x' }), {});
});
