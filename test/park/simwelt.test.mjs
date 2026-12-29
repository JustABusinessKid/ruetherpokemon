// Park-Welt: Verbund der Simulationsmodule (js/park/sim/index.js) und die Brücke zur Welt (js/park/simwelt.js), geprüft an einem Probemodul
// (test/park/probe/modul.mjs). Der letzte Test nimmt die echten Module, soweit welche da sind.
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, pruefePaket } from './hilfe.mjs';
import { cleanStand, setWelt } from '../../js/ibiza/kern.js';
import { WELT } from '../../js/park/index.js';
import { setzeZusammen, simulation, MODULE, NAMEN } from '../../js/park/sim/index.js';
import { park, modus, vorfaelle, parkzeit, setSimulation, MODUS } from '../../js/park/simwelt.js';
import { PARK } from '../../js/park/daten.gen.js';
import * as probe from './probe/modul.mjs';

const kopie = x => JSON.parse(JSON.stringify(x));
const welt = (o = {}) => { const T = testWelt({ wetter: 'schoen', ...o }); T.view(undefined, undefined, undefined, 3); return T; };
const z = T => T.e.save.pakete.sim, P = T => z(T).stand.m.probe; // Fach der Brücke und Stand des Probemoduls darin
const befristet = fn => { setSimulation(ctx => setzeZusammen(ctx, { probe })); try { fn(); } finally { setSimulation(Object.keys(MODULE).length ? simulation : null); } };

test('Verbund: fehlende Module geben null, derselbe Seed würfelt dasselbe, der Stand ist reines JSON und überlebt ein Modul, das gerade fehlt', () => {
  const lauf = (seed, bis, stand = null, module = { probe }) => { const ev = [], S = setzeZusammen({ PARK, modus: 'casual', seed, stand, melde: e => ev.push(e) }, module); for (const t of bis) S.tick(t); return { S, ev }; };
  const takte = [[1, 0], [1, 1], [1, 2], [2, 0]].map(([tag, minute]) => ({ tag, minute, dt: 1 }));
  const a = lauf(7, takte).S, b = lauf(7, takte).S, c = lauf(8, takte).S;
  assert.equal(a.z.m.probe.wuerfel, b.z.m.probe.wuerfel); assert.notEqual(a.z.m.probe.wuerfel, c.z.m.probe.wuerfel);
  assert.equal(a.lies('bahnen'), null); assert.equal(a.z.m.probe.nachbar, null); assert.equal(a.befehl('bahnen', { art: 'x' }).ok, false);
  assert.equal(setzeZusammen({ PARK, modus: 'casual' }, { probe }).lies('probe'), null, 'vor dem ersten Takt gibt es keine Lage');
  const stand = a.speichern(); assert.deepEqual(kopie(stand), stand); assert.deepEqual(a.pruefe(), []);
  const ohne = lauf(7, [{ tag: 2, minute: 1, dt: 1 }], kopie(stand), {}).S.speichern();
  assert.deepEqual(ohne.m.probe, stand.m.probe, 'das Fach des fehlenden Moduls bleibt liegen');
  assert.equal(lauf(7, [{ tag: 2, minute: 1, dt: 1 }], kopie(ohne)).S.lies('probe').minuten, 5, 'und geht weiter, sobald es wieder da ist');
  const S = setzeZusammen({ PARK, modus: 'casual', melde: e => { S.e = e; } }, { probe }); S.befehl('probe', { art: 'melden', tag: 1, minute: 3, schwere: 2, text: 'Da.' }); S.tick({ tag: 1, minute: 0, dt: 15 });
  assert.deepEqual(S.e, { modul: 'probe', tag: 1, minute: 0, art: 'probe', ort: 'tor', schwere: 2, text: 'Da.' });
});

test('Parkzeit: Tag 1 ist ein Montag, ab Mitternacht zählt der nächste Tag', () => {
  assert.deepEqual([[330, 5], [1439, 5], [1440, 5], [1739, 5], [330, 6]].map(([min, tag]) => parkzeit({ min, tag }, 5)), [{ tag: 1, minute: 330 }, { tag: 1, minute: 1439 }, { tag: 2, minute: 0 }, { tag: 2, minute: 299 }, { tag: 2, minute: 330 }]);
});

test('Brücke: jede Parkminute genau einmal, auch 05:00 bis 05:30 beim Tageswechsel; der Wochentag stimmt', () => befristet(() => {
  const T = welt(); T.welt.stelle({ zeit: '05:30' }); T.vor(1);
  const l0 = T.welt.lage, start = z(T).bis, erster = parkzeit(l0, z(T).tag0).tag;
  assert.equal((erster - 1) % 7, l0.wt, 'Tag 1 ist ein Montag wie auf der Weltuhr');
  assert.equal(P(T).minuten, Math.floor(l0.min) + 1, 'der erste Besuch rechnet den Tag seit 0 Uhr nach');
  for (let i = 0; i < 1410 * 2; i++) T.vor(1);
  assert.equal(z(T).bis - start, 2880, 'zwei Urlaubstage zu 1410 Minuten sind zwei Parktage zu 1440');
  assert.equal(P(T).luecke, undefined); assert.equal(P(T).minuten, z(T).bis - (erster - 1) * 1440);
}));

test('Brücke: Ereignisse ab Stufe 3 stehen als Durchsage da, alle im Protokoll; im Schlaf wird nichts durchgesagt', () => befristet(() => {
  const T = welt(); T.welt.stelle({ zeit: '10:00' }); T.vor(1);
  const k = T.welt.kontext(), S = park(k), { tag, minute } = parkzeit(k.l, z(T).tag0), melden = (um, schwere, text) => assert.ok(S.befehl('probe', { art: 'melden', tag, minute: um, schwere, text }).ok);
  melden(minute + 2, 3, 'Die Bahn steht.'); melden(minute + 3, 2, 'Ein Schirm ist weg.'); melden(minute + 150, 4, 'Das war nachts.');
  for (let i = 0; i < 5; i++) T.vor(1);
  for (let i = 0; i < 10; i++) T.vor(0.1);
  assert.ok(T.e.gesagt.includes('Die Bahn steht.')); assert.ok(!T.e.gesagt.includes('Ein Schirm ist weg.'));
  T.vor(400); for (let i = 0; i < 10; i++) T.vor(0.1);
  assert.ok(!T.e.gesagt.includes('Das war nachts.'));
  assert.deepEqual(vorfaelle(k).map(e => [e.schwere, e.text, e.modul]), [[3, 'Die Bahn steht.', 'probe'], [2, 'Ein Schirm ist weg.', 'probe'], [4, 'Das war nachts.', 'probe']]);
  assert.equal(P(T).luecke, undefined); assert.ok(P(T).takte < P(T).minuten, 'lange Strecken laufen in halben Stunden');
}));

test('Brücke: Casual ist die Vorgabe, der Merker schaltet um; das Wetter der Welt kommt an, und bei Gewitter bekommt die Zentrale ihren Ablauf', () => befristet(() => {
  const befehle = []; setSimulation(ctx => { const S = setzeZusammen(ctx, { probe }); return { ...S, befehl: (n, b) => { befehle.push([n, b]); return S.befehl(n, b); } }; });
  const T = welt(); T.vor(1); assert.deepEqual([modus(T.welt.kontext()), P(T).modus, P(T).wetter], ['casual', 'casual', { sorte: 'sonne', gewitterKm: null }]);
  T.e.save.flags[MODUS] = 'simulation'; T.vor(1); assert.deepEqual([modus(T.welt.kontext()), P(T).modus], ['simulation', 'simulation']);
  setWelt({ ...WELT, wetter: () => ({ phase: 'pour', rain: 0.9, storm: 0.9 }) });
  try { const G = welt({ wetter: null }); G.vor(1); G.vor(1); assert.ok(G.welt.lage.wetter.gewitter); assert.deepEqual(P(G).wetter, { sorte: 'gewitter', gewitterKm: 3 }); } finally { setWelt(WELT); }
  assert.deepEqual(befehle, [['sicherheit', { art: 'ausloesen', ablauf: 'gewitter' }]], 'einmal je Gewitter');
}));

test('Brücke: Der Stand übersteht Speichern und Laden; ein kaputter beginnt neu; nach mehr als einem Tag geht es heute um 0 Uhr weiter', t => befristet(() => {
  t.mock.method(console, 'warn', () => {});
  const T = welt(); T.welt.stelle({ zeit: '10:00' }); T.vor(1); T.vor(1); const n = P(T).minuten;
  T.e.save = kopie(T.e.save); T.vor(1); assert.equal(P(T).minuten, n + 1, 'weiter, wo es war');
  T.e.save = { ...kopie(T.e.save) }; z(T).stand = { quatsch: 1 }; T.vor(1);
  assert.equal(console.warn.mock.callCount(), 1); assert.equal(P(T).minuten, 1, 'neu begonnen, nicht noch einmal von vorn gerechnet');
  const rest = 1440 - z(T).bis % 1440; T.vor(1410 * 3 + 1); const { minute } = parkzeit(T.welt.lage, z(T).tag0);
  assert.equal(P(T).minuten, 1 + rest + minute + 1, 'der angefangene Tag läuft zu Ende, die Tage dazwischen fallen weg');
  for (const mist of [null, 7, 'x', [], {}, { tag0: 'a' }, { tag0: 1, bis: 2, log: [null, 3, { text: 4 }], stand: [] }]) { const s = cleanStand({ pakete: { sim: mist } }).pakete.sim; assert.ok(s === null || (s.stand === null && s.log.length === 0)); assert.deepEqual(cleanStand({ pakete: { sim: kopie(s) } }).pakete.sim, s); }
}));

test('Paket sim: Pflichtprüfungen des Rahmens, mit Probemodul und mit dem, was in js/park/sim/ liegt', () => {
  befristet(() => pruefePaket('sim', { ohneDateien: true }));
  pruefePaket('sim', { ohneDateien: true });
  assert.ok(Object.keys(MODULE).every(n => NAMEN.includes(n)));
  const T = welt(); T.welt.stelle({ zeit: '09:00' }); T.vor(1); T.vor(1); const S = park(T.welt.kontext());
  if (!Object.keys(MODULE).length) return assert.deepEqual([S, z(T)], [null, null], 'ohne Module hängt nichts daran');
  assert.deepEqual(S.pruefe(), []); assert.deepEqual(kopie(z(T)), z(T)); for (const n of Object.keys(MODULE)) assert.ok(S.lies(n), `Lage von ${n}`);
});
