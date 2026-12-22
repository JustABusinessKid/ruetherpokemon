// Ibiza-Welt: Hochwasser in der Lobby der freien Welt (js/ibiza/missionen/regen/frei.js, Bild in js/quest/view.js). Teilweise bis fast ganz, je nach
// Pegel draußen; alles bleibt erreichbar; danach läuft es ab und lässt Lachen zurück.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as K from '../../js/ibiza/index.js';
import * as F from '../../js/ibiza/figuren.js';
import { FREI } from '../../js/ibiza/missionen/regen/frei.js';
import { hoehen, weltPegel, flutFeld } from '../../js/quest/flut.js';
import { showers, showerAt, setField, depthAt } from '../../js/quest/ibiza-weather.js';
import { createQuest } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { testWelt, KARTEN, datei, ohneZufall } from './hilfe.mjs';

ohneZufall('weltlauf');
const M = { ...KARTEN['lobby-palace'], ...FREI['lobby-palace'] }, L = M.layouts[0];
const quest = m => createQuest({ mission: m, setup: { layoutId: L.id, variantId: L.variants[0].id, mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID.viktor)] });
const st = quest(M), h = hoehen(st, M.flutWelt.hoehe), boden = [...h].filter(v => v <= 1), nass = p => boden.filter(v => p - v > 0.02).length / boden.length;

test('Der Pegel innen folgt dem Hochwasser draußen: bei Regen trocken, bei kleiner Flut teilweise, am Höchststand fast ganz, hinten bleibt es trocken', () => {
  assert.equal(weltPegel(KARTEN['la-sal'], 0.7), null); assert.equal(weltPegel(M, 0), 0); assert.equal(weltPegel(M, 0.1), 0, 'Regen allein');
  const klein = nass(weltPegel(M, 0.36)), mittel = nass(weltPegel(M, 0.6)), gross = nass(weltPegel(M, 0.72));
  assert.ok(klein > 0.02 && klein < 0.3 && mittel > klein && gross > 0.8 && gross < 1, `${klein.toFixed(2)} ${mittel.toFixed(2)} ${gross.toFixed(2)}`);
  assert.ok(weltPegel(M, 0.72) - h[4 * st.w + 28] < 0, 'vor dem La Sal bleibt der Boden trocken');
  assert.ok(Math.max(...boden.map(v => weltPegel(M, 0.72) - v)) < 0.36, 'am Eingang bis zur Brust, nirgends tiefer');
});

test('Ein ganzer Schauer: Das Wasser steigt, bleibt stetig und läuft bis zum Ende ab', () => {
  let day = 0; while (!showers(day).some(s => s.peak > 0.6)) day++; const s = showers(day).find(x => x.peak > 0.6), dauer = s.build + s.pour + s.ease + s.drain, p = [];
  for (let t = 0; t < dauer; t += 5000) p.push(weltPegel(M, showerAt(s, t).level));
  const hoch = p.indexOf(Math.max(...p)); assert.ok(p[0] === 0 && p[hoch] > 0.2 && p.at(-1) === 0);
  for (let i = 1; i < p.length; i++) assert.ok(Math.abs(p[i] - p[i - 1]) < 0.02 && (i <= hoch ? p[i] >= p[i - 1] : p[i] <= p[i - 1]), `Schritt ${i}`);
});

test('Nichts wird unerreichbar: Karte, Türen und Wege sind mit Flut dieselben wie ohne; alle Bilder der Ebenen sind da', () => {
  const ohne = quest(KARTEN['lobby-palace']); assert.deepEqual(st.tiles, ohne.tiles); assert.deepEqual(st.objs.map(o => [o.x, o.y, o.ch]), ohne.objs.map(o => [o.x, o.y, o.ch])); assert.equal(st.flut, undefined, 'keine Regeln, nur Bild und Waten');
  const T = testWelt({ wetter: 'flut' }); T.view('lobby-palace', 29, 28);
  for (const S of ['missionen-landunter', 'missionen-rafting']) assert.ok(K.missionOffen(S, T.welt.kontext()).ok);
  for (const e of ['base', 'ppl', 'obj', 'top']) for (const n of M.bake[e]?.[0] || (e === 'base' ? [0] : [])) assert.ok(datei(`${M.bake.dir}/${e}-0-${n % 100}-${Math.floor(n / 100)}.webp`), `${e} ${n}`);
});

test('Bild der Flut: Bei Hochwasser echtes Wasser statt gemalter Pfützen, danach die Lachen; wer hinten schiebt, wird sie los', () => {
  const T = testWelt({ wetter: 'flut' }); T.view('lobby-palace', 29, 28); const da = re => [...K.REG.punkte.values()].filter(p => p.karte === 'lobby-palace' && re.test(p.id) && K.gilt(p.wenn, T.welt.kontext())).length;
  assert.deepEqual([da(/weltlauf-(see|nass|eimer)/), da(/sackinnen/)], [0, 3]);
  T.welt.stelle({ wetter: 'nachflut' }); assert.ok(da(/weltlauf-see/) > 60 && da(/weltlauf-nass/) === 9 && da(/sackinnen/) === 0); const vorher = da(/weltlauf-see/);
  T.welt.stand.einmal['weltlauf-wischen'] = T.welt.lage.tag; assert.ok(da(/weltlauf-see/) < vorher); T.welt.stelle({ wetter: 'schoen' }); assert.equal(da(/weltlauf-(see|nass|eimer)/), 0);
});

test('Die Leute im Hochwasser: Die Putzkolonne schöpft, in der Lobby watet die Mehrheit, und die Ansicht zeichnet das Wasser an ihnen', () => {
  const T = testWelt({ wetter: 'flut' }), v = T.view('lobby-palace', 29, 28); T.welt.stelle({ zeit: '15:00', tag: 'mi' }); for (let i = 0; i < 40; i++) T.vor(1);
  setField(flutFeld(st, 32, h)); const p = weltPegel(M, 0.6), l = F.sichtbar(T.welt.figuren, T.welt.lage, 'lobby-palace', { x0: 0, y0: 0, x1: 36, y1: 36 }, { n: 99 }), tief = l.map(o => depthAt(o.p.x * 32, o.p.y * 32, p));
  assert.ok(l.length > 25, `${l.length} Leute`); assert.ok(tief.filter(d => d > 0.02).length > l.length / 2); assert.ok(l.some(o => o.p.e?.tut === 'schöpft das Wasser wieder hinaus'));
  const nass = []; v.waten = (x, y) => nass.push([x, y]); const G = new Proxy({}, { get: (t, k) => (k in t ? t[k] : () => {}), set: () => true }); v.ebene.male('figuren', G, { x0: 0, y0: 0, x1: 36, y1: 36 }, 0); assert.ok(nass.length > 20);
  assert.ok(depthAt(29.5 * 32, 37 * 32, 1) < 0 && depthAt(36.6 * 32, 20 * 32, 1) < 0, 'kein Wasser außerhalb des Hauses');
  setField(null);
});

test('Ansicht und App: Flut der freien Welt ist eingeschaltet', () => {
  const lies = p => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
  assert.match(lies('js/app.js'), /I\.FREI/); for (const s of ['weltPegel(st.mission', 'M.flutWelt', 'waten:']) assert.ok(lies('js/quest/view.js').includes(s), s);
});
