// Park-Simulation: setzt die Module nach dem Vertrag docs/park/sim.md zusammen. Rein wie sie: keine Ansicht, keine Uhr, kein Zugriff auf die Welt
// (das macht js/park/simwelt.js). Fehlende Module sind erlaubt: Was da ist, läuft, lies() eines fehlenden gibt null.
//   simulation({ PARK, modus, seed?, stand?, melde?, lies? }) → { z, tick(t), lies(modul), befehl(modul, b), pruefe(), speichern() }
//     modus wird bei jedem Takt gelesen (Feld ändern oder Getter: umschalten geht jederzeit) · seed: derselbe Seed, derselbe Park, auch beim anderen Spieler
//     stand: Wert aus speichern() (reines JSON) · melde(e) bekommt jedes Ereignis mit modul, tag, minute · lies(name): Lagen von außerhalb (wetter)
// Liegt js/park/sim/bund.js da (Verbund der sechs Module: wer wem welches Ereignis als Befehl zustellt), setzt er zusammen; dieselbe Schnittstelle.
import { rnd, hashStr } from '../../ibiza/kern.js';

// Reihenfolge der Takte: erst der Tag, dann Strom, Zentrale, Küchen und Personal, Bahnen, zuletzt die Gäste
export const NAMEN = ['leitung', 'netze', 'sicherheit', 'betrieb', 'bahnen', 'gaeste'];

// Fehlt nur die Datei selbst, gibt es das Modul (noch) nicht. Jeder andere Fehler (Netz weg, kaputtes Modul) bricht das Laden ab: Sonst liefe der Park ohne
// das Modul weiter und sein Teil des Spielstands begänne von vorn.
async function lade(datei) {
  try { return await import(`./${datei}`); } catch (e) {
    const weg = e?.code ? e.code === 'ERR_MODULE_NOT_FOUND' && /module '(.*?)'/.exec(e.message)?.[1].replaceAll('\\', '/').endsWith(`/sim/${datei}`) : await fetch(new URL(datei, import.meta.url)).then(r => r.status === 404, () => false);
    if (weg) return null; throw e;
  }
}
// ponytail: gesucht wird zur Laufzeit, weil die Module in anderen Branches entstehen; liegen alle da, genügt hier export { alle as simulation } from './bund.js'
const bund = await lade('bund.js');
export const MODULE = bund?.MODULE ?? Object.fromEntries((await Promise.all(NAMEN.map(async n => [n, await lade(`${n}/index.js`)]))).filter(([, m]) => m));

export function setzeZusammen(ctx, module = MODULE) {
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
export const simulation = ctx => (bund ? bund.alle(ctx) : setzeZusammen(ctx));
