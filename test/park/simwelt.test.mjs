// Park-Welt: die Brücke zwischen Simulation und Welt (js/park/simwelt.js), geprüft an einem Probemodul (test/park/probe/modul.mjs im kleinen Verbund
// test/park/probe/verbund.mjs). „Schnittstelle“ und „Paket sim“ nehmen die sechs echten Module; sieben Tage in der echten Welt: simwelt-woche.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, pruefePaket } from './hilfe.mjs';
import { cleanStand, setWelt } from '../../js/ibiza/kern.js';
import { uhr } from '../../js/ibiza/uhr.js';
import { WELT } from '../../js/park/index.js';
import { simulation, MODULE, REIHENFOLGE } from '../../js/park/sim/index.js';
import { park, modus, vorfaelle, parkzeit, setSimulation, setScheibe, MODUS } from '../../js/park/simwelt.js';
import { PARK } from '../../js/park/daten.gen.js';
import * as probe from './probe/modul.mjs';
import { setzeZusammen } from './probe/verbund.mjs';

const kopie = x => JSON.parse(JSON.stringify(x));
const welt = (o = {}) => { const T = testWelt({ wetter: 'schoen', ...o }); T.view(undefined, undefined, undefined, 3); return T; };
const z = T => T.e.save.pakete.sim, P = T => z(T).stand.m.probe; // Fach der Brücke und Stand des Probemoduls darin
const befristet = fn => { setSimulation(ctx => setzeZusammen(ctx, { probe })); try { fn(); } finally { setSimulation(); } };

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

// Zeichnet jeden Takt auf und prüft ihn gegen docs/park/sim.md „Zeit“: tag ab 1, minute 0 bis 1439, dt 1 bis 60, nie hinter das schon Gerechnete zurück
const mitTakten = fn => {
  const takte = []; let ende = 0;
  setSimulation(ctx => setzeZusammen(ctx, { probe: { ...probe, tick(z, t, c) { takte.push({ ...t }); return probe.tick(z, t, c); } } }));
  const pruefe = was => { for (const t of takte) { const ab = (t.tag - 1) * 1440 + t.minute; assert.ok(t.tag >= 1 && t.minute >= 0 && t.minute < 1440 && t.dt >= 1 && t.dt <= 60 && ab >= ende, `${was}: ${JSON.stringify(t)}, gerechnet war bis ${ende}`); ende = ab + t.dt; } return takte.splice(0); };
  try { fn(pruefe, () => { ende = 0; }); } finally { setSimulation(); }
};

test('Brücke: Der erste Besuch beginnt an jedem Wochentag der Welt um 0 Uhr dieses Tages, nie vor Tag 1', () => mitTakten((pruefe, neu) => {
  const tage = new Set();
  for (let t = Date.UTC(2027, 1, 1, 8); tage.size < 14; t += 20 * 60_000) { // je Wochentag einmal vor und einmal nach Mitternacht
    const u = uhr(t + 5000), nachts = u.min >= 1440, key = `${u.wt}|${nachts}`; if (tage.has(key) || u.min < 331) continue; tage.add(key); neu();
    const T = welt({ t }); T.vor(1); const takte = pruefe(key), p = parkzeit(T.welt.lage, z(T).tag0);
    assert.deepEqual([takte[0].tag, takte[0].minute, p.tag], [p.tag, 0, u.wt + 1 + nachts], key); assert.equal(P(T).minuten, p.minute + 1, key);
  }
}));

test('Brücke: Wird die Uhr zurückgestellt, geht der Park weiter vorwärts, mit dem richtigen Wochentag; ein kleiner Rücksprung wartet nur', () => mitTakten(pruefe => {
  const T = welt({ t: Date.UTC(2027, 1, 10, 12) }), wochentag = was => { const p = parkzeit(T.welt.lage, z(T).tag0); assert.equal((p.tag - 1) % 7, (T.welt.lage.wt + (T.welt.lage.min >= 1440)) % 7, was); assert.equal(z(T).bis, (p.tag - 1) * 1440 + p.minute + 1, was); };
  T.vor(5); pruefe('10.2.'); wochentag('10.2.');
  for (const [was, t] of [['29.12.2026', Date.UTC(2026, 11, 29, 12)], ['11.2.', Date.UTC(2027, 1, 11, 12)], ['9.2.', Date.UTC(2027, 1, 9, 12)], ['9.2., drei Stunden früher', Date.UTC(2027, 1, 9, 11, 45)]]) {
    T.e.t = t; T.vor(1); T.vor(90); assert.ok(pruefe(was).length > 0, `${was}: der Park läuft`); wochentag(was); assert.deepEqual(kopie(z(T)), z(T));
  }
  const { tag0, bis } = z(T); T.e.t -= 10 * 5000; T.vor(2); assert.deepEqual([z(T).tag0, z(T).bis, pruefe('kurz zurück').length], [tag0, bis, 0], 'zehn Minuten zurück: warten, bis die Uhr wieder dort ist');
  T.vor(10); assert.equal(pruefe('eingeholt').reduce((a, t) => a + t.dt, 0), 2); wochentag('eingeholt'); assert.equal(z(T).tag0, tag0);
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
  assert.equal(P(T).luecke, undefined); assert.ok(P(T).takte < P(T).minuten, 'lange Strecken laufen in groben Schritten');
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
  for (const mist of [null, 7, 'x', [], {}, { tag0: 'a' }, { tag0: 1, bis: 2, log: [null, 3, { text: 4 }], stand: [] }, { tag0: 1, bis: -750240, log: [], stand: { v: 1 } }]) { const s = cleanStand({ pakete: { sim: mist } }).pakete.sim; assert.ok(s === null || (s.stand === null && s.log.length === 0)); assert.deepEqual(cleanStand({ pakete: { sim: kopie(s) } }).pakete.sim, s); }
}));

test('Paket sim: Pflichtprüfungen des Rahmens, mit Probemodul und mit dem, was in js/park/sim/ liegt', () => {
  befristet(() => pruefePaket('sim', { ohneDateien: true }));
  pruefePaket('sim', { ohneDateien: true });
  assert.deepEqual(Object.keys(MODULE), REIHENFOLGE);
  const T = welt(); T.welt.stelle({ zeit: '09:00' }); T.vor(1); T.vor(1); const S = park(T.welt.kontext());
  assert.deepEqual(S.pruefe(), []); assert.deepEqual(kopie(z(T)), z(T)); for (const n of Object.keys(MODULE)) assert.ok(S.lies(n), `Lage von ${n}`);
});

test('Schnittstelle: Der Verbund der sechs echten Module hält Feld für Feld, was die Brücke braucht', () => {
  const ev = []; let modusJetzt = 'casual', sorte = 'sonne';
  const neu = (o = {}) => simulation({ PARK, seed: 2027, get modus() { return modusJetzt; }, lies: w => (w === 'wetter' ? { sorte, gewitterKm: null } : null), melde: e => ev.push(e), ...o });
  const S = neu(), lauf = (Q, bis, dt = 1, ab = 0) => { for (let u = ab; u < bis; u += dt) Q.tick({ tag: Math.floor(u / 1440) + 1, minute: u % 1440, dt }); return Q; }, text = Q => JSON.stringify(Q.speichern());
  assert.deepEqual(Object.keys(S).sort(), Object.keys(setzeZusammen({ PARK, modus: 'casual' }, { probe })).sort());
  assert.deepEqual([S.lies('bahnen'), S.lies('gibt-es-nicht'), S.befehl('gibt-es-nicht', { art: 'x' }).ok], [null, null, false]);
  lauf(S, 600, 30); for (const n of REIHENFOLGE) assert.ok(S.lies(n), n); assert.deepEqual(S.pruefe(), []);
  assert.deepEqual(kopie(S.speichern()), S.speichern(), 'der Stand ist reines JSON');
  assert.equal(text(lauf(neu(), 600, 30)), text(S), 'gleicher Seed, gleicher Park'); assert.notEqual(text(lauf(neu({ seed: 2028 }), 600, 30)), text(S));
  assert.ok(ev.length > 20); for (const e of ev) assert.ok(REIHENFOLGE.concat('bund').includes(e.modul) && e.tag === 1 && Number.isInteger(e.minute) && e.minute >= 0 && e.minute < 1440 && typeof e.art === 'string' && typeof e.text === 'string', JSON.stringify(e));
  // Geladen, aber noch nicht getaktet: Ein Befehl trägt die Minute des Stands, nicht 0 Uhr
  const L = neu({ stand: kopie(S.speichern()) }); assert.ok(L.lies('gaeste'), 'die Lage gibt es gleich nach dem Laden'); ev.length = 0;
  assert.ok(L.befehl('sicherheit', { art: 'ausloesen', ablauf: 'kind' }).ok); assert.ok(ev.length && ev.every(e => e.tag === 1 && e.minute >= 570 && e.minute <= 600), JSON.stringify(ev[0]));
  // Der Modus gilt ab dem nächsten Takt, das Wetter kommt sofort bei den Netzen an, auch mitten am Tag
  assert.equal(L.lies('leitung').modus, 'casual'); modusJetzt = 'simulation'; sorte = 'regen'; ev.length = 0; lauf(L, 602, 1, 600);
  assert.deepEqual([L.lies('leitung').modus, L.lies('leitung').wetter, L.z.m.netze.wetter.regen > 0, ev.filter(e => e.art === 'bund-wetter').length], ['simulation', 'regen', true, 1]); assert.deepEqual(L.pruefe(), []);
});

test('Schnittstelle: Gewittert es in der Welt, plant die Zentrale kein zweites; ein Befehl zwischen zwei Minuten steht gleich ganz im Spielstand', () => {
  setWelt({ ...WELT, wetter: () => ({ phase: 'pour', rain: 0.9, storm: 0.9 }) });
  try {
    const G = welt({ wetter: null }); G.vor(1); G.vor(1); const S = park(G.welt.kontext()); assert.ok(G.welt.lage.wetter.gewitter);
    assert.deepEqual([S.lies('sicherheit').ablaeufe.filter(a => a.art === 'gewitter').length, S.z.m.sicherheit.plan.filter(p => p.art === 'gewitter').length], [1, 0]);
  } finally { setWelt(WELT); }
  const T = welt(); T.welt.stelle({ zeit: '11:00' }); T.vor(1); const S = park(T.welt.kontext());
  assert.ok(S.befehl('gaeste', { art: 'tore', tor: [2], zu: true }).ok); assert.ok(S.befehl('sicherheit', { art: 'ausloesen', ablauf: 'kind' }).ok);
  assert.deepEqual(kopie(z(T).stand), kopie(S.speichern()));
  T.e.save = kopie(T.e.save); const L = park(T.welt.kontext()); assert.notEqual(L, S); assert.deepEqual([L.lies('gaeste').tore[2].zu, L.lies('sicherheit').ablaeufe.some(a => a.art === 'kind')], [true, true]);
});

// Nachholen in Scheiben: je Bild wenige Takte, am Ende derselbe Stand wie auf einmal gerechnet
for (const [was, vorher, sprung] of [['erster Besuch', 0, 1], ['ausgeschlafen', 300, 390], ['nach 25 Stunden', 300, 1500], ['nach drei Tagen', 300, 1410 * 3 + 1]]) test(`Nachholen in Scheiben, ${was}: kein Bild rechnet mehr als eine Scheibe, der Stand ist derselbe wie in einem Stück`, () => {
  const lauf = scheibe => {
    const jeBild = []; let n = 0;
    setSimulation(ctx => { const S = simulation(ctx); return { ...S, tick(t) { n += t.dt > 1 ? 4 : 1; return S.tick(t); } }; }); setScheibe(scheibe);
    const T = welt(), bild = fn => { n = 0; fn(); jeBild.push(n); };
    if (vorher) { T.welt.stelle({ zeit: '09:00' }); setScheibe(); T.vor(1); for (let i = 0; i < vorher; i++) T.vor(1); setScheibe(scheibe); } else T.welt.stelle({ zeit: '16:00' });
    T.e.t += sprung * 5000; bild(() => T.welt.takt(16)); let hinkt = 0;
    while (z(T).bis <= parkzeitUm(T)) { hinkt++; assert.ok(hinkt < 600); const S = park(T.welt.kontext()), da = z(T).bis; assert.ok(S.lies('gaeste')); assert.equal(z(T).bis, da, 'fragen rechnet nicht'); bild(() => T.welt.takt(16)); }
    assert.deepEqual(park(T.welt.kontext()).pruefe(), []);
    return { stand: JSON.stringify(z(T)), jeBild, hinkt };
  };
  const parkzeitUm = T => { const p = parkzeit(T.welt.lage, z(T).tag0); return (p.tag - 1) * 1440 + p.minute; };
  try {
    const eins = lauf(Infinity), viele = lauf(4);
    assert.equal(viele.stand, eins.stand); assert.equal(eins.hinkt, 0); assert.ok(viele.hinkt > 10, `${viele.hinkt} Bilder`); assert.ok(Math.max(...viele.jeBild) <= 4 /* vier einzelne Minuten oder ein grober Takt */, `${Math.max(...viele.jeBild)} Takte in einem Bild`);
  } finally { setSimulation(); setScheibe(); }
});

test('Vorlauf: Vor dem Betreten rechnet die Welt nach, bis nichts mehr fehlt; ein Modul, das wirft, hält sie nicht auf', t => {
  t.mock.method(console, 'warn', () => {}); setScheibe(4);
  try {
    const T = testWelt({ wetter: 'schoen' }); let n = 1; while (T.welt.vorlauf()) assert.ok(n++ < 600); // noch keine Ansicht: die Ladetafel steht davor
    assert.ok(n > 10); const bis = z(T).bis; T.welt.takt(16); assert.equal(z(T).bis, bis, 'das erste Bild rechnet nichts mehr nach'); assert.deepEqual(park(T.welt.kontext()).pruefe(), []); assert.equal(T.welt.vorlauf(), false);
    setSimulation(ctx => ({ ...simulation(ctx), tick() { throw new Error('kaputt'); } }));
    const K = testWelt({ wetter: 'schoen' }); n = 1; while (K.welt.vorlauf()) assert.ok(n++ < 900); assert.ok(console.warn.mock.callCount() > 0);
  } finally { setSimulation(); setScheibe(); }
});

test('Zwei Spieler: gleicher Seed und gleiche Uhr geben denselben Park; was einer anstellt, bleibt in seinem', () => {
  const da = () => { const T = welt(); T.welt.stelle({ zeit: '09:00' }); T.vor(1); return T; }, stand = T => JSON.stringify(z(T)), weiter = (n, ...Ts) => { for (let i = 0; i < n; i++) for (const T of Ts) T.vor(1); };
  const A = da(), B = da(), C = da(); weiter(120, A, B); weiter(120, C); assert.equal(stand(A), stand(B)); assert.equal(stand(A), stand(C));
  A.e.save.flags[MODUS] = 'simulation'; assert.ok(park(A.welt.kontext()).befehl('bahnen', { art: 'schliessen', bahn: 'Volldampf' }).ok);
  weiter(120, A, B); weiter(120, C); assert.notEqual(stand(A), stand(B)); assert.equal(stand(B), stand(C)); assert.deepEqual([A.e.gesendet, B.e.gesendet], [[], []], 'nichts geht an den anderen');
});
