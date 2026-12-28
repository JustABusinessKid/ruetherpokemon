// Testhilfe des Moduls betrieb (neben sim-hilfe.mjs der anderen Module): ein kleiner ctx nach docs/park/sim.md und ein Lauf über ganze Tage.
//   ctxZumTesten({ modus, seed, rng, lagen }) → { modus, rng, lies, melde, PARK, ereignisse }
//   laufe(modul, z, ctx, { tage, dt, abTag, jeTick }) ruft tick für jeden Schritt; jeTick(t) läuft danach (Befehle, Prüfungen).
import { PARK } from '../../js/park/daten.gen.js';

export const rngVon = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function ctxZumTesten({ modus = 'casual', seed = 1, rng = rngVon(seed), lagen = {} } = {}) {
  const ereignisse = [];
  return { modus, rng, PARK, ereignisse, lagen, lies: m => (typeof lagen[m] === 'function' ? lagen[m]() : lagen[m]) ?? null, melde: e => { ereignisse.push(e); } };
}

export function laufe(modul, z, ctx, { tage = 1, dt = 1, abTag = 1, jeTick = null } = {}) {
  for (let tag = abTag; tag < abTag + tage; tag++) for (let minute = 0; minute < 1440; minute += dt) {
    const t = { tag, minute, dt };
    modul.tick(z, t, ctx);
    if (jeTick) jeTick(t);
  }
  return z;
}
