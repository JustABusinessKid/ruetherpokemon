// Zwei Ergänzungen des Rahmens für dieses Paket. Ein Knopf im Kopf der Welt (knoepfe) darf seinen Namen rechnen (k => Text), damit er den nächsten Schritt nennt;
// ein Planeintrag darf sein Feld nennen (at: [x, y])
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { testWelt, fakeG } from './hilfe.mjs';
import { F } from './einzug-spiel.mjs';
import { male } from '../../js/ibiza/figuren.js';
import { REG, weltWort } from '../../js/park/index.js';

test('Knopf im Kopf: der Name darf eine Funktion sein, fester Text bleibt', () => {
  const T = testWelt(), alt = REG.knoepfe; T.view();
  try {
    REG.knoepfe = [{ id: 'x-rechnet', name: k => `Weiter: ${k.s.flags.x}`, wenn: { flag: 'x' } }, { id: 'x-fest', name: 'Fest' }];
    assert.deepEqual(T.welt.knoepfe().map(x => x.name), ['Fest']);
    T.welt.stand.flags.x = 'Check-in';
    assert.deepEqual(T.welt.knoepfe().map(x => x.name), ['Weiter: Check-in', 'Fest']);
  } finally { REG.knoepfe = alt; }
});
test('Tagesablauf: at nennt genau das Feld am Ort, die Figur steht dort sofort, wenn sie vorher weg war', () => {
  const T = testWelt(); T.view('park', 280, 400); T.vor(1); assert.equal(F(T, 'einzug-rost'), null);
  Object.assign(T.welt.stand.flags, { 'ankunft-schritt': 7 }); T.vor(1); T.vor(1); const p = F(T, 'einzug-rost'); assert.deepEqual([p.karte, p.x, p.y], ['park', 280.5, 390.5]);
});
test('Figur hinter dem Tresen: vor: [x, y] schickt die Kunden davor, und dort geht das Gespräch auf', () => {
  const T = testWelt(), v = T.view('park-lounge', 9, 9); T.vor(1); T.vor(1); T.welt.zu(); v.ging.length = 0; v.ebene.male('figuren', fakeG(), { x0: 0, y0: 0, x1: 21, y1: 13 }, T.e.t); // antippbar ist, was gezeichnet wurde
  v.ebene.tipp(3.5, 5.2); for (let i = 0; i < 10 && !T.welt.blatt; i++) T.welt.takt(100);
  assert.deepEqual(v.ging.at(-1), [3.5, 7.5]); assert.match(T.welt.blatt?.name ?? '', /Sommer/);
});
test('Namen und Sprechblasen: Ein Name, der über die Gesichter der Gruppe nach oben rutscht, fällt weg, wenn dort jemand redet; ohne Blase steht er über den Gesichtern', () => {
  const quelle = readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), m = /const namen = [\s\S]*?pixelText\(l\.t[^\n]*\n    \}/.exec(quelle); assert.ok(m, 'js/quest/view.js: Namen zeichnen');
  const male = (welt, weltBlasen) => { const da = []; new Function('welt', 'weltBlasen', 'labels', 'toScreen', 'vis', 'faces', 'pixelText', m[0])(welt, weltBlasen, [{ wx: 100, wy: 200, t: 'Gerlinde Ordner', size: 11 }], (x, y) => ({ x, y }), () => true, [180, 146, 112].map(y => ({ x: 85, y, w: 34, h: 34 })), (t, x, y) => da.push([t, x, y])); return da; };
  const oben = male({}, []); assert.equal(oben.length, 1); assert.ok(oben[0][2] < 112, 'über dem obersten Gesicht');
  assert.deepEqual(male({}, [{ x: 20, y: 88, w: 180, h: 18 }]), [], 'dort steht die Blase'); assert.equal(male({}, [{ x: 20, y: 20, w: 180, h: 18 }]).length, 1, 'eine Blase weiter oben stört nicht'); assert.equal(male(null, []).length, 1, 'alte Missionen: wie bisher');
});
test('Kleidung: aermel: true zeichnet die Arme in der Farbe der Jacke, die Hand bleibt frei; ohne bleibt alles, wie es war', () => {
  const arme = look => { const l = [], g = fakeG(); g.fillRect = (x, y, w, h) => { if ((x === -10 || x === 8) && w === 2) l.push([g.fillStyle, h]); }; male(g, { def: { look: { haut: '#111111', hemd: '#222222', hose: '#333333', hut: '', brille: false, ...look } }, seed: 1 }, { haltung: 'steht', dx: 1 }, 0, 0, 0, { img: () => null }); return l; };
  assert.deepEqual(arme({}), [['#111111', 8], ['#111111', 8]]); assert.deepEqual(arme({ aermel: true }), [['#111111', 8], ['#111111', 8], ['#222222', 6], ['#222222', 6]]);
});
test('Namen echter Gesichter stehen über dem Gesicht, gezeichnete Figuren behalten ihre Höhe', () => {
  const T = testWelt(), v = T.view('park-lounge', 9, 9), da = {}; T.vor(1); T.vor(1); T.welt.zu(); v.label = (x, y, t) => { da[t] = y; };
  Object.assign(T.welt.stand.flags, { 'ankunft-schritt': 2 }); T.vor(1); T.vor(1); T.welt.zu(); v.ebene.male('figuren', fakeG(), { x0: 0, y0: 0, x1: 21, y1: 13 }, T.e.t);
  const y = id => F(T, id).y * 32 + 12; assert.equal(da['Eberhard von Rost'], undefined); assert.equal(da['Gitti Glück, Losfee'], y('einzug-losfee') - 46); const wer = ['hildegard', 'micha', 'ramona', 'viktor', 'christian'].find(p => F(T, `einzug-f-${p}-lounge`)); assert.ok(wer); assert.equal(Object.values(da).filter(q => q === y(`einzug-f-${wer}-lounge`) - 58).length, 1);
});
test('„Heute“ ohne Termine: Der Satz behauptet nicht, es sei schon etwas gelaufen', () => { assert.match(weltWort('programm-leer'), /Feste Termine stehen heute keine mehr an/); });
