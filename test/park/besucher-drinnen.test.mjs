// Park-Welt, Paket „besucher“: die Gäste in den Häusern (js/park/besucher/drinnen.js) auf der echten Simulation
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN as ALLE } from './hilfe.mjs';
import { dichte, schlange, setSimulation } from '../../js/park/simwelt.js';
import * as B from '../../js/park/besucher/bild.js';
import { KARTEN, planVon } from '../../js/park/besucher/drinnen.js';

const auf = (karte, zeit, at = null) => { const g = at || ALLE[karte].layouts[0].gate, T = testWelt({ wetter: 'schoen' }); T.v = T.view(karte, g[0], g[1], 3); T.welt.stelle({ zeit }); T.vor(1); T.vor(1); return T; };
const lauf = (T, s, fn) => { for (let i = 0; i < s * 20; i++) { T.welt.takt(50); fn?.(i); } }, sitzen = () => B.M.gruppen.filter(g => g.z === 'sitzt').flatMap(g => g.koepfe), alle = () => [...B.M.gruppen.flatMap(g => g.koepfe), ...B.M.haus.reihen.flatMap(Q => Q.leute)];

test('Jedes Haus hat einen Plan aus gültigen Stellen, keine Küche, kein Personalraum', () => {
  assert.ok(KARTEN.length > 30 && !KARTEN.some(k => /hotel|park-u-|gaenge|zentrale/.test(k)));
  for (const k of KARTEN) { const P = planVon(k), w = ALLE[k].layouts[0].map[0].length, h = ALLE[k].layouts[0].map.length; for (const [x, y] of [...P.tische.flatMap(t => t.plaetze), ...P.steher.map(s => [s.x, s.y]), ...P.reihen.flatMap(r => r.plaetze)]) assert.ok(x > 0 && y > 0 && x < w && y < h, `${k} ${x},${y}`); }
  assert.ok(planVon('park-kesselhaus').tische.length >= 12 && planVon('park-pyramide').reihen.length === 2 && planVon('park-polarhalle').reihen.length === 4);
});

test('Tische: Es sitzen ungefähr so viele, wie die Simulation zählt; nachts keiner; keiner doppelt auf einem Stuhl', () => {
  const T = auf('park-kesselhaus-og1', '13:00'), k = T.welt.kontext(), d = dichte(k, 'park-kesselhaus-og1'), voll = d.personen / (d.personen + d.frei), t = planVon('park-kesselhaus-og1').tische; assert.ok(voll > 0.1);
  lauf(T, 40); const f = B.M.haus.voll.get('park-kesselhaus-og1').f, besetzt = t.filter(q => q.g).length; assert.ok(Math.abs(besetzt / t.length - f) < 0.22, `${besetzt} von ${t.length} Tischen, Haus zu ${f}`);
  const l = sitzen().map(q => q.sitz.join()); assert.equal(new Set(l).size, l.length); assert.ok(sitzen().every(q => q.p.haltung !== 'steht' || !q.sitzt));
  auf('park-kesselhaus', '23:30'); assert.equal(alle().length, 0);
});

test('Schlange drinnen: so lang wie in der Simulation, rückt auf, steht, wenn die Bahn steht', () => {
  const T = auf('park-giesshalle', '13:00', [30, 36]), Q = () => B.M.haus.reihen[0], w = schlange(T.welt.kontext(), 'bahnen-dive').wartende; lauf(T, 5); assert.equal(Q().soll, Math.min(Q().plaetze.length, w)); assert.ok(Math.abs(Q().leute.length - Q().soll) <= 8);
  const a = Q().leute[0]; Q().zu = false; lauf(T, 8); assert.notEqual(Q().leute[0], a, 'aufgerückt'); Q().zu = true; const b = Q().leute[0]; lauf(T, 8); assert.equal(Q().leute[0], b, 'steht');
});

test('Kommen und gehen: durch die Tür, nicht aus dem Nichts, und wer sitzt, macht der Gruppe Platz', () => {
  const T = auf('park-hafenkneipe', '13:00'), tueren = planVon('park-hafenkneipe').tueren, da = new Set(alle()); let neu = 0, kam = 0; assert.ok(da.size > 8);
  lauf(T, 150, () => { for (const k of alle()) if (!da.has(k)) { da.add(k); kam++; if (!tueren.some(t => Math.hypot(t[0] - k.x, t[1] - k.y) < 2.2)) neu++; } }); assert.ok(kam > 3, 'niemand kam'); assert.equal(neu, 0);
  const g = B.M.gruppen.find(g => g.z === 'sitzt' && g.tisch), [x, y] = g.koepfe[0].sitz, u = T.v.st.units[0]; u.x = x; u.y = y; lauf(T, 1); assert.ok(g.z === 'geht' || g.fort, 'macht Platz');
});

test('Toiletten: Durchgang mit Händewaschen; ohne Simulation leer und ohne Fehler', () => {
  const wer = {}; for (const zeit of ['09:40', '13:30']) { const T = auf('park-wc', zeit), tat = new Set(), da = new Set(); for (let m = 0; m < 24; m++) { T.vor(1); lauf(T, 5, () => { for (const g of B.M.gruppen) { tat.add(g.dann); for (const k of g.koepfe) da.add(k); } }); } wer[zeit] = da.size; assert.ok(tat.has('wc') && tat.has('becken') && tat.has('raus'), `${zeit}: ${[...tat].join()}`); }
  assert.ok(wer['13:30'] > 25 && wer['13:30'] > wer['09:40'] * 2, JSON.stringify(wer)); // so viele, wie die Simulation schickt, ohne Nachhelfen
  setSimulation(null); try { const U = auf('park-kesselhaus', '13:00'); lauf(U, 2); assert.equal(B.M.gruppen.length, 0); } finally { setSimulation(); }
});
