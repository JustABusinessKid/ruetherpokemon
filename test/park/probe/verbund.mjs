// Kleiner Verbund aus Probemodulen nach dem Vertrag docs/park/sim.md, für test/park/simwelt.test.mjs: So lässt sich die Brücke (js/park/simwelt.js) ohne die sechs
// Rechenkerne prüfen. Gibt dieselbe Schnittstelle zurück wie alle() in js/park/sim/bund.js; dass beide gleich aussehen, prüft der Test „Schnittstelle“ dort.
import { rnd, hashStr } from '../../../js/ibiza/kern.js';

export function setzeZusammen(ctx, module) {
  const { PARK } = ctx, namen = Object.keys(module), z = ctx.stand ? structuredClone(ctx.stand) : { v: 1, seed: (ctx.seed ?? 1) >>> 0, tag: 0, n: {}, m: {} }, lagen = {}, C = {}; z.n ??= {}; let t = { tag: z.tag || 1, minute: 0, dt: 1 };
  const getaktet = new Set(z.tag ? namen.filter(n => z.m[n]) : []); // vor dem ersten Takt eines Moduls gibt es keine Lage, die anderen rechnen mit ihrer Vorgabe
  for (const n of namen) z.m[n] ??= module[n].neu(PARK, z.seed); // ein Modul, das neu dazukommt, fängt neu an; der Stand eines Moduls, das gerade fehlt, bleibt liegen
  const lies = n => (!module[n] ? ctx.lies?.(n) ?? null : getaktet.has(n) ? lagen[n] ??= module[n].lage(z.m[n], C[n]) : null);
  for (const n of namen) C[n] = { PARK, get modus() { return ctx.modus; }, lies, melde: e => ctx.melde?.({ modul: n, tag: t.tag, minute: t.minute, ...e }),
    rng: () => rnd(z.seed + t.tag * 7919, hashStr(n), z.n[n] = (z.n[n] || 0) + 1) }; // Tages-Seed, je Modul eine eigene Folge
  return {
    z, lies,
    befehl(n, b) { if (!module[n]) return { ok: false, text: `Das Modul ${n} gibt es nicht.` }; const a = module[n].befehl(z.m[n], b, C[n]); delete lagen[n]; return a; },
    tick(neuT) { t = { dt: 1, ...neuT }; if (z.tag !== t.tag) { z.tag = t.tag; z.n = {}; } for (const n of namen) { module[n].tick(z.m[n], t, C[n]); getaktet.add(n); delete lagen[n]; } },
    pruefe: () => namen.flatMap(n => module[n].pruefe(z.m[n], C[n]).map(f => `${n}: ${f}`)),
    speichern: () => z,
  };
}
