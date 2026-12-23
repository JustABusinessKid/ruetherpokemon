// Hagener Summer Splash, Agent A: jede Mission in jeder Variante von einem Spieler ohne Vorwissen (test/anzeige.mjs). Er tippt nur auf das, was
// die Anzeige gerade nennt. Obergrenzen für Zeit und Erwischtwerden; dazu Briefing und Schritte kurz genug für ein Handy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const M = Object.fromEntries(monat('m07-splash').a.missions.map(m => [m.id, m]));
// [Mission, Teams, höchstens Sekunden, höchstens erwischt, tu]
const PLAN = [
  ['m07-rutsche', [['hildegard', 'micha']], 200, 10],
  ['m07-sale', [undefined], 180, 6],
  ['m07-nass', [undefined], 180, 6],
  ['m07-bierdusche', [undefined], 240, 7, st => (/weggehen/.test(st.mission.regie.auftrag(st)) ? { type: 'move', unit: 0, to: { x: 30.5, y: 18.5 } } : null)],
  ['m07-aqua', [['christian'], ['christian', 'micha', 'ramona']], 160, 8],
  ['m07-tretboot', [['christian'], ['viktor']], 105, 7],
  ['m07-splash', [['christian'], ['micha', 'ramona'], ['christian', 'micha', 'ramona', 'viktor']], 141, 10],
];
for (const [id, teams, sek, max, tu] of PLAN) test(`${id}: Wer nur der Anzeige folgt, schafft jede Variante`, () => {
  const m = M[id], out = [];
  assert.ok(m.intro.length <= 220 && m.intro.split(/[.!?]“? /).length <= 4, `Geschichte ${m.intro.length} Zeichen`);
  assert.ok(m.hint.length <= 190 && m.tipps.length, `Hinweis ${m.hint.length} Zeichen`);
  for (const team of teams) for (let variante = 0; variante < m.layouts[0].variants.length; variante++) for (const seed of [1, 2, 3, 4]) {
    const { st, auftraege } = spieleNachAnzeige(m, { seed, variante, team, tu }), wo = `${id}/${variante}/${seed}/${st.units.length}`;
    out.push(`${Math.round(st.time / 1000)} s (${st.caught}×)`);
    assert.equal(st.result, 'success', `${wo}: ${st.result} ${st.reason} nach ${out.at(-1)} bei „${auftraege.at(-1)}“`);
    assert.ok(st.time <= sek * 1000 && st.caught <= max && !st.thrown, `${wo}: ${out.at(-1)}, ${st.thrown}× zurück`);
    for (const a of auftraege) assert.ok(a.length <= 42, `${wo}: „${a}“ passt nicht`);
  }
  console.log(`  ${id}: ${out.join(' / ')}`);
});
