// Gebackene Bilder der Parkkarte: vollständig, unter 110 MB, Nachtlicht lesbar. Nähte prüft python tools/park/bake.py grenzen, Farben der gröberen Stufen … stufen
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import karte from '../../js/quest/karten/park.gen.js';
import LICHT from '../../js/ibiza/park/licht.gen.js';

const { bake } = karte, ORDNER = new URL(`../../${bake?.dir}/`, import.meta.url), W = 560 * 32, H = 560 * 32;

test('Bildstücke: jede Stufe lückenlos, top genau wie eingetragen, zusammen höchstens 110 MB', t => {
  const da = new Set(readdirSync(ORDNER)), soll = new Set();
  for (let L = 0; L < bake.levels; L++) {
    const S = bake.chunk << L;
    for (let y = 0; y < Math.ceil(H / S); y++) for (let x = 0; x < Math.ceil(W / S); x++) soll.add(`base-${L}-${x}-${y}.webp`);
    for (const v of bake.top[L]) soll.add(`top-${L}-${v % 100}-${Math.floor(v / 100)}.webp`);
  }
  assert.deepEqual([...soll].filter(f => !da.has(f)), [], 'eingetragen, aber nicht gebacken'); assert.deepEqual([...da].filter(f => !soll.has(f)), [], 'gebacken, aber nicht eingetragen');
  const mb = [...da].reduce((s, f) => s + statSync(new URL(f, ORDNER)).size, 0) / 1e6;
  assert.ok(mb <= 110, `${mb.toFixed(1)} MB`); t.diagnostic(`${da.size} Bildstücke, ${mb.toFixed(1)} MB, ${bake.levels} Stufen`);
});

test('Nachtlicht: alle Stellen liegen auf der Karte, jede Farbe ist angelegt', t => {
  const drin = (x, y) => x >= 0 && x < W && y >= 0 && y < H;
  for (const l of [LICHT.fenster, LICHT.kerzen]) for (let i = 0; i < l.length; i += 2) assert.ok(drin(l[i], l[i + 1]));
  for (const [x, y, art, farbe] of LICHT.lichter) assert.ok(drin(x, y) && LICHT.arten[art] && LICHT.farben[farbe], `${x}/${y}`);
  t.diagnostic(`${LICHT.fenster.length / 2} Fenster, ${LICHT.lichter.length} Lichter`);
});
