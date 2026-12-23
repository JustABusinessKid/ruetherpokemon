// Lichterkrieg, Agent A: Wer die sieben Missionen nicht kennt und nur tut, was die Anzeige sagt (test/anzeige.mjs), schafft jede Variante.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { Q, setze, objs, lauf, start, allein } from './m12-lichterkrieg-a-hilfe.test.mjs';
import { TU, TEAM } from './m12-lichterkrieg-a-tu.test.mjs';

// Obergrenzen: Sekunden und Festgequatscht je Lauf
const GRENZE = { 'm12-stromkasten': [150, 6], 'm12-plaetzchen': [170, 4], 'm12-gluehwein': [130, 6], 'm12-geschenkeberg': [220, 8], 'm12-rentier': [110, 4], 'm12-tuev': [180, 6], 'm12-heiligabend': [240, 6] };

for (const id of Object.keys(GRENZE)) {
  test(`${id}: Wer nur der Anzeige folgt, schafft jede Variante, in vernünftiger Zeit und selten festgequatscht`, () => {
    const m = Q[id], out = [], [sek, mal] = GRENZE[id];
    assert.ok(m.intro.length <= 220 && m.hint.length <= 190 && m.tipps?.length, `${id}: Briefing kurz (${m.intro.length}/${m.hint.length}), Regeln im Spiel`);
    for (const t of m.tipps) assert.ok(t.sagt.length <= 130, `${id}: ${t.id} ${t.sagt.length}`);
    for (const vi of [0, 1]) for (const seed of [1, 2, 3, 4]) {
      const { st, auftraege } = spieleNachAnzeige(m, { seed, variante: vi, team: TEAM[id], tu: TU[id] });
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}×)`);
      for (const x of auftraege) assert.ok(x.length <= 42, `${id}: „${x}“ hat ${x.length} Zeichen`);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s, ${st.caught}×, bei „${m.regie.auftrag(st)}“: ${auftraege.slice(-8).join(' / ')}`);
      assert.ok(st.time < sek * 1000 && st.caught <= mal, `${id} Variante ${vi} Seed ${seed}: ${Math.round(st.time / 1000)} s, ${st.caught}× festgequatscht`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// Große Teams: Der Testspieler spielt mit so vielen Rüthern, wie die Mission erlaubt; wer gerade nichts zu tun hat, darf nicht im Blick stehen bleiben
test('m12-heiligabend: zu dritt, zu viert und zu fünft klappt es immer, in denselben Grenzen', () => {
  const id = 'm12-heiligabend', [sek, mal] = GRENZE[id], out = [];
  for (const vi of [0, 1]) for (const n of [3, 4, 5]) {
    const l = [];
    for (let seed = 1; seed <= 8; seed++) {
      const { st } = spieleNachAnzeige(Q[id], { seed, variante: vi, team: TEAM[id].slice(0, n), tu: TU[id] });
      assert.equal(st.units.length, n);
      assert.ok(st.result === 'success' && st.time < sek * 1000 && st.caught <= mal, `${id} Variante ${vi} zu ${n} Seed ${seed}: ${st.result} ${st.reason}, ${Math.round(st.time / 1000)} s, ${st.caught}× festgequatscht`);
      l.push(`${Math.round(st.time / 1000)}/${st.caught}`);
    }
    out.push(`V${vi} zu ${n}: ${l.join(' ')}`);
  }
  console.log(`  ${id}: ${out.join(' | ')}`);
});

test('Lichterkrieg A: Kein Ziel liegt in der oberen rechten Ecke der Karte, dort sitzen die Knöpfe zum Zoomen und für die Karte', () => {
  for (const id of Object.keys(GRENZE)) for (const V of Q[id].layouts[0].variants) {
    const rows = Q[id].layouts[0].map.map(r => r.split('')); for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    rows.forEach((r, y) => r.forEach((ch, x) => { const D = Q[id].legend[ch]; if (D?.goal || D?.gives) assert.ok(x < r.length - 6 || y >= 5, `${id}: ${D.name} ${x},${y}`); }));
  }
});

test('Stehenbleiben: Oben steht erst „Stehen bleiben“, dann „Jetzt weg!“; wer zu lange bleibt, behält Nadel und Becher', () => {
  for (const [id, ch, x, y, sache] of [['m12-rentier', 'r', 37, 19, 'nadel'], ['m12-gluehwein', 'a', 11, 10, 'gluehwein']]) {
    const st = allein(start(id)), u = st.units[0], o = objs(st, ch)[0], oben = () => Q[id].regie.auftrag(st);
    setze(st, u, x, y); u.thing = sache;
    lauf(st, 1000, [{ type: 'interact', unit: 0, obj: o.id }]); assert.match(oben(), /^Stehen bleiben/);
    lauf(st, o.ch === 'r' ? 3000 : 3000); assert.match(oben(), /^Jetzt weg!/);
    lauf(st, 7000); assert.deepEqual([o.count, u.thing], [0, sache]);
  }
});
