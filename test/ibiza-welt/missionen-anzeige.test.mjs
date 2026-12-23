// Jede Mission der Ibiza-Welt, jede Variante, gespielt von jemandem, der nichts weiß und nur tut, was oben steht und wohin die Spur zeigt (test/anzeige.mjs).
// Grenzen je Mission: höchstens so lange (Sekunden) und so oft erwischt. Was außer „Ziel antippen“ nötig ist, steht in missionen-anzeige-tu.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { spieleNachAnzeige } from '../anzeige.mjs';
import { TU, mitAllen } from './missionen-anzeige-tu.mjs';

const GRENZEN = { // id: [Sekunden, erwischt]
  'iw-buffet': [330, 11], 'iw-hose-karte': [90, 3], 'iw-hose-flur': [130, 3], 'iw-hose-trocken': [150, 2], 'iw-bier': [230, 0],
  'iw-liegenkrieg': [240, 14], 'iw-sauna': [170, 9], 'iw-masterclass': [200, 10], 'iw-strandverkauf': [360, 12], 'iw-credits': [330, 10],
  'iw-landunter': [270, 13], 'iw-abreise-1': [120, 5], 'iw-abreise-2': [130, 8], 'iw-abreise-3': [110, 6], 'iw-abreise-4': [150, 7],
  'iw-rafting': [260, 9],
};
const ALLE = { 'iw-landunter': [560, 20], 'iw-abreise-1': [420, 9], 'iw-abreise-2': [280, 11], 'iw-abreise-3': [200, 9], 'iw-abreise-4': [270, 10] }; // dieselben Missionen von jemandem, der immer alle zusammen losschickt
for (const [id, [sek, mal], alle] of [...Object.entries(GRENZEN), ...Object.entries(ALLE).map(e => [...e, true])]) {
  const m = EVENT_BY_ID[id];
  m.layouts[0].variants.forEach((v, variante) => test(`${id}, ${v.id}${alle ? ', alle zusammen' : ''}: zu schaffen, ohne etwas zu wissen`, () => {
    const out = [];
    for (const seed of [1, 2, 3]) {
      const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team: m.besetzung, tu: alle ? mitAllen(TU[id]?.()) : TU[id]?.(), max: 900_000 });
      assert.equal(st.result, 'success', `Seed ${seed}: ${st.reason} nach ${Math.round(st.time / 1000)} s, zuletzt „${auftraege.at(-1)}“`);
      assert.ok(st.time <= sek * 1000, `Seed ${seed}: ${Math.round(st.time / 1000)} s`); assert.ok(st.caught <= mal, `Seed ${seed}: ${st.caught}-mal erwischt`);
      for (const a of auftraege) assert.ok(a && a.length <= 42, `„${a}“ ist ${a?.length} Zeichen lang`);
      assert.ok(auftraege.length > 1, 'die Ansage wechselt'); out.push(`${Math.round(st.time / 1000)} s/${st.caught}`);
    }
    console.log(`  ${id} ${v.id}${alle ? ' (alle)' : ''}: ${out.join(', ')}`);
  }));
}
test('iw-landunter allein: „zu zweit“ heißt nie mehr Leute, als da sind', () => {
  for (const variante of [0, 1]) assert.equal(spieleNachAnzeige(EVENT_BY_ID['iw-landunter'], { variante, team: ['ramona'] }).st.result, 'success');
});
