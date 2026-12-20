// v22: Ibiza-Welt (Vorschau, Debug „Ibiza erkunden“). Geprüft werden die erzeugten Spieldaten (js/quest/ibiza.js aus tools/ibiza/export.py):
// Kollisionsraster, Türen, Innenkarten, gebackene Bildstücke auf der Platte, Daten fürs bewegte Treiben, und dass die Engine die Karte startet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ibiza, { INTERIORS } from '../js/quest/ibiza.js';
import { createQuest, tick } from '../js/quest/engine.js';
import { pickSetup } from '../js/quest/missions.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';
import { lifeDraw } from '../js/quest/ibiza-life.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const WALK = new Set('.,:_=PZ~');
const grid = m => m.layouts[0].map;
const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// alle vom Start aus begehbaren Felder
function reach(rows, [sx, sy]) {
  const seen = new Set([sy * 1000 + sx]), todo = [[sx, sy]];
  while (todo.length) {
    const [x, y] = todo.pop();
    for (const [dx, dy] of N4) {
      const a = x + dx, b = y + dy, k = b * 1000 + a;
      if (!seen.has(k) && rows[b] && WALK.has(rows[b][a])) { seen.add(k); todo.push([a, b]); }
    }
  }
  return seen;
}
const nextTo = (seen, x, y) => N4.some(([dx, dy]) => seen.has((y + dy) * 1000 + x + dx));
const find = (rows, ch) => { for (let y = 0; y < rows.length; y++) { const x = rows[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
// Stücke der gebackenen Karte: jede Stufe halbiert, base lückenlos, top nur wo gelistet
function chunks(m) {
  const B = m.bake, rows = grid(m), W = rows[0].length * 32, H = rows.length * 32, out = [];
  for (let L = 0; L < B.levels; L++) {
    const nx = Math.ceil(W / 2 ** L / B.chunk), ny = Math.ceil(H / 2 ** L / B.chunk);
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) out.push(`${B.dir}/base-${L}-${x}-${y}.webp`);
    for (const layer of ['top', 'obj', 'ppl']) for (const k of B[layer]?.[L] || []) out.push(`${B.dir}/${layer}-${L}-${k % 100}-${Math.floor(k / 100)}.webp`);
  }
  return out;
}

test('Ibiza: Außenkarte ist rechteckig, mit Start, Ziel und begehbarem Resort', () => {
  const rows = grid(ibiza);
  assert.equal(rows.length, 224);
  assert.ok(rows.every(r => r.length === 224));
  assert.equal(rows.join('').split('P').length - 1, 4, 'Startfläche 2×2');
  assert.ok(find(rows, 'Z'), 'Ziel am Strand');
  const seen = reach(rows, ibiza.layouts[0].gate);
  assert.ok(seen.size > 20000, `nur ${seen.size} Felder erreichbar`);
  const [zx, zy] = find(rows, 'Z');
  assert.ok(seen.has(zy * 1000 + zx), 'Ziel erreichbar');
  assert.ok(rows.join('').includes('W') && rows.join('').includes('#') && rows.join('').includes('T'), 'Wasser, Gebäude und Gehölz sperren');
});

test('Ibiza: jede Tür steht einmal auf der Karte, ist erreichbar und führt in eine Innenkarte', () => {
  const rows = grid(ibiza), seen = reach(rows, ibiza.layouts[0].gate), all = rows.join('');
  const doors = Object.entries(ibiza.legend).filter(([, D]) => D.enter);
  assert.ok(doors.length >= 24, `nur ${doors.length} Türen`);
  for (const [ch, D] of doors) {
    assert.equal(all.split(ch).length - 1, 1, `Tür ${D.name} steht nicht genau einmal`);
    assert.ok(INTERIORS[D.enter], `${D.name}: Innenkarte ${D.enter} fehlt`);
    const [x, y] = find(rows, ch);
    assert.ok(nextTo(seen, x, y), `${D.name} ist nicht erreichbar`);
    assert.ok(N4.some(([dx, dy]) => rows[y + dy][x + dx] === '#'), `${D.name} hängt nicht an einem Gebäude`);
  }
  assert.equal(new Set(doors.map(([, D]) => D.enter)).size, Object.keys(INTERIORS).length, 'jede Innenkarte hat eine Tür');
});

test('Ibiza: Innenkarten sind geschlossen, mit Start und erreichbarem Ausgang', () => {
  assert.equal(Object.keys(INTERIORS).length, 24);
  const SHUT = new Set('#WHx'); // Mauer, Wasser/Aussicht, Möbel, Ausgang: am Rand nie begehbar
  for (const [id, m] of Object.entries(INTERIORS)) {
    const rows = grid(m);
    assert.ok(rows.every(r => r.length === rows[0].length), `${id}: Zeilen ungleich lang`);
    const shut = c => SHUT.has(c) || !!m.legend[c]; // v24: Türen in andere Räume oder nach draußen stehen wie der Ausgang in der Wand
    assert.ok([...rows[0], ...rows.at(-1)].every(shut) && rows.every(r => shut(r[0]) && shut(r.at(-1))), `${id}: Rand offen`);
    const exit = find(rows, 'x'), seen = reach(rows, m.layouts[0].gate);
    assert.ok(exit && nextTo(seen, ...exit), `${id}: Ausgang nicht erreichbar`);
    for (const [c, D] of Object.entries(m.legend)) { // jede Tür führt irgendwohin und ist zu Fuß erreichbar
      const out = /^out:(\d+),(\d+)$/.exec(D.enter);
      assert.ok(D.enter === 'back' || INTERIORS[D.enter] || out, `${id}: Tür ${c} führt nach ${D.enter}`);
      if (out) assert.ok(',._:=+'.includes(grid(ibiza)[+out[2]][+out[1]]), `${id}: Tür ${c} endet draußen nicht auf einem Weg`);
      rows.forEach((r, y) => [...r].forEach((q, x) => { if (q === c) assert.ok(nextTo(seen, x, y), `${id}: Tür ${c} bei ${x},${y} nicht erreichbar`); }));
    }
    assert.ok(seen.size >= 40, `${id}: nur ${seen.size} Felder begehbar`);
    for (const [lx, ly] of m.labels) assert.ok(lx >= 0 && lx <= rows[0].length && ly >= 0 && ly <= rows.length, `${id}: Schild außerhalb`);
  }
});

test('Ibiza: alle gebackenen Bildstücke liegen auf der Platte', () => {
  for (const m of [ibiza, ...Object.values(INTERIORS)]) {
    assert.ok(m.bake && m.bake.levels >= 1 && m.bake.v, `${m.id}: bake fehlt`);
    for (const f of chunks(m)) assert.ok(existsSync(ROOT + f), `${f} fehlt`);
  }
  assert.equal(ibiza.bake.levels, 4);
  assert.ok(ibiza.bake.top[0].length > 50, 'Deck-Ebene (Kronen, Schirme) ist da');
  assert.ok(ibiza.bake.obj[0].length > 50, 'Objekt-Ebene (ragt aus dem Flutwasser) ist da'); // v27
  assert.ok(ibiza.bake.ppl[0].length > 50, 'Menschen-Ebene (nur bei gutem Wetter) ist da'); // v30
});

test('Ibiza: Orte liegen auf der Karte, die wichtigsten sind benannt', () => {
  const names = ibiza.labels.map(l => l[2]).join('|');
  for (const n of ['La Sal', 'Xtra Time', 'Pool Palace', 'Ovalada', 'Bossa', 'Shake It!', 'Portofino', 'The Stage', 'Kongresszentrum', 'Zentropia', 'La Doña', 'Il Palazzo',
    'Savina', 'Sa Prunera', 'First, Wine', 'Olivera', 'Minigolf', 'Brücke', 'Ses Salines']) assert.ok(names.includes(n), `${n} fehlt`);
  for (const [x, y] of ibiza.labels) assert.ok(x > 0 && x < 224 && y > 0 && y < 224);
});

test('Ibiza: bewegtes Treiben hat gültige Wege und zeichnet ohne Fehler', () => {
  const L = ibiza.life;
  assert.ok(L.movers.length >= 40);
  for (const m of L.movers) {
    assert.ok(m.p.length >= 2 && m.n >= 1 && m.v > 0, `Mover ${m.k}`);
    for (const [x, y] of m.p) assert.ok(x >= -64 && x <= L.w + 64 && y >= -64 && y <= L.h + 64, `${m.k}: Punkt außerhalb`);
  }
  for (const k of ['walk', 'swim', 'taxi', 'sail', 'jet']) assert.ok(L.movers.some(m => m.k === k), `${k} fehlt`);
  let calls = 0;
  const g = new Proxy({}, { get: (_, p) => (p === 'fillStyle' ? '' : () => { calls++; }), set: () => true });
  for (const t of [0, 12345, 987654]) lifeDraw(g, L, { x0: 0, y0: 0, x1: 224, y1: 224 }, t);
  assert.ok(calls > 500, 'es wird etwas gezeichnet');
  lifeDraw(g, null, { x0: 0, y0: 0, x1: 1, y1: 1 }, 0); // ohne Daten: nichts, kein Fehler
});

test('Ibiza: die Engine startet Außen- und Innenkarten und lässt das Team laufen', () => {
  const team = ['christian', 'hildegard', 'viktor'].map(id => makeFighter(RUETHER_BY_ID[id], { uid: id, id, rarity: 'normal', level: 5 }));
  for (const m of [ibiza, INTERIORS['lobby-palace'], INTERIORS['xtra-time'], INTERIORS['la-sal'], INTERIORS['spa'], INTERIORS['dona-palazzo'], INTERIORS['wing-6000']]) {
    const rng = seededRng(7), setup = pickSetup(m, rng), st = createQuest({ mission: m, setup, team, rng });
    assert.equal(st.w, grid(m)[0].length);
    assert.equal(st.units.length, 3);
    const u = st.units[0], x0 = u.x, y0 = u.y;
    const seen = reach(grid(m), m.layouts[0].gate); // nur Felder, die zu Fuß erreichbar sind (hinter einer Zimmerwand liegt sonst ein totes Ziel)
    const free = N4.map(([dx, dy]) => [Math.floor(x0) + 3 * dx, Math.floor(y0) + 3 * dy]).find(([x, y]) => WALK.has(grid(m)[y]?.[x]) && '.,:_='.includes(grid(m)[y][x]) && seen.has(y * 1000 + x));
    assert.ok(free, `${m.id}: kein freies Feld neben dem Start`);
    tick(st, 0, [{ type: 'move', unit: 0, to: { x: free[0], y: free[1] } }]);
    for (let i = 0; i < 80; i++) tick(st, 50, []);
    assert.ok(Math.hypot(st.units[0].x - x0, st.units[0].y - y0) > 0.5, `${m.id}: Einheit bewegt sich nicht`);
    assert.equal(st.over, false);
  }
});

// v23: „Teile laden beim Zoomen nicht“. Ein Ladefehler darf nie endgültig sein, und solange ein Stück fehlt, füllt die gröbere Stufe.
test('Ibiza: gebackene Karte lädt nach Fehlern neu und füllt Lücken aus der gröberen Stufe', async () => {
  const { paintMap, blitTop, THEMES } = await import('../js/quest/draw.js');
  const real = { fetch: globalThis.fetch, cib: globalThis.createImageBitmap };
  let net = false, calls = 0;
  globalThis.createImageBitmap = async () => ({ width: 512, height: 512, close() {} });
  globalThis.fetch = async url => {
    calls++;
    if (String(url).includes('top-0-') && !net) throw new TypeError('Netz weg');
    return { ok: true, status: 200, blob: async () => ({}) };
  };
  try {
    const bake = { dir: 'x', chunk: 512, levels: 2, top: { 0: [0], 1: [0] }, v: 't' };
    const c = paintMap({ mission: { bake }, w: 16, h: 16 }, THEMES.ibiza);
    await c.ready; // gröbste Stufe ist da
    const drawn = [], g = { imageSmoothingEnabled: false, drawImage: (...a) => drawn.push(a.length) };
    c.scale = 1;
    blitTop(g, c, 0, 0, 512, 512);
    await new Promise(r => setTimeout(r, 50));
    drawn.length = 0; blitTop(g, c, 0, 0, 512, 512);
    assert.deepEqual(drawn, [9], 'feines Stück fehlt: Ausschnitt aus der gröberen Stufe');
    net = true; // Netz wieder da: der Neuversuch holt das Stück ohne weiteres Zutun
    const n0 = calls;
    for (let i = 0; i < 60 && calls === n0; i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 50));
    drawn.length = 0; blitTop(g, c, 0, 0, 512, 512);
    assert.deepEqual(drawn, [5], 'nach dem Neuversuch das feine Stück selbst');
  } finally { globalThis.fetch = real.fetch; globalThis.createImageBitmap = real.cib; }
});

// v25: Tür-Editor der Vorschau. Die kopierte Liste ist die einzige Brücke vom Handy in tools/ibiza/doors_user.json.
test('Ibiza: Tür-Editor erkennt die Karte, lädt nur gültige Einträge und exportiert sie als Text', async () => {
  const { mapOf, loadDoors, exportDoors } = await import('../js/quest/ibiza-doors.js');
  assert.equal(mapOf(ibiza), 'out');
  assert.equal(mapOf(INTERIORS['la-sal']), 'la-sal');
  assert.equal(mapOf({ id: 'weihnachtsmarkt' }), null);
  const store = { getItem: () => JSON.stringify([{ map: 'out', x: 60, y: 71, to: 'wing-2000', note: 'Einschnitt' }, { map: 'out', x: 'a', y: 1, to: 'x' }, null]) };
  const list = loadDoors(store);
  assert.deepEqual(list, [{ map: 'out', x: 60, y: 71, to: 'wing-2000', note: 'Einschnitt' }]);
  const t = exportDoors([...list, { map: 'spa', x: 5, y: 25, to: 'out', note: '' }]);
  assert.ok(t.startsWith('RUETHER-TUEREN 1\n'));
  assert.deepEqual(JSON.parse(t.split('\n')[1]), [{ map: 'out', x: 60, y: 71, to: 'wing-2000', note: 'Einschnitt' }, { map: 'spa', x: 5, y: 25, to: 'out' }]);
  assert.deepEqual(loadDoors({ getItem: () => '{kaputt' }), []);
});

test('Ibiza v28: Tipp auf ein Gebäude findet die nächste Tür dieses Gebäudes; jede Außentür ist so erreichbar', async () => {
  const { buildingDoors } = await import('../js/quest/ibiza-doors.js');
  const rows = grid(ibiza), w = rows[0].length, h = rows.length, tiles = rows.join(''), doors = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ibiza.legend[ch]?.enter) doors.push({ x, y, ch, enter: ibiza.legend[ch].enter }); }));
  assert.ok(doors.length >= 27);
  const find = buildingDoors(tiles, w, h, doors);
  for (const d of doors) { // das Gebäudefeld gleich neben der Tür antippen
    let near = null, nd = 9;
    for (let y = d.y - 3; y <= d.y + 3; y++) for (let x = d.x - 3; x <= d.x + 3; x++) if (rows[y]?.[x] === '#' && Math.hypot(x - d.x, y - d.y) < nd) { nd = Math.hypot(x - d.x, y - d.y); near = [x, y]; }
    assert.ok(near, `${d.enter}: Tür steht an keinem Gebäude`);
    const got = find(...near);
    assert.ok(got, `${d.enter}: Tipp aufs Gebäude findet keine Tür`);
    assert.ok(Math.hypot(got.x - near[0], got.y - near[1]) <= nd + 1e-9, `${d.enter}: es gibt keine nähere Tür als die eigene`);
  }
  assert.equal(find(...ibiza.layouts[0].gate), undefined, 'Startfeld ist kein Gebäude');
  assert.equal(find(0, 0), null, 'Kartenrand: Gebäudefeld ohne Eingang in Reichweite');
  // kleines Beispiel: zwei Häuser, das linke mit zwei Türen, das rechte ohne
  const t = ['.........', '.###..##.', '.###..##.', '.........'], f = buildingDoors(t.join(''), 9, 4, [{ id: 'a', x: 0, y: 1 }, { id: 'b', x: 4, y: 2 }]);
  assert.equal(f(1, 1).id, 'a'); assert.equal(f(3, 2).id, 'b'); assert.equal(f(6, 1), null); assert.equal(f(4, 0), undefined);
});
