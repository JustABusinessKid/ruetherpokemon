// Ibiza-Welt, Paket „einbruch“: eigener Teil im Spielstand (k.s.pakete.einbruch), Uhr, kleine Helfer. Alles hat eine Obergrenze oder ein Ablaufdatum (langlauf).
import { wirke } from '../kern.js';

export const E = n => `einbruch-${n}`;
export const RAUM = E('raum');                       // Merker: das Zimmer, in dem die Gruppe gerade ist ('@einbruch-raum' für die Stellen drinnen)
export const BIT = { s0: 1, s1: 2, heikel: 4, safe: 8, bar: 16, foehn: 32 };       // was aus einem Zimmer fehlt
export const SPUR = { pass: 1, foto: 2, trikot: 4, spiegel: 8 };                  // welche Zahlen man im Zimmer schon gesehen hat
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []);
const gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const NR = /^[2-9]1(0[1-9]|1[0-6])$/, KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, ZEIT = [-1e9, 1e9], WIE = ['klon', 'etage', 'general', 'alarm', 'service', 'putz', 'falsch', 'balkon'], WO = ['', 'schrank', 'bett', 'balkon', 'dusche'];
const nr = v => (NR.test(String(v)) ? +v : null), kenn = v => (typeof v === 'string' && KENN.test(v) ? v : null);

// drin: der laufende Besuch · raum: was je Zimmer schon fehlt und bekannt ist · weiss: wessen Zimmer man kennt · klon: Karten, die noch gelten · karte: geliehene Karte · etage: Etagenkarte
// faelle: was die Bewohner merken werden oder gemerkt haben · alarm: Flügel unter Kontrolle bis Tag · proto: Schloss-Protokoll · zug, unter: wem man etwas gezogen bzw. zugesteckt hat
export function clean(raw) {
  const r = obj(raw), out = { drin: null, raum: {}, weiss: [], klon: {}, karte: null, etage: null, faelle: [], alarm: {}, proto: [], zug: {}, unter: {}, beute: gz(r.beute, 0, 9999) ?? 0, vk: gz(r.vk, 0, 1e7) ?? 0, hetz: gz(r.hetz, ...ZEIT) ?? 0 };
  const d = obj(r.drin);
  if (nr(d.nr) && WIE.includes(d.wie) && gz(d.zurueck, ...ZEIT) != null) out.drin = { nr: nr(d.nr), wie: d.wie, ab: gz(d.ab, ...ZEIT) ?? 0, zurueck: gz(d.zurueck, ...ZEIT), plan: gz(d.plan, ...ZEIT) ?? gz(d.zurueck, ...ZEIT), px: typeof d.px === 'number' && Number.isFinite(d.px) ? Math.round(d.px * 10) / 10 : null, py: typeof d.py === 'number' && Number.isFinite(d.py) ? Math.round(d.py * 10) / 10 : null, frueh: gz(d.frueh, 0, 2) ?? 0, hoert: gz(d.hoert, 0, 1) ?? 0, da: gz(d.da, 0, 1) ?? 0, bleibt: gz(d.bleibt, ...ZEIT) ?? 0, v: WO.includes(d.v) ? d.v : '', g0: gz(d.g0, 0, 63) ?? 0, wer: kenn(d.wer) };
  for (const [n, q] of Object.entries(obj(r.raum)).slice(-24)) if (nr(n) && gz(obj(q).t, ...ZEIT) != null) out.raum[n] = { t: gz(q.t, ...ZEIT), g: gz(q.g, 0, 63) ?? 0, c: gz(q.c, 0, 15) ?? 0, v: gz(q.v, 0, 3) ?? 0, s: gz(q.s, 0, 2) ?? 0, u: kenn(q.u) };
  out.weiss = [...new Set(arr(r.weiss).map(nr).filter(Boolean))].slice(0, 80);
  for (const [n, t] of Object.entries(obj(r.klon)).slice(-8)) if (nr(n) && gz(t, ...ZEIT) != null) out.klon[n] = gz(t, ...ZEIT);
  const c = obj(r.karte); if (nr(c.nr) && gz(c.bis, ...ZEIT) != null) out.karte = { nr: nr(c.nr), bis: gz(c.bis, ...ZEIT), fig: kenn(c.fig) };
  const e = obj(r.etage); if (gz(e.w, 2, 9) && gz(e.tag, ...ZEIT) != null) out.etage = { w: gz(e.w, 2, 9), tag: gz(e.tag, ...ZEIT) };
  out.faelle = arr(r.faelle).map(obj).filter(f => nr(f.nr) && gz(f.tag, ...ZEIT) != null).slice(-10).map(f => ({ nr: nr(f.nr), tag: gz(f.tag, ...ZEIT), ab: gz(f.ab, ...ZEIT) ?? 0, g: gz(f.g, 0, 63) ?? 0, st: gz(f.st, 0, 2) ?? 0, wie: WIE.includes(f.wie) ? f.wie : 'klon', wer: kenn(f.wer), bei: nr(f.bei) }));
  for (const [w, t] of Object.entries(obj(r.alarm))) if (/^[2-9]$/.test(w) && gz(t, ...ZEIT) != null) out.alarm[w] = gz(t, ...ZEIT);
  out.proto = arr(r.proto).map(obj).filter(p => nr(p.nr) && gz(p.tag, ...ZEIT) != null).slice(-8).map(p => ({ nr: nr(p.nr), tag: gz(p.tag, ...ZEIT), min: gz(p.min, 0, 1800) ?? 0, wer: kenn(p.wer) }));
  for (const key of ['zug', 'unter']) for (const [f, q] of Object.entries(obj(r[key])).slice(-12)) if (kenn(f) && kenn(obj(q).d) && gz(q.tag, ...ZEIT) != null) out[key][f] = { d: q.d, tag: gz(q.tag, ...ZEIT) };
  return out;
}
export const P = k => (k.s.pakete.einbruch ||= clean(null));
export const jetzt = k => k.l.tag * 1440 + Math.floor(k.l.min);          // Urlaubsminuten seit Anfang, über Tage hinweg vergleichbar
export const sag = (k, text) => wirke({ sagt: text }, k);
export const LOS = E('los');                          // Merker: Die Gruppe hat mit langen Fingern angefangen (Putzplan gelesen, Zeitung genommen, Micha gefragt, eingestiegen). Erst dann steht „In die Tasche greifen“ in jedem Gespräch
export const los = k => !!k.s.flags[LOS];
// Eine Jagd, die dieses Paket auslöst: Wer es damit bis ins eigene Zimmer schafft, hat abgehängt (index.js on.ort)
export const hetze = (k, x) => { P(k).hetz = jetzt(k); return x; };
export const fuehrer = k => (k.fuer?.length ? k.fuer : k.team?.length ? k.team : [k.s.wer]).filter(Boolean);
export const dabei = (k, wer) => fuehrer(k).includes(wer);
export const fluegel = n => Math.floor(n / 1000);
export const raumVon = n => `wing-${fluegel(n)}000.zimmer-${n}`;
export const nrVon = raum => +String(raum).slice(-4);
// Je Zimmer: was fehlt (g), welche Zahlen gesehen (c), Safe-Versuche (v), Safe (s: 0 zu, 1 leer, 2 gesperrt), untergeschoben (u). Nach vier Tagen ist alles ersetzt und vergessen
export function R(k, n) {
  const p = P(k), alt = p.raum[n];
  if (alt && alt.t >= k.l.tag - 3) return alt;
  delete p.raum[n];
  const keys = Object.keys(p.raum); if (keys.length >= 24) delete p.raum[keys.sort((a, b) => p.raum[a].t - p.raum[b].t)[0]];
  return (p.raum[n] = { t: k.l.tag, g: 0, c: 0, v: 0, s: 0, u: null });
}
export const kennt = (k, n) => P(k).weiss.includes(n);
export function lerne(k, ...nrn) { const p = P(k); let neu = 0; for (const n of nrn) if (n && !p.weiss.includes(n)) { p.weiss.push(n); neu++; } if (p.weiss.length > 80) p.weiss.splice(0, p.weiss.length - 80); return neu; }
