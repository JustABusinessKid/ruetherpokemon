// Sommerfest auf der Schanze, Agent A: Karten-Prüfung aller sechs Missionen in jeder Variante (mit patch), dazu Aufbau, Bilder und Ton.
// Vorbild: test/kraemer-missions.test.mjs. Die Durchläufe mit der echten Engine stehen in m06-sommerfest-a-durchlauf.test.mjs.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import a from '../../js/jahr/m06-sommerfest/missionen.js';
import { ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { datei } from './hilfe.mjs';

const IDS = ['m06-woche1', 'm06-woche2', 'm06-woche3', 'm06-woche4', 'm06-gewitter', 'm06-finale'];
const M = Object.fromEntries(a.missions.map(m => [m.id, m]));
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
// Karte einer Variante als Raster, mit eingespieltem patch
const rowsOf = (L, V) => { const rows = L.map.map(r => r.split('')); for (const [x, y, ch] of V.patch || []) rows[y][x] = ch; return rows; };
// alles, was vom Start aus zu Fuß erreichbar ist (Türen offen; Wasser, Hecken, Bäume und Objekte sind fest)
function erreichbar(m, rows) {
  const walk = (x, y) => { const c = rows[y]?.[x]; return c != null && !'#WTB'.includes(c) && !m.legend?.[c]; };
  const pads = []; rows.forEach((r, y) => r.forEach((c, x) => { if (c === 'P') pads.push([x, y]); }));
  const seen = new Set([pads[0].join()]), q = [pads[0]];
  while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of D4) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
  return { seen, pads, walk };
}

test('Sechs Missionen mit den festen Kennungen, im Garten der Schanze (44×30), je eine Karte mit zwei Varianten, alle Bilder vorhanden', () => {
  assert.deepEqual(a.missions.map(m => m.id), IDS);
  for (const m of a.missions) {
    assert.ok(m.nofight && m.mirror === false && m.timeMs !== undefined, `${m.id}: Event-Mission ohne Kampf, nie gespiegelt`);
    assert.ok(THEMES[m.theme] && m.theme.startsWith('m06-'), `${m.id}: Schauplatz`);
    assert.ok(a.themeBg[m.theme] && datei(a.themeBg[m.theme]), `${m.id}: Kulisse`);
    assert.ok(m.intro.length > 120 && m.hint.length > 120 && m.texts.success.length > 80 && m.texts.fail, `${m.id}: Texte`);
    assert.equal(m.layouts.length, 1);
    const L = m.layouts[0];
    assert.deepEqual([L.map[0].length, L.map.length], [44, 30], `${m.id}: Größe`);
    assert.equal(L.variants.length, 2, `${m.id}: zwei Varianten`);
    assert.ok(L.variants.every(v => v.name && v.desc.length > 60 && v.enemies.length >= 3), `${m.id}: Varianten mit Namen, Beschreibung und Figuren`);
    assert.notDeepEqual(L.variants[0].enemies, L.variants[1].enemies, `${m.id}: die Varianten unterscheiden sich`);
    for (const D of Object.values(m.legend)) { assert.ok(datei(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`); if (D.needs) assert.ok(m.things[D.needs], `${m.id}: ${D.needs}`); if (D.gives) assert.ok(m.things[D.gives], `${m.id}: ${D.gives}`); }
    for (const t of Object.values(m.things || {})) assert.ok(datei(`art/${t.art}.png`), `${m.id}: art/${t.art}.png`);
    if (m.padArt) assert.ok(datei(`art/${m.padArt}.png`));
    for (const e of L.variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(datei(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); }
    if (m.solo) assert.ok(RUETHER_BY_ID[m.solo]);
  }
  // jeder Schauplatz bringt die eigenen Kachelmaler mit (Dielen, Terrasse, Bierbank, Sonnenschirm, Baumstumpf)
  for (const t of Object.keys(a.themes)) assert.deepEqual(Object.keys(THEMES[t].paint).sort(), ['cover', 'deco', 'floor']);
});

test('Spaß-Bausteine: jede Mission hat mehr als einen Weg, eine Ablenkung oder ein Zeitfenster und zwei Fundstücke mit Spruch', () => {
  for (const m of a.missions) {
    const L = Object.values(m.legend), fund = L.filter(D => !D.goal && !D.gives && !D.needs && !D.fuse && !D.kind && !D.oven && !D.zone && !D.tisch && !D.ablage && D.n !== 0 && D.say);
    assert.ok(fund.length >= 2, `${m.id}: ${fund.length} Fundstücke`);
    const ablenkung = L.some(D => D.fuse), fenster = !!m.takt || L.some(D => D.zone?.a) || m.layouts[0].variants.every(v => v.enemies.some(e => e.start > 0));
    assert.ok(ablenkung || fenster, `${m.id}: Ablenkung oder Zeitfenster`);
    assert.ok(L.every(D => !D.say || D.say.length >= 12), `${m.id}: Sprüche`);
  }
  // mehr als ein Weg: Der Garten hat zwei Haustüren, zwei Schuppentüren, Tor und offene Enden der Einfahrtshecke, Lücke und Tor zum Obstgarten
  const g = M['m06-woche1'].layouts[0].map;
  for (const [x, y] of [[17, 6], [26, 6], [35, 4], [38, 7], [6, 14], [31, 23]]) assert.equal(g[y][x], 'D');
  assert.deepEqual([g[7][6], g[23][6], g[15][31], g[16][31]], ['.', '.', '.', '.']);
});

test('Karten sind dicht, Türen führen durch, alle Objekte, Standorte, Wege der Figuren und Viktors Ziel sind vom Start erreichbar', () => {
  for (const m of a.missions) for (const V of m.layouts[0].variants) {
    const L = m.layouts[0], rows = rowsOf(L, V), h = rows.length, w = rows[0].length, leg = m.legend, tag = `${m.id}/${V.id}`;
    const { seen, pads, walk } = erreichbar(m, rows);
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${tag}: Rand`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = rows[y][x];
      assert.ok('#.DPWT~B'.includes(c) || leg[c], `${tag}: Zeichen ${c} bei ${x},${y}`);
      if (c === 'D') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${tag}: Tür ${x},${y}`);
      if (leg[c] || c === 'B') assert.ok(D4.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)) || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${tag}: ${c} ${x},${y} unerreichbar`);
    }
    assert.equal(pads.length, 9, `${tag}: Plattform 3×3`);
    assert.ok(seen.has(L.gate.join()), `${tag}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${tag}: ${ch} fehlt auf der Karte`);
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${tag}: ${e.type} ${p[0]},${p[1]}`);
    // der Start liegt in keinem Sichtkegel: Niemand steht näher als seine Sichtweite an der Plattform und schaut hin
    for (const e of V.enemies) { const T = ENEMY_TYPES[e.type]; if (!T.sight || e.runner) continue; for (const [px, py] of pads) { const d = Math.hypot(px - e.at[0], py - e.at[1]); assert.ok(d > T.sight || Math.abs(((Math.atan2(py - e.at[1], px - e.at[0]) * 180 / Math.PI - (e.dir || 0)) % 360 + 540) % 360 - 180) > T.angle / 2, `${tag}: ${e.type} schaut auf den Start`); } }
  }
});

test('Der Garten wächst von Woche zu Woche: ab Woche 2 stehen statt der acht Obstbäume Stümpfe, dieselben Gebäude überall', () => {
  const baeume = [];
  M['m06-woche1'].layouts[0].map.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'B') baeume.push([x, y]); }));
  assert.equal(baeume.length, 8);
  for (const id of IDS.slice(1)) {
    const L = M[id].layouts[0];
    assert.deepEqual([...L.stumpf].sort(), baeume.map(p => p.join()).sort(), `${id}: Stümpfe`);
    for (const [x, y] of baeume) assert.ok('TP'.includes(L.map[y][x]), `${id}: Stumpf ${x},${y}`);
    assert.deepEqual(L.map.slice(0, 7).map(r => r.replace(/[^#D]/g, '.')), M['m06-woche1'].layouts[0].map.slice(0, 7).map(r => r.replace(/[^#D]/g, '.')), `${id}: Haus und Schuppen`);
  }
});

test('Ton: Stefan sagt nichts über Viktors Geruch, nichts Abfälliges über den Futterkutter, Moshe-Witze gehen auf den Shop', () => {
  const alles = JSON.stringify(a.missions.map(m => [m.intro, m.hint, m.texts, m.lines, m.legend, m.layouts.map(l => l.variants.map(v => [v.name, v.desc, v.enemies.map(e => e.lines)]))])).replace(/"art":"[^"]*"/g, ''); // ohne Dateinamen der Bilder
  const stefan = JSON.stringify(a.missions.map(m => m.lines?.stefan || null));
  assert.equal(/viktor|riech|stink|geruch|duft|müff|dusch/i.test(stefan), false, 'Stefan und Viktors Geruch');
  assert.equal(/dreck|schmutz|hygien|verdorben|schimmel|ekl|kakerlak|gammel|salmonell|gesundheitsamt|vergammelt|schlecht geworden/i.test(alles), false, 'keine Behauptung über echte Restaurants');
  const moshe = JSON.stringify(a.missions.map(m => m.lines?.moshe || null)) + JSON.stringify(M['m06-finale'].legend.y);
  assert.equal(/jud|jüd|rabbi|koscher|schabbat|synagog|hebr|religi/i.test(moshe), false, 'Moshe: Witz auf das Genre, nie auf die Person');
  assert.match(moshe, /Angebot|Investment-Code|Kommentare/);
  assert.equal(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(alles), false, 'keine Emojis');
  assert.equal(/\b(ae|oe|ue)\b|Rueth|fuer |ueber|koennen|muess/i.test(alles), false, 'echte Umlaute');
});
