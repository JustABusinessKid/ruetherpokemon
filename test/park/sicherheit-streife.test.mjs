// Paket sicherheit: die zwei Patrouillenwagen auf der Ringstraße
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN, testWelt, fakeG } from './hilfe.mjs';
import * as St from '../../js/park/sicherheit/streife.js';
import * as F from '../../js/ibiza/figuren.js';
import { park } from '../../js/park/simwelt.js';
import { jetzt } from '../../js/park/sicherheit/lage.js';
import { klein, letzteMeldung } from '../../js/park/sicherheit/klein.js';
import { spiel } from '../../js/park/sicherheit/buehne.js';
import * as Stege from '../../js/park/sicherheit/stege.js';
import { ALLE, sekBeiMeter, wagenBei } from '../../js/park/bahnen/plan.js';
import { haltepunkte } from '../../js/park/bahnen/lauf.js';

const R = KARTEN.park.layouts[0].map, was = (x, y) => R[Math.floor(y)]?.[Math.floor(x)];
test('Streife: Der Ring liegt auf der Straße, hat rund 1,8 km und kommt an neun der zehn Notausgänge vorbei', t => {
  let n = 0, neben = 0; const { RING } = St;
  RING.forEach((a, i) => { const b = RING[(i + 1) % RING.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 0.5) { n++; const x = a[0] + (b[0] - a[0]) * s / l, y = a[1] + (b[1] - a[1]) * s / l; assert.ok(!'#TW'.includes(was(x, y)), `${x.toFixed(1)}/${y.toFixed(1)} ist ${was(x, y)}`); if (was(x, y) !== '_') neben++; } });
  assert.ok(neben / n < 0.01, `${neben} von ${n} Stellen neben dem Asphalt`);
  assert.equal(St.TORE.length, 9); for (const T of St.TORE) assert.ok(T.weit < 16, `${T.name}: ${T.weit.toFixed(1)} Felder vom Ring`);
  // Breite quer zur Fahrt: 6,7 m verlangt der Auftrag
  const breit = RING.flatMap((a, i) => { const b = RING[(i + 1) % RING.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, m = []; for (let s = 0; s < l; s += 2) { let n = 0; for (const v of [1, -1]) for (let r = 0; r < 12 && was(a[0] + (b[0] - a[0]) * s / l + nx * r * v, a[1] + (b[1] - a[1]) * s / l + ny * r * v) === '_'; r += 0.1) n += 0.1; m.push(n * 1.28); } return m; }).sort((a, b) => a - b), mitte = breit[breit.length >> 1];
  assert.ok(mitte > 6.2 && mitte < 7.4 && breit[Math.ceil(breit.length * 0.05)] > 5.5, `${mitte.toFixed(1)} m, ${breit.slice(0, 9).map(b => b.toFixed(1))}`); t.diagnostic(`Ringstraße: ${mitte.toFixed(1)} m breit (Median aus ${breit.length} Schnitten)`);
  t.diagnostic(`Ringstraße ${St.laenge} m, ${neben} von ${n} Stellen auf Pflaster statt Asphalt, Notausgänge höchstens ${(Math.max(...St.TORE.map(T => T.weit)) * 1.28).toFixed(0)} m vom Ring`);
});
const da = (T, v) => ms => { for (let r = ms; r > 0; r -= 100) { T.e.t += 100; const u = v.u, r0 = { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }; for (const e of ['boden', 'figuren']) v.ebene.male(e, fakeG(), r0, T.e.t); T.welt.takt(100); } };
test('Streife: Zwei Wagen fahren Tag und Nacht, halten am Notausgang, bremsen vor der Familie und nehmen sie bis zum nächsten Tor mit', t => {
  const T = testWelt(); T.welt.stelle({ zeit: '03:00' }); const v = T.view('park', 465.5, 300.5); v.st.objs = []; v.st.legend = {}; const bild = da(T, v); bild(200);
  const [a, b] = St.wagen(), s0 = [a.s, b.s]; bild(4000); assert.ok(a.s !== s0[0] && b.s !== s0[1], 'beide fahren, auch um drei Uhr nachts');
  // fünf Felder vor dem Tor: hält, der Fahrer steht daneben und prüft
  const tor = a.tor; a.s = Math.max(0, tor.s - 5); a.v = 3; bild(4000); assert.equal(a.zuletzt?.name, tor.name); assert.ok(a.draussen); const f = F.figur(T.welt.figuren, 'sicherheit-streife-0'); assert.ok(f.lokal && Math.hypot(f.lokal.p.x - a.q.x, f.lokal.p.y - a.q.y) < 2);
  bild(12000); assert.ok(!a.draussen && !f.lokal && a.v > 1, 'eingestiegen, weitergefahren');
  // die Familie steht auf der Straße: Der Wagen bleibt stehen, bevor er sie berührt, und der Fahrer steigt aus
  const q = a.q; v.u.x = q.x + q.dx * 9; v.u.y = q.y + q.dy * 9; bild(5000); assert.ok(a.v < 0.5 && Math.hypot(a.q.x - v.u.x, a.q.y - v.u.y) > 1.2, `Abstand ${Math.hypot(a.q.x - v.u.x, a.q.y - v.u.y).toFixed(1)}`); assert.ok(a.draussen, 'er steigt aus und redet');
  // mitfahren: Die Gruppe sitzt im Wagen, ist am nächsten Tor und wieder frei
  const nach = a.tor, x0 = v.u.x; T.welt.starteAkt('sicherheit-streife-mit'); bild(3000);  assert.ok(Math.hypot(v.u.x - a.q.x, v.u.y - a.q.y) < 1.2 && T.welt.akt, 'sitzt im Wagen'); for (let i = 0; i < 90 && T.welt.akt; i++) bild(1000);
  assert.ok(!T.welt.akt, 'angekommen'); assert.equal(a.zuletzt.name, nach.name); assert.ok(Math.hypot(v.u.x - a.q.x, v.u.y - a.q.y) < 3.2, `steht neben dem Wagen: ${v.u.x}/${v.u.y} und ${a.q.x}/${a.q.y}`); assert.equal(T.welt.stand.zaehler['sicherheit-streife'], 1); assert.ok(T.e.gesagt.some(x => /geprüft/.test(`${x}`)), `${T.e.gesagt.slice(-3)}`);
  t.diagnostic(`von ${x0.toFixed(0)} bis ${nach.name}`);
});
test('Kleine Meldungen: Der Rucksack steht auf der Karte, einer schaut, einer in Zivil holt ihn; der Sturz ist ein Kind an seinen Schuhen; der Kameraplatz sagt, was es war', t => {
  const T = testWelt(); T.view(); T.welt.stelle({ versatz: 0 }); T.welt.stelle({ zeit: '09:10' }); T.vor(1); const gesehen = new Set(), L = () => park(T.welt.kontext()).lies('sicherheit'); let n = 0;
  for (let i = 0; i < 4 * 1440 && !(gesehen.has('gegenstand') && gesehen.has('sturz')); i++) {
    if (T.welt.lage.min > 1190) { T.welt.stelle({ zeit: '09:10' }); } T.vor(1); const l = L(), um = jetzt(T.welt.lage, T.e.save), m = l.technik.meldungen.at(-1); if (!m || um - m.zeit > 0.5 || gesehen.has(m.art)) continue; n++;
    if (m.art === 'gegenstand') { const da = d => klein(L(), m.zeit + d), a = da(0.5), b = da(4), c = da(8); assert.deepEqual([a.dinge.length, a.leute.length, b.dinge.length, b.leute.length, c.dinge.length, c.leute.length], [1, 1, 1, 2, 0, 2]); assert.ok(b.leute.some(q => q.rolle === 'zivil')); const o = a.dinge[0]; assert.ok(o.x > 90 && o.x < 480 && o.y > 40 && o.y < 420, 'im Park'); assert.match(letzteMeldung(l), new RegExp(`Verlassener Gegenstand, ${m.ort}`)); const S = spiel(T.welt.kontext(), T.welt.lage, T.e.save); assert.ok(S.dinge.some(q => q.form === 'rucksack'), 'auf der Bühne'); gesehen.add('gegenstand'); }
    if (m.art === 'sturz' && m.urteil === 'verworfen') { const a = klein(l, m.zeit + 1); assert.ok(a.leute.some(q => q.rolle === 'kindzwei' && q.haltung === 'sitzt')); assert.match(letzteMeldung(l), /Schuhe/); gesehen.add('sturz'); }
  }
  assert.equal(gesehen.size, 2, `${[...gesehen]} nach ${n} Meldungen`); t.diagnostic(`${n} Meldungen gesehen`);
});
test('Stege: An jedem Haltepunkt jeder Schienenbahn liegt ein Steg mit Treppe neben dem Gleis, keiner auf dem Gleis, und er malt', () => {
  const l = Stege.default.karten.flatMap(k => Stege.stege(k)), bahnen = ALLE.filter(b => b.art === 'schiene'); assert.equal(l.length, bahnen.reduce((n, b) => n + haltepunkte(b).length, 0)); for (const b of bahnen) assert.ok(l.some(s => s.bahn === b.x), b.x);
  for (const s of l) { const w = wagenBei(ALLE.find(b => b.x === s.bahn), sekBeiMeter(ALLE.find(b => b.x === s.bahn), s.meter))[0], d = Math.min(...s.bretter.map(([x, y]) => Math.hypot(x - w.x, y - w.y))); assert.ok(d > 1 && d < 1.7, `${s.bahn} ${s.meter.toFixed(0)}: ${d.toFixed(1)}`); assert.ok(s.bretter.length > 5, `${s.bahn} ${s.meter.toFixed(0)}: nur ${s.bretter.length} Bretter`); }
  let n = 0; for (const e of ['boden', 'kronen']) Stege.default[e]({ fillRect() { n++; } }, { karte: 'park', view: { x0: 0, y0: 0, x1: 560, y1: 560 }, hell: { sonne: [0.3, 0.3, 0.4] } }); assert.ok(n > 500);
});
