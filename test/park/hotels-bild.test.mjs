// Park-Welt, Paket „hotels“: Bildschichten der Unterkünfte und des Hafenhotels
import test from 'node:test';
import assert from 'node:assert/strict';
import { KARTEN } from './hilfe.mjs';
import { K, S, frisch, waehle, punkt, buch } from './hotels-hilfe.mjs';
import bild, { showIn, frueh } from '../../js/park/hotels/bild.js';
import { VERSTECK, FRUEH, weckzeit } from '../../js/park/hotels/verstecke.js';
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

  assert.deepEqual([[1169], [1170, 'show'], [1184.9, 'show'], [1186], [1200, 'projektion'], [1203.9, 'projektion'], [1205], [1365, 'projektion'], [1380]].map(([min, e]) => { const s = showIn({ min, tag: 2, wetter: {}, ereignisse: e ? [`hafenstadt-${e}`] : [] }); return s && `${s.akt}${s.hoch}${s.motiv ? 'm' : ''}`; }), [null, '01', '31', null, '20m', '20m', null, '20m', null], 'dieselbe Show wie am Hafenbecken');
  const view = { x0: 4, y0: 138, x1: 17, y1: 150 }, zahl = (z, wetter, karte = 'park-hafenhotel') => { const T = frisch(z, ['park-hafenhotel.terrasse', 'treff', 0], { wetter }), g = flaeche(); hafen.kronen(g, c(T, karte, view)); assert.equal(g.tiefe, 0); return g.l.length; };
  assert.equal(zahl('14:00', 'schoen'), 0); assert.ok(zahl('14:00', 'regen') > 60 && zahl('14:00', 'schnee') > 100); assert.ok(zahl('19:35', 'schoen') > 200); assert.ok(zahl('19:35', 'schoen', 'park-hafenhotel-og5') > 200, 'aus der Suite');
  assert.ok(zahl('14:00', 'schnee', 'park-hafenhotel-og5') < zahl('14:00', 'schnee'), 'oben gibt es keine Terrasse');
  const T = frisch('20:40', ['park-hafenhotel.terrasse', 'treff', 0]); assert.equal(hafen.licht(c(T, 'park-hafenhotel', view)).length, K.stellen('park-hafenhotel.terrasse', 'tisch').length); assert.deepEqual(hafen.licht(c(T, 'park-hafenhotel-og5', view)), []); assert.ok(hafen.hell(lichtFuer(1240, { draussen: false }), T.welt.lage, 'park-hafenhotel').dunkel > 0.9);
});
// Alles, was eine Schicht zu einer Uhrzeit malt, über 42 Sekunden: [Farbe, Deckkraft, x, y, b, h]
const gemalt = (schicht, zeit, karte, view, x = {}) => { const T = frisch(zeit, ['park', 280, 420], x), g = flaeche(); for (let t = 0; t < 42_000; t += 700) { const q = c(T, karte, view, t); schicht.boden?.(g, q); schicht.kronen(g, q); } return g.l; };
const RAUMBILD = { x0: 0, y0: 0, x1: 24, y1: 14 }, deckung = (l, f = () => true) => l.reduce((n, [farbe, a, , , b, h]) => n + (f(farbe) ? a * b * h : 0), 0);
test('Morgenbild: In jeder Unterkunft läuft es genau zur Weckzeit, so lange die Stelle da ist, und danach nicht mehr', () => {
  for (const id of Object.keys(VERSTECK)) {
    const um = weckzeit(id), karte = `park-u-${id}`; assert.deepEqual([um, um + FRUEH - 10, um + FRUEH + 15, 780, 1290, 180 + 1440].map(m => Math.round(frueh(id, m) * 100) / 100), [1, 1, 0, 0, 0, 0], id);
    const da = gemalt(raeume, K.hhmm(um + 2), karte, RAUMBILD), weg = gemalt(raeume, K.hhmm(um + FRUEH + 20), karte, RAUMBILD), a = deckung(da), b = deckung(weg); assert.ok(a > b * 1.08, `${id}: morgens ${Math.round(a)}, danach ${Math.round(b)}`);
  }
  const eis = z => deckung(gemalt(raeume, z, 'park-u-eishoehle', RAUMBILD), f => ['#4DFFB0', '#5AD0FF', '#B070FF'].includes(f)); assert.ok(eis('07:02') > 1.5 * eis('23:30'), 'das Polarlicht am Morgen ist das stärkste');
});
test('Züge und Boote fahren nur, solange der Park offen ist, und zur Leerfahrt am Morgen', () => {
  const zuege = (z, id, farbe) => gemalt(raeume, z, `park-u-${id}`, RAUMBILD).filter(q => q[0] === farbe).length; assert.ok(zuege('08:02', 'maschinenkammer', '#F2C230') > 2 * zuege('12:00', 'maschinenkammer', '#F2C230')); assert.ok(zuege('12:00', 'maschinenkammer', '#F2C230') > 0);
  for (const z of ['20:30', '21:31', '03:00']) { assert.equal(zuege(z, 'maschinenkammer', '#F2C230'), 0, z); assert.equal(zuege(z, 'unterwasserkapsel', '#10141F'), 0, z); assert.equal(zuege(z, 'herz-der-pyramide', '#7A4A22'), 0, z); }
});
test('Abendshow nach dem Detailbuch: Leuchtturm aus und Sturmwind, Sturm, Schiff über den Häusern, warmes Ende; aus der Suite alles über dem Blatt', () => {
  const view = { x0: 11, y0: 128, x1: 24, y1: 152 }, akt = (z, karte = 'park-hafenhotel-og5') => gemalt(hafen, z, karte, view, { wetter: 'schoen' }), zahl = (l, f) => l.filter(q => q[0] === f && q[1] > 0.1).length;
  const [vor, a0, a1, a2, a3, spaet] = ['19:27', '19:32', '19:35', '19:42', '19:44', '20:01'].map(z => akt(z)), KEGEL = '#FFF0B0', BART = '#F1F6FF', RUMPF = '#8A5A34', FENSTER = '#FFD98A';
  assert.deepEqual([vor, a0, a1, a2, a3, spaet].map(l => zahl(l, KEGEL) > 0), [true, false, false, false, true, true], 'der Leuchtturm erlischt und geht am Ende wieder an');
  assert.deepEqual([vor, a0, a1, a2, a3, spaet].map(l => zahl(l, BART) > 0), [false, true, false, false, false, false], 'Kapitän Sturmwind'); assert.deepEqual([vor, a0, a1, a2, a3, spaet].map(l => zahl(l, RUMPF) > 0), [false, false, false, true, false, false], 'das Schiff, nur einmal'); assert.ok(showIn({ min: 1201, tag: 2, wetter: {}, ereignisse: ['hafenstadt-projektion'] }).motiv, 'danach alle Viertelstunde ein Lichtbild wie unten am Ufer');
  assert.ok(zahl(vor, FENSTER) > 0 && zahl(a1, FENSTER) === 0 && zahl(a3, FENSTER) > 0, 'Fenster'); const hoch = l => Math.max(...l.filter(q => q[0] === '#FFFFFF' && q[4] === 2).map(q => q[5])); assert.ok(hoch(a1) > 1.4 * hoch(a3), 'im Sturm springt das Wasser am höchsten');
  // Handy 412 × 780: Das Kartenende steht 76 Punkte über dem unteren Rand, das Blatt beginnt bei 576: sichtbar ist alles oberhalb von Feld 146
  for (const [l, f] of [[a0, BART], [a2, RUMPF], [a3, KEGEL]]) assert.ok(l.filter(q => q[0] === f).every(q => q[3] / 32 > 128 && (q[3] + q[5]) / 32 < 146 && q[2] / 32 > 11), `${f} liegt im Bild`);
  assert.ok(gemalt(hafen, '19:35', 'park-hafenhotel-og5', view, { wetter: 'gewitter' }).every(q => q[0] !== '#2F6FC8'), 'bei Gewitter fällt sie aus');
  assert.ok(akt('19:35', 'park-hafenhotel').some(q => q[0] === '#2F6FC8'), 'auch von der Terrasse');
});
test('Abendshow aus der Suite: Die Kamera schaut aus dem Fenster, und zu Ende ist sie um Viertel vor acht, egal wann man dazukommt', () => {
  for (const zeit of ['19:26', '19:40']) {
    const T = frisch(zeit, ['park-hafenhotel-og5.suite-buero', 'aussicht', 1]); punkt(T, 'hotels-suite-show'); waehle(T, /ansehen/); assert.equal(T.welt.akt.id, 'hotels-abendshow'); const b = T.v.ebene.blick(); assert.ok(b.x > 17 && b.x < 20, `Kamera ${b.x}`);
    for (let i = 0; i < 40 && T.welt.akt; i++) { T.vor(0.5); if (T.welt.akt) assert.ok(T.welt.lage.min < 1186); } assert.ok(!T.welt.akt && T.welt.lage.zeit === '19:45', `${zeit}: ${T.welt.lage.zeit}`); assert.ok(buch(T, /Abendshow von oben/) && S(T).einmal['hotels-abendshow'] === T.welt.lage.tag);
  }
  assert.match(K.REG.aktivitaeten.get('hotels-abendshow').umzug, /Schluss für heute/, 'am Ende steht nicht „Abgebrochen“');
  const G = frisch('19:33', ['park-hafenhotel-og5.suite-buero', 'aussicht', 1]); punkt(G, 'hotels-suite-show'); waehle(G, /ansehen/); G.vor(1); G.welt.stelle({ zeit: '19:35', wetter: 'gewitter' }); assert.ok(G.welt.lage.wetter.gewitter); G.vor(1); assert.ok(!G.welt.akt && !buch(G, /Abendshow von oben/)); punkt(G, 'hotels-suite-show'); assert.match(G.welt.blatt.text, /fällt aus/);
  const T = frisch('19:32', ['park-hafenhotel-og5.suite-buero', 'aussicht', 1]); punkt(T, 'hotels-suite-show'); waehle(T, /ansehen/); T.vor(1); T.welt.aktKnopf('aus'); assert.ok(!T.welt.akt && !buch(T, /Abendshow von oben/), 'abgebrochen zählt nicht');
});
