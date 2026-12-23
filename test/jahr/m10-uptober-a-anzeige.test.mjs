// Uptober und Halloween, Agent A: Wer die Missionen nicht kennt und nur tut, was die Anzeige sagt (test/anzeige.mjs), schafft jede Variante.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../../js/jahr/index.js';
import a from '../../js/jahr/m10-uptober/missionen.js';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { TU, TEAM } from './m10-uptober-a-tu.test.mjs';

const M = Object.fromEntries(a.missions.map(m => [m.id, m]));
// Obergrenzen: Sekunden und Festgequatscht je Lauf
const GRENZE = { 'm10-kursalarm': [150, 5], 'm10-seed': [200, 6], 'm10-steuer': [240, 6], 'm10-hodl': [150, 5], 'm10-suesses': [200, 9], 'm10-hexenkueche': [240, 4], 'm10-party': [240, 8] };

for (const id of Object.keys(GRENZE)) {
  test(`${id}: Wer nur der Anzeige folgt, schafft jede Variante, in vernünftiger Zeit und selten festgequatscht`, () => {
    const m = M[id], out = [], [sek, mal] = GRENZE[id];
    assert.ok(m.intro.length <= 220 && m.hint.length <= 190 && m.tipps?.length, `${id}: Briefing kurz (${m.intro.length}/${m.hint.length}), Regeln im Spiel`);
    for (const t of m.tipps) assert.ok(t.sagt.length <= 130, `${id}: ${t.id} ${t.sagt.length}`);
    for (const vi of [0, 1]) for (const seed of [1, 2, 3, 4]) {
      const { st, auftraege } = spieleNachAnzeige(m, { seed, variante: vi, team: TEAM[id], tu: TU[id] });
      out.push(`${Math.round(st.time / 1000)} s (${st.caught}×${st.thrown ? `, ${st.thrown}× zurück` : ''})`);
      for (const x of auftraege) assert.ok(x.length <= 42, `${id}: „${x}“ hat ${x.length} Zeichen`);
      assert.equal(st.result, 'success', `${id} Variante ${vi} Seed ${seed}: ${st.result} ${st.reason} nach ${Math.round(st.time / 1000)} s, ${st.caught}×, bei „${m.regie.auftrag(st)}“: ${auftraege.slice(-8).join(' / ')}`);
      assert.ok(st.time < sek * 1000 && st.caught <= mal, `${id} Variante ${vi} Seed ${seed}: ${Math.round(st.time / 1000)} s, ${st.caught}× festgequatscht`);
    }
    console.log(`  ${id}: ${out.join(' / ')}`);
  });
}

// Große Teams: Der Testspieler spielt mit so vielen Rüthern, wie die Mission erlaubt; wer gerade nichts zu tun hat, darf nicht im Blick stehen bleiben
test('m10-party: zu dritt, zu viert und zu fünft klappt es immer, in denselben Grenzen', () => {
  const id = 'm10-party', [sek, mal] = GRENZE[id], out = [];
  for (const vi of [0, 1]) for (const n of [3, 4, 5]) {
    const l = [];
    for (let seed = 1; seed <= 8; seed++) {
      const { st } = spieleNachAnzeige(M[id], { seed, variante: vi, team: TEAM[id].slice(0, n), tu: TU[id] });
      assert.equal(st.units.length, n);
      assert.ok(st.result === 'success' && st.time < sek * 1000 && st.caught <= mal, `${id} Variante ${vi} zu ${n} Seed ${seed}: ${st.result} ${st.reason}, ${Math.round(st.time / 1000)} s, ${st.caught}× festgequatscht`);
      l.push(`${Math.round(st.time / 1000)}/${st.caught}`);
    }
    out.push(`V${vi} zu ${n}: ${l.join(' ')}`);
  }
  console.log(`  ${id}: ${out.join(' | ')}`);
});

test('m10: Kein Ziel liegt in der oberen rechten Ecke der Karte, dort sitzen die Knöpfe zum Zoomen und für die Karte', () => {
  for (const m of a.missions) for (const V of m.layouts[0].variants) {
    const rows = m.layouts[0].map.map(r => r.split('')); for (const [x, y, ch] of V.patch || []) rows[y][x] = ch;
    rows.forEach((r, y) => r.forEach((ch, x) => { const D = m.legend[ch]; if (D?.goal || D?.gives) assert.ok(x < r.length - 6 || y >= 5, `${m.id}: ${D.name} ${x},${y}`); }));
  }
});

test('Führung: Ein Tipp genau aufs Ziel gilt dem Ziel, auch wenn ein anderer Rüther davorsteht; daneben und mit anderer Auswahl nicht', () => {
  const m = M['m10-party'], { st } = spieleNachAnzeige(m, { max: 1000, team: TEAM['m10-party'] }), z = st.regie.ziel, V = { TILE: 32, auswahl: [st.regie.wer], toScreen: (x, y) => ({ x, y }) };
  const x = (z.x + 0.5) * 32, y = (z.y + 0.5) * 32;
  assert.equal(m.regie.tipp(x, y, st), undefined, 'vor dem ersten Bild wie bisher');
  st.regie.V = V;
  assert.deepEqual(m.regie.tipp(x + 5, y, st), { obj: z.id });
  assert.equal(m.regie.tipp(x + 30, y, st), undefined);
  V.auswahl = [st.regie.wer + 1]; assert.equal(m.regie.tipp(x, y, st), undefined);
  V.auswahl = [0, 1]; assert.equal(m.regie.tipp(x, y, st), undefined);
});
