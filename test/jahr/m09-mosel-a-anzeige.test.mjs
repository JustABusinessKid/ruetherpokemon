// Weinlese an der Mosel, Agent A: jede Mission in jeder Variante von einem Spieler ohne Vorwissen (test/anzeige.mjs). Er tippt nur auf das, was
// die Anzeige gerade nennt. Obergrenzen für Zeit und Erwischtwerden; dazu Briefing und Schritte kurz genug für ein Handy.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monat } from '../../js/jahr/index.js';
import { spieleNachAnzeige } from '../anzeige.mjs';

const M = Object.fromEntries(monat('m09-mosel').a.missions.map(m => [m.id, m]));
// [Mission, Teams, höchstens Sekunden, höchstens erwischt, tu]
const tor = (st, z) => (z?.tor != null ? { type: 'door', unit: 0, door: z.tor } : null); // eine Tür antippen
const warten = st => (/[Ww]arten/.test(st.mission.regie.auftrag(st)) ? { type: 'stop', unit: st.regie.wer } : null); // steht oben „warten“, bleibt er stehen
const PLAN = [
  ['m09-wohnwagen', [undefined], 150, 8],
  ['m09-duschpflicht', [undefined], 160, 8, tor],
  ['m09-fruehsport', [['viktor'], ['christian', 'micha'], undefined], 110, 6, warten],
  ['m09-kiosk', [undefined], 140, 8],
  ['m09-weinlese', [['christian', 'micha']], 130, 8],
  ['m09-federweisser', [undefined], 130, 7],
  ['m09-kanu', [['viktor'], ['christian', 'micha']], 46, 3],
  ['m09-flammen', [['viktor'], ['christian', 'micha'], undefined], 150, 13],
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
