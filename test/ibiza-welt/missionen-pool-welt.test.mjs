// Ibiza-Welt, Missionsgruppe „pool“: Karten und Bilder, Start aus der Welt, Buchung, was danach anders ist, und der Haken mission.eigen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { REG } from '../../js/ibiza/index.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { createQuest, tick, ENEMY_TYPES, objBild } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { testWelt } from './hilfe.mjs';

const IDS = ['iw-liegenkrieg', 'iw-sauna', 'iw-masterclass'], START = { 'iw-liegenkrieg': 'missionen-liegenkrieg', 'iw-sauna': 'missionen-sauna', 'iw-masterclass': 'missionen-masterclass' };
const bild = n => existsSync(new URL(`../../art/${n}.png`, import.meta.url));

test('pool: Missionen vollständig (zwei Varianten, Texte, Bilder), echte Gesichter nur, wo es sie gibt', () => {
  for (const id of IDS) {
    const m = EVENT_BY_ID[id], L = m.layouts[0];
    assert.ok(m.nofight && m.lesen && THEMES[m.theme] && L.variants.length === 2 && m.intro && m.hint && m.texts.success && m.texts.fail, id);
    assert.ok(m.objective.label.length <= 28, `${id}: das Ziel passt bei 375 px in die Leiste`);
    for (const D of Object.values(m.legend)) { assert.ok(bild(D.art), D.art); if (D.fertig) assert.ok(bild(D.fertig), D.fertig); for (const t of [D.needs, D.gives]) if (t) assert.ok(m.things[t], t); }
    for (const t of Object.values(m.things)) assert.ok(bild(t.art), t.art);
    for (const e of L.variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(E.face ? existsSync(new URL(`../../sprites/${E.face}.png`, import.meta.url)) : bild(E.sprite), e.type); }
    // Gag-Objekte, die nichts zum Ziel beitragen, gibt es überall mindestens zwei
    assert.ok(Object.values(m.legend).filter(D => !D.goal && !D.gives && !D.zone && D.n !== 0).length >= 2, `${id}: Fundstücke`);
  }
  assert.equal(ENEMY_TYPES['iw-moshe'].face, 'moshe');
});

test('pool: vom Start aus ist alles zu Fuß erreichbar, Gegner stehen und laufen auf Boden, in beiden Varianten', () => {
  for (const id of IDS) for (const V of EVENT_BY_ID[id].layouts[0].variants) {
    const m = EVENT_BY_ID[id], L = m.layouts[0], rows = L.map.map(r => [...r]);
    for (const [x, y, c] of V.patch || []) rows[y][x] = c;
    const frei = (x, y) => '.DPX~Zki,:=_+'.includes(rows[y]?.[x] ?? '#') && !m.legend[rows[y][x]], seen = new Set([L.gate.join()]), q = [L.gate];
    while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [x + a, y + b].join(); if (!seen.has(k) && frei(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
    rows.forEach((r, y) => r.forEach((c, x) => { if (m.legend[c] && m.legend[c].n !== 0) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => seen.has([x + a, y + b].join())), `${id}/${V.id}: ${c} ${x},${y}`); }));
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${id}/${V.id}: ${e.type} ${p[0]},${p[1]}`);
  }
});

test('pool: Start aus der Welt zur passenden Zeit, sonst mit Begründung; beim ersten Mal 4.000 Sats, danach 400', () => {
  for (const [id, zeit, zu, karte] of [['iw-liegenkrieg', '11:00', '21:00', 'out'], ['iw-sauna', '11:00', '07:10', 'spa'], ['iw-masterclass', '11:00', '21:00', 'kongress']]) {
    const T = testWelt({ sats: 1000 }), S = REG.starts.get(START[id]);
    T.view(karte, S.at[0], S.at[1], 3);
    T.welt.stelle({ zeit: zu, tag: 'mi', wetter: 'schoen' }); T.welt.tun({ mission: S.id });
    assert.deepEqual([T.welt.blatt.ok, T.welt.blatt.text], [false, S.sperre], id);
    T.welt.missionLos(); assert.equal(T.e.missionen.length, 0);
    T.welt.stelle({ zeit, tag: 'mi', wetter: 'schoen' }); T.welt.tun({ mission: S.id });
    assert.deepEqual([T.welt.blatt.ok, T.welt.blatt.sats, T.welt.blatt.neu], [true, 4000, true], id);
    T.welt.missionLos(); assert.equal(T.e.missionen[0].mission, id);
    assert.deepEqual(T.welt.missionEnde(S.id, { result: 'fail' }), { ok: false, erst: false, sats: 0 });
    assert.deepEqual(T.welt.missionEnde(S.id, { result: 'success' }), { ok: true, erst: true, sats: 4000 });
    assert.deepEqual(T.welt.missionEnde(S.id, { result: 'success' }), { ok: true, erst: false, sats: 400 });
    assert.ok(T.e.sats === 5400 && T.welt.stand.buch.some(b => b.text === S.tagebuch), id);
  }
});

test('pool: bei Regen wird nicht um Liegen gekämpft', () => {
  const T = testWelt(); T.view('out', 58, 109, 3); T.welt.stelle({ zeit: '11:00', tag: 'mi', wetter: 'regen' }); T.welt.tun({ mission: 'missionen-liegenkrieg' });
  assert.equal(T.welt.blatt.ok, false);
});

test('pool: danach ist die Welt anders (Handtücher am Pool, Stammplatz, Schild vor der Sauna, Banner) und die Folgen wirken einmal am Tag', () => {
  const T = testWelt({ sats: 1000 }), da = () => T.welt.punkteJetzt?.().map(p => p.id) ?? null;
  T.view('out', 60, 109, 1); T.welt.stelle({ zeit: '11:00', tag: 'mi', wetter: 'schoen' });
  T.welt.punkt('missionen-stammplatz'); assert.notEqual(T.welt.blatt?.art, 'rede', 'vorher gibt es den Stammplatz nicht');
  T.welt.missionEnde('missionen-liegenkrieg', { result: 'success' });
  assert.ok(T.welt.stand.ruf.englaender < 0 && T.welt.stand.tasche['missionen-blumentuch'] === 1);
  const tuch = [...REG.punkte.values()].filter(p => p.id.startsWith('missionen-pool-tuch')); assert.equal(tuch.length, 5);
  if (da()) assert.ok(da().includes('missionen-pool-tuch1'));
  const S = REG.punkte.get('missionen-stammplatz'), erhol = T.welt.stand.werte.erholung;
  T.welt.tun({ rede: S.rede }); assert.match(T.welt.blatt.text, /Reserviert: Familie Rüther/);
  T.welt.waehle(0); assert.ok(T.welt.stand.werte.erholung > erhol, 'hinlegen erholt');
  T.welt.tun({ rede: S.rede }); assert.match(T.welt.blatt.text, /Für heute wart ihr dran/);
  T.welt.missionEnde('missionen-masterclass', { result: 'success' });
  const B = REG.punkte.get('missionen-banner-voll'); T.welt.tun({ rede: B.rede }); T.welt.waehle(0);
  assert.equal(T.welt.stand.tasche['missionen-kugelschreiber'], 2, 'die Warteliste kostet zwölf Sats und bringt einen Stift');
});

test('Haken mission.eigen: schritt läuft je Schritt und darf beenden, sieht blendet aus, wurf übernimmt die Landung; ohne eigen bleibt alles', () => {
  const log = [], karte = ['########', '#PP....#', '#PP....#', '#......#', '########'];
  const bau = eigen => createQuest({ mission: { id: 'iw-t', name: 't', nofight: true, timeMs: 9000, objective: { type: 'do', label: 'x' }, texts: { success: 's', fail: 'f' }, eigen, legend: { a: { art: 'q-box', name: 'a', goal: true } }, things: { w: { throw: { range: 4, r: 5, ms: 1000 } } },
    layouts: [{ id: 'l', gate: [1, 1], map: karte.map((r, i) => (i === 3 ? '#.....a#' : r)), variants: [{ id: 'v', enemies: [{ type: 'security', at: [5, 1], dir: 180, talks: 2000 }] }] }] }, setup: { layoutId: 'l', variantId: 'v', mirror: false, seed: 1 }, team: [makeFighter(RUETHER_BY_ID.micha)], rng: () => 0.5 });
  const lauf = (st, ms, c = []) => { const ev = []; for (let t = 0; t < ms && !st.over; t += 50) ev.push(...tick(st, 50, t ? [] : c)); return ev; };
  const ohne = bau(undefined); lauf(ohne, 4000); assert.ok(ohne.caught > 0, 'ohne eigen sieht die Wache wie immer');
  const blind = bau({ sieht: () => false }); lauf(blind, 4000); assert.equal(blind.caught, 0);
  const st = bau({ sieht: () => false, wurf: (s, p) => { log.push(p.thing); return true; }, schritt: (s, dt, ev, K) => { if (s.time >= 6000) K.end(s, 'success', 'goal', ev); } });
  st.units[0].thing = 'w'; const ev = lauf(st, 3000, [{ type: 'throw', unit: 0, to: { x: 4.5, y: 2.5 } }]);
  assert.deepEqual(log, ['w']); assert.ok(!ev.some(e => e.type === 'noise'), 'die Mission hat die Landung übernommen');
  lauf(st, 5000); assert.deepEqual([st.result, Math.round(st.time)], ['success', 6000]);
  assert.deepEqual([objBild({ art: 'a', fertig: 'b' }, false), objBild({ art: 'a', fertig: 'b' }, true), objBild({ art: 'a' }, true)], ['a', 'b', 'a']);
});
