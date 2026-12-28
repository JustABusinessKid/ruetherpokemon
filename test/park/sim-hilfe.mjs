// Park-Simulation: kleine gemeinsame Testhilfe. Ein ctx nach docs/park/sim.md und ein Lauf über Tage, für ein einzelnes Modul.
import { PARK } from '../../js/park/daten.gen.js';

export { PARK };

/** Zufall 0 bis 1 aus einem Seed (gleicher Seed, gleiche Folge). */
export function rngAus(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * ctx zum Testen. lagen: { modul: lage oder () => lage } für ctx.lies, fehlende Module geben null.
 * Rückgabe: ctx mit ctx.ereignisse (alles, was gemeldet wurde) und ctx.modus zum Umschalten.
 */
export function ctxNeu({ modus = 'casual', seed = 1, lagen = {} } = {}) {
  const ereignisse = [];
  return {
    modus, PARK, ereignisse, lagen,
    rng: rngAus(seed),
    lies(modul) { const l = this.lagen[modul]; return typeof l === 'function' ? l() : l ?? null; },
    melde(e) { ereignisse.push(e); },
  };
}

/**
 * Lässt ein Modul laufen: von (tag, minute) über `minuten` Parkminuten mit Schrittweite dt.
 * vor(t) läuft vor jedem Schritt (Befehle geben, Lagen ändern). Rückgabe: Rechenzeit in Millisekunden.
 */
export function laufe(M, z, ctx, { tag = 1, minute = 0, minuten = 1440, dt = 1, vor } = {}) {
  const t0 = performance.now();
  for (let m = minute, ende = minute + minuten; m < ende; m += dt) {
    const t = { tag: tag + Math.floor(m / 1440), minute: m % 1440, dt: Math.min(dt, ende - m) };
    vor?.(t);
    M.tick(z, t, ctx);
  }
  return performance.now() - t0;
}

/** Uhrzeit einer Parkminute, für Ausgaben. */
export const uhr = (minute) => Math.floor((minute % 1440) / 60) + ':' + String(Math.floor(minute % 60)).padStart(2, '0');
