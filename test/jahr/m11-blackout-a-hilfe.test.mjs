// Blackout, Agent A: gemeinsame Hilfen der Tests (keine eigenen Tests): Mission starten und der Bot, der sie bis zum Erfolg spielt.
// Der Bot schleicht nicht: Er arbeitet die Ziele stur ab und lässt sich festquatschen, verwarnen und zurückwerfen. Das beweist, dass
// jede Mission auch nach beliebig vielen Verwarnungen lösbar bleibt (Speicherpunkte, Zurücksetzer, Abnehmen, Schlüsseltür, Uhr im
// Finale), und liefert eine Obergrenze für die Spieldauer.
import * as J from '../../js/jahr/index.js';
import { createQuest, tick } from '../../js/quest/engine.js';
import { makeFighter } from '../../js/battle.js';
import { RUETHER_BY_ID } from '../../js/data.js';

export const M = J.monat('m11-blackout'), A = M.a, EV = A.events[0];
export const Q = Object.fromEntries(A.missions.map(q => [q.id, q]));
export const WERKE = ['mitte', 'haspe', 'hohenlimburg', 'boele', 'eilpe', 'wehringhausen', 'worringen'].map(n => `m11-werk-${n}`);
export const NEBEN = ['m11-kerzen', 'm11-farm', 'm11-aggregat', 'm11-mms', 'm11-kommune'], FINALE = 'm11-licht-an';
export const ALLE = ['christian', 'hildegard', 'viktor', 'micha', 'ramona'];
const rngOf = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
// Besetzung laut Event: solo, feste Besetzung oder (freie Wahl) so viele wie erlaubt
export const besetzung = id => { const d = EV.missions[id]; return d.solo ? [d.solo] : d.team.fixed || ALLE.slice(0, d.team.max); };
export function start(id, vi = 0, seed = 7, team = besetzung(id), mission = Q[id]) {
  const l = mission.layouts[0];
  return createQuest({ mission, setup: { layoutId: l.id, variantId: l.variants[vi].id, mirror: false, seed }, team: team.map(t => makeFighter(RUETHER_BY_ID[t])), rng: rngOf(seed), maxUnits: mission.units || 3 });
}
export const T = 50, mid = o => ({ x: o.x + 0.5, y: o.y + 0.5 }), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const objs = (st, ch) => st.objs.filter(o => o.ch === ch);
const idle = u => !u.busy && !u.intent && !u.path.length && !u.held && !u.down;
const useN = D => D.n ?? ((D.gives && !D.goal) || D.oven ? Infinity : 1);
const offen = (st, o) => { const D = st.legend[o.ch]; return D.kind === 'search' ? !o.open || (o.content === 'hit' && !!D.gives && !o.count) : o.count < useN(D); };

// Der Bot: je freier Einheit ein Befehl pro Sekunde. pre = Zeichen, die die erste Einheit vor den Zielen erledigt (Lüftung, Durchsage,
// Kameras hacken); ofen = unter so vielen ms Rest läuft die letzte Einheit zum nächsten freien Lastabwurf.
export function loese(st, { pre = '', ofen = 0, maxMs = 1_500_000 } = {}) {
  const L = st.legend, alle = st.objs.filter(o => o.kind === 'obj'), claim = new Map(), log = {}, last = st.units.map(() => -1e9);
  const nah = (u, list) => list.slice().sort((a, b) => dist(mid(a), u) - dist(mid(b), u))[0] || null;
  const nimm = (u, thing) => { const o = nah(u, alle.filter(x => L[x.ch].gives === thing && offen(st, x))); return o && !u.thing ? { type: 'interact', obj: o.id } : null; };
  const benutze = (u, o) => (L[o.ch].needs && !o.free && u.thing !== L[o.ch].needs ? nimm(u, L[o.ch].needs) : { type: 'interact', obj: o.id });
  function befehl(u) {
    const tuer = st.mission.key && st.doors.find(d => d.locked);
    if (tuer && u.i === 0) return u.thing === st.mission.key ? { type: 'door', door: tuer.id } : nimm(u, st.mission.key);
    if (ofen && st.oven && st.oven.until - st.time < ofen && u.i === st.units.length - 1) { const o = nah(u, alle.filter(x => L[x.ch].oven && x.cdUntil <= st.time)); if (o) return { type: 'interact', obj: o.id }; }
    if (u.i === 0) for (const ch of pre) { const o = nah(u, alle.filter(x => x.ch === ch && offen(st, x))); if (o) return benutze(u, o); }
    if (st.objective.type === 'bring') return u.thing === st.objective.thing ? { type: 'move', to: mid(st.pads[0]) } : nimm(u, st.objective.thing);
    const open = alle.filter(o => L[o.ch].goal && L[o.ch].kind !== 'search' && o.count < useN(L[o.ch]));
    let o = st.objs[claim.get(u.i)];
    if (!o || !open.includes(o)) { // nächstes offenes Ziel, das noch keine andere Einheit hat
      const weg = new Set([...claim].filter(([k]) => k !== u.i).map(([, v]) => v));
      o = nah(u, open.filter(x => !weg.has(x.id)));
      if (o) claim.set(u.i, o.id); else claim.delete(u.i);
    }
    return o ? benutze(u, o) : null;
  }
  while (!st.over && st.time < maxMs) {
    const cmds = [];
    for (const u of st.units) {
      if (u.busy?.hold && u.busy.ready) { cmds.push({ type: 'stop', unit: u.i }); continue; } // Regler: Nadel im grünen Feld, loslassen
      if (!idle(u) || st.time - last[u.i] < 1000) continue;
      const c = befehl(u);
      if (c) { cmds.push({ ...c, unit: u.i }); last[u.i] = st.time; }
    }
    for (const e of tick(st, T, cmds)) log[e.type] = (log[e.type] || 0) + 1;
  }
  return log;
}
// Was der Bot je Mission vorab erledigt
export const PLAN = { 'm11-werk-haspe': { pre: 'l' }, 'm11-werk-boele': { pre: 'vw' }, [FINALE]: { pre: 'd', ofen: 150_000 } };

