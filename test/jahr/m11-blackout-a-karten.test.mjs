// Blackout, Agent A: Karten-Prüfung aller Varianten und je Mission und Variante ein Durchlauf mit der echten Engine bis zum Erfolg
// (Bot und Starthilfe: m11-blackout-a-hilfe.test.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tick, ENEMY_TYPES } from '../../js/quest/engine.js';
import { THEMES } from '../../js/quest/draw.js';
import { datei } from './hilfe.mjs';
import { A, EV, Q, WERKE, NEBEN, FINALE, ALLE, besetzung, start, loese, PLAN, T } from './m11-blackout-a-hilfe.test.mjs';

test('Blackout A: 13 Missionen mit Schauplatz, Texten, Bildern, Licht und der Besetzung aus dem Plan', () => {
  assert.deepEqual(A.missions.map(q => q.id), [...WERKE, ...NEBEN, FINALE]);
  assert.deepEqual(Object.keys(EV.missions).sort(), [...WERKE, ...NEBEN, FINALE].sort(), 'jede Mission steht im Event');
  for (const q of A.missions) {
    assert.ok(THEMES[q.theme] && q.theme.startsWith('m11-'), `${q.id}: Schauplatz`);
    assert.ok(q.nofight && q.timeMs === null && q.finish === 'goal' && q.mirror === false && !q.strikes && q.regie, `${q.id}: Grundform`);
    assert.ok(q.intro.length > 80 && q.hint.length > 60 && q.texts.success && q.texts.fail, `${q.id}: Texte`);
    assert.ok(q.light?.move && q.light.r > q.light.low, `${q.id}: dunkel mit Lichtkreis`);
    assert.equal(q.layouts.length, 1);
    assert.ok(q.layouts[0].variants.length >= 2 && q.layouts[0].variants.every(v => v.name && v.desc), `${q.id}: mindestens zwei Varianten mit Beschreibung`);
    for (const D of [...Object.values(q.legend), ...Object.values(q.things || {})]) { assert.ok(datei(`art/${D.art}.png`), `${q.id}: art/${D.art}.png`); if (D.needs) assert.ok(q.things[D.needs], `${q.id}: needs ${D.needs}`); if (D.gives) assert.ok(q.things[D.gives], `${q.id}: gives ${D.gives}`); }
    for (const e of q.layouts[0].variants.flatMap(v => v.enemies)) { const E = ENEMY_TYPES[e.type]; assert.ok(E, e.type); assert.ok(datei(E.face ? `sprites/${E.face}.png` : `art/${E.sprite}.png`), `${e.type}: Bild`); }
    // Spaß-Regeln des Auftrags: eine Ablenkung, zwei Fundstücke mit Spruch, Batterien. Kein Speicherpunkt: Niemand fliegt mehr raus, „Gespeichert“ wäre falsch
    const Lg = Object.values(q.legend);
    assert.equal(Lg.filter(D => D.fuse && !D.goal).length, 1, `${q.id}: eine Ablenkung`);
    assert.equal(Lg.filter(D => D.done === 'Angesehen.' && D.say).length, 2, `${q.id}: zwei Fundstücke`);
    assert.ok(Lg.some(D => D.light) && !Lg.some(D => D.cp), `${q.id}: Batterien`);
    // Rüther, die als Hindernis auf der Karte stehen, spielen nicht mit
    const team = besetzung(q.id), feinde = new Set(q.layouts[0].variants.flatMap(v => v.enemies.map(e => ENEMY_TYPES[e.type].face).filter(Boolean)));
    for (const r of team) assert.ok(!feinde.has(r), `${q.id}: ${r} ist Hindernis und im Team`);
  }
  // Besetzung der Werke (Plan Nummer 8), Größe steigt bis Worringen
  assert.deepEqual(WERKE.map(besetzung), [['christian', 'micha'], ['viktor'], ['hildegard', 'ramona'], ['micha'], ['christian', 'viktor'], ['ramona'], ALLE]);
  assert.deepEqual(NEBEN.map(besetzung), [['viktor'], ['christian'], ['micha'], ['ramona'], ['christian', 'hildegard', 'viktor']]);
  assert.deepEqual([Q['m11-werk-worringen'].units, Q[FINALE].units, besetzung(FINALE).length], [5, 5, 5]);
  for (const id of WERKE) { const q = Q[id]; assert.equal(q.solo || null, EV.missions[id].solo || null, `${id}: solo an Mission und Event gleich`); }
  for (const id of NEBEN) assert.equal(Q[id].solo || null, EV.missions[id].solo || null);
  assert.deepEqual(WERKE.map(id => `${Q[id].layouts[0].map[0].length}x${Q[id].layouts[0].map.length}`), ['46x30', '48x30', '50x32', '50x32', '52x34', '48x32', '64x40']);
});

test('Blackout A: jedes Werk hat drei Regler auf Sollwert, und die Schwierigkeit steigt (Wachen, Hunde, Bewegungsmelder, Kameras, Stefan)', () => {
  const zahl = (id, f) => Math.min(...Q[id].layouts[0].variants.map(v => v.enemies.filter(f).length));
  const hat = (id, ch) => Q[id].layouts[0].map.join('').split('').filter(c => ch.includes(c)).length;
  for (const id of WERKE) {
    const q = Q[id];
    for (const ch of 'abc') { const D = q.legend[ch]; assert.ok(D.goal && D.hold?.over > 0 && D.hold.noise > 0 && D.ms >= 5000, `${id}: Regler ${ch}`); assert.equal(hat(id, ch), 1); }
    assert.equal(q.objective.type, 'do');
    assert.ok(zahl(id, e => e.type === 'm11-wache') >= 2, `${id}: Wachen mit Taschenlampe`);
  }
  assert.equal(THEMES['m11-werk'].cone, '#F2C94C', 'Taschenlampenkegel gelb');
  const reihe = f => WERKE.map(f);
  assert.deepEqual(reihe(id => zahl(id, e => e.type === 'm11-hund')), [0, 0, 2, 0, 2, 2, 3], 'Hunde ab Hohenlimburg');
  assert.deepEqual(reihe(id => hat(id, 'mn')), [0, 0, 0, 2, 2, 3, 4], 'Bewegungsmelder ab Boele');
  assert.deepEqual(reihe(id => hat(id, 'vw')), [1, 0, 0, 5, 0, 2, 3], 'Kameras');
  assert.deepEqual(reihe(id => zahl(id, e => e.type === 'stefan' && e.resets)), [0, 0, 0, 0, 1, 1, 1], 'Stefan dreht ab Eilpe Regler runter');
  assert.deepEqual(reihe(id => Q[id].layouts[0].variants[0].enemies.find(e => e.type === 'stefan')?.resetAfter ?? null), [null, null, null, null, null, 90_000, 60_000], 'erst auf der Runde, dann von selbst, dann schneller');
  assert.deepEqual(reihe(id => Q[id].legend.a.hold.over), [3000, 2800, 2600, 2500, 2500, 2300, 2300], 'das Fenster zum Loslassen wird enger');
  const wachen = reihe(id => zahl(id, () => true));
  assert.ok(wachen[6] > wachen[0] && wachen[6] >= 13, `Worringen hat die meisten: ${wachen}`);
  // Stefan sagt in keiner Mission etwas über Viktors Geruch
  for (const q of A.missions) for (const s of Object.values(q.lines?.stefan || {}).flat()) assert.doesNotMatch(s, /riech|Geruch|stink|dusch|Duft|müffel/i, `${q.id}: ${s}`);
});

test('Blackout A: Karten sind dicht, Türen führen durch, alle Objekte, Böden und Standorte sind vom Start erreichbar, der Start liegt in keinem Kegel', () => {
  for (const q of A.missions) for (const V of q.layouts[0].variants) {
    const L = q.layouts[0], rows = L.map.map(r => r.split('')), h = rows.length, w = rows[0].length, at = (x, y) => rows[y]?.[x], leg = q.legend, wo = `${q.id}/${V.id}`;
    for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    const walk = (x, y) => { const c = at(x, y); return c != null && !'#WT'.includes(c) && !leg[c]; };
    assert.ok(rows.every(r => r.length === w && r[0] === '#' && r[w - 1] === '#') && rows[0].every(c => c === '#') && rows[h - 1].every(c => c === '#'), `${wo}: Rand`);
    const pads = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = at(x, y);
      assert.ok('#.DLPWT~'.includes(c) || leg[c], `${wo}: Zeichen ${c}`);
      if (c === 'P') pads.push([x, y]);
      if (c === 'D' || c === 'L') assert.ok((walk(x, y - 1) && walk(x, y + 1)) || (walk(x - 1, y) && walk(x + 1, y)), `${wo}: Tür ${x},${y}`);
    }
    assert.equal(pads.length, 9, `${wo}: Plattform 3×3`);
    const seen = new Set([pads[0].join()]), todo = [pads[0]];
    while (todo.length) { const [x, y] = todo.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + dx},${y + dy}`; if (!seen.has(k) && walk(x + dx, y + dy)) { seen.add(k); todo.push([x + dx, y + dy]); } } }
    assert.ok(seen.has(L.gate.join()), `${wo}: gate`);
    for (const ch of Object.keys(leg)) assert.ok(rows.some(r => r.includes(ch)), `${wo}: ${ch} fehlt auf der Karte`);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (leg[at(x, y)]) assert.ok([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`)), `${wo}: ${at(x, y)} ${x},${y} unerreichbar`);
      if (walk(x, y)) assert.ok(seen.has(`${x},${y}`), `${wo}: Boden ${x},${y} unerreichbar`);
    }
    for (const e of V.enemies) for (const p of [e.at, ...(e.patrol || [])]) assert.ok(seen.has(`${p[0]},${p[1]}`), `${wo}: ${e.type} ${p[0]},${p[1]}`);
    // Wachen starten an einem zufälligen Punkt ihrer Runde (Seed): 4 s nach dem Start hat mit keinem Seed jemand jemanden gesehen
    for (let seed = 1; seed <= 8; seed++) {
      const st = start(q.id, q.layouts[0].variants.indexOf(V), seed);
      for (let t = 0; t < 4000; t += T) tick(st, T, []);
      assert.equal(st.caught, 0, `${wo} Seed ${seed}: am Start erwischt`);
      assert.ok(st.enemies.every(e => e.suspicion === 0), `${wo} Seed ${seed}: am Start gesehen`);
      assert.ok(st.dark && st.light, `${wo}: dunkel`);
    }
  }
});

test('Blackout A: Besetzte Objekte: wer mit blocker an einem Objekt steht, steht wirklich daneben', () => {
  for (const id of ['m11-werk-haspe', FINALE]) for (const V of Q[id].layouts[0].variants) {
    const L = Q[id].layouts[0], posten = V.enemies.filter(e => e.blocker && !e.patrol);
    const ziele = L.map.flatMap((r, y) => r.split('').map((c, x) => [c, x, y])).filter(([c]) => 'abch'.includes(c) && Q[id].legend[c]);
    for (const [c, x, y] of ziele) if (id !== FINALE || c === 'h') assert.ok(posten.some(e => Math.hypot(e.at[0] - x, e.at[1] - y) <= 1.6), `${id}/${V.id}: am Objekt ${c} steht keiner`);
  }
});

for (const id of [...WERKE, ...NEBEN, FINALE]) {
  test(`${id}: mit jeder Variante zum Erfolg, auch wenn man sich erwischen lässt`, () => {
    const out = [], n = Q[id].layouts[0].variants.length;
    for (const [seed, vi] of [[7, 0], [2, 0], ...Array.from({ length: n - 1 }, (_, k) => [7, k + 1])]) {
      const st = start(id, vi, seed), log = loese(st, PLAN[id]);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s (${st.objective.done}/${st.objective.total})`);
      assert.equal(st.reason, 'goal');
      assert.ok(st.objective.done >= st.objective.min);
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}× erwischt, ${st.thrown}× zurück${log.bang ? `, ${log.bang}× Knall` : ''}${log.reset ? `, ${log.reset}× runtergedreht` : ''})`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}
