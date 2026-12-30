// Kleine Ergänzungen am Rahmen, die das Paket hafenstadt braucht und jedes andere benutzen darf: hell().turmAus, hell().schnee, blick().zoom,
// ziel-ort = Kennung eines Punkts, vor an der Figur, look.teile, grund am Ereignis, at am Planeintrag
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testWelt, fakeG } from './hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import { figur, stand, male } from '../../js/ibiza/figuren.js';
import { ausfaelle, setWetter } from '../../js/ibiza/uhr.js';
import leben from '../../js/park/bild/leben.js';
import '../../js/park/bild/lagen.js';

test('hell().turmAus: Der Leuchtturm geht aus, der Rest leuchtet weiter', () => {
  const c = hell => ({ L: { min: 1180, tag: 3, wetter: {} }, t: 1e6, view: { x0: 170, y0: 180, x1: 194, y1: 220 }, hell: { dunkel: 0.9, feuer: 1, ...hell } });
  const an = leben.licht(c({})), aus = leben.licht(c({ turmAus: true }));
  assert.equal(an.length - aus.length, 12, 'zwei Kegel zu sechs Punkten'); assert.deepEqual(leben.licht(c({ ohneStrom: true })), aus);
});
test('Leuchtfeuer: Am Dschungeltor streift es noch zweimal je Umdrehung übers Pflaster, dahinter nicht mehr', () => {
  const mal = (x, y) => { let n = 0, war = false; for (let t = 0; t < 16000; t += 50) { const da = leben.licht({ L: { min: 1180, tag: 3, wetter: {} }, t, view: { x0: x - 6, y0: y - 12, x1: x + 6, y1: y + 12 }, hell: { dunkel: 0.9, feuer: 0 } }).some(p => p[2] === 7 && Math.hypot(p[0] - x, p[1] - y) < 6); if (da && !war) n++; war = da; } return n; };
  assert.equal(mal(238, 166), 2); assert.equal(mal(251, 161), 2); assert.equal(mal(285, 170), 0);
});
test('hell().schnee: Der Wintertraum legt Schnee auf alle Außenkarten, auch ohne Schneewetter; sonst entscheidet das Wetter', () => {
  const Q = readFileSync(new URL('../../js/park/bild/lagen.js', import.meta.url), 'utf8'), decke = new Function(`return ${/decke = (c => [^;]+);/.exec(Q)[1]}`)(), c = (d, k) => ({ L: { wetter: { decke: d } }, hell: k ? { schnee: { k } } : {} }); // eine Zeile der Schicht, sie selbst läuft nur im Browser
  assert.equal(decke(c(0)), 0); assert.equal(decke(c(0.4)), 0.4); assert.equal(decke(c(0, 0.92)), 0.92); assert.equal(decke(c(1, 0.92)), 1);
});
test('blick().zoom: Die Kamera zieht auf den Ausschnitt der Schicht und lässt ihn sonst in Ruhe', () => {
  const V = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), k = /function camera\(\) \{[\s\S]*?\r?\n  \}\r?\n/.exec(V)?.[0]; assert.ok(k, 'camera() in js/quest/view.js'); // läuft nur im Browser: Der Test holt die Funktion aus der Quelle und führt sie aus
  const kamera = q => new Function('q', `const TILE = 32, ZOOM_MAX = 3, vw = 412, vh = 780, frameDt = 16, follow = true, sel = [0], st = { w: 560, h: 560, units: [{}] }, pos = () => ({ x: 9, y: 9 }), traegt = null, traegtLast = () => false, blickpunkt = l => l[0], clamp = (v, a, b) => Math.max(a, Math.min(b, v)), welt = { blick: () => q }; let vorZoom = 0, zoom = 1.5, cam = { x: 0, y: 0 }; ${k} for (let i = 0; i < 400; i++) camera(); return { zoom: +zoom.toFixed(3), cam: { x: Math.round(cam.x), y: Math.round(cam.y) } };`)(q);
  assert.equal(kamera({ x: 180, y: 200, zoom: 0.32 }).zoom, 0.32); assert.equal(kamera({ x: 180, y: 200 }).zoom, 1.5); assert.equal(kamera(null).zoom, 1.5);
  assert.deepEqual(kamera({ x: 180, y: 200, zoom: 0.32 }).cam, { x: 180 * 32, y: 200 * 32 });
});

const PU = 'rahmenprobe-stein', TRESEN = 'rahmenprobe-wirt', LAEUFER = 'rahmenprobe-bote';
K.installPaket({ id: 'rahmenprobe', punkte: [{ id: PU, karte: 'park', at: [181, 214], name: 'Stein', wenn: () => false, rede: [{ sagt: 'Ein Stein.' }] }, ...[['blatt', { vor: [184, 224] }], ['korb', {}]].map(([n, q], i) => ({ id: `rahmenprobe-${n}`, karte: 'park', at: [184 + i * 6, 222], name: n, rede: [{ sagt: `${n} liegt da.` }], ...q }))],
  figuren: [[TRESEN, 'park.schmugglergrotte', { vor: [198, 182] }], [LAEUFER, 'park.eiskiosk', { vor: p => [Math.floor(p.x) + 3, Math.floor(p.y)] }], ['rahmenprobe-gast', 'park.schiffskammer', { vor: () => null }]].map(([id, ort, q]) => ({ id, name: id, look: {}, ...q, tag: [{ von: '05:30', ort, platz: 'treff', tut: 'steht' }], rede: [{ sagt: `${id} grüßt.` }] })).concat([['posten', { at: [184, 222] }], ['wache', { vorrang: true, at: [[178, 223]] }]].map(([n, q]) => ({ id: `rahmenprobe-${n}`, name: n, look: {}, versatz: 0, tag: [{ von: '05:30', ort: 'park.eiskiosk', platz: 'treff', tut: 'steht' }, { von: '05:31', ort: 'park.hafenbecken', tut: 'steht', ...q }], rede: [{ sagt: 'Hier.' }] }))),
  ereignisse: [{ id: 'rahmenprobe-fest', name: 'Fest', um: '19:00', dauer: 30, ort: 'park.hafenbecken', wenn: { nicht: { wetter: 'gewitter' } }, grund: 'Gewitter' }, { id: 'rahmenprobe-tee', name: 'Tee', um: '19:00', dauer: 30, ort: 'park.hafenbecken', wenn: { nicht: { wetter: 'gewitter' } } }] });
const malt = v => { v.st.objs ||= []; const u = v.st.units[0]; v.ebene.male('boden', fakeG(), { x0: u.x - 9, y0: u.y - 14, x1: u.x + 9, y1: u.y + 14 }, 0); };

test('ziel-ort: Die Kennung eines Punkts führt bis genau vor ihn, ein Ort gilt, sobald man ihn betritt', () => {
  const T = testWelt(), F = T.welt.stand.flags, hin = (x, y) => { const v = T.view('park', x, y, 3); T.vor(0.1); malt(v); };
  assert.equal(K.ortDaten(PU).map, 'park'); assert.equal(K.ortDaten('gibt-es-nicht'), null);
  hin(182.5, 224.5); F['ziel-ort'] = PU; hin(182.5, 224.5); assert.equal(F['ziel-ort'], PU, 'im selben Ort, aber noch zehn Felder weg'); assert.equal(T.welt.hud().ziel, 'Stein');
  hin(181.5, 218.5); assert.equal(F['ziel-ort'], PU); hin(181.5, 215.5); assert.equal(F['ziel-ort'], undefined, 'davor ist sie weg');
  F['ziel-ort'] = 'park.hafenbecken'; hin(181.5, 218.5); assert.equal(F['ziel-ort'], undefined);
});

test('vor an der Figur: Die Gruppe stellt sich davor, fest oder nach der Stelle gerechnet; ohne vor geht sie wie bisher hin', () => {
  const T = testWelt(), wohin = id => { T.view('park', 182.5, 224.5, 3); T.vor(0.1); const f = figur(T.welt.figuren, id), p = stand(T.welt.figuren, f, T.welt.lage, { n: 1 }), v = T.view('park', p.x - 6, p.y + 1, 3); T.vor(0.1); v.ging.length = 0; T.welt.zu(); v.st.objs ||= []; v.ebene.male('figuren', fakeG(), { x0: p.x - 9, y0: p.y - 9, x1: p.x + 9, y1: p.y + 9 }, T.e.t); /* antippbar ist, was gezeichnet wurde */ T.welt.tipp(p.x, p.y - 0.4); return [v.ging.at(-1), [p.x, p.y]]; };
  assert.deepEqual(wohin(TRESEN)[0], [198.5, 182.5]); const [b, q] = wohin(LAEUFER); assert.deepEqual(b, [Math.floor(q[0]) + 3.5, Math.floor(q[1]) + 0.5]); const [c, r] = wohin('rahmenprobe-gast'); assert.ok(Math.hypot(c[0] - r[0], c[1] - r[1]) < 1.2);
});

test('vor am Punkt: Die Gruppe bleibt davor stehen, auch wenn das Feld des Punkts frei ist; ohne vor geht sie hin', () => {
  const T = testWelt(), wohin = (x, y) => { const v = T.view('park', x + 0.5, y + 6.5, 3); T.vor(0.1); v.ging.length = 0; T.welt.zu(); T.welt.tipp(x + 0.5, y + 0.5); return v.ging.at(-1); };
  assert.deepEqual(wohin(184, 222), [184.5, 224.5]); assert.deepEqual(wohin(190, 222), [190.5, 222.5]);
});

test('look.teile: zusätzliche Kleidungsstücke liegen über Körper und Kopf', () => {
  const l = [], g = fakeG(); g.fillRect = (...a) => l.push([g.fillStyle, ...a]); const teile = [['#ABCDEF', -2, -7, 4, 3]];
  const p = { x: 3, y: 3, dx: 1, haltung: 'steht' }, f = look => { l.length = 0; male(g, { id: 'x', def: { look }, seed: 1, look: null }, p, 96, 100, 0); return l.filter(r => r[0] === '#ABCDEF').length; };
  assert.equal(f({ hemd: '#111111' }), 0); assert.equal(f({ hemd: '#111111', teile }), 1);
});

test('grund am Ereignis: Bei Gewitter steht „Gewitter“ im Programm, ohne grund bleibt es beim geratenen „Regen“', () => {
  const T = testWelt(); T.welt.stelle({ zeit: '12:00', wetter: 'gewitter' }); T.view('park', 182.5, 224.5, 1); T.vor(0.1);
  const g = id => ausfaelle(T.welt.lage).find(x => x.id === id)?.grund; assert.deepEqual([g('rahmenprobe-fest'), g('rahmenprobe-tee')], ['Gewitter', 'Regen']); setWetter(null);
});

test('at am Planeintrag: ohne vorrang steht die Figur genau auf diesem Feld, mit vorrang bleibt es die Liste der Plätze', () => {
  const T = testWelt(), wo = id => { const p = stand(T.welt.figuren, figur(T.welt.figuren, id), T.welt.lage, { n: 99 }); return [Math.floor(p.x), Math.floor(p.y)]; };
  T.view('park', 182.5, 224.5, 1); T.welt.stelle({ zeit: '11:00' }); T.vor(0.1); assert.deepEqual(wo('rahmenprobe-posten'), [184, 222]); assert.deepEqual(wo('rahmenprobe-wache'), [178, 223]);
});
