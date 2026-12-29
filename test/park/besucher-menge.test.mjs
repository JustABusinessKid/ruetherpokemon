// Park-Welt, Paket „besucher“: die Menge draußen (js/park/besucher/menge.js, schlangen.js, bild.js) auf der echten Simulation
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, fakeG } from './hilfe.mjs';
import { park, setSimulation } from '../../js/park/simwelt.js';
import * as B from '../../js/park/besucher/bild.js';
import { HOECHST, koepfeJeFeld, erwartet, wegtabelle, neueMenge, geo, GROSS, KIND, PONCHO } from '../../js/park/besucher/menge.js';
import { AUS } from '../../js/park/besucher/bild.js';
import * as F from '../../js/ibiza/figuren.js';
import { A, BASIS } from '../../js/park/sim/gaeste/netz.js';

const auf = (zeit, x, y) => { const T = testWelt({ wetter: 'schoen' }); T.view('park', x, y, 3); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); return T; };
const koepfe = () => [...B.M.gruppen.flatMap(g => g.koepfe), ...[...(B.M.schlangen?.values() || [])].flatMap(S => S.leute)];
const sicht = (x, y) => ({ x0: x - 7, y0: y - 12, x1: x + 7, y1: y + 12 }), drin = (V, k, r = 0) => k.x > V.x0 - r && k.x < V.x1 + r && k.y > V.y0 - r && k.y < V.y1 + r;
const male = (T, V) => { let n = 0; const c = { view: V, t: 1000, L: T.welt.lage, TILE: 32, US: 1, v: { img: () => null, faceFrame() {} } }; B.default.figuren(fakeG(), c); return B.M.gezeichnet; };

test('Dichte: Wo die Simulation mehr Leute hat, stehen mehr im Bild, um zwölf mehr als um neun, nachts keiner', () => {
  assert.equal(koepfeJeFeld(0), 0); for (const [a, b] of [[0.01, 0.05], [0.05, 0.5], [0.5, 2], [2, 4]]) assert.ok(koepfeJeFeld(a) < koepfeJeFeld(b)); assert.ok(koepfeJeFeld(4) < 1);
  const n = {}; for (const [zeit, x, y] of [['09:20', 253, 307], ['13:00', 253, 307], ['22:30', 253, 307]]) { auf(zeit, x, y); n[zeit] = koepfe().length; assert.ok(B.M.soll == null || Math.abs(n[zeit] - B.M.soll) < Math.max(12, B.M.soll * 0.4), `${zeit}: ${n[zeit]} statt ${B.M.soll}`); }
  assert.ok(n['13:00'] > 30 && n['13:00'] > n['09:20'], JSON.stringify(n)); assert.equal(n['22:30'], 0);
});

test('Bewegung: Alle gehen auf freiem Feld in Gehgeschwindigkeit, und niemand taucht mitten im Bild auf', () => {
  for (const [zeit, x, y] of [['12:30', 253, 312], ['13:30', 316, 182], ['09:10', 280, 405]]) {
    const T = auf(zeit, x, y), N = T.welt.kontext(), V = sicht(x, y), tueren = [...geo().tueren.map(t => [t.tx, t.ty])], vorher = new Map(); let neu = 0, schnell = 0, falsch = 0, gesamt = 0;
    for (const k of koepfe()) vorher.set(k, [k.x, k.y]); assert.ok(N);
    for (let i = 0; i < 700; i++) {
      T.welt.takt(50);
      const jetzt = new Map(); for (const k of koepfe()) { jetzt.set(k, [k.x, k.y]); const a = vorher.get(k); if (drin(V, k)) gesamt++;
        if (!a) { if (drin(V, k, -0.6) && !tueren.some(t => Math.hypot(t[0] - k.x, t[1] - k.y) < 2)) neu++; } else if (Math.hypot(k.x - a[0], k.y - a[1]) > 0.05 * 7 && drin(V, k)) schnell++;
        if (drin(V, k) && !B.frei(k.x, k.y)) falsch++; }
      vorher.clear(); for (const e of jetzt) vorher.set(...e);
    }
    assert.ok(gesamt > 5000, `${zeit}: ${gesamt}`); assert.equal(neu, 0, `${zeit} ${x},${y}: mitten im Bild aufgetaucht`); assert.equal(schnell, 0, `${zeit}: gesprungen`); assert.ok(falsch / gesamt < 0.02, `${zeit}: ${falsch} von ${gesamt} auf gesperrtem Feld`);
  }
});

test('Höchstens 160 Gäste gezeichnet, auch wenn das Bild weit herausgezogen ist', () => {
  const T = auf('13:30', 300, 260); T.view('park', 300, 260, 3); const V = { x0: 230, y0: 180, x1: 370, y1: 340 };
  B.sichtAuf(V); for (let i = 0; i < 40; i++) T.welt.takt(50); assert.ok(male(T, V) <= HOECHST); assert.ok(male(T, V) > 60, String(B.M.gezeichnet)); B.sichtAuf(null);
});

test('Sperre: Wo die Zentrale sperrt, wird es leer, und der Weg führt außen herum', () => {
  const T = auf('13:00', 253, 312), k = T.welt.kontext(), kessel = A.findIndex(a => a.n === 'Kesselplatz'), V = sicht(253, 312), vor = erwartet(B.M, V); assert.ok(vor > 5);
  assert.ok(park(k).befehl('gaeste', { art: 'sperren', platz: 'Kesselplatz', an: true }).ok); for (let i = 0; i < 9; i++) T.vor(1);
  assert.equal(B.M.sperr[kessel], '2'); assert.ok(B.M.dicht[kessel] < 0.01 && erwartet(B.M, V) < vor * 0.35, `${vor} → ${erwartet(B.M, V)}`);
  const M = neueMenge(); M.sperr = B.M.sperr; let anders = 0; for (let ab = 0; ab < A.length; ab++) { const t = wegtabelle(M, 60); if (t.nh[ab] !== BASIS[60].nh[ab]) anders++; } assert.ok(anders > 0, 'keine Umleitung');
});

test('Schlangen: Vor einer Bahn steht, wer nach der Simulation wartet; vor dem Tor steht der Morgen, bis es aufgeht', () => {
  const T = auf('08:50', 280, 412), S = B.M.schlangen, k = T.welt.kontext(), G = park(k).lies('gaeste'); assert.ok(G.vorDemTor > 50); const vorn = [...S.values()].filter(s => s.typ === 'einlass').reduce((n, s) => n + s.leute.length, 0);
  assert.ok(vorn >= 40, String(vorn)); const erste = S.get('einlass-2').leute[0]; for (let i = 0; i < 100; i++) T.welt.takt(50); assert.equal(B.M.schlangen.get('einlass-2').leute[0], erste, 'vor neun rückt keiner auf');
  T.welt.stelle({ zeit: '09:15' }); T.vor(1); T.vor(1); const da = B.M.schlangen.get('einlass-2').leute[0]; for (let i = 0; i < 100; i++) T.welt.takt(50); assert.notEqual(B.M.schlangen.get('einlass-2').leute[0], da, 'jetzt geht es voran');
  const D = geo().tuer.get('warte-dive'), U = auf('13:00', Math.floor(D.x), Math.floor(D.y) + 1), n = B.M.schlangen.get('warte-dive'), w = park(U.welt.kontext()).lies('gaeste').orte.find(o => o.name === 'Der Sturz der Maschine').schlange;
  assert.equal(n.soll, Math.min(n.plaetze.length, Math.round(w * 0.22))); for (let i = 0; i < 900; i++) U.welt.takt(50);
  const m = B.M.schlangen.get('warte-dive'); assert.ok(m.soll > 5 && Math.abs(m.leute.length - m.soll) <= 8, `${m.leute.length} statt ${m.soll}`); // wer fehlt, kommt aus der Menge dazu
});

test('Ohne Simulation steht niemand da, und nichts wirft', () => { setSimulation(null); try { const T = auf('12:00', 253, 312); for (let i = 0; i < 20; i++) T.welt.takt(50); assert.equal(koepfe().length, 0); assert.equal(male(T, sicht(253, 312)), 0); } finally { setSimulation(); } });

test('Leistung: ein Bild kostet im Mittel unter 2 ms zusätzlich', () => {
  const T = auf('13:30', 316, 182), V = sicht(316, 182), l = []; for (let i = 0; i < 300; i++) { T.welt.takt(33); const N = T.welt, t = performance.now(); B.rechne(33); male(T, V); l.push(performance.now() - t); } l.sort((a, b) => a - b); assert.ok(l[150] < 2, `Median ${l[150].toFixed(2)} ms`);
});

test('Gezeichnet wird nur der Ausschnitt mit der Figur: Kein Gast ragt darüber hinaus', () => {
  let b = [0, 0, 0, 0]; const g = { fillRect(x, y, w, h) { b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x + w), Math.max(b[3], y + h)]; } };
  for (const look of [...GROSS, ...KIND, ...PONCHO, { ...GROSS[0], hand: 'klemmbrett' }, { ...GROSS[0], hand: 'tuete' }]) for (const haltung of ['steht', 'sitzt', 'geht']) for (const dx of [-1, 1]) for (const t of [0, 170]) F.male(g, { def: { look }, seed: 3 }, { haltung, geht: haltung === 'geht', dx, dy: 0, pi: -1, e: null }, 0, 0, t, { img: () => null, faceFrame() {} }, 1);
  assert.ok(b[0] >= -AUS[0] && b[2] <= AUS[0] && b[1] >= -AUS[1] && b[3] <= AUS[2], b.join()); assert.ok(b[3] > 0 && b[1] < -20); assert.equal(F.vorrat({ def: { look: GROSS[0] }, seed: 1 }, { haltung: 'steht', dx: 1, e: null }, 0, {}, 1), null, 'ohne Seite kein fertiges Bild');
});
