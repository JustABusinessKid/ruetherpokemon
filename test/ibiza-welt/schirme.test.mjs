// Ibiza-Welt: Sonnenschirme mit Tagesgang (js/ibiza/bild/schirme.js) und was man an der eigenen Liege damit macht (js/ibiza/liegen/schirm.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { stelle, setWetter } from '../../js/ibiza/uhr.js';
import schicht, { ALLE, offen, schirmOffen, schirmBei, schattenWeg, schirmBild, male, uebernimm, vergiss } from '../../js/ibiza/bild/schirme.js';
import { schatten, nachbarPunkt, minute, schirmRede } from '../../js/ibiza/liegen/schirm.js';
import { clean } from '../../js/ibiza/liegen/index.js';
import { aktId } from '../../js/ibiza/liegen/liegen.js';
import { testWelt, fakeG } from './hilfe.mjs';

const lage = (min, wetter = { schoen: true }, st = 0) => ({ min, ms: min * 5000, tag: 3, wetter, wind: { st } }), auf = L => ALLE.filter(q => offen(L, q)).length;

test('Tagesgang: morgens eine Welle, mittags alle offen, abends zu, auf den Terrassen später; bei Regen, Flut und Sturm zu', () => {
  vergiss();
  assert.ok(ALLE.length > 600 && ALLE.every(q => q.ort), 'jeder Schirm gehört zu einem Ort');
  const welle = [430, 440, 450, 460, 470, 480].map(m => auf(lage(m)));
  assert.ok(welle[0] === 0 && welle.at(-1) === ALLE.length && welle.every((n, i) => !i || n > welle[i - 1]), `Welle ${welle}`);
  assert.equal(auf(lage(780)), ALLE.length); assert.ok(auf(lage(1150)) > 0 && ALLE.filter(q => offen(lage(1150), q)).every(q => q.spaet)); assert.equal(auf(lage(1340)), 0);
  for (const [w, st] of [[{ regen: true }, 0], [{ regen: true, flut: true }, 0], [{ schoen: true }, 3]]) assert.equal(auf(lage(780, w, st)), 0);
  // um das Becken herum: Wer später dran ist, steht weiter im Kreis
  const [x0, y0, x1, y1] = K.ORTE['pool-ovalada'].rect, w = ALLE.filter(q => q.ort === 'pool-ovalada').sort((a, b) => a.v - b.v).map(q => Math.atan2(q.y - (y0 + y1) / 2, q.x - (x0 + x1) / 2));
  assert.ok(w.every((a, i) => !i || a >= w[i - 1] - 1e-9));
  assert.ok(schirmOffen(lage(780), ALLE[0].x, ALLE[0].y) && !schirmOffen(lage(780), 0, 0) && schirmBei(ALLE[9].x + 0.2, ALLE[9].y) != null);
  const [mx, my] = schattenWeg(400), [nx] = schattenWeg(780), [, ey] = schattenWeg(1100); assert.ok(my < -5 && Math.abs(mx) < 5 && nx > 5 && ey > 5, 'morgens nach Westen (oben), mittags nach Norden (rechts), abends nach Osten (unten)');
});

test('Zeichnen: offen breiter als zu, jede Zoomstufe zeigt jeden Schirm im Ausschnitt; ohne Welt ist Mittag', () => {
  vergiss();
  const breit = s => { const b = schirmBild(0, 17, 0, s); let l = 99, r = 0; for (let i = 3; i < b.d.length; i += 4) if (b.d[i]) { l = Math.min(l, (i >> 2) % b.w); r = Math.max(r, (i >> 2) % b.w); } return r - l; };
  assert.ok(breit(0) < 12 && breit(4) > 30 && [1, 2, 3, 4].every(s => breit(s) >= breit(s - 1)));
  const v = { x0: 40, y0: 80, x1: 80, y1: 120 }, soll = ALLE.filter(q => q.x > 38.5 && q.x < 81.5 && q.y > 78.5 && q.y < 121.5).length;
  for (const s of [0.45, 0.6, 1, 2, 4]) assert.equal(male(fakeG(), v, s, 1000, 'dach', lage(780)), soll);
  assert.ok(soll > 40 && male(fakeG(), v, 2, 1100, 'schatten', lage(780)) === soll);
});

// Eine Liege am Pool Palace, deren Schirm auch über einem Gast der Kulisse hängt
const T0 = (x = {}) => { stelle({ versatz: 0 }); setWetter('schoen'); vergiss(); const T = testWelt({ rng: () => 0.5, ...x }); T.v = T.view('out', 55, 105, 1); T.welt.stelle({ zeit: '11:30', tag: 'mi', wetter: 'schoen' }); return T; };
const hin = T => { const r = K.ORTE['pool-palace'].rect, f = F.naheFrei(T.welt.figuren.N.G.out, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, 12); T.v.u.x = f[0] + 0.5; T.v.u.y = f[1] + 0.5; T.welt.takt(16); };
const waehle = (T, re) => { const i = T.welt.blatt.wahl.findIndex(o => re.test(o.text)); assert.ok(i >= 0 && !T.welt.blatt.wahl[i].aus, `${re} in: ${T.welt.blatt.wahl.map(o => o.text).join(' | ')}`); T.welt.waehle(i); };
const kann = (T, re) => T.welt.blatt.wahl.some(o => re.test(o.text));
function liege(T, ok) { // reserviert eine Liege, für die ok gilt, und öffnet dort das Gespräch über den Schirm
  hin(T); const l = K.stellen('pool-palace', 'liege'), k = T.welt.kontext(), i = l.findIndex((s, n) => !K.platzStand(aktId('pool-palace', 'liege'), n, k).wer && ok(s, l, k));
  assert.ok(i >= 0, 'passende Liege'); T.welt.tun({ platz: [aktId('pool-palace', 'liege'), i] }); T.welt.platzKnopf(); schirm(T, i); return `pool-palace:liege:${i}`;
}
const schirm = (T, i) => { T.welt.takt(1100); if (T.welt.blatt) T.welt.zu(); T.welt.punkt(`liegen-m-liege-pool-palace#${i}`); waehle(T, /Sonnenschirm greifen/); };
const geteilt = (s, l, k) => { const q = schirmBei(s[0], s[1]); return !!q && l.some(z => z !== s && Math.hypot(z[0] - q.x, z[1] - q.y) < 0.8 && K.istGemalt('pool-palace', z, k)); };
const M = T => T.welt.stand.pakete.liegen, vor = (T, min) => { for (let i = 0; i < min; i++) T.vor(1); };

test('Schatten nehmen: Der Schirm dreht sich, der Nachbar ist um halb drei rot, meldet sich, und am nächsten Tag ist der eigene Schirm weg', () => {
  const T = T0(), key = liege(T, geteilt), k = () => T.welt.kontext();
  assert.ok(schatten(k(), key));
  waehle(T, /zu dir drehen/);
  const [dort, , was] = M(T).sn; assert.equal(was, 'genommen'); assert.ok(schatten(k(), key) && !schatten(k(), dort), 'einer hat Schatten, der andere nicht');
  { const n = [...M(T).sn], z = k(); M(T).sn = [n[0], n[1], n[2], 0, n[4], z.l.ms]; minute({ ...z, l: { ...z.l, min: 1020 } }); assert.equal(M(T).sn[3], 0, 'eine Stunde Sonne braucht er'); M(T).sn = n; }
  T.welt.zu(); T.welt.stelle({ zeit: '14:29' }); vor(T, 3); assert.equal(M(T).sn[3], 1); assert.equal(T.welt.stand.flags['liegen-nachbar-rot'], 1);
  const P = nachbarPunkt(['pool-palace', 'liege']), f = { nr: +dort.split(':')[2] };
  assert.ok(P.wenn({ ...k(), f, gast: () => true }) && !P.wenn({ ...k(), f: { nr: f.nr + 1 }, gast: () => true }));
  // am Tag danach: eine eigene Liege mit offenem Schirm, keiner liegt darauf
  M(T).sn[1]--; T.welt.stand.plaetze[key] = T.welt.lage.ms + 9e6; M(T).sr = {}; vor(T, 1);
  assert.ok(M(T).sn === null && !schatten(k(), key) && T.welt.stand.zaehler['liegen-schirm-rache'] === 1);
  assert.deepEqual(clean(JSON.parse(JSON.stringify(M(T)))).sr, M(T).sr, 'übersteht den Spielstand');
  assert.deepEqual([clean({ sr: { x: 1, s1: ['auf', 5, 'nirgends:liege:1'] }, sn: [1] })].map(c => [c.sr, c.sn]), [[{}, null]]);
  setWetter('schoen');
});

test('Schatten geben: Die Frist der Hausordnung steht, bis der Nachbar geht; zurückdrehen macht alles ungeschehen', () => {
  const T = T0(), key = liege(T, geteilt), k = () => T.welt.kontext();
  waehle(T, /Nachbarn den Schatten/); assert.equal(M(T).sn[2], 'gegeben'); assert.ok(!schatten(k(), key));
  const weg = { ...k(), orte: new Set() }; M(T).lg[key] = 0; minute(weg); assert.equal(M(T).lg[key], weg.l.ms); assert.equal(M(T).sn[3], 1);
  minute(k()); assert.equal(M(T).sn[3], 2, 'er erzählt, dass er aufgepasst hat');
  M(T).sn[3] = 0; waehle(T, /Zurückdrehen/); assert.ok(M(T).sn === null && schatten(k(), key) && !Object.keys(M(T).sr).length);
});

test('Auf und zu mit der Hand: vor der Welle, im Regen; bei Sturm bindet der Poolboy ihn zu, danach steht er wieder; ohne Schirm bringt er einen', () => {
  const T = T0(), key = liege(T, (s, l, k) => l.indexOf(s) > 1 && geteilt(s, l, k)) /* unter Nr. 1 stellt sich bei Regen ein Gast unter, dann bleibt der Schirm offen */, i = +key.split(':')[2], k = () => T.welt.kontext();
  waehle(T, /Zumachen/); assert.ok(!schatten(k(), key) && M(T).sn); waehle(T, /Aufmachen/); assert.ok(schatten(k(), key) && !M(T).sn, 'wieder auf: Der Nachbar hat nichts gemerkt');
  T.welt.stelle({ wetter: 'regen' }); M(T).sr = {}; uebernimm(T.welt.stand); assert.ok(!schatten(k(), key)); schirm(T, i); waehle(T, /Aufmachen/); assert.ok(schatten(k(), key), 'der einzige offene');
  const sturm = k(); sturm.l = { ...sturm.l, wind: { ...sturm.l.wind, st: 3 } }; M(T).jetzt = ''; minute(sturm);
  sturm.l.wetter = k().l.wetter; assert.ok(!Object.keys(M(T).sr).length && !schatten(sturm, key), 'zugebunden'); for (const re of [/Aufmachen/, /Poolboy/]) assert.ok(!K.gilt(schirmRede('pool-palace', 'liege').wahl.find(o => re.test(o.text)).wenn, { ...sturm, f: { nr: i } }), `bei Sturm nicht: ${re}`);
  T.welt.stelle({ wetter: 'schoen', zeit: '12:00' }); schirm(T, i); assert.ok(schatten(k(), key) && kann(T, /Zumachen/) && !kann(T, /Poolboy/), 'nach dem Sturm steht er offen da');
  const U = T0(), leer = liege(U, s => !schirmBei(s[0], s[1])), sats = U.e.sats; assert.ok(!schatten(U.welt.kontext(), leer)); waehle(U, /Poolboy/); assert.ok(schatten(U.welt.kontext(), leer) && U.e.sats === sats - 200);
  { const z = U.welt.kontext(); minute({ ...z, l: { ...z.l, wind: { ...z.l.wind, st: 3 } } }); assert.equal(M(U).sr[leer][0], 'zu', 'auch der gebrachte bleibt da'); waehle(U, /So lassen/); U.welt.zu(); schirm(U, +leer.split(':')[2]); waehle(U, /Aufmachen/); assert.ok(schatten(U.welt.kontext(), leer)); }
  waehle(U, /Zumachen/); assert.ok(!schatten(U.welt.kontext(), leer));
  waehle(U, /Aufmachen/); assert.ok(schatten(U.welt.kontext(), leer), 'der gebrachte lässt sich wieder aufmachen'); const s = K.stellen('pool-palace', 'liege')[+leer.split(':')[2]];
  waehle(U, /zu dir drehen|den Schatten geben/); assert.ok(schirmBei(s[0], s[1]), 'gedreht steht er noch da'); waehle(U, /Zurückdrehen/); assert.ok(schatten(U.welt.kontext(), leer));
  schicht.takt({ echt: 1e12, s: U.welt.stand, L: U.welt.lage, v: null, W: null, kx: () => U.welt.kontext() }); vergiss(); setWetter('schoen');
});
