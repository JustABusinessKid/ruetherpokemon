// Missionsgruppe „essen“: Karten, Bilder, Texte, Startpunkte; der Regie-Haken der Engine
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import '../../js/ibiza/index.js';
import essen from '../../js/ibiza/missionen/essen.js';
import { createQuest, tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { findPath } from '../../js/quest/path.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { spiel } from './missionen-essen-hilfe.mjs';

const BODEN = '.DPX~Zki,:=_+L', art = a => existsSync(new URL(`../../art/${a}.png`, import.meta.url));

test('essen: fünf Missionen, je zwei Varianten, angemeldet, mit Startpunkt, Texten und allen Bildern', () => {
  assert.deepEqual(essen.missions.map(m => m.id), ['iw-buffet', 'iw-hose-karte', 'iw-hose-flur', 'iw-hose-trocken', 'iw-bier']);
  assert.deepEqual(essen.starts.map(s => s.mission), essen.missions.map(m => m.id));
  assert.equal(essen.starts.filter(s => s.id.startsWith('missionen-hose')).reduce((n, s) => n + s.sats, 0), 4000, 'die drei Abschnitte zahlen zusammen 4.000');
  for (const m of essen.missions) {
    assert.equal(EVENT_BY_ID[m.id], m); assert.ok(m.nofight && m.solo && m.finish === 'goal' && m.mirror === false, m.id);
    assert.ok(m.intro && m.hint && m.texts.success && m.texts.fail, `${m.id}: Texte`);
    assert.equal(m.layouts[0].variants.length, 2); assert.ok(m.layouts[0].variants.every(v => v.name && v.desc.length > 60));
    assert.ok(m.bake?.dir, `${m.id}: gebackene Karte`);
    const bilder = [...Object.values(m.legend).map(D => D.art), ...Object.values(m.things || {}).map(D => D.art), m.objective.art, ...m.regie.bilder];
    for (const a of bilder) assert.ok(art(a), `${m.id}: art/${a}.png`);
    for (const e of m.layouts[0].variants.flatMap(v => v.enemies)) { const T = ENEMY_TYPES[e.type]; assert.ok(T, e.type); assert.ok(T.face ? existsSync(new URL(`../../sprites/${T.face}.png`, import.meta.url)) : art(T.sprite), `${e.type}: Bild`); }
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u.test(JSON.stringify([m.intro, m.hint, m.texts, m.lines, m.legend])), `${m.id}: keine Emojis`);
  }
});

test('essen: jedes Objekt, jede Figur und jeder Wegpunkt ist in jeder Variante vom Start aus zu Fuß erreichbar', () => {
  for (const m of essen.missions) for (const V of m.layouts[0].variants) {
    const L = m.layouts[0], rows = L.map.map(r => [...r]);
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const w = rows[0].length, h = rows.length, ok = (x, y) => BODEN.includes(rows[y]?.[x]), weg = (x, y, n) => findPath(w, h, ok, L.gate[0], L.gate[1], x, y, n);
    for (const ch of Object.keys(m.legend)) assert.ok(rows.some(r => r.includes(ch)) || m.legend[ch].zone, `${m.id}/${V.id}: ${ch} fehlt`);
    rows.forEach((r, y) => r.forEach((ch, x) => { if (m.legend[ch]) assert.ok(weg(x, y, 1.5), `${m.id}/${V.id}: ${m.legend[ch].name} ${x},${y}`); }));
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(ok(p[0], p[1]) && weg(p[0], p[1], 0), `${m.id}/${V.id}: ${e.type} ${p[0]},${p[1]}`);
  }
});

test('Regie-Haken der Engine: start, schritt nach den Figuren, eigenes Ziel; Figuren mit regie: true rühren sich nicht von selbst; ohne regie ändert sich nichts', () => {
  const lauf = [], basis = { id: 'x', name: 'x', theme: 'markt', nofight: true, finish: 'goal', objective: { type: 'regie', label: 'x' }, legend: { a: { art: 'q-kiste', name: 'a', ms: 100, quiet: true } }, texts: { success: 's', fail: 'f', weg: 'eigener Grund' },
    layouts: [{ id: 'l', name: 'l', gate: [1, 1], map: ['########', '#PP..a.#', '#PP....#', '########'], variants: [{ id: 'v', name: 'v', desc: '', enemies: [{ type: 'viktor', at: [5, 2], regie: true, freund: true, fest: true, patrol: [[5, 2, 0], [3, 2, 0]] }] }] }] };
  const neu = regie => createQuest({ mission: { ...basis, regie }, setup: { layoutId: 'l', variantId: 'v', mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID.christian)], rng: () => 0.5 });
  const st = neu({ start(s, R) { s.regie = { n: 0 }; s.objective.total = s.objective.min = 2; lauf.push(typeof R.pathTo); }, schritt(s, dt, ev) { for (const e of ev) if (e.type === 'use') s.regie.n++; s.objective.done = s.regie.n * 2; } });
  assert.deepEqual(lauf, ['function']);
  for (let i = 0; i < 40; i++) tick(st, 50, []);
  assert.deepEqual([st.enemies[0].x, st.enemies[0].y, st.enemies[0].state, st.over], [5.5, 2.5, 'regie', false]);
  tick(st, 50, [{ type: 'interact', unit: 0, obj: 0 }]);
  for (let i = 0; i < 60 && !st.over; i++) tick(st, 50, []);
  assert.deepEqual([st.result, st.reason, st.objective.done], ['success', 'goal', 2]);
  const zu = neu({ schritt(s, dt, ev, R) { if (s.time > 200) R.end(s, 'fail', 'weg', ev); } });
  let ende = null; for (let i = 0; i < 10 && !ende; i++) ende = tick(zu, 50, []).find(e => e.type === 'end');
  assert.deepEqual([ende.reason, ende.text], ['weg', 'eigener Grund']);
  const ohne = neu(undefined); for (let i = 0; i < 20; i++) tick(ohne, 50, []); assert.equal(ohne.regie, undefined); assert.equal(ohne.over, false);
});

test('essen: das Zeichnen der Regie hält jede Ebene und jeden Zustand aus (Attrappe ohne Browser)', async () => {
  const { fakeG } = await import('./hilfe.mjs');
  for (const m of essen.missions) for (const v of m.layouts[0].variants) {
    const S = spiel(m.id, v.id, 3), { st } = S, nichts = () => {};
    const V = { g: fakeG(), TILE: 32, img: () => null, loadImg: nichts, face: id => id, faceFrame: nichts, bitmap: nichts, sprite: nichts, objArt: nichts, bar: nichts, shadow: nichts, circle: nichts, pos: e => e, upos: u => u, label: nichts, pixelText: nichts,
      toScreen: (x, y) => ({ x: x / 4 - 200, y: y / 4 }), rt: 100, gt: 100, vw: 375, vh: 640, zoom: 1, auswahl: [0], feld: { x0: 0, y0: 0, x1: 12, y1: 20 } };
    for (let i = 0; i < 12; i++) { S.warte(4000); for (const e of ['boden', 'figuren', 'oben', 'schirm']) assert.doesNotThrow(() => m.regie.male(e, st, V), `${m.id}/${v.id} ${e}`); if (st.over) break; }
    for (const b of st.regie.zeiger || []) assert.ok(b.x >= 0 && b.x <= 375 && b.y >= 0 && b.y <= 640, `${m.id}: Zeiger im Bild`);
    const z = st.regie.zeiger?.[0]; if (z) assert.equal(!!m.regie.tipp(z.x, z.y, st), st.regie.phase !== 'weg', `${m.id}: Zeiger lässt sich antippen, nur auf dem Heimweg in der trockenen Hose zeigt er bloß die Richtung`);
    assert.equal(m.regie.tipp(-99, -99, st), null);
  }
  assert.ok(readFileSync(new URL('../../js/quest/view.js', import.meta.url), 'utf8').includes("regie('schirm')"));
});
