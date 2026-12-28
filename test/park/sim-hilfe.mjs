// Kleiner ctx für die Modultests der Park-Simulation (docs/park/sim.md: jedes Modul testet sich damit, bis js/park/sim/index.js steht).
//   ctxNeu({ modus, seed, lagen }) → { modus, rng, lies, melde, PARK, ereignisse, lagen }
//     lagen: { modul: Lage oder () => Lage }; was fehlt, liest sich als null. modus und lagen dürfen zwischen zwei Schritten geändert werden.
//   laufe(modul, z, ctx, { tag, von, bis, dt, vor }) rechnet Parkminuten von bis; vor(t) läuft vor jedem Schritt. Der Zufall hängt an Seed und Tag.
import { PARK } from '../../js/park/daten.gen.js';

export { PARK };
export const rngVon = v => () => { v = (v + 0x6D2B79F5) >>> 0; let t = Math.imul(v ^ (v >>> 15), v | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

export function ctxNeu({ modus = 'simulation', seed = 1, lagen = {} } = {}) {
  const ctx = { modus, seed, lagen, PARK, ereignisse: [], rng: rngVon(seed) };
  ctx.lies = modul => { const l = ctx.lagen[modul]; return (typeof l === 'function' ? l() : l) ?? null; };
  ctx.melde = e => { ctx.ereignisse.push(e); };
  return ctx;
}

export function laufe(modul, z, ctx, { tag = 1, von = 0, bis = 1440, dt = 30, vor = null } = {}) {
  if (von === 0) ctx.rng = rngVon((ctx.seed * 7919 + tag) >>> 0); // Tages-Seed
  for (let minute = von; minute < bis; minute += dt) {
    const t = { tag, minute, dt: Math.min(dt, bis - minute) };
    vor?.(t);
    modul.tick(z, t, ctx);
  }
  return ctx;
}
