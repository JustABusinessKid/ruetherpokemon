// Park-Welt, Paket „hotels“: Bildschichten der Unterkünfte und des Hafenhotels
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN } from './hilfe.mjs';
import { K, frisch } from './hotels-hilfe.mjs';
import bild, { showBei } from '../../js/park/hotels/bild.js';
import { lichtFuer } from '../../js/ibiza/licht.js';

const flaeche = () => { const l = []; let a = 1, tiefe = 0; return { l, get tiefe() { return tiefe; }, set globalAlpha(v) { assert.ok(Number.isFinite(v), 'Deckkraft'); a = v; }, get globalAlpha() { return a; }, fillStyle: '', save() { tiefe++; }, restore() { tiefe--; }, beginPath() {}, rect() {}, arc() {}, clip() {}, fillRect(...p) { assert.ok(p.every(Number.isFinite), `${p}`); l.push([this.fillStyle, a, ...p]); } }; };
const [raeume, hafen] = bild.schichten;
const c = (T, karte, view, t = 5000) => { const L = T.welt.lage; return { L, t, echt: t, view, TILE: 32, karte, hell: lichtFuer(L.min, { draussen: false }), kx: () => T.welt.kontext() }; };

test('Jede der elf Unterkünfte bewegt sich, hat abends Lampen und wird nachts dunkel; bei reduzierter Bewegung steht alles', () => {
  assert.equal(raeume.karten.length, 11); assert.ok(raeume.karten.every(k => KARTEN[k]));
  for (const z of ['07:00', '12:00', '19:30', '23:00', '03:00']) { const T = frisch(z, ['park', 280, 420]); for (const k of raeume.karten) {
    const male = t => { const g = flaeche(), q = c(T, k, { x0: 0, y0: 0, x1: 24, y1: 14 }, t); raeume.boden(g, q); raeume.kronen(g, q); assert.ok(g.tiefe === 0 && g.globalAlpha === 1 || g.l.length, k); assert.equal(g.tiefe, 0, k); return JSON.stringify(g.l); };
    assert.notEqual(male(5000), male(25_400), `${k} um ${z}: nichts bewegt sich`); assert.ok(raeume.licht(c(T, k)).every(l => l.length === 5 && l[4] > 0 && l[4] <= 1.1));
    const l0 = lichtFuer(720, { draussen: false }), l = raeume.hell({ ...l0, sonne: [1, 1, 1], schatten: [1, 1, 1] }, T.welt.lage, k), nacht = ['23:00', '03:00'].includes(z); assert.equal(l.sonne[0] < 0.8, nacht, `${k} um ${z}: ${l.sonne}`); assert.ok(raeume.hell({ ohneStrom: true }, T.welt.lage, k).ohneStrom);
    globalThis.matchMedia = () => ({ matches: true }); try { assert.equal(male(5000), male(25_400), `${k}: steht nicht`); } finally { delete globalThis.matchMedia; } } }
});
test('Hafenhotel: Regen und Schnee fallen auf die Terrasse, um halb acht springt das Wasser, danach jede Viertelstunde Licht bis elf', () => {

  assert.deepEqual([1169, 1170, 1184.9, 1186, 1200, 1203, 1379, 1380].map(x => { const s = showBei(x); return s && `${s.akt}${s.hoch}`; }), [null, '01', '31', null, '20', null, null, null]);
  const view = { x0: 4, y0: 138, x1: 17, y1: 150 }, zahl = (z, wetter, karte = 'park-hafenhotel') => { const T = frisch(z, ['park-hafenhotel.terrasse', 'treff', 0], { wetter }), g = flaeche(); hafen.kronen(g, c(T, karte, view)); assert.equal(g.tiefe, 0); return g.l.length; };
  assert.equal(zahl('14:00', 'schoen'), 0); assert.ok(zahl('14:00', 'regen') > 60 && zahl('14:00', 'schnee') > 100); assert.ok(zahl('19:35', 'schoen') > 200); assert.ok(zahl('19:35', 'schoen', 'park-hafenhotel-og5') > 200, 'aus der Suite');
  assert.ok(zahl('14:00', 'schnee', 'park-hafenhotel-og5') < zahl('14:00', 'schnee'), 'oben gibt es keine Terrasse');
  const T = frisch('20:40', ['park-hafenhotel.terrasse', 'treff', 0]); assert.equal(hafen.licht(c(T, 'park-hafenhotel', view)).length, K.stellen('park-hafenhotel.terrasse', 'tisch').length); assert.deepEqual(hafen.licht(c(T, 'park-hafenhotel-og5', view)), []); assert.ok(hafen.hell(lichtFuer(1240, { draussen: false }), T.welt.lage, 'park-hafenhotel').dunkel > 0.9);
});
