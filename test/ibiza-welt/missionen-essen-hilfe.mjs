// Durchspiel-Bot der Missionsgruppe „essen“: fährt die echte Engine über Befehle, wie sie auch ein Finger gibt (laufen, benutzen, stehen).
import assert from 'node:assert/strict';
import '../../js/ibiza/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';
import { EVENT_BY_ID } from '../../js/quest/advent-missions.js';

export const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const T = 50;
export function spiel(id, variante, seed = 7) {
  const m = EVENT_BY_ID[id], l = m.layouts[0];
  const st = createQuest({ mission: m, setup: { layoutId: l.id, variantId: variante, mirror: false, seed }, team: [makeFighter(RUETHER_BY_ID[m.solo])], rng: rngOf(seed) });
  const u = st.units[0], log = {}, S = { st, u, log, ev: [] };
  S.takt = (cmds = []) => { S.ev = tick(st, T, cmds); for (const e of S.ev) log[e.type] = (log[e.type] || 0) + 1; return S.ev; };
  // immer wieder denselben Befehl geben (höchstens einmal je Sekunde, nur wenn die Figur nichts tut), bis fertig() gilt
  S.bis = (befehl, fertig, maxMs = 120_000) => {
    const ende = st.time + maxMs; let last = -1e9;
    while (!st.over && !fertig() && st.time < ende) {
      const frei = !u.busy && !u.intent && !u.held && (!u.path.length || st.time - last > 1000), c = frei && st.time - last >= 400 ? befehl() : null;
      if (c) last = st.time;
      S.takt(c ? [c] : []);
    }
    return fertig() || st.over;
  };
  S.lauf = (x, y, r = 1, maxMs) => S.bis(() => ({ type: 'move', unit: 0, to: { x, y } }), () => Math.hypot(u.x - x - 0.5, u.y - y - 0.5) <= r, maxMs);
  S.nutze = (o, fertig, maxMs) => { const n = o.count; return S.bis(() => ({ type: 'interact', unit: 0, obj: o.id }), fertig || (() => o.count > n), maxMs); };
  S.warte = (ms, fertig = () => false) => { const ende = st.time + ms; while (!st.over && st.time < ende && !fertig()) S.takt(); return fertig(); };
  S.obj = ch => st.objs.filter(o => o.ch === ch);
  return S;
}
export const sek = st => `${Math.round(st.time / 1000)} s`;
export { assert };
// Lösungssuche für Schleich-Karten: wege = Liste von Schritten (S → true, wenn geschafft), davor je eine Wartezeit aus pausen (ms). Die Engine ist
// mit festem Seed deterministisch, also spielt die Suche den Anfang jedes Mal neu und nimmt je Schritt die kürzeste Pause, bei der niemand etwas
// merkt (kein 'talk', oder was schlecht(S, i) sonst verbietet). Ergebnis: das fertige Spiel und die Pausen. Beweist, dass es einen sauberen Weg gibt; so gut muss ein Mensch nicht sein.
export function suche(id, variante, seed, wege, pausen = [0, 1000, 2000, 3000, 4000, 5000, 6000, 7000], budget = 1500, schlecht = S => S.log.talk) {
  let n = 0;
  const lauf = plan => { n++; const S = spiel(id, variante, seed); for (let i = 0; i < plan.length; i++) { S.warte(plan[i]); const ok = wege[i](S); if (schlecht(S, i) || (!ok && !S.st.over) || S.st.result === 'fail') return null; if (S.st.over) return S; } return S; };
  const tiefer = plan => {
    if (plan.length === wege.length) return { S: lauf(plan), plan, n };
    for (const p of pausen) { if (n > budget) return null; const S = lauf([...plan, p]); if (!S) continue; if (S.st.over) return { S, plan: [...plan, p], n }; const r = tiefer([...plan, p]); if (r) return r; }
    return null;
  };
  return tiefer([]);
}
