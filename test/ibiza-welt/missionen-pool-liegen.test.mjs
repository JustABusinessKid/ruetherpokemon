// Ibiza-Welt, Mission „Liegen-Krieg“: echte Engine, Bot bis zum Erfolg je Variante, Niederlage, Regeln der eigenen Mechanik.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';
import { gehalten, beute, MEHRHEIT, BIER_VOLL } from '../../js/ibiza/missionen/pool/liegen.js';

const M = EVENT_BY_ID['iw-liegenkrieg'], T = 50;
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const los = (vi, seed = 7, team = ['christian', 'hildegard', 'micha'], mission = M) => createQuest({ mission, setup: { layoutId: mission.layouts[0].id, variantId: mission.layouts[0].variants[vi].id, mirror: false, seed }, team: team.map(id => makeFighter(RUETHER_BY_ID[id])), rng: rngOf(seed) });
const frei = u => !u.busy && !u.intent && !u.path.length && !u.held, d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mitte = o => ({ x: o.x + 0.5, y: o.y + 0.5 });
const liegen = st => st.objs.filter(o => 'efrsmn'.includes(o.ch));

// Der Bot spielt wie ein aufmerksamer Mensch: Handtuch holen, eine Liege aussuchen, an der gerade keiner von denen hinschaut, tauschen,
// das fremde Handtuch sofort loswerden (am Wagen, wenn einer nah ist, sonst werfen). Fähigkeiten und Bier benutzt er nicht.
const WEM = { 'iw-tuchtrupp': 'ef', 'mutter-rubbert': 'rs', 'vater-rubbert': 'rs', maita: 'mn', 'iw-poolboy': 'efrsmn' };
const gefahr = (st, o, r = 6.5) => st.enemies.some(e => !e.gone && !e.away && e.state !== 'sleep' && e.state !== 'task' && (WEM[e.type] || '').includes(o.ch) && d(e, mitte(o)) < r && (d(e, mitte(o)) < 2 || Math.cos(e.dir - Math.atan2(o.y + 0.5 - e.y, o.x + 0.5 - e.x)) > 0.6));
function bot(st) {
  const log = { talk: 0, reset: 0, wer: {} };
  while (!st.over) {
    const cmds = [], ziele = new Set(st.units.filter(u => u.ziel != null).map(u => u.ziel));
    for (const u of st.units) {
      if (u.ziel != null && !u.busy && u.path.length && d(mitte(st.objs[u.ziel]), u) < 4 && gefahr(st, st.objs[u.ziel])) { ziele.delete(u.ziel); u.ziel = null; cmds.push({ type: 'stop', unit: u.i }); continue; }
      if (!frei(u)) continue;
      const nah = chs => st.objs.filter(o => chs.includes(o.ch)).sort((a, b) => d(mitte(a), u) - d(mitte(b), u))[0];
      u.ziel = null;
      const wecker = st.objs.find(o => o.ch === 'k');
      if (u.i === st.units.length - 1 && !wecker.count) { cmds.push({ type: 'interact', unit: u.i, obj: wecker.id }); continue; } // einer stellt zuerst den Wecker der Engländer um
      if (u.thing === 'fremd') {
        const w = nah('w'), her = st.objs[u.thingFrom];
        if (d(mitte(w), u) < 8 && !gefahr(st, her, 8)) cmds.push({ type: 'interact', unit: u.i, obj: w.id });
        else cmds.push({ type: 'throw', unit: u.i, to: { x: u.x + (u.x < 53 ? -3 : 3), y: u.y + 1 } });
      } else if (u.thing === 'eigen') {
        const offen = liegen(st).filter(o => !o.count && !ziele.has(o.id) && !gefahr(st, o)).sort((a, b) => d(mitte(a), u) - d(mitte(b), u))[0];
        if (offen) { u.ziel = offen.id; ziele.add(offen.id); cmds.push({ type: 'interact', unit: u.i, obj: offen.id }); }
      } else if (!u.thing) cmds.push({ type: 'interact', unit: u.i, obj: nah('h').id });
    }
    for (const u of st.units) { const k = u.held ? 'fest' : u.busy ? 'tut' : u.path.length ? 'läuft-' + u.thing : 'steht-' + u.thing; log.wer[k] = (log.wer[k] || 0) + T / 1000; }
    for (const e of tick(st, T, cmds)) { if (e.type === 'fail') log.wer['F:' + e.text] = (log.wer['F:' + e.text] || 0) + 1; if (e.type === 'use') log.wer['use-' + e.ch] = (log.wer['use-' + e.ch] || 0) + 1; if (e.type in log) log[e.type]++; if (e.type === 'talk') log.wer[st.enemies[e.enemy].type] = (log.wer[st.enemies[e.enemy].type] || 0) + 1; }
  }
  return log;
}

for (const [vi, V] of M.layouts[0].variants.entries()) for (const n of [3, 2, 1]) test(`Liegen-Krieg, ${V.name}: der Bot gewinnt mit ${n} Rüthern`, () => {
  const out = [];
  for (const seed of [7, 1, 2]) {
    const st = los(vi, seed, ['christian', 'hildegard', 'micha'].slice(0, n)), log = bot(st);
    out.push(`${st.result}/${st.reason} ${Math.round(st.time / 1000)} s, ${gehalten(st)} Liegen, ${log.talk}× erwischt, ${log.reset}× nachgelegt ${JSON.stringify(log.wer)}`);
  }
  console.log(`  ${V.id}, ${n}: ${out.join(' | ')}`);
  assert.ok(out.every(t => t.startsWith('success')), out.join(' | '));
});
