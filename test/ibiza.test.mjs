// v22: Ibiza-Welt (Vorschau, Debug „Ibiza erkunden“). Geprüft werden die erzeugten Spieldaten (js/quest/ibiza.js aus tools/ibiza/export.py):
// Kollisionsraster, Türen, Innenkarten, gebackene Bildstücke auf der Platte, Daten fürs bewegte Treiben, und dass die Engine die Karte startet.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import ibiza, { INTERIORS } from '../js/quest/ibiza.js';
import { ORTE, ORTE_STAND } from '../js/ibiza/orte.gen.js';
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
    for (const layer of ['top', 'obj']) for (const k of B[layer]?.[L] || []) out.push(`${B.dir}/${layer}-${L}-${k % 100}-${Math.floor(k / 100)}.webp`);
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
  // v31: nicht jede Innenkarte hat eine eigene Außentür (das Dach der Lobby erreicht man nur über den Personalbereich), aber jede ist
  // von draußen über Türen erreichbar
  const open = new Set(doors.map(([, D]) => D.enter)), todo = [...open];
  while (todo.length) for (const D of Object.values(INTERIORS[todo.pop()].legend)) if (INTERIORS[D.enter] && !open.has(D.enter)) { open.add(D.enter); todo.push(D.enter); }
  assert.deepEqual([...open].sort(), Object.keys(INTERIORS).sort(), 'jede Innenkarte ist von draußen über Türen erreichbar');
});

test('Ibiza: Innenkarten sind geschlossen, mit Start und erreichbarem Ausgang', () => {
  assert.equal(Object.keys(INTERIORS).length, 27); // v31: dazu Fitnessraum, Personalbereich, Dach der Lobby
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
  for (const m of [ibiza, ...Object.values(INTERIORS)]) assert.ok(!m.bake.ppl, `${m.id}: gebacken wird menschenleer (v32), die Leute zeichnet ibiza-leute.js`);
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
  for (const m of [ibiza, INTERIORS['lobby-palace'], INTERIORS['xtra-time'], INTERIORS['la-sal'], INTERIORS['spa'], INTERIORS['dona-palazzo'], INTERIORS['wing-6000'],
    INTERIORS.gym, INTERIORS.personal, INTERIORS['dach-lobby']]) {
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
  const { paintMap, blitObj, THEMES } = await import('../js/quest/draw.js');
  const real = { fetch: globalThis.fetch, cib: globalThis.createImageBitmap };
  let net = false, calls = 0;
  globalThis.createImageBitmap = async () => ({ width: 512, height: 512, close() {} });
  globalThis.fetch = async url => {
    calls++;
    if (String(url).includes('obj-0-') && !net) throw new TypeError('Netz weg');
    return { ok: true, status: 200, blob: async () => ({}) };
  };
  try {
    const bake = { dir: 'x', chunk: 512, levels: 2, obj: { 0: [0], 1: [0] }, v: 't' };
    const c = paintMap({ mission: { bake }, w: 16, h: 16 }, THEMES.ibiza);
    await c.ready; // gröbste Stufe ist da
    const drawn = [], g = { imageSmoothingEnabled: false, drawImage: (...a) => drawn.push(a.length) };
    c.scale = 1;
    blitObj(g, c, 0, 0, 512, 512);
    await new Promise(r => setTimeout(r, 50));
    drawn.length = 0; blitObj(g, c, 0, 0, 512, 512);
    assert.deepEqual(drawn, [9], 'feines Stück fehlt: Ausschnitt aus der gröberen Stufe');
    net = true; // Netz wieder da: der Neuversuch holt das Stück ohne weiteres Zutun
    const n0 = calls;
    for (let i = 0; i < 60 && calls === n0; i++) await new Promise(r => setTimeout(r, 100));
    await new Promise(r => setTimeout(r, 50));
    drawn.length = 0; blitObj(g, c, 0, 0, 512, 512);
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

// ---------- v31: Ortsverzeichnis js/ibiza/orte.gen.js (tools/ibiza/orte.py) und die Räume, die die lebendige Welt braucht ----------
const MAPS = { out: ibiza, ...INTERIORS };
const fnv = rows => { let h = 0x811c9dc5; for (const ch of rows.join('\n')) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193) >>> 0; return h.toString(16).padStart(8, '0'); };
// eine Stelle liegt auf einem erreichbaren Feld oder höchstens ein Feld daneben (Abstand zum Feldrand, auch schräg)
const nearReach = (seen, x, y) => {
  for (let a = Math.floor(x - 1 - 1e-6); a <= Math.floor(x + 1 + 1e-6); a++) for (let b = Math.floor(y - 1 - 1e-6); b <= Math.floor(y + 1 + 1e-6); b++) {
    if (seen.has(b * 1000 + a) && Math.max(a - x, x - a - 1, b - y, y - b - 1, 0) <= 1 + 1e-6) return true;
  }
  return false;
};
const spots = (id, kind) => ORTE[id]?.spots[kind] || [];
const count = (kind, pred = () => true) => Object.entries(ORTE).filter(([id, o]) => pred(o, id)).reduce((n, [, o]) => n + (o.spots[kind]?.length || 0), 0);

test('Ibiza v31: das Ortsverzeichnis passt zur Karte (Prüfsumme je Karte, Rechtecke, Bezüge)', () => {
  assert.deepEqual(Object.keys(ORTE_STAND).sort(), Object.keys(MAPS).sort(), 'eine Prüfsumme je Karte');
  for (const [id, m] of Object.entries(MAPS)) assert.equal(ORTE_STAND[id], fnv(grid(m)), `${id}: Verzeichnis ist älter als die Karte (python tools/ibiza/orte.py)`);
  assert.ok(Object.keys(ORTE).length >= 300);
  for (const [id, o] of Object.entries(ORTE)) {
    const m = MAPS[o.map];
    assert.ok(m, `${id}: Karte ${o.map} gibt es nicht`);
    assert.ok(o.name && typeof o.kind === 'string' && Array.isArray(o.tags), `${id}: name, kind, tags`);
    const rows = grid(m), [x0, y0, x1, y1] = o.rect;
    assert.ok(Number.isInteger(x0) && x0 >= 0 && y0 >= 0 && x1 >= x0 && y1 >= y0 && x1 < rows[0].length && y1 < rows.length, `${id}: Rechteck ${o.rect} liegt nicht auf der Karte`);
    if (id.includes('.')) { // Teilbereich eines Innenraums
      assert.equal(o.teil, id.split('.')[0], `${id}: teil`);
      assert.equal(o.map, o.teil, `${id}: Teilbereich liegt in seinem Raum`);
      assert.ok(ORTE[o.teil], `${id}: Raum ${o.teil} fehlt`);
    }
  }
  for (const [id, m] of Object.entries(INTERIORS)) { // jeder Innenraum ist ein Ort über die ganze Karte
    assert.ok(ORTE[id], `${id}: Innenraum fehlt im Verzeichnis`);
    assert.deepEqual(ORTE[id].rect, [0, 0, grid(m)[0].length - 1, grid(m).length - 1]);
  }
});

test('Ibiza v31: jede Stelle des Verzeichnisses liegt auf der Karte und ist zu Fuß erreichbar', () => {
  const seen = Object.fromEntries(Object.entries(MAPS).map(([id, m]) => [id, reach(grid(m), m.layouts[0].gate)]));
  let n = 0;
  for (const [id, o] of Object.entries(ORTE)) {
    const rows = grid(MAPS[o.map]);
    for (const [kind, list] of Object.entries(o.spots)) {
      assert.ok(list.length, `${id}: leere Liste ${kind}`);
      for (const p of list) {
        n++;
        assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]) && p[0] >= 0 && p[1] >= 0 && p[0] < rows[0].length && p[1] < rows.length, `${id}: ${kind} ${p} außerhalb`);
        const [px, py] = kind === 'bildschirm' ? [p[5], p[6]] : p; // hängt an der Wand: erreichbar ist das Feld davor
        assert.ok(nearReach(seen[o.map], px, py), `${id}: ${kind} bei ${p} ist nicht erreichbar`);
      }
    }
    for (const p of o.spots.belegt || []) { // belegt verweist auf einen vorhandenen Platz
      assert.ok(['sitz', 'theke', 'liege', 'tagesbett', 'becken', 'parkplatz', 'handtuch'].some(k => (o.spots[k] || []).some(q => q[0] === p[0] && q[1] === p[1])), `${id}: belegt ${p} ohne Platz`);
    }
  }
  assert.ok(n > 9000, `nur ${n} Stellen`);
});

test('Ibiza v31: die Türen im Verzeichnis sind genau die Türen der Karten', () => {
  for (const [mid, m] of Object.entries(MAPS)) {
    const want = [], rows = grid(m);
    rows.forEach((r, y) => [...r].forEach((ch, x) => {
      const D = m.legend[ch];
      if (!D?.enter) return;
      const back = D.enter === 'back' ? ibiza.doors[mid] : null; // Ausgang an die eigene Außentür
      want.push(`${x},${y}>${back ? `out:${back[0]},${back[1]}` : D.enter}`);
    }));
    const got = Object.values(ORTE).filter(o => o.map === mid).flatMap(o => o.spots.tuer || []).map(p => `${Math.floor(p[0])},${Math.floor(p[1])}>${p[2]}`);
    assert.deepEqual(got.sort(), want.sort(), `${mid}: Türen`);
  }
  for (const [id, o] of Object.entries(ORTE)) for (const p of o.spots.tuer || []) {
    const out = /^out:(\d+),(\d+)$/.exec(p[2]);
    assert.ok(INTERIORS[p[2]] || out, `${id}: Tür führt nach ${p[2]}`);
  }
});

test('Ibiza v31: das Verzeichnis kennt die Orte der Anlage mit ihren Plätzen', () => {
  // Pools mit Liegen in Reihen, Einstiegen und Poolbar
  for (const id of ['pool-palace', 'pool-ovalada', 'pool-white-island']) {
    assert.ok(spots(id, 'liege').length >= 60, `${id}: nur ${spots(id, 'liege').length} Liegen`);
    assert.ok(spots(id, 'liege').some(p => p[2] === 1) && spots(id, 'liege').some(p => p[2] === 2), `${id}: Reihen 1 und 2`);
    assert.ok(spots(id, 'einstieg').length >= 3, `${id}: Einstiege`);
  }
  for (const id of ['bossa', 'shake-it', 'olivera']) { assert.equal(spots(id, 'theke').length, 20, `${id}: Hocker`); assert.equal(spots(id, 'personal').length, 1); }
  assert.ok(count('liege', o => o.map === 'out') >= 1300, 'alle Liegen draußen einzeln');
  // Strand: Clubs mit Liegenreihen vom Meer her gezählt, Verkäufer, Tretboote, Rettungsturm
  assert.deepEqual([...new Set(spots('strand-nassau', 'liege').map(p => p[2]))].filter(r => r > 0).sort((a, b) => a - b), [1, 2, 3, 4, 5, 6, 7, 8, 9], 'Nassau: 9 Reihen');
  assert.ok(count('verkauf', o => o.kind === 'strand') >= 15);
  assert.equal(spots('wassersport', 'boot').filter(p => p[2] === 'tretboot').length, 2);
  assert.ok(spots('wassersport', 'boot').some(p => p[2] === 'kajak'));
  assert.equal(count('turm'), 1);
  // Theater, Terrassen, Parken, Bus, Sport
  assert.ok(spots('the-stage', 'sitz').filter(p => p[2] >= 1).length >= 500 && spots('the-stage', 'buehne').length >= 1, 'The Stage: Bühne und Sitzreihen, jede Reihe gezählt');
  for (const id of ['la-sal-terrasse', 'portofino-terrasse', 'xtra-time-terrasse', 'gavina', 'sa-figuera', 'il-palazzo-terrasse']) assert.ok(spots(id, 'tisch').length >= 3 && spots(id, 'sitz').length >= 9, `${id}: Tische und Stühle`);
  assert.ok(count('parkplatz') >= 280 && count('halt') === 1 && count('bus') === 2);
  assert.ok(count('feld') >= 6 && spots('minigolf', 'bahn').length === 6);
  assert.ok(spots('lieferhof', 'geraet').some(p => p[2] === 'muellcontainer') && spots('lieferhof', 'katze').length >= 1, 'Lieferhof: Container und Katze');
  // Tiere haben feste Plätze
  for (const k of ['katze', 'gecko', 'moewe']) assert.ok(count(k) >= 12, `${k}: nur ${count(k)}`);
  // innen: Restaurants mit Tischen, Stühlen, Buffet; Lobby mit Rezeption; Bars mit Theke
  for (const id of ['la-sal', 'sa-prunera', 'dona-palazzo', 'first-wine', 'portofino', 'kongress']) assert.ok(count('tisch', o => o.map === id) >= 10 && count('sitz', o => o.map === id) >= 40, `${id}: Tische und Stühle`);
  assert.ok(count('buffet', o => o.teil === 'la-sal') >= 40 && spots('la-sal.kochstationen', 'personal').length >= 4, 'La Sal: Buffet und Köche');
  assert.ok(spots('la-sal.kuechennische', 'tuer').some(p => p[2] === 'personal') && spots('la-sal.kuechennische', 'kuechentuer').length >= 1, 'La Sal: Küchenzugang');
  assert.ok(spots('lobby-palace.rezeption', 'theke').length >= 6 && spots('lobby-palace.rezeption', 'personal').length === 3 && ORTE['lobby-palace.rezeption'].tags.includes('fundbuero'));
  assert.ok(spots('lobby-palace.rueckwand', 'tuer').some(p => p[2] === 'shop'), 'Lobby: Shop-Eingang');
  assert.ok(spots('lobby-palace.bar', 'theke').length >= 10 && spots('lobby-palace.sitzgruppe', 'sitz').length >= 10);
  assert.ok(count('bildschirm', o => o.map === 'xtra-time') >= 5, 'Xtra Time: Bildschirme');
  assert.ok(spots('xtra-time.billard', 'geraet').some(p => p[2] === 'billard') && spots('xtra-time.bar', 'theke').length >= 4);
  assert.ok(spots('first-wine.first', 'tisch').length >= 8 && spots('first-wine.wine', 'tisch').length >= 8, 'First und Wine sind zwei Bereiche');
  assert.ok(spots('kongress.es-vedra', 'sitz').length >= 250 && spots('kongress.es-vedra', 'buehne').length >= 1, 'Es Vedrà: Bühne und Stuhlreihen');
  assert.ok(spots('shop.kasse', 'kasse').length >= 1 && spots('shop.regale', 'regal').length >= 4);
  assert.ok(count('geraet', o => o.map === 'kids') >= 12, 'Kinderclub: Geräte');
  // Spa mit Becken, Sauna, Ruheliegen, Umkleide; Fitnessraum
  assert.ok(spots('spa.sauna', 'sitz').length >= 3 && spots('spa.dampfbad', 'sitz').length >= 3 && spots('spa.umkleide', 'dusche').length === 2 && spots('spa.umkleide', 'spind').length >= 1);
  assert.ok(spots('spa.ruheraum', 'liege').length >= 3 && spots('spa.beckenhalle', 'becken').length >= 1);
  for (const was of ['laufband', 'hantelbank', 'hantelregal', 'crosstrainer']) assert.ok(Object.values(ORTE).some(o => o.map === 'gym' && (o.spots.geraet || []).some(p => p[2] === was)), `Fitnessraum: ${was}`);
  // Zimmerflügel: 16 Zimmertüren je Flügel, offene Zimmer mit Bett; das eigene Zimmer mit Minibar, Safe, Balkon und Bett
  for (const id of Object.keys(INTERIORS).filter(k => k.startsWith('wing-'))) {
    assert.equal(count('zimmertuer', o => o.map === id), 16, `${id}: Zimmertüren`);
    const rooms = Object.entries(ORTE).filter(([, o]) => o.teil === id && o.kind === 'zimmer');
    assert.equal(rooms.length, 16, `${id}: 16 Zimmer`);
    for (const [zid, o] of rooms) if (o.tags.includes('offen') && !o.spots.bett) assert.ok(o.spots.sitz || o.spots.geraet || o.spots.safe, `${zid}: offenes Zimmer ohne Einrichtung`);
    assert.ok(count('aufzug', o => o.map === id) >= 1, `${id}: Aufzug`);
  }
  const own = Object.entries(ORTE).filter(([, o]) => o.tags.includes('eigenes-zimmer'));
  assert.equal(own.length, 1, 'genau ein eigenes Zimmer');
  for (const k of ['bett', 'minibar', 'safe', 'balkon', 'wc', 'dusche']) assert.ok(own[0][1].spots[k]?.length >= 1, `eigenes Zimmer: ${k} fehlt`);
  assert.ok(own[0][1].tags.includes('offen') && !own[0][1].spots.belegt, 'eigenes Zimmer: offen und leer');
  assert.ok(Object.values(ORTE).find(o => o.teil === own[0][1].teil && o.kind === 'flur').spots.zimmertuer.some(p => `Zimmer ${p[2]}` === own[0][1].name && p[3] === 1), 'eigenes Zimmer: Tür am Flur offen');
  // verbotene Ecken
  for (const id of ['personal.kueche', 'personal.waescherei', 'personal.gang', 'personal.fundbuero', 'personal.anlieferung', 'dach-lobby', 'lieferhof']) assert.ok(ORTE[id].tags.includes('verboten'), `${id}: verboten`);
  assert.ok(spots('personal.waescherei', 'geraet').some(p => p[2] === 'waschmaschine') && spots('personal.kueche', 'geraet').some(p => p[2] === 'herd'));
});

test('Ibiza v31: die neuen Räume kann man betreten und wieder verlassen', () => {
  const enters = id => new Set(Object.values(MAPS[id].legend).map(D => D.enter).filter(Boolean));
  // Wege hinein: Gym von draußen; Personalbereich vom Lieferhof, aus der Lobby und aus La Sal; aufs Dach nur über den Personalbereich
  assert.ok(enters('out').has('gym') && enters('out').has('personal') && !enters('out').has('dach-lobby'));
  assert.ok(enters('lobby-palace').has('personal') && enters('la-sal').has('personal') && enters('personal').has('dach-lobby'));
  // Gegentüren: wer von A nach B geht, kommt in B an der Tür nach A an (ibizaPortal in js/app.js sucht sie)
  for (const [a, b] of [['lobby-palace', 'personal'], ['la-sal', 'personal'], ['personal', 'dach-lobby']]) assert.ok(enters(b).has(a), `${b}: Tür zurück nach ${a} fehlt`);
  // Wege hinaus: jeder Raum führt über Türen wieder nach draußen
  const outOf = id => { const seen = new Set([id]), todo = [id]; while (todo.length) for (const e of enters(todo.pop())) { if (e === 'back' || e.startsWith('out:')) return true; if (!seen.has(e)) { seen.add(e); todo.push(e); } } return false; };
  for (const id of Object.keys(INTERIORS)) assert.ok(outOf(id), `${id}: kein Weg nach draußen`);
  assert.ok([...enters('personal')].some(e => e.startsWith('out:')), 'Personalbereich: Tor zum Lieferhof');
  assert.ok(enters('gym').has('back'));
  // Il Palazzo war bis v30 hinter einer Mauer: jetzt sind alle Räume der Karte begehbar
  const seen = reach(grid(INTERIORS['dona-palazzo']), INTERIORS['dona-palazzo'].layouts[0].gate);
  for (const z of ['il-palazzo-saal', 'il-palazzo-nord', 'il-palazzo-ost', 'il-palazzo-flur']) {
    const [x0, y0, x1, y1] = ORTE[`dona-palazzo.${z}`].rect;
    assert.ok([...seen].some(k => k % 1000 >= x0 && k % 1000 <= x1 && Math.floor(k / 1000) >= y0 && Math.floor(k / 1000) <= y1), `${z}: nicht begehbar`);
  }
  // jeder Teilbereich der neuen Räume ist begehbar (im Zentropia die drei neuen: Umkleide, Sauna, Dampfbad)
  for (const id of ['gym', 'personal', 'dach-lobby', 'spa']) {
    const s2 = reach(grid(INTERIORS[id]), INTERIORS[id].layouts[0].gate);
    for (const [zid, o] of Object.entries(ORTE).filter(([zid, o]) => o.teil === id && (id !== 'spa' || /umkleide|sauna|dampfbad/.test(zid)))) {
      const [x0, y0, x1, y1] = o.rect;
      assert.ok([...s2].some(k => k % 1000 >= x0 && k % 1000 <= x1 && Math.floor(k / 1000) >= y0 && Math.floor(k / 1000) <= y1), `${zid}: nicht begehbar`);
    }
  }
});

test('Ibiza: Türschilder versperren keinen Weg (Gang zwischen Hecke und La Sal)', () => {
  const st = createQuest({ mission: ibiza, setup: pickSetup(ibiza, () => 0), team: [makeFighter(RUETHER_BY_ID.christian)], rng: () => 0.5 }), u = st.units[0];
  u.x = 55.5; u.y = 44.5; tick(st, 50, [{ type: 'move', unit: 0, to: { x: 54.5, y: 48.5 } }]);
  assert.ok(u.path.length > 0 && u.path.length < 10, `${u.path.length} Schritte`);
  u.path = []; tick(st, 50, [{ type: 'move', unit: 0, to: { x: 55.5, y: 46.5 } }]); // auf der Tür selbst bleibt keiner stehen, sonst trifft der nächste Tipp ihn statt der Tür
  const z = u.path.at(-1); assert.ok(z && !(z.x === 55 && z.y === 46), JSON.stringify(z));
});
