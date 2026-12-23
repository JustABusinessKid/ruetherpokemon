// Blackout, Agent A: ein Spieler ohne Vorwissen (test/anzeige.mjs) schafft jede Mission in jeder Variante nur mit dem, was oben steht, der
// Spur und den Knöpfen am Bildschirm. Obergrenzen für Zeit und Erwischtwerden je Mission. Dazu die Spur im Dunkeln (Notausgang in js/quest).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { tick } from '../../js/quest/engine.js';
import { A, Q, WERKE, NEBEN, FINALE, besetzung, start, objs, T } from './m11-blackout-a-hilfe.test.mjs';

const frei = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
// Was der Spieler außer „Ziel antippen“ tut, alles vom Schirm abgelesen: bei „weg vom Regler“ stoppen; steht oben „… öffnen“ und zeigt keine Spur
// hin, das nächste geschlossene Ding im Raum antippen; „Tür aufschließen“ = die Tür antippen
function tu(st) {
  const a = st.mission.regie.auftrag(st), u = st.units.find(q => q.busy?.hold && q.busy.ready);
  if (u) return { type: 'stop', unit: u.i };
  const w = st.units[st.regie.wer ?? 0];
  if (/öffnen$/.test(a) && frei(w)) { const o = st.objs.filter(q => q.kind === 'obj' && st.legend[q.ch].kind === 'search' && !q.open).sort((p, q) => Math.hypot(p.x - w.x, p.y - w.y) - Math.hypot(q.x - w.x, q.y - w.y))[0]; return o && { type: 'interact', unit: w.i, obj: o.id }; }
  if (/^Tür aufschließen/.test(a) && frei(w)) { const d = st.doors.find(q => q.locked); return d && { type: 'door', unit: w.i, door: d.id }; }
  return null;
}
// [höchstens Sekunden, höchstens erwischt]
const GRENZEN = {
  'm11-werk-mitte': [90, 6], 'm11-werk-haspe': [110, 3], 'm11-werk-hohenlimburg': [80, 5], 'm11-werk-boele': [150, 7], 'm11-werk-eilpe': [100, 6],
  'm11-werk-wehringhausen': [90, 6], 'm11-werk-worringen': [90, 7], 'm11-kerzen': [90, 5], 'm11-farm': [70, 3], 'm11-aggregat': [130, 4],
  'm11-mms': [150, 6], 'm11-kommune': [110, 8], 'm11-licht-an': [150, 6],
};
const SEEDS = [1, 2, 3, 4, 5, 6];
for (const id of [...WERKE, ...NEBEN, FINALE]) test(`${id}: nur nach der Anzeige zum Erfolg, jede Variante`, () => {
  const out = [];
  Q[id].layouts[0].variants.forEach((V, variante) => {
    const l = SEEDS.map(seed => {
      const { st, auftraege, ereignisse } = spieleNachAnzeige(Q[id], { seed, variante, team: besetzung(id), tu });
      const wo = `${id}/${V.id} Seed ${seed}`;
      assert.equal(st.result, 'success', `${wo}: ${st.reason} nach ${Math.round(st.time / 1000)} s, ${st.objective.done}/${st.objective.total}, ${st.caught}× erwischt: ${auftraege.slice(-6).join(' | ')}`);
      for (const a of auftraege) assert.ok(a.length <= 42, `${wo}: zu lang für die Zeile: ${a}`);
      assert.equal(st.thrown, 0, `${wo}: niemand fliegt raus`);
      return [Math.round(st.time / 1000), st.caught, ereignisse.reset || 0, ereignisse.bang || 0];
    });
    const [s, c] = [0, 1].map(k => Math.max(...l.map(x => x[k])));
    out.push(`${V.id}: ${l.map(x => x.join('/')).join(' ')}`);
    const [zeit, oft] = GRENZEN[id];
    assert.ok(s <= zeit && c <= oft, `${id}/${V.id}: ${s} s (höchstens ${zeit}), ${c}× erwischt (höchstens ${oft})`);
  });
  console.log(`  ${id} (s/erwischt/zurückgedreht/Knall): ${out.join('  ·  ')}`);
});

test('Texte: kurzes Briefing, jede Regel ein Tipp zum richtigen Zeitpunkt, die Räume tragen Namen', () => {
  for (const q of A.missions) {
    assert.ok(q.intro.length <= 220 && (q.intro.match(/[.!?](\s|$)/g) || []).length <= 3, `${q.id}: höchstens drei kurze Sätze`);
    assert.ok(q.hint.length <= 190 && (q.hint.match(/[.!?](\s|$)/g) || []).length === 1, `${q.id}: ein Satz Aufgabe`);
    assert.ok(q.labels.length >= 2 && q.labels.every(([x, y, n]) => x > 0 && y > 0 && n), `${q.id}: Raumnamen`);
    assert.equal(new Set(q.tipps.map(t => t.id)).size, q.tipps.length, `${q.id}: Tipp doppelt`);
    for (const t of q.tipps) {
      assert.ok(t.sagt.length <= 125, `${q.id}/${t.id}: ${t.sagt.length} Zeichen`);
      for (const ch of [t.wann.nah, t.wann.getan].flatMap(s => (s || '').split('').filter(Boolean))) if (!['kamera', 'melder', 'regler'].includes(t.id)) assert.ok(q.legend[ch], `${q.id}/${t.id}: ${ch}`);
      if (t.wann.gegner) assert.ok(q.layouts[0].variants.some(v => v.enemies.some(e => [].concat(t.wann.gegner).includes(e.type))), `${q.id}/${t.id}: Figur kommt vor`);
    }
  }
});

test('Stefan als Uhr: Oben steht, wann er losgeht; in Worringen wird erst aufgestellt, dann gedreht', () => {
  const st = start('m11-werk-wehringhausen'), uhr = () => Q['m11-werk-wehringhausen'].regie.leiste(st).text;
  assert.equal(uhr(), 'Stefan: noch ruhig');
  Object.assign(objs(st, 'a')[0], { count: 1, done: true, doneAt: 0 });
  st.time = 30_000; assert.equal(uhr(), 'Stefan kommt in 60 s');
  st.time = 91_000; assert.equal(uhr(), 'Stefan ist unterwegs!');
  const { auftraege } = spieleNachAnzeige(Q['m11-werk-worringen'], { team: besetzung('m11-werk-worringen'), tu });
  const erster = r => auftraege.findIndex(a => r.test(a));
  for (const n of ['Ramona', 'Christian', 'Micha', 'Hildegard']) assert.ok(erster(new RegExp(`^${n} losschicken`)) >= 0 && erster(new RegExp(`^${n} losschicken`)) < erster(/^Jetzt drehen/), n);
});

// Notausgang in js/quest/schritte.js, spur.js und view.js, gilt für jede dunkle Mission mit fuehrung
test('Spur im Dunkeln: sie liegt über der Dunkelheit (Ebene „dunkel“), im Hellen wie bisher auf dem Boden, und macht um Kameras und Melder einen Bogen', () => {
  const st = start('m11-werk-mitte'), v = objs(st, 'v')[0];
  tick(st, T, []);
  assert.ok(st.dark && st.regie.ziel && st.regie.kegel.has(v.y * st.w + v.x), 'der Lichtfleck der Kamera zählt wie ein Blickkegel');
  const malt = ebene => { let n = 0; const g = new Proxy({ globalAlpha: 1 }, { get: (o, k) => (k in o ? o[k] : () => { n++; }), set: (o, k, w) => { o[k] = w; return true; } }); st.mission.regie.male(ebene, st, { g, TILE: 32, rt: 0, upos: u => u }); return n; };
  assert.deepEqual([malt('boden') > 0, malt('dunkel') > 0], [false, true]);
  st.dark = false;
  assert.deepEqual([malt('boden') > 0, malt('dunkel') > 0], [true, false]);
});
