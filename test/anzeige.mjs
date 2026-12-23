// Ein Spieler ohne Vorwissen für die Missionstests: Er kennt weder Reihenfolge noch Orte, sondern tut nur, was die Anzeige sagt (js/quest/schritte.js:
// Schritt, Spur, Pfeil). So fällt auf, wenn eine Mission zwar lösbar, aber für einen Menschen nicht zu verstehen ist.
//   spieleNachAnzeige(mission, { seed, layout, variante, team, pause, max, tu }) → { st, auftraege, ereignisse }
//   tu(st, ziel) → Befehl(e) oder null: für Schritte, bei denen Antippen des Ziels nicht reicht (werfen, warten, zielen). Nur, was auf dem Schirm steht.
import { createQuest, tick, maxUnitsOf } from '../js/quest/engine.js';
import { makeFighter } from '../js/battle.js';
import { RUETHER_BY_ID } from '../js/data.js';

export const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const T = 50, frei = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
export function spieleNachAnzeige(m, { seed = 1, layout = 0, variante = 0, team = m.solo ? [].concat(m.solo) : ['christian', 'hildegard', 'micha', 'viktor', 'ramona'].slice(0, m.units || 3), pause = 1500, max = 900_000, tu = null } = {}) {
  const l = m.layouts[layout];
  // >>> jahr:m05-mai (Notausgang): Teams mit vier und fünf Rüthern. Warum: createQuest nimmt ohne maxUnits höchstens drei, die Übrigen spielten nicht mit.
  const maxUnits = maxUnitsOf(m);
  // <<<
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: l.variants[variante].id, mirror: false, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: rngOf(seed), maxUnits });
  const auftraege = [], ereignisse = {}; let ab = 0;
  while (!st.over && st.time < max) {
    const z = st.regie?.ziel, u = st.units[st.regie?.wer ?? 0]; let c = [];
    if (st.time >= ab) { c = [].concat(tu?.(st, z) || []); if (!c.length && z && frei(u)) c = [z.id != null ? { type: 'interact', unit: u.i, obj: z.id } : { type: 'move', unit: u.i, to: { x: Math.floor(z.x) + 0.5, y: Math.floor(z.y) + 0.5 } }]; if (c.length) ab = st.time + pause; }
    for (const e of tick(st, T, c)) ereignisse[e.type] = (ereignisse[e.type] || 0) + 1;
    const a = m.regie?.auftrag?.(st); if (a && auftraege.at(-1) !== a) auftraege.push(a);
  }
  return { st, auftraege, ereignisse };
}
