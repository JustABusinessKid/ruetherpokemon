// Probemodul nach dem Vertrag docs/park/sim.md: zählt die gerechneten Minuten und meldet, was man ihm aufträgt. Für test/park/simwelt.test.mjs
export const MODUL = 'probe';
export const BEFEHLE = { melden: 'Ereignis melden, sobald die Minute kommt: { tag, minute, schwere, text }' };
export const neu = (PARK, seed) => ({ modul: MODUL, v: 1, seed, takte: 0, minuten: 0, letzte: null, offen: [], wuerfel: 0, modus: null, wetter: null, nachbar: null });
export function tick(z, t, ctx) {
  const ab = (t.tag - 1) * 1440 + t.minute;
  if (z.letzte != null && ab !== z.letzte) z.luecke = [z.letzte, ab];
  z.letzte = ab + t.dt; z.takte++; z.minuten += t.dt; z.wuerfel = ctx.rng(); z.modus = ctx.modus; z.wetter = ctx.lies('wetter'); z.nachbar = ctx.lies('gibt-es-nicht');
  z.offen = z.offen.filter(o => { const um = (o.tag - 1) * 1440 + o.minute, jetzt = um >= ab && um < ab + t.dt; if (jetzt) ctx.melde({ art: 'probe', ort: 'tor', schwere: o.schwere, text: o.text }); return !jetzt; });
}
export function befehl(z, b) { if (b.art !== 'melden') return { ok: false, text: `Unbekannt: ${b.art}.` }; z.offen.push(b); return { ok: true, text: 'Vorgemerkt.' }; }
export const lage = z => ({ takte: z.takte, minuten: z.minuten });
export const pruefe = z => (z.minuten < 0 ? ['Minuten unter null'] : []);
