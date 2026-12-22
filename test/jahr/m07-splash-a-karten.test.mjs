// Hagener Summer Splash, Agent A: Karten-Prüfung aller sieben Missionen in allen Varianten (wie test/kraemer-missions.test.mjs):
// dichter Rand, nur bekannte Zeichen, Start, alle Objekte und Standorte erreichbar, Ziele vorhanden. Dazu der Aufbau, den der Auftrag
// verlangt: zwei Varianten je Karte, Fundstücke mit Spruch, eine Ablenkung oder ein Zeitfenster, Speicherpunkte auf den großen Karten.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { ENEMY_TYPES, createQuest, tick } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { makeFighter } from '../../js/battle.js';
import { datei } from './hilfe.mjs';

const A = monat('m07-splash').a, M = Object.fromEntries(A.missions.map(m => [m.id, m]));
const IDS = ['m07-rutsche', 'm07-sale', 'm07-nass', 'm07-bierdusche', 'm07-aqua', 'm07-tretboot', 'm07-splash'];
const GROESSE = { 'm07-rutsche': '30x50', 'm07-sale': '38x24', 'm07-nass': '73x51', 'm07-bierdusche': '40x28', 'm07-aqua': '46x28', 'm07-tretboot': '72x42', 'm07-splash': '30x50' };
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const fundstueck = D => D.say && D.ms && !D.goal && !D.gives && !D.needs && !D.fuse && !D.zone && !D.oven && !D.cp && !D.clears && !D.kind;

test('m07 Karten: sieben Missionen mit den festen Kennungen, Schauplatz, Texten, Größe und je zwei Varianten', () => {
  assert.deepEqual(A.missions.map(m => m.id), IDS);
  for (const m of A.missions) {
    assert.ok(THEMES[m.theme], `${m.id}: Schauplatz`);
    assert.ok(m.nofight && m.timeMs === null && m.finish === 'goal' && m.mirror === false, `${m.id}: Grundform`);
    assert.ok(m.intro.length > 120 && m.hint.length > 80 && m.texts.success.length > 60 && m.texts.fail, `${m.id}: Texte`);
    assert.equal(m.layouts.length, 1);
    const L = m.layouts[0];
    assert.equal(`${L.map[0].length}x${L.map.length}`, GROESSE[m.id], `${m.id}: Größe`);
    assert.equal(L.variants.length, 2, `${m.id}: zwei Varianten`);
    for (const v of L.variants) assert.ok(v.name && v.desc.length > 60 && v.enemies.length >= 4, `${m.id}/${v.id}: Name, Beschreibung, Besetzung`);
    if (m.solo) assert.ok(RUETHER_BY_ID[m.solo]);
    // Legende: keine Zeichen, die die Engine selbst belegt; jedes Bild vorhanden; needs und gives kennen ihre Sache
    for (const [ch, D] of Object.entries(m.legend)) {
      assert.match(ch, /^[a-hj-z0-9]$/, `${m.id}: Zeichen ${ch}`);
      assert.notEqual(ch, 'k', `${m.id}: k ist die knarzende Diele`);
      assert.ok(D.name, `${m.id}: ${ch} ohne Namen`);
      assert.ok(datei(`art/${D.art}.png`), `${m.id}: art/${D.art}.png`);
      for (const t of [D.needs, D.gives]) if (t) assert.ok(m.things[t], `${m.id}: Sache ${t}`);
    }
    for (const t of Object.values(m.things || {})) assert.ok(t.label && datei(`art/${t.art}.png`), `${m.id}: Sache ${t.label}`);
    if (m.vehicle) assert.ok(datei(`art/${m.vehicle.art}.png`));
    if (m.objective.art) assert.ok(datei(`art/${m.objective.art}.png`));
    // Spaß-Bausteine: zwei Fundstücke mit Spruch, dazu eine Ablenkung per Knall oder ein Zeitfenster (Zone im Takt)
    const Ls = Object.values(m.legend);
    assert.equal(Ls.filter(fundstueck).length, 2, `${m.id}: zwei Fundstücke`);
    assert.ok(Ls.some(D => D.fuse && !D.goal) || Ls.some(D => D.zone?.a), `${m.id}: Ablenkung oder Zeitfenster`);
  }
  // Speicherpunkte auf den Karten mit Verwarnungen
  for (const id of ['m07-nass', 'm07-bierdusche']) assert.ok(M[id].strikes === 3 && Object.values(M[id].legend).some(D => D.cp) && M[id].texts.thrown, `${id}: Speicherpunkt`);
});

test('m07 Karten: dicht, bekannte Zeichen, neun Startfelder, Ausgang, alle Objekte und alle Standorte vom Start erreichbar', () => {
  for (const m of A.missions) for (const V of m.layouts[0].variants) {
    const L = m.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, leg = m.legend, wo = `${m.id}/${V.id}`;
    for (const [x, y, ch] of V.patch || []) { assert.ok(rows[y]?.[x] != null, `${wo}: patch ${x},${y}`); rows[y][x] = ch; }
    const at = (x, y) => rows[y]?.[x];
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#TL'.includes(c) && (m.vehicle?.water || c !== 'W') && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${wo}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DLPWT~Z,:=_+'.includes(c) || leg[c], `${wo}: Zeichen ${c} bei ${x},${y}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${wo}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${wo}: Plattform`);
    const seen = new Set([pads[0].join()]), q = [pads[0]];
    while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of N8.slice(0, 4)) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${wo}: gate`);
    // jedes benutzbare Objekt hat ein erreichbares Nachbarfeld (Deko mit n: 0 muss niemand erreichen)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const D = leg[at(x, y)]; if (D && D.n !== 0) assert.ok(N8.some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${wo}: ${at(x, y)} bei ${x},${y} unerreichbar`); }
    // alles, was zum Ziel zählt oder eine Sache hergibt, liegt auch in dieser Variante auf der Karte
    for (const [ch, D] of Object.entries(leg)) if (D.goal || D.gives || D.oven || D.clears) assert.ok(rows.some(r => r.includes(ch)), `${wo}: ${ch} fehlt auf der Karte`);
    if (m.objective.type === 'reach') assert.ok(rows.some((r, y) => r.some((c, x) => c === 'Z' && seen.has(`${x},${y}`))), `${wo}: Zielbereich`);
    for (const e of V.enemies) {
      const T = ENEMY_TYPES[e.type];
      assert.ok(T, `${wo}: Gegnertyp ${e.type}`);
      assert.ok(datei(T.face ? `sprites/${T.face}.png` : `art/${T.sprite}.png`), `${wo}: Bild von ${e.type}`);
      for (const p of [e.at, ...(e.patrol || []), ...(e.to ? [e.to] : [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${wo}: ${e.type} steht bei ${p[0]},${p[1]} nicht auf begehbarem, erreichbarem Boden`);
      if (e.blocker) assert.ok(rows.some((r, y) => r.some((c, x) => leg[c]?.goal && Math.hypot(x - e.at[0], y - e.at[1]) <= 1.6)), `${wo}: der Dauerparker besetzt kein Ziel`);
    }
    // der Start liegt in keinem Sichtkegel: 3 s nach dem Start ist noch niemand angesprochen worden
    const team = (m.solo ? [m.solo] : m.id === 'm07-rutsche' ? ['hildegard', 'micha'] : ['christian']).map(id => makeFighter(RUETHER_BY_ID[id]));
    const st = createQuest({ mission: m, setup: { layoutId: L.id, variantId: V.id, mirror: false, seed: 3 }, team, rng: () => 0.5, maxUnits: m.units || 3 });
    assert.equal(st.units.length, team.length);
    for (let t = 0; t < 3000; t += 50) tick(st, 50, []);
    assert.equal(st.caught, 0, `${wo}: am Start schon gesehen`);
    assert.equal(st.over, false);
  }
});

test('m07 Karten: echte Gesichter als Hindernis (Ramona, Hildegard und die Partygäste), gezeichnete Statisten, Stefan nie über Viktors Geruch', () => {
  for (const [t, face] of [['m07-ramona', 'ramona'], ['m07-rutscherin', 'hildegard']]) assert.equal(ENEMY_TYPES[t].face, face);
  assert.deepEqual(M['m07-bierdusche'].layouts[0].variants.map(v => v.enemies.map(e => e.type).sort()), [['hildegard', 'micha', 'ramona', 'viktor'], ['hildegard', 'micha', 'ramona', 'viktor']]);
  assert.equal(ENEMY_TYPES['m07-stefan'].sprite, ENEMY_TYPES.stefan.sprite, 'Stefan ist die gemeinsame Figur');
  const stefan = JSON.stringify([ENEMY_TYPES['m07-stefan'].lines, ENEMY_TYPES['m07-stefan-boot'].lines, M['m07-aqua'].layouts[0].variants.flatMap(v => v.enemies.filter(e => e.type === 'm07-stefan').map(e => e.lines))]);
  assert.doesNotMatch(stefan, /riech|stink|Geruch|dusch|Deo|müffel/i);
  // alle Texte des Monats: echte Umlaute, keine Emojis, keine Platzhalter
  const alles = JSON.stringify(A, (k, v) => (typeof v === 'function' ? undefined : v));
  assert.doesNotMatch(alles, /TODO|FIXME|Platzhalter|folgt noch/);
  assert.doesNotMatch(alles, /\b(fuer|ueber|koenn|muess|naechst|waehrend|zurueck|Huettenberg)/i, 'Umlaute ausgeschrieben');
  assert.doesNotMatch(alles, /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u);
});

test('m07 Schauplätze: vier Sommer-Themen mit Kulisse; die eigenen Kachelmaler malen jede Kachel jeder Karte (Plane, Steg, Rasen, Wasser unter Bojen)', () => {
  assert.deepEqual(Object.keys(A.themes), ['m07-strasse', 'm07-stadt', 'm07-garten', 'm07-see']);
  for (const [id, t] of Object.entries(A.themes)) {
    assert.equal(THEMES[id], t);
    assert.ok(datei(A.themeBg[id]), `Kulisse ${id}`);
    for (const k of ['bg', 'f1', 'w1', 'w2', 'w3', 'wl', 'wf', 'h1', 'h2', 'h3', 'hl', 't1', 't2', 't3', 'tr', 'q1', 'q2', 'q3', 'ql', 's1', 's2', 'p1', 'p2']) assert.match(t[k], /^#[0-9a-f]{6}$/i, `${id}: Farbe ${k}`);
    assert.equal(typeof t.paint.floor, 'function'); assert.equal(typeof t.paint.cover, 'function');
  }
  assert.deepEqual(A.missions.map(m => m.theme), ['m07-strasse', 'pcsale', 'm07-stadt', 'm07-garten', 'm07-see', 'm07-see', 'm07-strasse']);
  // Ersatz-Zeichenfläche: zählt Rechtecke je Farbe; hash wie im Spiel zwischen 0 und 1
  for (const m of A.missions.filter(q => A.themes[q.theme])) {
    const t = A.themes[m.theme], L = m.layouts[0], farben = new Map();
    const st = createQuest({ mission: m, setup: { layoutId: L.id, variantId: L.variants[0].id, mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID[m.solo || 'christian'])], rng: () => 0.5, maxUnits: 1 });
    const g = { fillStyle: '', fillRect() { farben.set(g.fillStyle, (farben.get(g.fillStyle) || 0) + 1); } };
    const K = { P: 2, TILE: 32, hash: (x, y, k) => ((x * 73 + y * 151 + k * 31) % 97) / 97, px(G, c, x, y, w = 1, h = 1) { assert.ok(typeof c === 'string' && c && [x, y, w, h].every(Number.isFinite), `${m.id}: px(${c}, ${x}, ${y}, ${w}, ${h})`); farben.set(c, (farben.get(c) || 0) + 1); } };
    for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
      const ch = st.tiles[y * st.w + x];
      if (ch === '~') assert.equal(t.paint.cover(g, t, st, x, y, K), true);
      else if (!'#TW'.includes(ch)) assert.equal(t.paint.floor(g, t, st, x, y, K), true);
    }
    assert.ok(farben.size >= 8, `${m.id}: ${farben.size} Farben`);
    if (t.deck === 'plane' && L.map.some(r => r.includes('='))) assert.ok(farben.has('#2f8fd6'), `${m.id}: die blaue Plane`);
    if (m.theme === 'm07-see') assert.ok(farben.has('#b08250') && farben.has(t.q2), `${m.id}: Steg und Wasser unter den Booten`);
  }
});
