// Park-Welt: Licht, Lagen und Umland (js/park/bild/). Rechnet ohne DOM; die Bilder selbst sieht man im Browser an (docs/park/welt.md, „Bild“).
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import './hilfe.mjs';
import * as PARK from '../../js/park/index.js';
import { setWelt } from '../../js/ibiza/kern.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import { lichtFuer, lichtquellen } from '../../js/ibiza/licht.js';
import * as D from '../../js/park/bild/karten.gen.js';
import { zeiten, hell, probe, fest, leuchten, FENSTERLOS, ZEITEN } from '../../js/park/bild/licht.js';
import leben, { stellen, stoss, pfiff } from '../../js/park/bild/leben.js';
import { polarnah } from '../../js/park/bild/himmel.js';

const L = (min, x = {}) => ({ min, tag: 3, ereignisse: [], wetter: {}, ...x }), licht = (karte, l, o = {}) => hell(lichtFuer(l.min, { draussen: karte === 'park', ...o }), l, karte);

test('Verzeichnis: jedes genannte Bildstück liegt da, keins zu viel, Umland und Nacht bleiben klein', () => {
  for (const [name, B, ebenen, mb] of [['NACHT', D.NACHT, ['lampen', 'fenster', 'feuer'], 4], ['NAESSE', D.NAESSE, ['nass', 'wasser'], 24], ['KALT', D.KALT, ['unten', 'oben'], 1], ...Object.entries(D.DACH).map(([k, B]) => [k, B, ['tag', 'weiss', 'licht', 'schnee'], 3]), ['UMLAND', D.UMLAND, ['land', 'schnee'], 18], ['SCHNEE', D.SCHNEE, ['unten', 'oben'], 40]]) {
    const soll = new Set(ebenen.flatMap(e => Object.entries(B[e]).flatMap(([s, l]) => l.map(k => `${e}-${s}-${k % 100}-${Math.floor(k / 100)}.webp`)))), ist = readdirSync(B.dir).filter(f => !/^(schein-.*|hoehe)\.webp$/.test(f));
    assert.equal(Object.keys(B[ebenen[0]]).length, B.levels, name); assert.deepEqual([ist.filter(f => !soll.has(f)), [...soll].filter(f => !ist.includes(f))], [[], []], name);
    assert.ok(ist.reduce((a, f) => a + statSync(`${B.dir}/${f}`).size, 0) < mb * 1e6, `${name}: höchstens ${mb} MB`);
  }
  for (const n of ['lampen', 'fenster', 'feuer']) assert.ok(existsSync(`${D.NACHT.dir}/schein-${n}.webp`)); assert.ok(existsSync(`${D.NAESSE.dir}/hoehe.webp`));
});

test('Uhr der Lichter: Fenster ab der Dämmerung, Laternen um 18 Uhr, nach Parkschluss auf niedriger Stufe, am Tag nichts; ein dunkler Himmel schaltet beides ein', () => {
  assert.deepEqual(zeiten(720), { fenster: 0, lampen: 0, feuer: 0, ruhe: 0 });
  assert.ok(zeiten(1050).fenster === 1 && zeiten(1050).lampen === 0, '17:30: erst die Häuser'); assert.equal(zeiten(1079).lampen, 0); assert.equal(zeiten(1083).lampen, 1);
  assert.equal(zeiten(1199).lampen, 1); assert.equal(zeiten(1215).lampen, ZEITEN.stufe, 'Parkschluss ist um 20 Uhr'); assert.equal(zeiten(1320).lampen, ZEITEN.stufe); assert.equal(zeiten(1500).fenster, 0); assert.equal(zeiten(400).lampen, ZEITEN.stufe); assert.equal(zeiten(480).lampen, 0);
  assert.ok(zeiten(840, 0.9).lampen === 1 && zeiten(840, 0.9).fenster > 0.8); assert.equal(zeiten(840, 0.3).lampen, 0);
  for (let m = 331; m < 1740; m++) { const a = zeiten(m - 1), b = zeiten(m); assert.ok(Math.abs(a.fenster - b.fenster) < 0.1 && Math.abs(a.lampen - b.lampen) <= 0.34 && Math.abs(a.feuer - b.feuer) <= 0.34 && Math.abs(a.ruhe - b.ruhe) < 0.1, `Sprung um ${m}`); }
});

test('Die Welt bringt ihre Lichtkarten mit: keine Lampen aus den Orten; ohne sie (Ibiza) gelten die Orte wie bisher', () => {
  const O = { 'park.a': { map: 'park', rect: [2, 2, 5, 5], kind: 'platz', spots: { gecko: [[3, 3]] } } }, feld = (x, y) => (x === 7 ? 'W' : '.');
  const mit = lichtquellen('park', 10, 10, feld, O); assert.deepEqual([mit.lampen.length, mit.koepfe.length, mit.ketten.length], [0, 0, 0]); assert.equal(mit.meer.size, 10, 'das Wasser glitzert weiter');
  assert.equal(fest('park-kassen'), null); assert.equal(fest('park').length, 3); assert.deepEqual(fest('park', { lampen: 0.5, fenster: 0, feuer: 1 }).map(q => q[1]), [0.5, 0, 1]);
  setWelt({ ...PARK.WELT, licht: { becken: false } }); try { assert.ok(lichtquellen('park', 10, 10, feld, O).lampen.length > 0); } finally { setWelt(PARK.WELT); }
});

test('Stromausfall: draußen brennt nur noch Feuer, drinnen Notlicht; Servicegänge, Keller und Höhlen haben sonst Tag und Nacht dasselbe Licht', () => {
  for (const id of ['park-gaenge', 'park-u-eishoehle', 'park-pyramide-ug']) { assert.ok(FENSTERLOS.test(id)); const a = licht(id, L(720)), b = licht(id, L(1500)); assert.deepEqual(a.sonne, b.sonne); assert.ok(b.sonne.every(v => v > 0.99)); }
  assert.ok(!FENSTERLOS.test('park-kassen'));
  probe(true); PARK.PAKETE[0].schichten[0].takt({ echt: 1e9, kx: () => null });
  try {
    const d = licht('park', L(1200)); assert.deepEqual([d.lampen, d.fenster, d.feuer, d.ohneStrom], [0, 0, 1, true]);
    const g = licht('park-gaenge', L(720), { licht: 0 }); assert.ok(g.sonne.every(v => v < 0.4) && g.dunkel === 1 && g.lampen === 0);
    const k = licht('park-kassen', L(720)); assert.ok(k.sonne[0] > 0.6 && k.sonne[0] < 0.9, 'am Tag kommt noch Licht durch die Fenster');
    const f = leben.licht({ L: L(1200), hell: d, view: { x0: 240, y0: 300, x1: 262, y1: 340 }, t: 0 }); assert.ok(f.length > 0 && f.every(q => q[4] > 0 && q[4] <= 1), 'Feuerschalen: der ruhige Schein liegt in der Lichtkarte (feuer: 1), hier flackert er');
  } finally { probe(null); PARK.PAKETE[0].schichten[0].takt({ echt: 2e9, kx: () => null }); } // Strom wieder da
});

test('Notleuchten stehen auf begehbarem Boden, höchstens zehn Felder auseinander', () => {
  const w = 40, h = 20, tiles = Array.from({ length: w * h }, (_, i) => (Math.floor(i / w) > 4 && Math.floor(i / w) < 12 ? '.' : '#')), l = leuchten('probe', { tiles, w, h });
  assert.ok(l.length >= 5); for (const [x, y] of l) assert.equal(tiles[Math.floor(y) * w + Math.floor(x)], '.');
});

test('Quellen aus der Karte: Schornsteine, Ventile, Feuer, Laternen; der Dampfstoß kommt alle fünf Parkminuten', () => {
  assert.ok(D.QUELLEN.esse.length > 300 && D.QUELLEN.schlot.length > 5 && D.QUELLEN.ventil.length > 50 && D.FEUER.length > 100);
  for (const [x, y] of [...D.QUELLEN.esse, ...D.QUELLEN.schlot, ...D.QUELLEN.ventil, ...D.FEUER]) assert.ok(x >= 0 && y >= 0 && x < 560 * 32 && y < 560 * 32);
  assert.ok([...stellen().values()].reduce((a, q) => a + q.rauch.length, 0) > 200);
  assert.ok(D.QUELLEN.schlot.some(([x, y]) => Math.hypot(x / 32 - 248, y / 32 - 310) < 3), 'am Kesselplatz steht der Schlot, aus dem es stößt');
  const pfiffe = new Set(); for (let m = 331; m < 1740; m += 0.1) { const p = pfiff(L(m)); if (p != null) { assert.ok(m >= 540 && m < 1200); pfiffe.add(p); } } assert.equal(pfiffe.size, 132, 'jeder Dampfstoß pfeift, von 9 bis 20 Uhr'); assert.equal(pfiff(L(545)), pfiff(L(546)));
  let n = 0; for (let m = 600; m < 660; m += 0.1) if (stoss(L(m)) != null && stoss(L(m - 0.1)) == null) n++; assert.equal(n, 12);
});

test('Feuer: Schalen und Fackeln brennen von 18 Uhr bis eine halbe Stunde nach Parkschluss, davor und danach liegen sie kalt; Öfen, Gold und Grubenlampen sind keine Flammen', () => {
  assert.deepEqual([720, 1079, 1083, 1200, 1229, 1236, 1500, 400].map(m => zeiten(m).feuer), [0, 0, 1, 1, 1, 0, 0, 0]);
  const flammen = D.FEUER.filter(q => q[4]), v = { x0: 0, y0: 0, x1: 560, y1: 560 }, an = m => leben.licht({ L: L(m), hell: licht('park', L(m)), view: v, t: 0 }).filter(q => q[3][2] < 0.5).length;
  assert.ok(flammen.length > 50 && D.FEUER.length - flammen.length > 30); assert.equal([...stellen().values()].reduce((a, q) => a + q.feuer.length, 0), flammen.length);
  assert.ok(an(1100) > 0); assert.equal(an(1300), 0, '21:40: aus'); assert.equal(an(420), 0, '07:00: aus');
  const kessel = flammen.filter(([x, y]) => Math.hypot(x / 32 - 256, y / 32 - 306) < 14); assert.ok(kessel.length >= 2, 'die Schalen am Kesselplatz');
});

test('Nach Parkschluss: Laternen auf niedriger Stufe, Wasser schwarz und still bis zum Morgen', () => {
  assert.deepEqual([1000, 1199, 1230, 1500, 1739, 400, 480].map(m => zeiten(m).ruhe), [0, 0, 1, 1, 1, 1, 0]); const l = licht('park', L(1260)); assert.deepEqual([l.lampen, l.ruhe], [ZEITEN.stufe, 1]);
});

test('Wo Schnee fällt, ist der Himmel zu: weder Mond noch Sterne noch Polarlicht; auf den beiden Dächern gilt dasselbe Licht wie draußen', () => {
  const view = { x0: 380, y0: 230, x1: 410, y1: 260 }, bei = (m, faellt) => licht('park', L(m, { wetter: { faellt } })), polar = l => polarnah({ view, hell: l });
  assert.ok(polar(bei(1230, 0)) > 0.4); assert.equal(polar(bei(1230, 0.9)), 0); assert.ok(bei(1230, 0.5).grau >= 0.5); assert.ok(bei(720, 0.9).lampen === 0, 'der Schnee allein schaltet am Mittag keine Laterne');
  for (const k of Object.keys(D.DACH)) { const a = hell(lichtFuer(1230, { draussen: true }), L(1230, { wetter: { faellt: 1 } }), k); assert.ok(a.grau === 1 && a.lampen === ZEITEN.stufe && !a.drin, k); }
});

test('Alle Bildschichten der Außenkarte laufen ohne DOM, ohne zu werfen', () => {
  const g = new Proxy({}, { get: (o, k) => (k === 'getTransform' ? () => ({ a: 1 }) : o[k] ?? (() => {})), set: (o, k, v) => ((o[k] = v), true) });
  const c = { L: L(1200, { wind: { x: 1, y: 0, kraft: 0.3, st: 1 } }), t: 5000, echt: 5000, view: { x0: 240, y0: 300, x1: 262, y1: 340 }, karte: 'park', hell: licht('park', L(1200)), W: null, kx: () => null, v: { st: { objs: [], legend: {} } } };
  for (const s of SCHICHTEN) if (!s.karten || s.karten.includes('park')) for (const f of ['boden', 'figuren', 'kronen']) s[f]?.(g, c);
});
