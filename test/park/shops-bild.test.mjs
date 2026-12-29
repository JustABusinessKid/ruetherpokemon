// Park-Welt, Bildschicht „shops“: läuft ohne Bildschirm; Riemen nur bei offenem Laden, Fotoschirme schwarz nach Schluss, Hingestelltes und Pakete in der Suite, das neue Foto groß im Blick
import test from 'node:test';
import assert from 'node:assert/strict';
import { testWelt, KARTEN } from './hilfe.mjs';
import schicht, { foto, gross } from '../../js/park/bild/shops.js';
import { stand } from '../../js/park/shops/stand.js';
import { frisch } from '../../js/park/shops/foto.js';

const flaeche = () => { const l = [], zahl = (...a) => assert.ok(a.every(Number.isFinite), a.join()); return { l, bilder: [], set fillStyle(v) { this.f = v; }, set globalAlpha(v) { zahl(v); }, set imageSmoothingEnabled(v) {}, fillRect(x, y, w, h) { zahl(x, y, w, h); l.push(this.f); }, drawImage(im, ...a) { zahl(...a); this.bilder.push(im.src); }, save() {}, restore() {}, translate: zahl, rotate: zahl }; };
let t = 5000;
function male(T, karte, was = 'boden', x = {}) { const L = KARTEN[karte].layouts[0], g = flaeche(); t += 2000; const v = { img: src => ({ src, naturalWidth: 64, naturalHeight: 64 }), loadImg() {}, face: id => `sprites/${id}.png` }, c = { t, v, view: { x0: 0, y0: 0, x1: L.map[0].length, y1: L.map.length }, TILE: 48, karte, s: T.welt.stand, kx: T.welt.kontext, ...x }; (was === 'kronen' ? gross : schicht)[was](g, c); return [g, schicht.licht(c)]; }
const welt = zeit => { const T = testWelt(); T.welt.stelle({ zeit }); T.view(); T.vor(1); return T; };

test('Jede Karte der Schicht zeichnet ohne Fehler; Mechanikerladen und Schiffskammer stehen nachts still', () => {
  const auf = welt('12:00'), zu = welt('03:30');
  for (const k of schicht.karten) { assert.ok(KARTEN[k], k); male(auf, k); male(auf, k, 'boden', { v: null }); }
  for (const k of ['park-mechanikerladen', 'park-schiffskammer', 'park-arktisstation']) { assert.ok(male(auf, k)[0].l.length > 5, k); assert.equal(male(zu, k)[0].l.length, 0, `${k} nachts`); }
});
test('Fotoschirm: tagsüber Kulisse und fremde Köpfe, nach der Fahrt eure Gesichter, nach acht schwarz', () => {
  const T = welt('12:00'); let [g, l] = male(T, 'park-turbinenhalle'); assert.ok(g.bilder.includes('art/park/shops/foto-mlc.png')); assert.ok(!g.bilder.some(b => b.startsWith('sprites/'))); assert.equal(l.length, 1);
  T.welt.stand.heute.n['bahnen-mlc'] = 1; const seh = new Set(); for (let i = 0; i < 4; i++) for (const b of male(T, 'park-turbinenhalle')[0].bilder) seh.add(b); assert.ok(seh.has('sprites/christian.png'));
  [g, l] = male(welt('22:00'), 'park-turbinenhalle'); assert.equal(g.bilder.length, 0); assert.equal(l.length, 0);
});
test('Suite: Hingestelltes, Fotos in Rahmen, Pakete in der Diele; das neue Foto erscheint groß und geht wieder', () => {
  const T = welt('22:30'), S = stand(T.welt.kontext()); S.regal = ['shops-polarlicht', 'shops-schneekugel', null, 'shops-dampfmaschine', null, 'shops-mumie']; S.heiss = { 'shops-dampfmaschine': 1e14, 'shops-schneekugel': 1e14 }; S.wand = [{ b: 'eis', w: ['christian', 'moshe'], t: 1, g: false }]; S.pakete = [{ d: 'shops-eisbaer', n: 1, wo: 'hotel', ab: 0, da: true }];
  const [g, l] = male(T, 'park-hafenhotel-og5'); for (const b of ['polarlicht', 'schneekugel', 'dampfmaschine', 'mumie', 'foto-eis', 'paket']) assert.ok(g.bilder.includes(`art/park/shops/${b}.png`), b); assert.ok(g.bilder.includes('sprites/moshe.png')); assert.equal(l.length, 1); assert.ok(g.l.includes('#FFC83A'), 'Herberts Augen');
  frisch.foto = S.wand[0]; frisch.ab = null; assert.ok(male(T, 'park', 'kronen')[0].bilder.length > 1); t += 9000; male(T, 'park', 'kronen'); assert.equal(frisch.foto, null);
  for (const w of [[], ['christian'], ['a', 'b', 'c', 'd', 'e', 'f'], [1, 2, 3, 4, 5]]) foto(flaeche(), { v: null }, 'dive', w, 0, 0, 60);
});
