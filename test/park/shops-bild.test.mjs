// Park-Welt, Bildschicht „shops“: läuft ohne Bildschirm; Riemen nur bei offenem Laden, Fotoschirme schwarz nach Schluss, Hingestelltes und Pakete in der Suite, das neue Foto groß im Blick
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN } from './hilfe.mjs';
import './hafenstadt-dom.mjs'; // eine Leinwand ohne Bildschirm: Die Fotos werden auf eigene Flächen gemalt
import schicht, { abzug, gross } from '../../js/park/bild/shops.js';
import { stand } from '../../js/park/shops/stand.js';
import { frisch } from '../../js/park/shops/foto.js';

const flaeche = () => { const l = [], zahl = (...a) => assert.ok(a.every(Number.isFinite), a.join()); return { l, bilder: [], set fillStyle(v) { this.f = v; }, set globalAlpha(v) { zahl(v); }, set imageSmoothingEnabled(v) {}, fillRect(x, y, w, h) { zahl(x, y, w, h); l.push(this.f); }, drawImage(im, ...a) { zahl(...a); this.bilder.push(im.src || im); }, save() {}, restore() {}, translate: zahl, rotate: zahl }; };
let t = 5000;
function male(T, karte, was = 'boden', x = {}) { const L = KARTEN[karte].layouts[0], g = flaeche(); t += 2000; const v = { img: src => ({ src, naturalWidth: 64, naturalHeight: 64 }), loadImg() {}, face: id => `sprites/${id}.png` }, c = { t, v, view: { x0: 0, y0: 0, x1: L.map[0].length, y1: L.map.length }, TILE: 48, karte, s: T.welt.stand, kx: T.welt.kontext, ...x }; (was === 'kronen' ? gross : schicht)[was](g, c); return [g, schicht.licht(c)]; }
const welt = zeit => { const T = testWelt(); T.welt.stelle({ zeit }); T.view(); T.vor(1); return T; };

test('Jede Karte der Schicht zeichnet ohne Fehler; Mechanikerladen und Schiffskammer stehen nachts still', () => {
  const auf = welt('12:00'), zu = welt('03:30');
  for (const k of schicht.karten) { assert.ok(KARTEN[k], k); male(auf, k); male(auf, k, 'boden', { v: null }); }
  for (const k of ['park-mechanikerladen', 'park-schiffskammer', 'park-arktisstation']) { assert.ok(male(auf, k)[0].l.length > 5, k); assert.equal(male(zu, k)[0].l.length, 0, `${k} nachts`); }
});
const BILD = { wer: ['christian', 'ramona'], sitz: 0, wahl: 0, tag: 1, min: 700, fotos: [{ nr: 0, tempo: 70, h: 5, g: 2 }] };
test('Fotoschirm: tagsüber fremde Wagen, nach der Fahrt das Bild aus dem Mitfahr-Pass, nach acht schwarz', () => {
  const T = welt('12:00'); globalThis.Image ??= class { addEventListener() {} }; let [g, l] = male(T, 'park-turbinenhalle'); assert.equal(g.bilder.length, 1); assert.equal(l.length, 1);
  const bild = { ...BILD, tag: T.welt.lage.tag }, unser = abzug('mlc', bild), seh = []; assert.ok(unser); T.welt.stand.pakete.bahnen = { v: 1, fahrten: 1, bild: { mlc: bild } }; for (let i = 0; i < 6; i++) seh.push(...male(T, 'park-turbinenhalle')[0].bilder); assert.ok(seh.includes(unser)); assert.ok(seh.some(b => b !== unser), 'dazwischen andere');
  [g, l] = male(welt('22:00'), 'park-turbinenhalle'); assert.equal(g.bilder.length, 0); assert.equal(l.length, 0);
});
test('Suite: Hingestelltes, Fotos in Rahmen, Pakete in der Diele; das neue Foto erscheint groß und geht wieder', () => {
  const T = welt('22:30'), S = stand(T.welt.kontext()); S.regal = ['shops-polarlicht', 'shops-schneekugel', null, 'shops-dampfmaschine', null, 'shops-mumie']; S.heiss = { 'shops-dampfmaschine': 1e14, 'shops-schneekugel': 1e14 }; S.wand = [{ b: 'eis', bild: BILD }]; S.pakete = [{ d: 'shops-eisbaer', n: 1, wo: 'hotel', ab: 0, da: true }];
  const [g, l] = male(T, 'park-hafenhotel-og5'); for (const b of ['polarlicht', 'schneekugel', 'dampfmaschine', 'mumie', 'paket']) assert.ok(g.bilder.includes(`art/park/shops/${b}.png`), b); assert.ok(g.bilder.includes(abzug('eis', BILD)), 'das Foto im Rahmen'); assert.equal(l.length, 1); assert.ok(g.l.includes('#FFC83A'), 'Herberts Augen');
  frisch.foto = S.wand[0]; frisch.ab = null; assert.deepEqual(male(T, 'park', 'kronen')[0].bilder, [abzug('eis', BILD, true)]); t += 9000; male(T, 'park', 'kronen'); assert.equal(frisch.foto, null);
  for (const wer of [['christian'], [1, 2, 3]]) for (const pappe of [false, true]) assert.ok(abzug('dive', { ...BILD, wer, pappe }));
});
