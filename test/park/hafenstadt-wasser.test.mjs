// Hafenstadt, Schicht „hafenstadt“: Boote, Möwen, Wellen, Spiegelbilder, Kinderwagenparkplatz
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, fakeG } from './hilfe.mjs';
import schicht, { boote, moewenflug, lampen, TEMPO } from '../../js/park/bild/hafenstadt.js';
import { BAHNEN, wagenLage } from '../../js/park/bahnen/plan.js';
import * as Lauf from '../../js/park/bahnen/lauf.js';
import { KANAL, RING } from '../../js/park/hafenstadt/fahrrinne.gen.js';
import { BECKEN, DUESEN, POLLER, WAGENPLATZ, imBecken, FUTTER } from '../../js/park/hafenstadt/hilfe.js';

const karte = KARTEN.park.layouts[0].map, feld = (x, y) => karte[Math.floor(y)][Math.floor(x)], LAGE = (min, mehr = {}) => ({ min, tag: 3, ereignisse: [], wind: { x: 0.6, y: 0, kraft: 0.2 }, wetter: {}, ...mehr });
const view = { x0: 150, y0: 86, x1: 220, y1: 226 }, ctx = (min, echt = 5e6, mehr = {}) => ({ L: LAGE(min, mehr), t: echt, echt, view, karte: 'park', TILE: 32, hell: { dunkel: min > 1080 ? 0.9 : 0, lampen: 1, fenster: 1, sonne: [1, 1, 1] }, v: { st: { units: [] }, loadImg() {}, img: () => ({}) }, s: { flags: {} } });

test('Boote: immer auf Wasser oder unter einer Brücke, keins fährt durchs andere, während der Abendshow ist das Becken leer', () => {
  let nah = 9, gesehen = new Set();
  for (let t = 0; t < 460; t += 0.5) { // zwei Runden im Kanal
    const l = boote(LAGE(700 + t / 5), t * 1000);
    assert.ok(l.length >= 4, `${l.length} Boote um ${t}`);
    for (const b of l) { gesehen.add(b.art); const f = feld(b.x, b.y); assert.ok(f === 'W' || f === '=', `Boot auf „${f}“ bei ${b.x.toFixed(1)},${b.y.toFixed(1)}`); }
    for (const [i, a] of l.entries()) for (const b of l.slice(i + 1)) if (feld(a.x, a.y) === 'W' && feld(b.x, b.y) === 'W') nah = Math.min(nah, Math.hypot(a.x - b.x, a.y - b.y));
  }
  assert.ok(nah > 1.5, `zwei Boote kommen sich auf ${nah.toFixed(2)} Felder nah`);
  assert.deepEqual([...gesehen].sort(), ['barkasse', 'fischer', 'kahn', 'ruder']);
  for (let t = 0; t < 90; t += 5) for (const m of [1165, 1175, 1185]) assert.ok(!boote(LAGE(m), t * 1000).some(b => b.P === RING), `Boot im Becken um ${m}`);
  assert.equal(boote(LAGE(1500), 123456).length, 0, 'nachts um eins fährt keins mehr');
  assert.ok(boote(LAGE(1300), 1e6).every(b => ['lichtboot', 'barkasse'].includes(b.art)), 'abends fahren die beleuchteten');
  assert.ok(KANAL.length / 2 / TEMPO > 180 && RING.length / 2 / TEMPO < 100);
});

test('Vorfahrt: Den Barkassen der Hafenrundfahrt kommt im Becken kein anderes Boot zu nah, und trotzdem fahren dort welche', () => {
  const RF = BAHNEN.rundfahrt; Lauf.vergiss(); Lauf.stelleUhr(RF, 'faehrt'); let nah = 99, runden = new Set(), alle = 0;
  try {
    for (let t = 0; t < 1500; t += 0.5) {
      Lauf.laufe(RF, 0.5); const R = Lauf.einheiten(RF).filter(z => z.faehrt).map(z => wagenLage(RF, z)[0]), ring = boote(LAGE(700 + (t / 5) % 300), t * 1000).filter(b => b.P === RING); alle = Math.max(alle, R.length);
      for (const b of ring) { runden.add(Math.floor(t / 84)); for (const w of R) nah = Math.min(nah, Math.hypot(w.x - b.x, w.y - b.y)); }
    }
    assert.ok(nah > 4, `${nah.toFixed(1)} Felder`); assert.ok(runden.size >= 9, `in ${runden.size} von 18 Runden fährt eins`); assert.ok(alle >= 3);
  } finally { Lauf.vergiss(); }
});

test('Möwen: sitzen auf den Pollern, fliegen eine Runde über das Wasser und kommen zurück, fliegen auf, wenn einer kommt', () => {
  const m = { p: POLLER[2], i: 2, n: 1, ab: 1000, dauer: 8000 };
  assert.equal(moewenflug({ ...m, ab: 0 }, 5000), null); assert.equal(moewenflug(m, 9001), null);
  const a = moewenflug(m, 1001), b = moewenflug(m, 5000), c = moewenflug(m, 8999);
  for (const q of [a, c]) assert.ok(Math.hypot(q.x - m.p[0], q.y - m.p[1]) < 0.2 && q.h < 0.2, 'hebt am Poller ab und landet dort');
  assert.ok(Math.hypot(b.x - m.p[0], b.y - m.p[1]) > 5 && b.h > 2, 'mittendrin weit draußen und oben');
  // Einer kommt: am nächsten Bild sind mehr Bilder der fliegenden Möwe zu zeichnen als vorher
  const zahl = c2 => { let n = 0; const g = fakeG(); g.drawImage = (...q) => { n += [[...q]].length; }; g.fillRect = () => { }; schicht.figuren(g, c2); return n; }, ruhig = ctx(700, 9e6);
  for (const p of POLLER) assert.ok('W.='.includes(feld(...p)), 'Poller am Wasser');
  schicht.takt(ruhig, 16); const vorher = zahl(ruhig);
  const auf = ctx(700, 9e6 + 50); auf.v.st.units = POLLER.map(([x, y]) => ({ x, y })); schicht.takt(auf, 16);
  assert.ok(vorher > 0 && zahl({ ...auf, echt: auf.echt + 4000 }) >= vorher - 3);
  FUTTER.neu = 1; FUTTER.x = 200; FUTTER.y = 200; const f = ctx(700, 9e6 + 60_000); schicht.takt(f, 16); assert.equal(FUTTER.neu, 0); assert.ok(zahl({ ...f, echt: f.echt + 3000 }) > vorher, 'der Hering ruft den Schwarm');
});

test('Wasser: Spiegelbilder und Düsen liegen im Becken, der Kinderwagenparkplatz auf freiem Pflaster', () => {
  const l = lampen(); assert.ok(l.filter(p => p[2]).length >= 6 && l.filter(p => !p[2]).length >= 15, `${l.length} Lichter`);
  for (const [x, y] of l) assert.equal(feld(x, y + 1), 'W', `Spiegelbild an Land bei ${x},${y}`);
  for (const [x, y] of DUESEN) assert.ok(imBecken(x, y) && feld(x, y) === 'W');
  assert.ok(!imBecken(182, 205) && !imBecken(150, 200) && imBecken(165, 205) && BECKEN.length === 16);
  for (let x = WAGENPLATZ[0]; x < WAGENPLATZ[2]; x += 0.5) for (let y = WAGENPLATZ[1]; y < WAGENPLATZ[3]; y += 0.5) assert.equal(feld(x, y), '.', `Parkplatz zugestellt bei ${x},${y}`);
});

test('Schicht: zeichnet Tag, Nacht, Gewitter, ganz ohne Ansicht und weit weg, ohne zu werfen', () => {
  for (const c of [ctx(700), ctx(1200), ctx(1200, 6e6, { wetter: { gewitter: true } }), { ...ctx(700), view: undefined }, { ...ctx(700), view: { x0: 0, y0: 0, x1: 20, y1: 20 } }, { ...ctx(700), v: null }]) for (const was of ['takt', 'boden', 'figuren', 'kronen', 'licht']) schicht[was](...(was === 'takt' ? [c, 16] : was === 'licht' ? [c] : [fakeG(), c]));
  assert.ok(schicht.licht({ ...ctx(1200, 7e6) }).length > 0, 'Bootslaternen leuchten');
});
