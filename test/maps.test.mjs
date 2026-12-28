import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findPath, distField } from '../js/quest/path.js';
import { MISSIONS, buildSetup } from '../js/quest/missions.js';
import { ADVENT_MISSIONS, XMAS_MISSIONS, NEWYEAR_MISSIONS, KRAEMER_MISSIONS, EVENT_BY_ID } from '../js/quest/advent-missions.js';
import { createQuest, tick, tileAt, ENEMY_TYPES } from '../js/quest/engine.js';
import { KRAEMER_MISSIONS } from '../js/quest/kraemer-missions.js';
import { DOORS } from '../js/advent.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';
import { seededRng } from '../js/quests.js';

// v18 §9: jede Mission (alte, Türchen, große), jede Karte, jede Variante, gespiegelt und ungespiegelt.
// Die Event-Listen sind anfangs leer; der Test greift von selbst, sobald Missionen in js/quest/advent/*.js stehen.
const BASE = '#.DLPCSKX~VBWTZki';
const UNIT = new Set('.DLPX~Zki'), FOE = new Set('.DPX~Zk'); // Rüther: L geht auf (Plus 70 Prozent, Schlüssel); Gegner nie über Eis
const OLD_GOAL = { steal: 'C', sabotage: 'S', fetch: 'X', unplug: 'K', valve: 'V', ignite: 'B' };
const N8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

// Eis: Gibt es einen Weg für eine Einheit vom Start zu allen Zielen (need: Listen von Kacheln, je eine davon betreten) und zum Ende,
// wenn jede Platte nur einmal trägt? Tiefensuche über (Kachel, gebrochene Platten, erledigte Ziele); Land zwischen dem Eis ist frei begehbar.
function iceSolvable(g, start, need, end) {
  const key = (x, y) => y * g.w + x, pass = (x, y, broken) => UNIT.has(g.at(x, y)) && !broken.has(key(x, y));
  const seen = new Set();
  let budget = 300_000;
  const go = (x, y, broken, done) => {
    // alles Land, das von hier ohne Eis erreichbar ist, gilt als besucht; von dort aus jede angrenzende heile Platte probieren
    const land = new Set(), todo = [[x, y]], ice = new Map();
    const onIce = g.at(x, y) === 'i';
    if (onIce) land.add(key(x, y));
    while (todo.length) {
      const [cx, cy] = todo.pop(), k = key(cx, cy);
      if (!onIce) { if (land.has(k)) continue; land.add(k); }
      for (const [dx, dy] of N8) {
        const nx = cx + dx, ny = cy + dy;
        if (!pass(nx, ny, broken) || (dx && dy && (!pass(cx + dx, cy, broken) || !pass(cx, cy + dy, broken)))) continue;
        if (g.at(nx, ny) === 'i') ice.set(key(nx, ny), [nx, ny]);
        else if (!onIce && !land.has(key(nx, ny))) todo.push([nx, ny]);
        else if (onIce) ice.set(key(nx, ny), [nx, ny]); // von der Platte herunter: weiter als eigener Schritt
      }
    }
    let d2 = done;
    need.forEach((cells, i) => { if (!(d2 >> i & 1) && cells.some(c => land.has(key(c[0], c[1])))) d2 |= 1 << i; });
    if (d2 === (1 << need.length) - 1 && (!end || end.some(c => land.has(key(c[0], c[1]))))) return true;
    const sig = `${[...land].sort((a, b) => a - b)[0]}|${onIce ? key(x, y) : 'L'}|${[...broken].sort((a, b) => a - b).join(',')}|${d2}`;
    if (seen.has(sig) || --budget < 0) return false;
    seen.add(sig);
    for (const [nx, ny] of ice.values()) {
      const b2 = new Set(broken);
      if (onIce) b2.add(key(x, y)); // die Platte unter mir bricht beim Verlassen
      if (go(nx, ny, b2, d2)) return true;
    }
    return false;
  };
  const ok = go(start[0], start[1], new Set(), 0);
  assert.ok(budget >= 0, 'Eis-Karte zu verwinkelt für die Suche: weniger Platten oder mehr Land dazwischen');
  return ok;
}

// Eine Lage prüfen: m = Mission, built = buildSetup(…)
function checkSetup(m, layout, variant, mirror, tag) {
  const M = { ...m, ...layout.over, ...variant.over }, legend = { ...M.legend, ...layout.legend }, things = M.things || {};
  const b = buildSetup(m, { layoutId: layout.id, variantId: variant.id, mirror, seed: 7 });
  const rows = b.map, h = rows.length, w = rows[0].length;
  const g = { w, h, at: (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? '#' : legend[rows[y][x]] ? 'O' : rows[y][x]) };
  // Form und Zeichen
  for (const k of Object.keys(legend)) assert.ok(k.length === 1 && !BASE.includes(k), `${tag}: Legenden-Zeichen „${k}“ ist vergeben oder kein einzelnes Zeichen`);
  rows.forEach((r, y) => {
    assert.equal(r.length, w, `${tag}: Zeile ${y} hat ${r.length} statt ${w} Zeichen`);
    for (let x = 0; x < w; x++) assert.ok(BASE.includes(r[x]) || legend[r[x]], `${tag}: unbekanntes Zeichen „${r[x]}“ bei ${x},${y}`);
  });
  const cells = f => { const out = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (f(rows[y][x], x, y)) out.push([x, y]); return out; };
  const pads = cells(c => c === 'P'), zone = cells(c => c === 'Z');
  assert.ok(pads.length >= 1, `${tag}: keine Plattform P`);
  const unit = (x, y) => UNIT.has(g.at(x, y)), foe = (x, y) => FOE.has(g.at(x, y));
  const from = distField(w, h, unit, pads.map(([x, y]) => ({ x, y })));
  const reach = ([x, y]) => from[y * w + x] < Infinity;
  const beside = ([x, y]) => N8.map(([dx, dy]) => [x + dx, y + dy]).filter(c => unit(c[0], c[1]));
  // Ausgang
  assert.ok(unit(b.gate[0], b.gate[1]) && reach(b.gate), `${tag}: gate ${b.gate} nicht begehbar oder nicht erreichbar`);
  // Ziele: alte Zeichen und alle Objekte der Legende von nebenan erreichbar, Zielbereich betretbar
  const type = M.objective.type, need = [];
  for (const c of cells(ch => 'CSKVB'.includes(ch) || !!legend[ch])) {
    const near = beside(c).filter(reach);
    assert.ok(near.length, `${tag}: Objekt „${rows[c[1]][c[0]]}“ bei ${c} ist nicht erreichbar`);
    const D = legend[rows[c[1]][c[0]]];
    if (D ? D.goal || D.gives : rows[c[1]][c[0]] === OLD_GOAL[type]) need.push(near);
  }
  for (const c of cells(ch => ch === 'X')) { assert.ok(reach(c), `${tag}: X bei ${c} nicht erreichbar`); need.push([c]); }
  for (const c of zone) assert.ok(reach(c), `${tag}: Zielbereich bei ${c} nicht erreichbar`);
  if (OLD_GOAL[type]) assert.ok(cells(ch => ch === OLD_GOAL[type]).length, `${tag}: Ziel ${type} ohne ${OLD_GOAL[type]}`);
  // Ziel passt zur Karte
  const gives = new Set(Object.values(legend).map(D => D.gives).filter(Boolean));
  const named = n => assert.ok(things[n], `${tag}: Sache „${n}“ fehlt in things`);
  for (const [k, D] of Object.entries(legend)) {
    if (D.needs) { assert.ok(gives.has(D.needs), `${tag}: „${k}“ braucht ${D.needs}, aber nichts gibt es her`); named(D.needs); }
    if (D.gives) named(D.gives);
    if (D.kind === 'search') assert.ok(cells(ch => ch === k).length >= (D.hits ?? 1) + (D.traps || 0), `${tag}: Suchgruppe „${k}“ hat weniger Objekte als hits + traps`);
    if (D.oven) assert.ok(M.oven, `${tag}: Ofen-Objekt ohne mission.oven`);
  }
  if (M.key) { assert.ok(gives.has(M.key), `${tag}: Schlüssel ${M.key} gibt es nirgends`); named(M.key); }
  if (type === 'do') assert.ok(Object.entries(legend).some(([k, D]) => D.goal && cells(ch => ch === k).length), `${tag}: Ziel do ohne Objekt mit goal`);
  if (type === 'bring') { assert.ok(gives.has(M.objective.thing), `${tag}: bring ${M.objective.thing} ohne Quelle`); named(M.objective.thing); }
  if (type === 'reach' || type === 'laps' || type === 'flee') assert.ok(zone.length, `${tag}: Ziel ${type} ohne Zielbereich Z`);
  if (type === 'laps' && M.objective.takt) assert.ok(M.takt, `${tag}: laps mit takt, aber ohne mission.takt`);
  if (cells(ch => ch === 'k').length) assert.ok(M.wake && variant.enemies.some(e => e.sleeps), `${tag}: Dielen k ohne wake oder ohne Schlafenden`);
  // Gegner
  let fleer = 0;
  b.enemies.forEach((e, i) => {
    const T = ENEMY_TYPES[e.type], who = `${tag}: Gegner ${i} (${e.type})`;
    assert.ok(T, `${who}: unbekannter Typ`);
    const walk = T.flying ? () => true : foe;
    assert.ok(walk(e.at[0], e.at[1]), `${who} steht bei ${e.at} nicht auf begehbarem Boden`);
    let pos = e.at;
    for (const wp of [...(e.patrol || []), ...(e.patrol?.length > 1 ? [e.patrol[0]] : [])]) {
      assert.ok(walk(wp[0], wp[1]), `${who}: Wegpunkt ${wp.slice(0, 2)} nicht begehbar`);
      if (!T.flying) assert.ok(findPath(w, h, foe, pos[0], pos[1], wp[0], wp[1]), `${who}: kein Weg von ${pos} nach ${wp.slice(0, 2)}`);
      pos = wp;
    }
    const runner = e.runner ?? T.opt?.runner;
    if (runner) {
      assert.ok(e.to, `${who}: Wettläufer ohne to`);
      assert.ok(foe(e.to[0], e.to[1]) && findPath(w, h, foe, e.at[0], e.at[1], e.to[0], e.to[1]), `${who}: Ziel ${e.to} nicht erreichbar`);
    }
    if (e.flee) {
      fleer++;
      assert.ok(zone.some(z => findPath(w, h, foe, e.at[0], e.at[1], z[0], z[1])), `${who}: kommt nicht in den Zielbereich`);
      assert.ok(g.at(e.at[0], e.at[1]) !== 'Z', `${who}: startet im Zielbereich`);
    }
    if (e.resets) assert.ok(Object.values(legend).some(D => D.goal && D.kind !== 'search'), `${who}: Zurücksetzer ohne zurücksetzbares Ziel`);
    if (e.takt === true) assert.ok(M.takt, `${who}: takt: true ohne mission.takt`);
  });
  if (type === 'flee') assert.equal(fleer, 1, `${tag}: Ziel flee braucht genau einen Gegner mit flee`);
  // Eis: lösbar für eine Einheit, jede Platte trägt nur einmal
  if (cells(ch => ch === 'i').length) {
    const end = type === 'reach' ? null : M.finish === 'goal' ? null : pads;
    assert.ok(iceSolvable(g, pads[0], type === 'reach' ? [zone] : need, end), `${tag}: Eis-Karte nicht lösbar`);
  }
  return { M, w, h };
}

// Lässt sich die Lage starten und rechnen? Dazu: Der Fliehende läuft 60 s lang nicht von selbst ins Ziel.
function smoke(m, layout, variant, mirror, tag) {
  const ids = m.solo ? [m.solo] : ['christian', 'micha'];
  const st = createQuest({ mission: m, setup: { layoutId: layout.id, variantId: variant.id, mirror, seed: 7 }, team: ids.map(id => makeFighter(RUETHER_BY_ID[id])), rng: seededRng(7) });
  const v = st.enemies.find(e => e.opt.flee);
  for (let t = 0; t < (v ? 60_000 : 5000) && !st.over; t += 50) {
    tick(st, 50);
    if (v) assert.ok(tileAt(st, v.x, v.y) !== 'Z', `${tag}: der Fliehende läuft von selbst ins Ziel`);
  }
  return st;
}

function checkMission(m, { event = false } = {}) {
  assert.ok(m.id && m.name && m.objective?.type && m.objective.label && m.texts?.success != null && m.texts.fail != null, `${m.id}: Pflichtfelder fehlen`);
  assert.ok(m.layouts?.length, `${m.id}: keine layouts`);
  for (const layout of m.layouts) {
    assert.ok(layout.id && layout.gate && layout.variants?.length, `${m.id}/${layout.id}: layout unvollständig`);
    for (const variant of layout.variants) for (const mirror of m.mirror === false ? [false] : [false, true]) {
      const tag = `${m.id}/${layout.id}/${variant.id}${mirror ? '/gespiegelt' : ''}`;
      checkSetup(m, layout, variant, mirror, tag);
      if (event) smoke(m, layout, variant, mirror, tag);
    }
  }
}

for (const m of MISSIONS) test(`Karten: ${m.id}`, () => checkMission(m));

test('Karten: Türchen (eine Karte, eine Variante, ungespiegelt, klein, id aus DOORS)', () => {
  const doors = Object.fromEntries(DOORS.map(d => [d.id, d]));
  assert.equal(new Set(ADVENT_MISSIONS.map(m => m.id)).size, ADVENT_MISSIONS.length, 'doppelte id');
  for (const m of ADVENT_MISSIONS) {
    const d = doors[m.id];
    assert.ok(d, `${m.id}: keine Tür in DOORS`);
    assert.equal(m.theme, d.theme, `${m.id}: Schauplatz`);
    assert.equal(m.solo || null, d.solo ? d.ruether : null, `${m.id}: solo`);
    assert.equal(m.nofight, true, `${m.id}: nofight`);
    assert.equal(m.mirror, false, `${m.id}: mirror: false`);
    assert.ok(m.intro && m.hint, `${m.id}: intro und hint`);
    assert.ok(m.layouts.length === 1 && m.layouts[0].variants.length === 1, `${m.id}: genau eine Karte und eine Variante`);
    const map = m.layouts[0].map;
    assert.ok(map[0].length <= 24 && map.length <= 16, `${m.id}: höchstens 24×16`);
    checkMission(m, { event: true });
  }
});

test('Karten: große Weihnachtsmissionen (2 Karten mit je 2–3 Varianten)', () => {
  for (const m of XMAS_MISSIONS) {
    assert.ok(['heiligabend', 'stillenacht'].includes(m.id), `${m.id}: unbekannte id`);
    assert.equal(m.nofight, true, `${m.id}: nofight`);
    assert.equal(m.layouts.length, 2, `${m.id}: 2 Karten`);
    for (const l of m.layouts) assert.ok(l.variants.length >= 2 && l.variants.length <= 3, `${m.id}/${l.id}: 2–3 Varianten`);
    checkMission(m, { event: true });
  }
  assert.equal(Object.keys(EVENT_BY_ID).length, ADVENT_MISSIONS.length + XMAS_MISSIONS.length + NEWYEAR_MISSIONS.length + KRAEMER_MISSIONS.length); // + die Krämer-Missionen (test/kraemer-missions.test.mjs)
});

test('Karten: Silvester- und Neujahrsmissionen (v19, 2 Karten mit je 2–3 Varianten)', () => {
  assert.deepEqual(NEWYEAR_MISSIONS.map(m => m.id).sort(), ['kieser-neujahr', 'moon']);
  for (const m of NEWYEAR_MISSIONS) {
    assert.equal(m.nofight, true, `${m.id}: nofight`);
    assert.equal(m.layouts.length, 2, `${m.id}: 2 Karten`);
    for (const l of m.layouts) assert.ok(l.variants.length >= 2 && l.variants.length <= 3, `${m.id}/${l.id}: 2–3 Varianten`);
    checkMission(m, { event: true });
  }
});

// Das Beispiel aus der Autoren-Anleitung (docs/superpowers/specs/2026-12-10-v18-missions-authoring.md §10) muss selbst bestehen
const EXAMPLE = {
  id: 'komm-her', name: 'Junge, komm mal her!', place: 'Weihnachtsmarkt Worringen', theme: 'markt',
  timeMs: 180_000, nofight: true, mirror: false, exitLabel: 'Prost!',
  objective: { type: 'bring', thing: 'gluehwein', label: 'Glühwein holen', art: 'q-gluehwein' },
  intro: 'Der Glühweinstand ist am anderen Ende vom Markt. Dazwischen steht Hildegard am Plätzchenstand.',
  hint: 'Wen Hildegard sieht, der steht fest und trägt danach eine Plätzchentüte. Die macht langsam.',
  texts: { success: 'Heiß, süß und mit Schuss. Der Advent kann kommen.', fail: 'Der Glühwein bleibt am Stand.', time: 'Der Stand hat zu. Feierabend!' },
  legend: { g: { art: 'q-gluehwein', name: 'Glühweinstand', ms: 2500, gives: 'gluehwein', say: 'Einen mit Schuss, bitte.' } },
  things: { gluehwein: { art: 'q-gluehwein', label: 'Glühwein', slow: 0.8 } },
  layouts: [{
    id: 'gasse', name: 'Budengasse', gate: [3, 2],
    map: [
      '##################',
      '#PP......T.....g.#',
      '#PP..~.........~.#',
      '#....~...##......#',
      '#........##..~...#',
      '#..##........~...#',
      '#..##....~.......#',
      '#........~...##..#',
      '#.~..........##..#',
      '#.~....T.........#',
      '#................#',
      '##################',
    ],
    variants: [{
      id: 'abend', name: 'Früher Abend', desc: 'Hildegard hat den Plätzchenstand fest im Griff.',
      enemies: [
        { type: 'hildegard', at: [11, 5], dir: 180, look: [180, 270, 0], talks: 6000, tag: { id: 'tuete', slow: 0.7, label: 'Plätzchentüte' } },
        { type: 'trinker', at: [4, 9], dir: 0, patrol: [[4, 9, 800], [14, 9, 800]] },
      ],
    }],
  }],
};

test('Karten: das Beispiel der Anleitung besteht und ist spielbar (Glühwein holen, festgequatscht werden, abliefern)', () => {
  checkMission(EXAMPLE, { event: true });
  const st = createQuest({ mission: EXAMPLE, team: [makeFighter(RUETHER_BY_ID.micha)], rng: seededRng(2) });
  assert.equal(st.mirror, false);
  const ev = [], go = (cmds, ms) => { for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t ? [] : cmds)); };
  const stand = st.objs[0];
  go([{ type: 'interact', unit: 0, obj: stand.id }], 20_000);
  assert.equal(st.units[0].thing, 'gluehwein');
  go([{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }], 40_000);
  go([{ type: 'move', unit: 0, to: { x: 1.5, y: 1.5 } }], 20_000); // falls Hildegard dazwischenkam
  assert.equal(st.objective.done, 1);
  go([{ type: 'extract' }], 100);
  assert.equal(st.result, 'success');
});

// Die Prüfung selbst prüfen: kaputte Karten fallen auf
test('Karten-Prüfung: findet ungleiche Zeilen, unbekannte Zeichen, unerreichbare Ziele, Gegner in der Wand, unlösbares Eis', () => {
  const base = (map, extra = {}, enemies = []) => ({
    id: 'x', name: 'X', theme: 'markt', timeMs: null, nofight: true, mirror: false, objective: { type: 'do', label: 'x' }, texts: { success: '', fail: '' },
    legend: { s: { art: 'q-sign', goal: true } }, ...extra, layouts: [{ id: 'a', name: 'A', gate: [1, 1], map, variants: [{ id: 'v', name: 'V', desc: '', enemies }] }],
  });
  const ok = ['#######', '#P...s#', '#.....#', '#######'];
  checkMission(base(ok));
  assert.throws(() => checkMission(base(['#######', '#P...s#', '#....#', '#######'])), /Zeile 2/);
  assert.throws(() => checkMission(base(['#######', '#P.?.s#', '#.....#', '#######'])), /unbekanntes Zeichen/);
  assert.throws(() => checkMission(base(['#######', '#P.#.s#', '#..#..#', '#######'])), /nicht erreichbar/);
  assert.throws(() => checkMission(base(ok, {}, [{ type: 'pinguin', at: [0, 0] }])), /nicht auf begehbarem Boden/);
  assert.throws(() => checkMission(base(ok, {}, [{ type: 'pinguin', at: [2, 2], patrol: [[2, 2], [6, 2]] }])), /Wegpunkt/);
  assert.throws(() => checkMission(base(ok, {}, [{ type: 'yeti', at: [2, 2] }])), /unbekannter Typ/);
  assert.throws(() => checkMission(base(ok, { legend: { s: { art: 'q-tv', goal: true, needs: 'kabel' } } })), /nichts gibt es her/);
  assert.throws(() => checkMission(base(ok, { legend: { P: { goal: true } } })), /vergeben/);
  // Eis: eine Brücke hin reicht, wenn die Mission am Ziel endet; hin und zurück braucht zwei
  const ice = ['#########', '#P.iii.Z#', '#WWWWWWW#', '#########'];
  const reachGoal = { objective: { type: 'reach', label: 'x' }, finish: 'goal' };
  checkMission(base(ice, reachGoal));
  const back = ['#########', '#P.iii.s#', '#WWWWWW.#', '#########'];
  assert.throws(() => checkMission(base(back)), /Eis-Karte nicht lösbar/);
  checkMission(base(['#########', '#P.iii.s#', '#..iii..#', '#########']));
  // Gegner stehen nie auf Eis
  assert.throws(() => checkMission(base(ice, reachGoal, [{ type: 'bernd', at: [4, 1] }])), /nicht auf begehbarem Boden/);
});
