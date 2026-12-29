// Zweite Welt: die Haken im Rahmen (docs/ibiza-welt.md „Zweite Welt: Haken“, docs/park/rahmen-entwurf.md Arbeitspaket R1).
// Je Haken zwei Tests: „Vorgabe“ hält fest, was ohne setWelt gilt (die Ibiza-Welt, wie sie ist), „gesetzt“ zeigt, was eine zweite Welt daran ändert.
// Die Datei lädt die Ibiza-Füllung (über die Testhilfe) und stellt die Weltregeln nur für die Dauer eines Tests um.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { testWelt, ohneZufall, fakeG, KARTEN } from '../ibiza-welt/hilfe.mjs';
import { weltHilfe } from '../welt-hilfe.mjs';
import * as K from '../../js/ibiza/kern.js';
import * as U from '../../js/ibiza/uhr.js';
import * as Wege from '../../js/ibiza/wege.js';
import * as Li from '../../js/ibiza/licht.js';
import * as F from '../../js/ibiza/figuren.js';
import { G, figVon } from '../../js/ibiza/eigenleben.js';
import { ORTE } from '../../js/ibiza/orte.gen.js';
import { schattenVon } from '../../js/ibiza/strand/haut.js';
import { weatherAt } from '../../js/quest/ibiza-weather.js';

ohneZufall(); // kein gewürfelter Alarm im Kopf der Welt
// Weltregeln nur für fn setzen; danach gilt wieder die Vorgabe
const mitWelt = (def, fn) => { K.setWelt(def); try { return fn(); } finally { K.setWelt(null); } };
const mitWeltAsync = async (def, fn) => { K.setWelt(def); try { return await fn(); } finally { K.setWelt(null); } };
const flur = (zeichen = {}) => Array.from({ length: 9 }, (_, y) => Array.from({ length: 9 }, (_, x) => zeichen[`${x},${y}`] || (x === 0 || y === 0 || x === 8 || y === 8 ? '#' : '.')).join(''));
const welt = (zeit = '11:00', o = {}) => { const T = testWelt(o); T.welt.stelle({ zeit, ...(o.tag && { tag: o.tag }) }); T.v = T.view('out', 82, 60); return T; };
// Zeichenfläche und Seite, die alles schlucken und sich merken, was gesetzt wurde (wie test/ibiza-welt/seite.test.mjs)
const dom = () => { const f = function () {}, p = new Proxy(f, { get: (t, key) => (key === 'then' ? undefined : key === Symbol.toPrimitive ? () => '' : key in t && !(key in Function.prototype) ? t[key] : p), set: (t, key, v) => { t[key] = v; return true; }, apply: () => p, construct: () => p }); return p; };
async function mitSeite(fn) {
  const alt = { document: globalThis.document, window: globalThis.window, ResizeObserver: globalThis.ResizeObserver, Image: globalThis.Image };
  const made = [], hoert = {}, doc = dom();
  doc.createElement = () => { const d = dom(); d.addEventListener = (ev, f) => { (hoert[ev] ||= []).push(f); }; made.push(d); return d; };
  Object.assign(globalThis, { document: doc, window: dom(), ResizeObserver: dom(), Image: dom() });
  try { return await fn({ made, hoert, dom }); } finally { for (const [key, v] of Object.entries(alt)) if (v === undefined) delete globalThis[key]; else globalThis[key] = v; }
}
// Zeichenkontext, der mitschreibt: [Aufruf, …Argumente]
const schreiber = () => { const l = []; return { l, g: new Proxy({}, { get: (t, key) => (key in t ? t[key] : (...a) => { l.push([key, ...a]); }), set: (t, key, v) => { t[key] = v; return true; } }) }; };
const PROBE = { id: 'hakenprobe',
  planEbenen: (karte, k) => { PROBE.gefragt.push([karte, !!k?.s]); return karte === 'out' ? [{ id: 'hakenprobe-gaenge', name: 'Gänge', farbe: '#3FC1B0', linien: [[[10, 10], [20, 10], [20, 30]]], punkte: [[20, 30], [40, 44, 'Zugang']] }] : karte === 'stadt' ? [{ id: 'hakenprobe-rohre', name: 'Rohre', farbe: '#B03B2B', linien: [[[1, 1], [9, 1]]], punkte: [] }] : []; }, gefragt: [],
  aktivitaeten: { 'hakenprobe-pause': { form: 'dauer', name: 'Pause', text: 'Kurz sitzen.', min: 10, sek: 20 }, 'hakenprobe-fahrt': { form: 'dauer', name: 'Probefahrt', text: 'Bügel zu.', min: 10, sek: 20, stand: k => `86 km/h · 31 m · 3,2 g · ${k.f.id}` } } };

// ---------- 1. setWelt, weltDef ----------
test('Weltregeln, Vorgabe: ohne setWelt ist nichts gesetzt, jede Lesestelle bekommt ihre Vorgabe', () => {
  assert.deepEqual(K.weltDef(), {}); assert.equal(K.weltDef().id, undefined);
  assert.equal(K.weltWort('tagebuch', 'Urlaubstagebuch'), 'Urlaubstagebuch'); assert.equal(K.weltWort('gibt-es-nicht'), '');
});
test('Weltregeln, gesetzt: weltDef liefert die Angabe, setWelt(null) nimmt sie zurück, Unsinn zählt nicht', () => {
  const def = { id: 'park', stand: 'park', worte: { tagebuch: 'Parkbuch', leer: '' } };
  mitWelt(def, () => { assert.equal(K.weltDef(), def); assert.equal(K.weltWort('tagebuch', 'Urlaubstagebuch'), 'Parkbuch'); assert.equal(K.weltWort('leer', 'x'), '', 'ein leeres Wort ist gesetzt'); assert.equal(K.weltWort('plan', 'Hotelplan'), 'Hotelplan', 'was die Welt nicht nennt, bleibt'); });
  assert.deepEqual(K.weltDef(), {});
  for (const quatsch of ['park', 7, [1], true]) { K.setWelt(quatsch); assert.deepEqual(K.weltDef(), {}, String(quatsch)); }
});

// ---------- 2. Tagesphasen ----------
test('Phasen, Vorgabe: die Namen des Hotels, in der Stadt die Tageszeit', () => {
  assert.deepEqual(U.PHASEN.map(p => Wege.phaseWort(p.id, 'out')), ['Früher Morgen', 'Frühstück', 'Poolzeit', 'Mittagessen', 'Siesta', 'Nachmittag', 'Abendessen', 'Showzeit', 'Nacht', 'Tiefe Nacht']);
  assert.equal(Wege.phaseWort('pool', 'stadt'), 'Vormittag'); assert.equal(Wege.phaseWort('siesta', 'stadt'), 'Siesta'); assert.equal(U.phaseName('pool'), 'Poolzeit'); assert.equal(U.phaseName('nix'), '');
  const T = welt('11:00'); assert.equal(T.welt.hud().phase, 'Poolzeit'); assert.ok(Wege.warteZiele(T.welt.kontext()).some(z => /^Bis: Mittagessen \(13:00\)$/.test(z.text)));
});
test('Phasen, gesetzt: WELT.phasen benennt um, die Kennungen bleiben', () => {
  mitWelt({ phasen: { pool: 'Vormittag im Park', mittag: 'Mittagsbetrieb', siesta: 'Nachmittag' } }, () => {
    assert.equal(Wege.phaseWort('pool', 'park'), 'Vormittag im Park'); assert.equal(Wege.phaseWort('siesta', 'out'), 'Nachmittag'); assert.equal(U.phaseName('pool'), 'Vormittag im Park');
    assert.equal(Wege.phaseWort('fruehstueck', 'park'), 'Frühstück', 'was die Welt nicht nennt, heißt wie bisher'); assert.equal(Wege.phaseWort('pool', 'stadt'), 'Vormittag', 'die Stadt geht vor');
    const T = welt('11:00'); assert.equal(T.welt.lage.phase, 'pool'); assert.equal(T.welt.hud().phase, 'Vormittag im Park'); assert.ok(K.gilt({ phase: 'pool' }, T.welt.kontext()));
    assert.ok(Wege.warteZiele(T.welt.kontext()).some(z => /^Bis: Mittagsbetrieb \(13:00\)$/.test(z.text)));
  });
  assert.equal(welt('11:00').welt.hud().phase, 'Poolzeit');
});

// ---------- 3. Mahlzeiten und Ort des Themenabends ----------
const essen = T => Wege.programm(T.welt.kontext()).filter(z => z.id.startsWith('essen-'));
test('Mahlzeiten, Vorgabe: drei im La Sal, sonntags Frühstück bis 11:30; der Themenabend im Theater, bei Regen im Salinas', () => {
  assert.deepEqual(essen(welt('06:00', { tag: 'mo' })).map(z => [z.id, K.hhmm(z.von), K.hhmm(z.bis), z.name, z.ort]), [['essen-07:00', '07:00', '10:30', 'Frühstück', 'la-sal'], ['essen-13:00', '13:00', '15:00', 'Mittagessen', 'la-sal'], ['essen-18:30', '18:30', '21:30', 'Abendessen', 'la-sal']]);
  assert.equal(K.hhmm(essen(welt('06:00', { tag: 'so' }))[0].bis), '11:30');
  const thema = T => Wege.programm(T.welt.kontext()).find(z => z.thema);
  assert.equal(thema(welt('12:00', { tag: 'mo' })).ort, 'the-stage'); assert.equal(thema(welt('12:00', { tag: 'mo', wetter: 'regen' })).ort, 'lobby-palace.salinas');
});
test('Mahlzeiten, gesetzt: WELT.mahlzeiten ersetzt die Liste (leer = keine), WELT.themenOrt den Ort des Themenabends', () => {
  mitWelt({ mahlzeiten: [] }, () => { const T = welt('06:00', { tag: 'mo' }); assert.deepEqual(essen(T), []); assert.ok(Wege.programm(T.welt.kontext()).length > 0, 'das übrige Programm bleibt'); });
  mitWelt({ mahlzeiten: [['12:00', '14:00', 'Mittagstisch', 'park.kantine'], ['09:00', '10:00', 'Kaffee']], themenOrt: ['park.buehne', null] }, () => {
    const T = welt('06:00', { tag: 'mo' }), R = welt('06:00', { tag: 'mo', wetter: 'regen' });
    assert.deepEqual(essen(T).map(z => [z.id, K.hhmm(z.von), z.name, z.ort]), [['essen-09:00', '09:00', 'Kaffee', null], ['essen-12:00', '12:00', 'Mittagstisch', 'park.kantine']]);
    assert.equal(Wege.programm(T.welt.kontext()).find(z => z.thema).ort, 'park.buehne'); assert.equal(Wege.programm(R.welt.kontext()).find(z => z.thema).ort, null);
  });
  assert.equal(essen(welt('06:00', { tag: 'mo' })).length, 3);
});

// ---------- 4. Wetter ----------
// Ein Augenblick, in dem es nach Ibizas Unwetterplan regnet (der Plan hängt am echten Datum: suchen statt raten)
const regenzeit = (() => { for (let t = Date.UTC(2027, 7, 1); t < Date.UTC(2027, 8, 1); t += 300_000) if (weatherAt(t).rain > 0.5) return t; return null; })();
test('Wetter, Vorgabe: Ibizas Unwetterplan', () => {
  U.setWetter(null);
  try {
    assert.ok(regenzeit, 'im August regnet es nach Plan irgendwann');
    const w = U.wetter(regenzeit); assert.equal(w.regen, true); assert.equal(w.schoen, false); assert.equal(w.staerke, weatherAt(regenzeit).rain); assert.equal(w.phase, weatherAt(regenzeit).phase);
    assert.equal(U.lage(regenzeit, regenzeit).wetter.regen, true);
  } finally { U.setWetter('schoen'); }
});
test('Wetter, gesetzt: WELT.wetter(real) ist der Plan der Welt, ohne Flut und ohne „nach der Flut“; ein festgehaltenes Wetter geht weiter vor', () => {
  U.setWetter(null);
  try {
    const gefragt = [];
    mitWelt({ wetter: real => { gefragt.push(real); return { phase: 'clear', rain: 0 }; } }, () => { const w = U.wetter(regenzeit); assert.deepEqual(gefragt, [regenzeit]); assert.equal(w.schoen, true); assert.equal(w.regen, false); assert.equal(w.nachflut, false); assert.equal(w.key, ''); assert.equal(U.lage(regenzeit, regenzeit).wetter.schoen, true); });
    mitWelt({ wetter: () => ({ phase: 'pour', rain: 0.9, storm: 0.9 }) }, () => { const w = U.wetter(regenzeit); assert.equal(w.regen, true); assert.equal(w.gewitter, true); assert.equal(w.flut, false); assert.equal(w.nachflut, false); assert.equal(w.nass, true); U.setWetter('schoen'); assert.equal(U.wetter(regenzeit).schoen, true, 'Tests und Vorschau halten das Wetter weiter fest'); U.setWetter(null); });
    mitWelt({ wetter: () => null }, () => assert.equal(U.wetter(regenzeit).schoen, true, 'ohne Angabe ist es schön'));
    assert.equal(U.wetter(regenzeit).regen, true, 'danach gilt wieder Ibizas Plan');
  } finally { U.setWetter('schoen'); }
});
test('Wetter im Bild, Vorgabe: Die Weltebene hat kein himmel(), die Ansicht zeichnet weiter nach Ibizas Plan; gesetzt: Regen, Wolken, Regenbogen und Blitz aus WELT.wetter, nie Phase und Pegel', () => {
  assert.equal(welt().v.ebene.himmel, undefined);
  mitWelt({ wetter: real => ({ ...weatherAt(real), level: 0.7 }) }, () => { U.setWetter(null); try { const T = welt('11:00', { t: regenzeit, wetter: null }), w = weatherAt(T.e.t); assert.ok(w.rain > 0.5); assert.deepEqual(T.v.ebene.himmel(), { rain: w.rain, dark: w.dark, sun: w.sun, storm: w.storm }); } finally { U.setWetter('schoen'); } });
  mitWelt({ wetter: () => null }, () => assert.deepEqual(welt().v.ebene.himmel(), { rain: 0, dark: 0, sun: 0, storm: 0 }));
  // js/quest/view.js wxFrame: erst das Wetter der Karte, darüber das der Welt
  assert.match(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8'), /if \(!wx\) return;\r?\n\s*if \(welt\?\.himmel\) wx = \{ \.\.\.wx, \.\.\.welt\.himmel\(\) \};/);
});
test('Wetter, gesetzt: Hört der Regen auf, ist es schön, auch solange der Plan noch „ease“ oder „drain“ meldet; „nach der Flut“ kommt nie vor', () => {
  U.setWetter(null);
  try {
    for (const phase of ['drain', 'ease']) for (const level of [0, 0.1]) mitWelt({ wetter: () => ({ phase, rain: 0, level }) }, () => { const w = U.wetter(0); assert.deepEqual([w.nachflut, w.nass, w.schoen, w.klar, w.key], [false, false, true, true, ''], `${phase}, Pegel ${level}`); });
    // ein ganzer Schauer aus weatherAt ohne Pegel: zu jeder Zeit zieht es zu, es regnet oder es ist schön (sonst wären die Startstellen beider Lagen zu)
    const phasen = new Set();
    mitWelt({ wetter: real => ({ ...weatherAt(real), level: 0 }) }, () => { for (let t = regenzeit - 3_600_000; t < regenzeit + 3_600_000; t += 15_000) { const w = U.wetter(t); phasen.add(weatherAt(t).phase); assert.equal(w.nachflut || w.flut, false); assert.ok(w.schoen || w.regen || w.aufzug, `${weatherAt(t).phase}: keine Lage`); } });
    assert.deepEqual([...phasen].sort(), ['build', 'clear', 'drain', 'ease', 'pour'], 'die Probe hat jede Phase gesehen');
  } finally { U.setWetter('schoen'); }
});

// ---------- 5. Lichtkarte: Orte, Becken, Sonnenzeiten, Punkte je Feld ----------
const AUSSEN = KARTEN.out.layouts[0].map, feldOut = (x, y) => AUSSEN[y]?.[x] ?? '#';
const teich = (x, y) => (x >= 4 && x <= 7 && y >= 4 && y <= 7 ? 'W' : '.'); // 16 Felder Wasser mitten auf einer Wiese
const EIGENE = { 'haken.platz': { map: 'out', kind: 'platz', rect: [10, 10, 16, 16], tags: [], spots: { gecko: [[12, 12]], tuer: [[14, 11, 'haken.platz']] } }, 'woanders.platz': { map: 'haken-fremd', kind: 'platz', rect: [0, 0, 5, 5], tags: [], spots: { gecko: [[2, 2]] } } };
test('Lichtkarte, Vorgabe: Lampen aus Ibizas Ortsverzeichnis, ein kleines Wasser ohne Rand ist ein Becken', () => {
  const w = AUSSEN[0].length, h = AUSSEN.length, Q = Li.lichtquellen('out', w, h, feldOut);
  assert.deepEqual(Q, Li.lichtquellen('out', w, h, feldOut, ORTE)); assert.ok(Q.koepfe.length > 20 && Q.lampen.length > 100);
  const P = Li.lichtquellen('out', 20, 20, teich); assert.equal(P.becken.size, 16); assert.equal(P.meer.size, 0);
});
test('Lichtkarte, gesetzt: Orte als Parameter, WELT.licht.becken: false lässt kein Wasser als Becken leuchten', () => {
  const Q = Li.lichtquellen('out', 20, 20, teich, EIGENE);
  assert.deepEqual(Q.koepfe, [[12.27, 10.85]], 'nur die Laterne des eigenen Verzeichnisses auf dieser Karte'); assert.equal(Q.lampen.length, 2, 'Laterne und Tür; keine Hauswand, also keine Wandlampe');
  assert.equal(Li.lichtquellen('out', 20, 20, teich, {}).lampen.length, 0);
  mitWelt({ licht: { becken: false } }, () => { const P = Li.lichtquellen('out', 20, 20, teich, EIGENE); assert.equal(P.becken.size, 0); assert.equal(P.meer.size, 16); });
  mitWelt({ licht: {} }, () => assert.equal(Li.lichtquellen('out', 20, 20, teich, EIGENE).becken.size, 16, 'ohne Angabe wie bisher'));
});
// Die Köpfe der Laternen, die die Laufzeit nachts zeichnet: orte = env.orte einer Welt mit einer eigenen Karte
const laternen = orte => mitSeite(({ dom }) => {
  const karten = { ...KARTEN, 'haken-platz': { id: 'ibiza-haken-platz', name: 'Platz', welt: { frei: true }, layouts: [{ map: Array(24).fill('.'.repeat(24)) }], legend: {} } }, S = schreiber();
  const T = weltHilfe({ orte, karten, start: ['haken-platz', 8, 8], t: Date.UTC(2027, 7, 3, 9, 0) }).testWelt({ team: ['christian'] });
  T.welt.stelle({ zeit: '23:00' });
  const u = { i: 0, id: 'christian', x: 8, y: 8, down: false, path: [] }, st = { mission: { id: 'ibiza-haken-platz', unitScale: 1 }, w: 24, h: 24, tiles: '.'.repeat(24 * 24).split(''), units: [u], speedMult: 1, walk: new Set('.'), paths: new Map() };
  const v = { st, TILE: 32, stage: null, el: null, u, cam: { x: 256, y: 256 }, zoom: 1, lichtEl: { licht: dom(), himmel: dom() }, msg() {}, sagt() {}, label() {}, img: () => null, loadImg() {}, faceFrame() {}, upos: q => q, fuehrer: () => u, waehle() {}, geh() {} }; // die Ansicht der Fabrik hat kein Licht: hier geht es um die Lichtkarte
  const g = new Proxy({}, { get: (t, key) => (key in t ? t[key] : (...a) => { if (key === 'fillRect' && t.fillStyle === '#FFF6D8') S.l.push(a); }), set: (t, key, x) => { t[key] = x; return true; } });
  T.welt.betritt(st, v).male('ganz-oben', g, { x0: 0, y0: 0, x1: 23, y1: 23 }, 0);
  return S.l;
});
test('Lichtkarte, Vorgabe und zweite Welt: die Laufzeit nimmt die Laternen aus env.orte', async () => {
  try {
    assert.deepEqual(await laternen(ORTE), [], 'Ibizas Verzeichnis kennt die Karte nicht');
    assert.deepEqual(await laternen({ 'haken.tor': { map: 'haken-platz', kind: 'platz', name: 'Tor', rect: [10, 10, 16, 16], tags: [], spots: { gecko: [[12, 12]] } } }), [[Math.round(12.27 * 32 - 4), Math.round(10.85 * 32 - 2), 8, 4]]);
  } finally { K.setOrte(ORTE); }
});
test('Sonnenzeiten, Vorgabe: Aufgang 06:20, Untergang 20:12', () => {
  assert.equal(Li.AUFGANG, 380); assert.equal(Li.UNTERGANG, 1212);
  for (const m of [380, 1212]) assert.equal(Li.tageslicht(m).glut, 1); assert.equal(Li.tageslicht(380).min, 380);
  assert.ok(Li.istTag(Li.tageslicht(465)) && Li.istTag(Li.tageslicht(1050))); assert.equal(Li.tageslicht(1300).lampen, 1);
});
test('Sonnenzeiten, gesetzt: WELT.licht.tag = { auf, unter } verschiebt Morgen und Abend, ohne Sprung', () => {
  mitWelt({ licht: { tag: { auf: 465, unter: 1050 } } }, () => { // Februar: 07:45 bis 17:30
    for (const m of [465, 1050]) assert.equal(Li.tageslicht(m).glut, 1, `${m}: die Sonne steht auf dem Horizont`);
    assert.equal(Li.tageslicht(465).morgen, true); assert.equal(Li.tageslicht(1050).morgen, false);
    assert.equal(Li.tageslicht(380).lampen, 1, '06:20 ist noch Nacht'); assert.equal(Li.tageslicht(1212).lampen, 1, '20:12 ist schon Nacht'); assert.ok(Li.tageslicht(1212).hell < 0.55);
    for (const m of [560, 757, 758, 900]) { const l = Li.tageslicht(m); assert.ok(Li.istTag(l) && !l.lampen && !l.himmel, `${m}: heller Tag`); }
    const flach = l => [...l.sonne, ...l.schatten, l.lampen, ...l.oben, ...l.horizont, l.hell, l.glut, l.himmel];
    for (let m = 330; m < 1740; m++) { const a = flach(Li.tageslicht(m)), b = flach(Li.tageslicht(m + 1)); a.forEach((v, i) => assert.ok(Math.abs(v - b[i]) < 0.06, `${m}/${i}: springt von ${v} auf ${b[i]}`)); }
    assert.equal(Li.lichtFuer(1212).dunkel, 1, 'lichtFuer rechnet mit denselben Zeiten');
  });
  mitWelt({ licht: { tag: { auf: 'früh' } } }, () => assert.equal(Li.tageslicht(380).glut, 1, 'halbe Angabe zählt nicht'));
  assert.equal(Li.tageslicht(380).glut, 1);
});
test('Lichtkarte, Vorgabe: vier Punkte je Feld auf jeder Karte, die es gibt (die Stadt mit 435 Feldern Kante eingeschlossen)', async () => {
  for (const [id, M] of Object.entries(KARTEN)) { const R = M.layouts[0].map; assert.equal(Li.lichtPunkte(R[0].length, R.length), 4, id); }
  assert.equal(KARTEN.stadt.layouts[0].map[0].length, 435); assert.equal(Li.lichtPunkte(435, 390), 4); assert.equal(Li.lichtPunkte(499, 499), 4);
  await mitSeite(({ made, dom }) => { Li.createLicht('out', 224, 224, feldOut, { licht: dom(), himmel: dom() }).male({ l: Li.lichtFuer(1400), cam: { x: 3000, y: 3000 }, zoom: 1, vw: 320, vh: 480, t: 0 }); assert.ok(made.some(c => c.width === 896 && c.height === 896), 'die feste Lichtkarte des Resorts: 224 × 4'); });
});
test('Lichtkarte, gesetzt: ab 500 Feldern Kante zwei Punkte je Feld', async () => {
  assert.equal(Li.lichtPunkte(500, 500), 2); assert.equal(Li.lichtPunkte(560, 560), 2); assert.equal(Li.lichtPunkte(500, 12), 2); assert.equal(Li.lichtPunkte(12, 700), 2);
  K.setKarten({ 'haken-gross': { name: 'Große Probe', welt: { frei: true } } });
  await mitSeite(({ made, dom }) => {
    Li.createLicht('haken-gross', 560, 560, () => '.', { licht: dom(), himmel: dom() }, EIGENE).male({ l: Li.lichtFuer(1400), cam: { x: 3000, y: 3000 }, zoom: 1, vw: 320, vh: 480, t: 0 });
    assert.ok(made.some(c => c.width === 1120 && c.height === 1120), '560 × 2'); assert.ok(!made.some(c => c.width === 2240), 'nicht mehr 2240 × 2240');
  });
});

// ---------- 6. Feste Wörter ----------
const keinPlatz = () => { const T = testWelt({ karten: { 'haken-leer': { id: 'ibiza-haken-leer', name: 'Leer', welt: { frei: true }, layouts: [{ map: flur() }], legend: {} } } }); T.welt.stelle({ zeit: '11:00' }); T.view('haken-leer', 4, 4); T.welt.warteBis(720); return T.e.gesagt.join(' | '); }; // eine Karte ohne einen einzigen Sitzplatz
const BLAETTER = [{ art: 'tasche', band: 'gold', dinge: [] }, { art: 'buch', werte: [], zust: [], ruf: [], heute: [], gestern: [] }, { art: 'plan', orte: [], rest: 0, wahl: null, leute: [], b: 10, bilder: {} }, { art: 'mehr' }, { art: 'heute', tag: 'Montag', zeit: '23:00', wetter: 'Sonne', punkte: [], warten: [{ min: 1380, text: 'Eine Stunde' }] }];
const seiten = () => mitSeite(async ({ made, dom }) => { const { createUi } = await import('../../js/ibiza/ui.js'), ui = createUi(dom(), dom()), leiste = String(made[0].innerHTML); const out = [...BLAETTER.map(b => { ui.blatt(b); return String(made[0].innerHTML); }), leiste]; await new Promise(r => setTimeout(r, 20)); return out; });
const neuerTag = () => { const T = welt('04:50'); T.vor(45); return T.e.gesagt.filter(x => typeof x === 'string').join(' | '); };
test('Wörter, Vorgabe: Tasche mit Bändchen, Urlaubstagebuch, Hotelplan, Abreisen, „Ein neuer Urlaubstag.“', async () => {
  const [tasche, buch, plan, mehr, heute, leiste] = await seiten();
  assert.match(leiste, /<button data-a="tasche">Tasche<\/button>/);
  assert.match(heute, /Für heute ist alles gelaufen\. Bett oder Bar\./); assert.match(heute, /Auf Bank, Liege oder am Tresen\./); assert.match(keinPlatz(), /Zum Warten fehlt ein Platz: Bank, Liege oder Tresen\./);
  assert.match(tasche, /<b>Tasche<\/b>/); assert.match(tasche, /Bändchen: gold/); assert.match(buch, /<b>Urlaubstagebuch<\/b>/); assert.match(plan, /<b>Hotelplan<\/b>/); assert.match(mehr, />Abreisen \(zurück zur Karte\)</);
  assert.match(neuerTag(), /\. Ein neuer Urlaubstag\./);
  const T = welt('11:00'), k = T.welt.kontext(); K.wirke({ band: 'gold' }, k); assert.ok(k.meld.some(m => m.text === 'Bändchen: gold')); assert.equal(K.preis({ ai: true, band: 'gold' }, {}, welt('11:00').welt.kontext()).grund, 'Nur mit Bändchen „gold“.');
  assert.equal(T.welt.wort('abreise', 'Abreisen'), 'Abreisen'); assert.equal(T.v.ebene.wort('abreise', 'Abreisen'), 'Abreisen');
});
test('Wörter, gesetzt: WELT.worte ersetzt sie in der Oberfläche, in der Laufzeit und an der Weltebene der Ansicht', async () => {
  await mitWeltAsync({ worte: { tasche: 'Rucksack', band: 'Ausweis', tagebuch: 'Parkbuch', plan: 'Parkplan', abreise: 'Park verlassen', neuerTag: 'Der Park schließt nie.', 'programm-leer': 'Heute kommt nichts mehr.', warteorte: 'Auf einer Bank.', 'kein-warteort': 'Hier steht keine Bank.' } }, async () => {
    const [tasche, buch, plan, mehr, heute, leiste] = await seiten();
    assert.match(leiste, /<button data-a="tasche">Rucksack<\/button>/, 'der Knopf heißt wie das Blatt, das er öffnet'); assert.doesNotMatch(leiste, /Tasche/);
    assert.match(heute, /Heute kommt nichts mehr\./); assert.match(heute, /Auf einer Bank\./); assert.doesNotMatch(heute, /Bett oder Bar|Liege|Tresen/); assert.match(keinPlatz(), /Hier steht keine Bank\./);
    assert.match(tasche, /<b>Rucksack<\/b>/); assert.match(tasche, /Ausweis: gold/); assert.match(buch, /<b>Parkbuch<\/b>/); assert.match(plan, /<b>Parkplan<\/b>/); assert.match(mehr, />Park verlassen</);
    for (const html of [tasche, buch, plan, mehr]) assert.doesNotMatch(html, /Bändchen|Urlaubstagebuch|Hotelplan|zurück zur Karte/);
    const gesagt = neuerTag(); assert.match(gesagt, /\. Der Park schließt nie\./); assert.doesNotMatch(gesagt, /Urlaubstag/);
    const T = welt('11:00'), k = T.welt.kontext(); K.wirke({ band: 'gold' }, k); assert.ok(k.meld.some(m => m.text === 'Ausweis: gold')); assert.equal(K.preis({ ai: true, band: 'gold' }, {}, welt('11:00').welt.kontext()).grund, 'Nur mit Ausweis „gold“.');
    assert.equal(T.welt.wort('abreise', 'Abreisen'), 'Park verlassen'); assert.equal(T.v.ebene.wort('abreise', 'Abreisen'), 'Park verlassen'); assert.equal(T.v.ebene.wort('unbekannt', 'bleibt'), 'bleibt');
  });
});

test('Umgetaufter Ort, Vorgabe: Schild und Plan nennen den Namen aus den Daten; gesetzt: WELT.heisst(id, s) nennt den neuen, wo er etwas sagt', () => {
  const T = welt('11:00'), ort = T.welt.hud().ort, id = Object.keys(ORTE).find(o => ORTE[o].map === 'out' && ORTE[o].name === ort); assert.ok(id, ort);
  assert.equal(Wege.nameVon(id, T.e.save), Wege.nameVon(id)); assert.equal(K.heisst('x', 'Alt', {}), 'Alt');
  mitWelt({ heisst: (o, s) => (o === id && s.flags['haken-neu'] ? 'Neu' : null) }, () => {
    assert.equal(Wege.nameVon(id, T.e.save), Wege.nameVon(id, { flags: {} })); T.e.save.flags['haken-neu'] = 1; T.v = T.view('out', 82, 60); T.vor(1);
    assert.equal(Wege.nameVon(id, T.e.save), 'Neu'); assert.equal(T.welt.hud().ort, 'Neu'); });
});

// ---------- 7. Paket strand nur, wenn es eingehängt ist ----------
const [SX, SY] = (() => { for (let y = 0; y < 224; y++) for (let x = 0; x < 224; x++) if (schattenVon({ min: 720 }, x + 0.5, y + 0.5) === 'dach') return [x, y]; })(); // ein Feld unter einem Dach der Außenkarte
test('Paket strand, Vorgabe: Schatten schützt, im Schatten steht „Schatten“, die Haut bekommt ihr Fach im Stand', () => {
  assert.ok(K.REG.pakete.has('strand'));
  const T = testWelt(); T.welt.stelle({ zeit: '12:00' }); const v = T.view('out', SX + 0.5, SY + 0.5), u = v.st.units[0];
  assert.equal(T.welt.kontext().schatten(u.id), true); assert.equal(T.welt.hud().wetter, 'Schatten');
  const s = T.welt.stand; delete s.pakete.strand; v.ebene.anFigur(fakeG(), u, 0); assert.ok(s.pakete.strand.haut[u.id], 'maleHaut legt das Gedächtnis der Haut an');
});
// Die Laufzeit ohne Ibiza-Füllung, in einem eigenen Prozess (in diesem hier hängen alle Ibiza-Pakete): nur der Rahmen, ein Grundpaket mit den Größen, die er beim Namen nennt,
// eine Karte, ein Ort. Zehn Urlaubsminuten mit Zeichnen der Figuren, dann Kopfzeile, Tagesprogramm und Plan. def = Weltregeln (ohne: keine).
const LEER = [
  "import * as K from './js/ibiza/kern.js';", "import { weltHilfe } from './test/welt-hilfe.mjs';",
  "const def = JSON.parse(process.argv[1]); if (def) K.setWelt(def);",
  "K.installPaket({ id: 'basis', groessen: { satt: { leib: true, name: 'Satt', start: 55, h: -7, morgen: 30 }, pegel: { leib: true, name: 'Pegel', start: 0 }, erholung: { name: 'Erholung', start: 45 }, laune: { name: 'Laune', start: 60 }, nass: { leib: true, name: 'Nass', start: 0 }, kater: { leib: true, name: 'Kater', start: 0 } } });",
  "const rows = Array.from({ length: 24 }, (_, y) => Array.from({ length: 24 }, (_, x) => (x === 0 || y === 0 || x === 23 || y === 23 ? '#' : '.')).join(''));",
  "const karten = { park: { id: 'ibiza-park', name: 'Probe', welt: { frei: true, name: 'Probepark', massstab: 1.28, zurueck: 'Von hier fährt nichts.' }, layouts: [{ map: rows }], legend: {} } };",
  "const orte = { 'park.platz': { map: 'park', kind: 'platz', name: 'Platz', rect: [4, 4, 12, 12], tags: [], spots: {} } };",
  "const H = weltHilfe({ orte, karten, start: ['park', 8, 8], t: Date.UTC(2027, 1, 3, 9, 0) }), T = H.testWelt({ team: ['christian', 'hildegard'] }), W = T.welt, v = T.view('park', 8, 8, 2), g = H.fakeG();",
  "W.stelle({ zeit: '11:00' }); for (let i = 0; i < 40; i++) { T.e.t += 1250; W.takt(250); v.ebene.anFigur(g, v.u, T.e.t); for (const was of ['boden', 'figuren', 'oben', 'ganz-oben']) v.ebene.male(was, g, { x0: 0, y0: 0, x1: 23, y1: 23 }, T.e.t); }",
  "const hud = W.hud(); W.heute(); const heute = W.blatt; W.zu(); W.plan(); const plan = W.blatt;",
  "console.log(JSON.stringify({ pakete: [...K.REG.pakete.keys()], fach: Object.keys(JSON.parse(JSON.stringify(W.stand)).pakete), schatten: W.kontext().schatten('christian'), phase: hud.phase, wetter: hud.wetter, ort: hud.ort, programm: heute.punkte.map(p => p.name), heuteWetter: heute.wetter, plan: plan.titel, karte: W.karte }));",
].join('\n');
const ohneIbiza = (def = null) => JSON.parse(execFileSync(process.execPath, ['--no-warnings', '--input-type=module', '-e', LEER, JSON.stringify(def)], { cwd: fileURLToPath(new URL('../../', import.meta.url)), encoding: 'utf8' }));
test('Paket strand, nicht eingehängt: die Laufzeit ruft es nicht, im Stand entsteht kein Fach strand', () => {
  const r = ohneIbiza();
  assert.deepEqual(r.pakete, ['basis'], 'der Rahmen allein zieht kein Ibiza-Paket in die Registry'); assert.deepEqual(r.fach, [], 'kein Paketfach'); assert.equal(r.schatten, false);
  assert.equal(r.heuteWetter, r.wetter); assert.doesNotMatch(r.wetter, /Sonne ·|Schatten/, 'kein Zusatz aus dem Paket strand'); assert.equal(r.karte, 'park'); assert.equal(r.ort, 'Platz'); assert.equal(r.plan, 'Probepark');
  assert.equal(r.phase, 'Poolzeit', 'ohne Weltregeln die Vorgabe'); assert.deepEqual(r.programm, ['Mittagessen', 'Abendessen'], 'ohne Weltregeln die Mahlzeiten der Vorgabe');
});
test('Zweite Welt als Ganzes: mit Weltregeln nennt die Laufzeit ohne Ibiza-Füllung weder Poolzeit noch die Mahlzeiten des Hotels', () => {
  const r = ohneIbiza({ id: 'park', phasen: { pool: 'Vormittag' }, mahlzeiten: [] });
  assert.equal(r.phase, 'Vormittag'); assert.deepEqual(r.programm, []); assert.deepEqual(r.fach, []); assert.deepEqual(r.pakete, ['basis']);
});

// ---------- 8. Türziel '<karte>:<x>,<y>' ----------
const PAAR = { // A hat zwei Türen auf zwei Felder von B; B hat nur eine Tür „nach A“ (als Zeichen), der Rest ergibt sich aus dem Paar
  'haken-a': { id: 'ibiza-haken-a', name: 'A', welt: {}, layouts: [{ map: flur({ '8,2': 'a', '2,8': 'b' }) }], legend: { a: { enter: 'haken-b:6,2' }, b: { enter: 'haken-b:2,6' }, q: { enter: 'gibt-es-nicht:1,1' } } },
  'haken-b': { id: 'ibiza-haken-b', name: 'B', welt: {}, layouts: [{ map: flur({ '0,4': 'z' }) }], legend: { z: { enter: 'haken-a' } } },
};
test('Türziel, Vorgabe: out:x,y führt wie bisher auf das Feld der Außenkarte und zurück', () => {
  assert.deepEqual(F.tuerZiel('out:12,34'), { karte: 'out', x: 12, y: 34 }); for (const e of ['back', 'lobby-palace', '', null, undefined, 'out:1', 'out:1,2,3', 'Out:1,2']) assert.equal(F.tuerZiel(e), null, String(e));
  const N = F.baueNetz(KARTEN); let n = 0;
  for (const [id, M] of Object.entries(KARTEN)) for (const [ch, D] of Object.entries(M.legend || {})) {
    const o = /^out:(\d+),(\d+)$/.exec(D.enter || ''); if (!o || id === 'out') continue;
    const y = M.layouts[0].map.findIndex(r => r.includes(ch)), x = M.layouts[0].map[y].indexOf(ch), q = F.naheFrei(N.G.out, +o[1], +o[2]); n++;
    assert.ok(N.kanten[id].some(e => e.zu === 'out' && e.x === x && e.y === y && e.zx === q[0] && e.zy === q[1]), `${id} ${ch}: hinaus`);
    assert.ok(N.kanten.out.some(e => e.zu === id && e.x === q[0] && e.y === q[1] && e.zx === x && e.zy === y), `${id} ${ch}: herein`);
  }
  assert.ok(n > 0, 'solche Türen gibt es im Resort');
  for (const [id, M] of Object.entries(KARTEN)) for (const D of Object.values(M.legend || {})) { const z = F.tuerZiel(D.enter); assert.ok(!z || z.karte === 'out', `${id}: Ibiza kennt nur out:x,y`); }
  assert.equal(F.tuerAnkunft(KARTEN, 'out', { x: 82, y: 58 }, 'back'), null); assert.deepEqual(F.heimTuer(KARTEN, 'lobby-palace'), { karte: 'out', x: KARTEN.out.doors['lobby-palace'][0], y: KARTEN.out.doors['lobby-palace'][1] });
});
test('Türziel, gesetzt: eine Tür führt auf ein Feld einer anderen Karte, die Gegenrichtung findet ihre Tür über dasselbe Paar', () => {
  const N = F.baueNetz(PAAR), kante = (von, x, y, zu, zx, zy) => N.kanten[von].some(e => e.zu === zu && e.x === x && e.y === y && e.zx === zx && e.zy === zy);
  assert.equal(N.kanten['haken-a'].length, 2); assert.equal(N.kanten['haken-b'].length, 2, 'je Paar eine Kante hin und eine zurück; ein unbekanntes Ziel ergibt keine');
  assert.ok(kante('haken-a', 8, 2, 'haken-b', 6, 2) && kante('haken-b', 6, 2, 'haken-a', 8, 2)); assert.ok(kante('haken-a', 2, 8, 'haken-b', 2, 6) && kante('haken-b', 2, 6, 'haken-a', 2, 8));
  // was js/app.js fragt: Wo kommt an, wer durch diese Tür geht?
  assert.deepEqual(F.tuerAnkunft(PAAR, 'haken-a', { x: 8, y: 2 }, 'haken-b:6,2'), { karte: 'haken-b', x: 6, y: 2 });
  assert.deepEqual(F.tuerAnkunft(PAAR, 'haken-b', { x: 6, y: 3 }, 'haken-a'), { karte: 'haken-a', x: 8, y: 2 }, 'zurück an die Tür, die hierher führt');
  assert.deepEqual(F.tuerAnkunft(PAAR, 'haken-b', { x: 3, y: 5 }, 'haken-a'), { karte: 'haken-a', x: 2, y: 8 }); assert.deepEqual(F.tuerAnkunft(PAAR, 'haken-b', { x: 3, y: 5 }, 'haken-a', 8), { karte: 'haken-a', x: 2, y: 8 }, 'liegen zwei nah genug, die nächste');
  assert.equal(F.tuerAnkunft(PAAR, 'haken-b', { x: 4, y: 4 }, 'haken-a', 1), null, 'zu weit weg: kein Paar'); assert.equal(F.tuerAnkunft(PAAR, 'haken-a', { x: 8, y: 2 }, 'gibt-es-nicht:1,1'), null); assert.equal(F.tuerAnkunft(PAAR, 'haken-a', { x: 8, y: 2 }, 'back'), null);
  assert.deepEqual(F.heimTuer(PAAR, 'haken-b'), { karte: 'haken-a', x: 8, y: 2 }, 'der Ausgang (back) einer Karte, in die nur Feldtüren führen');
  const T = testWelt({ karten: PAAR }); assert.deepEqual(T.welt.tuerAnkunft('haken-b', { x: 6, y: 3 }, 'haken-a'), { karte: 'haken-a', x: 8, y: 2 }, 'dieselbe Rechnung an der Welt, mit ihren Karten');
  const W = F.baue({ ...PAAR }, {}), weg = F.reiseweg(W, { karte: 'haken-a', x: 4, y: 4 }, { karte: 'haken-b', x: 4, y: 4 });
  assert.deepEqual(weg.map(l => [l.karte, l.x1, l.y1]), [['haken-a', 8, 2], ['haken-b', 4, 4]], 'die Reise geht durch die Feldtür'); assert.deepEqual([weg[1].x0, weg[1].y0], [6, 2]);
});

test('Türziel und Türregeln, Vorgabe: Öffnungszeiten gelten an der Tür des Raums, nach draußen (out:x,y, back) fragt keiner', () => {
  K.installPaket({ id: 'hakentuer', orte: { 'haken-b': { offen: [['10:00', '12:00']], zu: 'Der Meister schläft.' } } });
  const T = testWelt({ karten: PAAR }), um = zeit => { T.welt.stelle({ zeit }); T.view('haken-a', 4, 4); };
  um('11:00'); assert.equal(T.welt.darfDurch('haken-b'), true); um('13:00'); assert.equal(T.welt.darfDurch('haken-b'), false); T.welt.zu();
  assert.equal(T.welt.darfDurch('out:12,34'), true); assert.equal(T.welt.darfDurch('back'), true);
});
test('Türziel und Türregeln, gesetzt: eine Tür auf ein Feld folgt den Regeln der Karte, auf die sie führt', () => {
  if (!K.REG.pakete.has('hakentuer')) K.installPaket({ id: 'hakentuer', orte: { 'haken-b': { offen: [['10:00', '12:00']], zu: 'Der Meister schläft.' } } });
  const T = testWelt({ karten: PAAR }), um = zeit => { T.welt.stelle({ zeit }); T.view('haken-a', 4, 4); };
  um('11:00'); assert.equal(T.welt.darfDurch('haken-b:6,2'), true);
  um('13:00'); assert.equal(T.welt.darfDurch('haken-b:6,2'), false); assert.match(JSON.stringify(T.welt.blatt), /Der Meister schläft\./, 'das Gespräch an der Tür sagt, warum'); T.welt.zu();
  assert.equal(T.welt.darfDurch('haken-a:4,4'), true, 'eine Karte ohne Regeln');
});
const GOLD = { ok: false, art: 'regel', ort: 'haken-b', grund: 'Nur Gold.', regel: { wenn: { band: 'gold' } } }, wege = () => Wege.auswege('haken-b', GOLD, welt('11:00').welt.kontext()).map(o => o.text);
test('Auswege an der Tür, Vorgabe: das goldene Bändchen gibt es an der Rezeption der Lobby', () => { assert.ok(wege().includes('Zur Rezeption: nach dem goldenen Bändchen fragen')); });
test('Auswege an der Tür, zweite Welt: was es in ihrem Ortsverzeichnis nicht gibt, wird nicht angeboten, einer bleibt', () => {
  const k = welt('11:00').welt.kontext(); K.setOrte({ 'park.tor': { map: 'park', kind: 'platz', name: 'Tor', rect: [0, 0, 4, 4], tags: [], spots: {} } });
  try { const l = Wege.auswege('park.tor', { ...GOLD, ort: 'park.tor' }, k); assert.ok(l.length > 0 && l.every(o => o?.text)); assert.doesNotMatch(JSON.stringify(l), /Rezeption|Lobby|La Sal|lobby-palace/); } finally { K.setOrte(ORTE); }
});

// ---------- 9. Plan-Ebenen ----------
test('Plan-Ebenen, Vorgabe: kein Paket liefert welche, das Blatt bleibt, wie es war, ohne Schalterzeile', async () => {
  const T = welt('11:00'); assert.deepEqual(Wege.planEbenen('out', T.welt.kontext()), []);
  T.welt.plan(); assert.equal(T.welt.blatt.art, 'plan'); assert.ok(!('ebenen' in T.welt.blatt));
  const html = await mitSeite(async ({ made, dom }) => { const { createUi } = await import('../../js/ibiza/ui.js'), ui = createUi(dom(), dom()); ui.blatt({ art: 'plan', orte: [], rest: 0, wahl: null, leute: [], b: 224, bilder: {} }); await new Promise(r => setTimeout(r, 20)); return String(made[0].innerHTML); });
  assert.doesNotMatch(html, /iw-ebenen|data-a="ebene"/);
});
test('Plan-Ebenen, gesetzt: paket.planEbenen(karte, k) steht im Blatt, die Oberfläche schaltet und zeichnet sie', async () => {
  K.installPaket(PROBE);
  const T = welt('11:00'); T.welt.plan();
  assert.deepEqual(T.welt.blatt.ebenen, [{ id: 'hakenprobe-gaenge', name: 'Gänge', farbe: '#3FC1B0', linien: [[[10, 10], [20, 10], [20, 30]]], punkte: [[20, 30], [40, 44, 'Zugang']] }]); assert.deepEqual(PROBE.gefragt.at(-1), ['out', true]);
  T.welt.zu(); const S = testWelt(); S.view('stadt', 300, 260); S.welt.plan(); assert.equal(PROBE.gefragt.at(-1)[0], 'stadt', 'gefragt wird mit der Karte des Plans'); assert.deepEqual(S.welt.blatt.ebenen.map(e => e.id), ['hakenprobe-rohre'], 'auch auf einer Karte mit eigenem Plan'); S.welt.zu();
  const D = testWelt(); D.view('dach', 112, 112); D.welt.plan(); assert.equal(PROBE.gefragt.at(-1)[0], 'dach'); assert.ok(!('ebenen' in D.welt.blatt), 'ohne Ebenen für diese Karte bleibt das Blatt, wie es war');
  const planVon = karte => { const H = testWelt(); H.view(karte, 30, 30); H.welt.plan(); return PROBE.gefragt.at(-1)[0]; };
  assert.equal(planVon('lobby-palace'), 'out', 'ein Raum des Resorts zeigt den Hotelplan'); mitWelt({ haupt: 'lobby-palace' }, () => assert.equal(planVon('lobby-palace'), 'lobby-palace', 'WELT.haupt: Die Hauptkarte einer zweiten Welt hat ihren eigenen Plan'));
  await mitSeite(async ({ made, hoert, dom }) => {
    const plan = schreiber(), neu = document.createElement, cv = Object.assign(dom(), { width: 640, getContext: () => plan.g }); document.createElement = (...a) => Object.assign(neu(...a), { firstChild: cv }); // die Zeichenfläche des Plans schreibt mit
    const { createUi, maleEbenen } = await import('../../js/ibiza/ui.js'), ui = createUi(dom(), dom()), b = { art: 'plan', orte: [], rest: 0, wahl: null, leute: [], b: 224, bilder: {}, ebenen: T.welt.blatt?.ebenen || PROBE.planEbenen('out') };
    ui.blatt(b); let html = String(made[0].innerHTML);
    assert.match(html, /class="iw-fuss iw-ebenen"/); assert.match(html, /<button data-a="ebene" data-id="hakenprobe-gaenge" class="" aria-pressed="false"><i style="background:#3FC1B0"><\/i>Gänge<\/button>/);
    const knopf = { dataset: { a: 'ebene', id: 'hakenprobe-gaenge' } }; hoert.click.at(-1)({ detail: 0, target: { closest: () => knopf } }); // Tipp auf den Schalter
    ui.blatt(b); html = String(made[0].innerHTML); assert.match(html, /data-id="hakenprobe-gaenge" class="gold" aria-pressed="true"/, 'bleibt an, auch wenn das Blatt neu aufgeht');
    const an = schreiber(); maleEbenen(an.g, b.ebenen, new Set(['hakenprobe-gaenge']), 2);
    const zug = [['moveTo', 20, 20], ['lineTo', 40, 20], ['lineTo', 40, 60]]; assert.deepEqual(an.l.filter(c => ['moveTo', 'lineTo'].includes(c[0])), [...zug, ...zug], 'Linienzug in Feldern, mal Maßstab des Plans; zweimal: dunkler Rand, darüber die Farbe');
    assert.equal(an.l.filter(c => c[0] === 'stroke').length, 2); assert.equal(an.l.filter(c => c[0] === 'fillRect').length, 4, 'zwei Punkte, je Rand und Farbe'); assert.equal(an.g.strokeStyle, '#3FC1B0');
    const aus = schreiber(); maleEbenen(aus.g, b.ebenen, new Set(), 2); assert.deepEqual(aus.l, [], 'ausgeschaltet wird nichts gezeichnet');
    await new Promise(r => setTimeout(r, 20)); assert.deepEqual(plan.l.find(c => c[0] === 'moveTo'), ['moveTo', 10 * 640 / 224, 10 * 640 / 224], 'der Plan im Blatt zeichnet die eingeschaltete Ebene in seinem Maßstab');
  });
});

// ---------- 10. aktivitaet.stand(k) ----------
// Eine Welt mit Oberfläche, die mitschreibt, was unter dem Balken einer laufenden Aktivität steht
function mitAnzeige() {
  const stand = [], T = testWelt({ team: ['christian'], ui: () => new Proxy({ fortschritt: (k, t) => { if (t != null) stand.push(t); } }, { get: (t, key) => t[key] || (() => {}) }) });
  T.view('out', 82, 60);
  return { W: T.welt, e: { stand }, lauf: (n = 8) => { for (let i = 0; i < n; i++) { T.e.t += 250; T.welt.takt(250); } } };
}
test('Stand einer laufenden Aktivität, Vorgabe: Uhrzeit und Restminuten', () => {
  if (!K.REG.pakete.has('hakenprobe')) K.installPaket(PROBE);
  const A = mitAnzeige(); A.W.starteAkt('hakenprobe-pause'); assert.equal(A.W.blatt?.art, 'akt'); A.lauf();
  assert.ok(A.e.stand.length > 0); for (const t of A.e.stand) assert.match(t, /^\d\d:\d\d Uhr, noch \d+ Min\.$/);
});
test('Stand einer laufenden Aktivität, gesetzt: aktivitaet.stand(k) ersetzt den Text', () => {
  if (!K.REG.pakete.has('hakenprobe')) K.installPaket(PROBE);
  const A = mitAnzeige(); A.W.starteAkt('hakenprobe-fahrt'); assert.equal(A.W.blatt?.art, 'akt'); A.lauf();
  assert.ok(A.e.stand.length > 0); for (const t of A.e.stand) assert.equal(t, '86 km/h · 31 m · 3,2 g · akt:hakenprobe-fahrt');
});

// ---------- 11. WELT.eigenleben ----------
// Christian steht allein am Platz; was tut er nach einer Minute?
const allein = () => { const T = testWelt({ team: ['christian', 'hildegard'] }); T.v = T.view('out', 60, 100, 2); T.welt.stelle({ zeit: '14:00', werte: { satt: 60, sonne: 10, erholung: 70 } }); T.welt.waehleWer(0); T.welt.waehleWer(1);
  for (let i = 0; i < 260 && !T.welt.trupps.find(t => t.ids.includes(0)).leben; i++) { T.e.t += 500; T.welt.takt(500); } return T.welt.trupps.find(t => t.ids.includes(0)).leben?.H.id; };
test('Eigenleben, Vorgabe: die Gewohnheiten des Resorts, der Doppelgänger heißt familie-<rüther>', () => {
  assert.equal(figVon('micha'), 'familie-micha'); assert.ok(['theke', 'kurs', 'liege'].includes(allein()));
});
test('Eigenleben, gesetzt: Liste und Anfang der Figurenkennung kommen aus der Welt, die des Resorts gelten dann nicht', () => {
  const H = G('hakenprobe', 'zum Haken', 'garten-palace:sitz garten-white-island:sitz rondell:sitz baumplatz:treff', { hin: ['Ich geh mal.'], da: ['Da.'], wirkt: { laune: 1 }, fakt: 'dort gewesen' });
  mitWelt({ eigenleben: { gewohnheiten: { christian: [H] }, figur: 'hakenprobe-' } }, () => { assert.equal(figVon('micha'), 'hakenprobe-micha'); assert.equal(allein(), 'hakenprobe'); });
  mitWelt({ eigenleben: { gewohnheiten: {} } }, () => { assert.equal(figVon('micha'), 'familie-micha'); assert.equal(allein(), undefined, 'ohne Liste bleibt er stehen'); });
});

// ---------- 12. Planeintrag nr ----------
test('Planeintrag nr: genau dieser Platz der Liste; ist er vergeben, gilt die Vorgabe (irgendein freier)', () => {
  const plan = [{ von: '05:30', ort: 'la-sal', platz: 'sitz', nr: 5 }], l = K.stellen('la-sal', 'sitz'); K.installPaket({ id: 'platzprobe', figuren: [{ id: 'platzprobe-a', name: 'A', tag: plan }, { id: 'platzprobe-b', name: 'B', tag: plan }] });
  const W = welt().welt.figuren, [a, b] = ['a', 'b'].map(q => F.figur(W, `platzprobe-${q}`).plan[0]);
  assert.deepEqual([a.x, a.y], [l[5][0], l[5][1]]); assert.ok(b.pi >= 0 && b.pi !== 5);
});

// ---------- 13. Planeintrag at ohne vorrang ----------
test('Planeintrag at: genau dieses Feld der Karte, auch zu zweit und auch außerhalb des Orts; ohne at bleibt es beim Punkt im Ort, mit vorrang bei der Liste', () => {
  const e = { von: '05:30', ort: 'rondell' }; K.installPaket({ id: 'feldprobe', figuren: [{ id: 'feldprobe-a', name: 'A', tag: [{ ...e, at: [82, 60], haltung: 'sitzt' }] }, { id: 'feldprobe-b', name: 'B', tag: [{ ...e, at: [82, 60] }] }, { id: 'feldprobe-c', name: 'C', tag: [e] },
    { id: 'feldprobe-d', name: 'D', tag: [e, { ...e, at: [[83, 60]], vorrang: true }] }] });
  const W = welt().welt.figuren, p = q => F.figur(W, `feldprobe-${q}`).plan, [a, b, c, d] = [...'abcd'].map(p), R = ORTE.rondell.rect;
  assert.deepEqual([a[0].x, a[0].y, a[0].haltung, a[0].karte], [82.5, 60.5, 'sitzt', 'out']); assert.deepEqual([b[0].x, b[0].y, b[0].haltung], [82.5, 60.5, 'steht']);
  assert.ok(c[0].x >= R[0] && c[0].x <= R[2] + 1 && c[0].y >= R[1] && c[0].y <= R[3] + 1); const v = d.find(E => E.vorrang); assert.deepEqual([v.x, v.y], [83.5, 60.5]);
});

// ---------- 14. besuch mit Gesicht ----------
test('besuch: Wer herbeigerufen wird und ein Foto hat, zeigt es auch im Gesprächsfeld', () => {
  K.installPaket({ id: 'besuchprobe', figuren: [{ id: 'besuchprobe-a', name: 'A', gesicht: 'moshe', tag: [{ von: '05:30', ort: 'rondell' }] }] });
  const T = welt(); T.welt.takt(100); T.welt.tun({ wirkung: { besuch: { figur: 'besuchprobe-a', ruft: 'Hier!', rede: [{ sagt: 'Da bin ich.' }] } } });
  assert.deepEqual([T.welt.blatt?.text, T.welt.blatt?.gesicht], ['Da bin ich.', 'moshe']);
});
