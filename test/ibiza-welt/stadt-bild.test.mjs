// Ibiza-Welt, Paket „stadt“: die gebackene Karte und ihr Nachtlicht. Geprüft wird, was tools/stadt/export.py geschrieben hat (Bilder, bake,
// licht.gen.js) und dass die Bildschicht js/ibiza/bild/stadt.js daraus bei Nacht Licht macht, bei Tag keins, und dabei schnell bleibt.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fakeG } from './hilfe.mjs';
import { REG, ORTE } from '../../js/ibiza/index.js';
import { lichtFuer } from '../../js/ibiza/licht.js';
import { SCHICHTEN } from '../../js/ibiza/bild/index.js';
import schicht, { fensterAn, lichtAn, kacheln } from '../../js/ibiza/bild/stadt.js';
import DATEN from '../../js/ibiza/stadt/licht.gen.js';
import KARTE from '../../js/quest/karten/stadt.gen.js';
import { KULISSE } from '../../js/ibiza/stadt/index.js';

const da = f => existsSync(new URL(`../../${f}`, import.meta.url));
const rows = KARTE.layouts[0].map, W = rows[0].length, H = rows.length, st = { w: W, tiles: rows.join('') };
const c = (min, view, t = 5000) => ({ L: { min, tag: 3 }, t, view, hell: lichtFuer(min, { draussen: true }), v: { st } });
const HAFEN = { x0: 240, y0: 270, x1: 290, y1: 305 }, MARINA = { x0: 225, y0: 215, x1: 285, y1: 255 }, MOLE = { x0: 0, y0: 360, x1: 40, y1: 389 };

test('die Karte ist gebacken: bake nennt Bilder, die es gibt, in jeder Stufe, base und top', () => {
  const b = KARTE.bake;
  assert.ok(b && b.dir === 'art/ibiza/in-stadt' && b.chunk === 512 && b.levels >= 3, 'stadt.gen.js trägt bake (python tools/stadt/bake.py all)');
  for (let L = 0; L < b.levels; L++) {
    const n = 1 << L, nx = Math.ceil(W * 32 / n / 512), ny = Math.ceil(H * 32 / n / 512);
    for (const [x, y] of [[0, 0], [nx - 1, ny - 1], [nx >> 1, ny >> 1]]) assert.ok(da(`${b.dir}/base-${L}-${x}-${y}.webp`), `base-${L}-${x}-${y}.webp fehlt`);
    const tops = b.top[L] || [];
    assert.ok(tops.length > 0, `Stufe ${L}: es gibt Stücke über den Figuren (Kronen, Markisen, Masten)`);
    for (const k of [tops[0], tops[tops.length - 1]]) assert.ok(da(`${b.dir}/top-${L}-${k % 100}-${Math.floor(k / 100)}.webp`), `top-${L}-${k % 100}-${Math.floor(k / 100)}.webp fehlt`);
  }
});

test('licht.gen.js: Fenster, Laternen, Schilder, Kerzen, Leuchtfeuer und Boote liegen auf der Karte', () => {
  const F = DATEN.fenster, drin = (x, y) => x >= 0 && y >= 0 && x < W * 32 && y < H * 32;
  assert.ok(F.length >= 2 * 2000, `mindestens 2000 Fenster (${F.length / 2})`);
  for (let i = 0; i < F.length; i += 2) assert.ok(drin(F[i], F[i + 1]), `Fenster ${F[i]}/${F[i + 1]} liegt außerhalb`);
  const je = a => DATEN.lichter.filter(l => DATEN.arten[l[2]] === a);
  assert.ok(je('laterne').length >= 150 && je('schrift').length >= 25 && je('feuer').length >= 1 && DATEN.kerzen.length >= 2 * 20 && DATEN.boote.length >= 25, 'von jeder Art genug');
  for (const l of DATEN.lichter) { assert.ok(drin(l[0], l[1]) && DATEN.farben[l[3]]?.length === 3, `Licht ${l} ist kaputt`); }
  for (const [x, y] of DATEN.boote) { const fx = Math.floor(x / 32), fy = Math.floor(y / 32); assert.ok([-2, -1, 0, 1, 2].some(b => [-2, -1, 0, 1, 2].some(a => rows[fy + b]?.[fx + a] === 'W')), `Boot ${x}/${y} liegt am Wasser`); }
  // jede Bar und jedes Lokal des Plans hat ein Schild in der Nähe seiner Tür
  for (const [id, o] of Object.entries(ORTE)) {
    if (o.map !== 'stadt' || !['stadtbar', 'lokal'].includes(o.kind)) continue;
    const [tx, ty] = o.spots.tuer[0];
    assert.ok(je('schrift').some(l => Math.hypot(l[0] / 32 - tx, l[1] / 32 - ty) < 3.5), `${id}: kein Schild an der Tür ${tx}/${ty}`);
  }
});

test('Fenster gehen abends an und nachts aus; Bars leuchten erst ab neun', () => {
  const seeds = Array.from({ length: 2000 }, (_, i) => i * 7919 + 13), anteil = min => seeds.filter(s => fensterAn(s, { min, tag: 3 })).length / seeds.length;
  assert.ok(anteil(600) < 0.01 && anteil(21 * 60) > 0.45 && anteil(21 * 60) < 0.75, `mittags dunkel, um neun hell (${anteil(600)}, ${anteil(21 * 60)})`);
  assert.ok(anteil(1440 + 150) < 0.1 && anteil(1440 + 150) > 0, `um halb drei nur noch Nachteulen (${anteil(1440 + 150)})`);
  assert.ok(anteil(23 * 60) < anteil(21 * 60), 'gegen elf gehen die ersten aus');
  const bar = { ab: 21 * 60, bis: 3 * 60, blink: 0 };
  assert.deepEqual([20 * 60, 22 * 60, 1440 + 60, 1440 + 200].map(min => lichtAn(bar, { min })), [false, true, true, false]);
  assert.ok(lichtAn({ ab: -1, bis: -1, blink: 3000 }, { min: 1300 }, 100) && !lichtAn({ ab: -1, bis: -1, blink: 3000 }, { min: 1300 }, 1500), 'das Leuchtfeuer blinkt');
});

test('Bildschicht stadt: nur auf der Karte stadt; bei Tag kein Licht, bei Nacht Laternen, Schilder und Fenster im Ausschnitt', () => {
  assert.ok(SCHICHTEN.includes(schicht) && schicht.karten.length === 1 && schicht.karten[0] === 'stadt');
  assert.equal(schicht.licht(c(13 * 60, MARINA)).length, 0, 'mittags leuchtet nichts');
  const nacht = schicht.licht(c(22 * 60, MARINA));
  assert.ok(nacht.length >= 20 && nacht.length <= 90, `um zehn in La Marina: ${nacht.length} Lichter (höchstens 90 für die Lichtkarte)`);
  for (const [x, y, r, f, s] of nacht) assert.ok(x > MARINA.x0 - 8 && x < MARINA.x1 + 8 && y > MARINA.y0 - 8 && y < MARINA.y1 + 10 && r > 0 && f.every(v => v >= 0 && v <= 1) && s > 0 && s <= 1, `Licht ${[x, y, r, f, s]}`);
  assert.ok(schicht.licht(c(22 * 60, MOLE, 100)).some(l => l[4] >= 0.8), 'an der Mole brennt das Leuchtfeuer');
  // gemalt wird nur mit kleinen Rechtecken im Ausschnitt
  const g = fakeG(); let n = 0, gross = 0; g.fillRect = (x, y, w, h) => { n++; if (w * h > 400) gross++; assert.ok(x > (HAFEN.x0 - 24) * 32 && x < (HAFEN.x1 + 24) * 32, `fillRect bei x ${x} liegt weit außerhalb`); };
  schicht.boden(g, c(13 * 60, HAFEN)); const tags = n;
  assert.ok(tags > 20, `Schimmer auf dem Hafenwasser und Glanz an den Booten (${tags} Rechtecke)`);
  schicht.kronen(g, c(13 * 60, HAFEN)); assert.equal(n, tags, 'bei Tag malt kronen nichts');
  schicht.kronen(g, c(22 * 60, HAFEN)); assert.ok(n > tags + 50 && gross === 0, `bei Nacht Fenster und Laternen (${n - tags} Rechtecke, keins groß)`);
  assert.doesNotThrow(() => { for (const was of ['boden', 'kronen']) schicht[was](fakeG(), { ...c(22 * 60, HAFEN), v: null }); schicht.licht({ ...c(22 * 60, HAFEN), v: null }); }, 'ohne Ansicht wirft nichts');
});

test('Bildschicht stadt bleibt schnell: ein Bild bei Nacht unter 3 ms im Mittel, auch wenn die Kamera wandert', () => {
  kacheln();
  const g = fakeG(), t0 = performance.now(); let k = 0;
  for (let i = 0; i < 300; i++) {
    const x = 60 + (i % 100) * 3, y = 200 + (i % 37) * 2, cc = c(22 * 60 + i / 60, { x0: x, y0: y, x1: x + 44, y1: y + 26 }, 5000 + i * 16);
    schicht.boden(g, cc); schicht.kronen(g, cc); k += schicht.licht(cc).length;
  }
  const ms = (performance.now() - t0) / 300;
  assert.ok(k > 0 && ms < 3, `${ms.toFixed(2)} ms je Bild`);
});

test('Paket stadt: jedes Viertel hat eine Geräuschkulisse, die zu jeder Uhrzeit etwas spielt', () => {
  const viertel = Object.values(KARTE.viertel.zeichen);
  assert.deepEqual(Object.keys(KULISSE).sort(), [...viertel].sort());
  for (const v of viertel) {
    const R = REG.orte.get(`tag:viertel-${v}`);
    assert.ok(R?.klang.length && !R.klang[R.klang.length - 1].wenn, `${v}: der letzte Eintrag gilt immer`);
    assert.ok(Object.values(ORTE).some(o => o.map === 'stadt' && o.tags.includes(`viertel-${v}`)), `${v}: es gibt Orte mit diesem Merkmal`);
  }
  assert.ok(REG.orte.get('stadt')?.klang.length, 'wer in keinem Ort steht, hört die Kulisse der ganzen Karte');
});
