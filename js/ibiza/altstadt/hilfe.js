// Ibiza-Welt, Paket „altstadt“: gemeinsame Helfer. Kennungen, eigener Teil im Spielstand (k.s.pakete.altstadt), Höhe aus der Stadtkarte, Stellen,
// dichte Bereiche, die einen nie einsperren, und der dumme Weg als Tat.
import { wirke, gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { neben, erreichbar } from '../entdecken/hilfen.js';
import STADT from '../../quest/karten/stadt.gen.js';

export const A = n => `altstadt-${n}`, B = n => `ibiza-welt/altstadt/${n}`, ST = n => `stadt.${n}`;
export const KAT = 'stadt-kathedrale', MUS = 'stadt-museum', KA = n => `${KAT}.${n}`, MU = n => `${MUS}.${n}`;
export const DV = A('dalt-vila'), FOTOS = A('fotos'), WEGE = A('wege'), DURST = A('durst'), KAMERA = 'entdecken-kamera';
export const WEITER = { text: 'Weitergehen' };
export const BOLLWERKE = ['santa-llucia', 'sant-joan', 'sant-pere', 'sant-jaume', 'sant-jordi', 'sant-bernat', 'santa-tecla'];

// ---------- Stellen ----------
export const an = (ort, platz = null, i = 0, was = null) => { const { karte, at } = neben(ort, platz, i, was); return { karte, at }; };
export const am = (ort, platz, i = 0, was) => ({ ort, platz, i, ...(was && { was }) });
const belegt = new Set();
export function bei(karte, x, y) { // nächstes erreichbares, freies Feld zu einer gemeinten Stelle
  const N = erreichbar(karte); let best = null, d = 99;
  for (let b = y - 8; b <= y + 8; b++) for (let a = x - 8; a <= x + 8; a++) { const e = Math.hypot(a - x, b - y); if (e < d && N.frei(a, b) && !belegt.has(`${karte}:${a},${b}`)) { best = [a, b]; d = e; } }
  if (!best) throw new Error(`altstadt: kein freies Feld bei ${karte} ${x},${y}`);
  belegt.add(`${karte}:${best}`); return { karte, at: best };
}
export const stellen = (ort, platz) => ORTE[ort]?.spots?.[platz] || [];
export const punkt = (id, wo, name, zeichen, rede, mehr = {}) => ({ id: A(id), ...wo, name, zeichen, ohneMerk: true, rede: [rede].flat(), ...mehr });

// ---------- Höhe: Stufe je Feld der Stadtkarte (3 m je Stufe) ----------
const ZEILEN = STADT.stufen.rle.map(z => z.replace(/(\D)(\d+)/g, (_, c, n) => c.repeat(+n)));
export const stufe = (x, y) => { const c = ZEILEN[Math.floor(y)]?.[Math.floor(x)]; return c == null ? 0 : c >= 'a' ? c.charCodeAt(0) - 97 : c.charCodeAt(0) - 65 + 26; };
export const wo = k => k.stehen?.()[0] || null;
export const hoehe = k => { const p = wo(k); return p && k.karte === 'stadt' ? stufe(p[0], p[1]) * STADT.stufen.meter : 0; };

// ---------- eigener Teil im Spielstand ----------
// rohr: was in welcher Kanone steckt { '<kanone>': { d: { <ding>: n }, tag } } · stufen / heute / tag: Viktors Zähler · hoch: letzte Stufe · best: zuletzt gesehene Bestellungen
// drin: in welchem dichten Bereich man mit Erlaubnis schon ist · fund: was beim Kanonenputzen gefunden wurde (liegt im Museum) · fahne: Tag, an dem das Handtuch auf der Burg gehisst wurde
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), gz = (v, a, b) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, Math.floor(v))) : null);
const KENN = /^[a-z0-9][a-z0-9-]{1,47}$/, TAG = [-1e7, 1e7];
export function clean(raw) {
  const r = obj(raw), out = { rohr: {}, stufen: gz(r.stufen, 0, 1e7) ?? 0, heute: gz(r.heute, 0, 1e6) ?? 0, tag: gz(r.tag, ...TAG), hoch: gz(r.hoch, 0, 40), best: gz(r.best, 0, 1e6) ?? 0, drin: {}, fund: null, fahne: gz(r.fahne, ...TAG) };
  for (const [nr, q] of Object.entries(obj(r.rohr)).slice(0, 9)) {
    if (!/^[lj]\d$/.test(nr) || gz(obj(q).tag, ...TAG) == null) continue;
    const d = {}; for (const [ding, n] of Object.entries(obj(obj(q).d)).slice(0, 6)) if (KENN.test(ding) && gz(n, 1, 99)) d[ding] = gz(n, 1, 99);
    if (Object.keys(d).length) out.rohr[nr] = { d, tag: gz(q.tag, ...TAG) };
  }
  for (const z of ['turm', 'sakristei', 'saal', 'zaun']) if (obj(r.drin)[z] === true) out.drin[z] = true;
  if (typeof r.fund === 'string' && r.fund.length <= 60) out.fund = r.fund;
  return out;
}
export const mein = k => (k.s.pakete.altstadt ||= clean(null));

// ---------- dichte Bereiche ----------
// Regel für orte[...].zugang: Wer mit Erlaubnis hineinkam, bleibt drin, auch wenn die Erlaubnis abläuft (sonst stellte ihn die Tür immer wieder zurück).
// zone: Schlüssel in drin · innen(k): steht die Gruppe im Bereich · erlaubt(k): darf sie hinein · teil: Der Bereich ist nur ein Stück des Orts (Bauzaun quer
// durch stadt.burg), davor gilt die Regel nicht. raeume(k) räumt auf (jede Urlaubsminute).
const ZONEN = [];
export function tor(zone, innen, erlaubt, teil = false) {
  ZONEN.push([zone, innen]);
  return k => { const p = mein(k), ok = !!erlaubt(k) || !!p.drin[zone]; if (ok && innen(k)) p.drin[zone] = true; return ok || (teil && !innen(k)); };
}
export const raeume = k => { const p = mein(k); for (const [zone, innen] of ZONEN) if (p.drin[zone] && !innen(k)) delete p.drin[zone]; };

// ---------- der dumme Weg ----------
// Tat (gesehen oder nicht), Eintrag in der Sammlung, Viktors Zähler setzt neu an. → true, wenn es einer gesehen hat
export function dumm(k, id, was, schwere, x = {}) {
  wirke({ tat: { was, schwere, r: x.r ?? 9, ...(x.zeuge != null && { zeuge: x.zeuge }) }, sammle: { [WEGE]: A(`w-${id}`) } }, k);
  mein(k).hoch = null;
  return !!k.s.akte.at(-1)?.zeuge;
}
export const laeuft = (k, id) => k.l.ereignisse.includes(id);
export const zeit = (k, a, b) => gilt({ zeit: [a, b] }, k);
export const wissen = k => ['tor', 'vila', 'mauer', 'kathedrale', 'burg'].filter(w => k.s.flags[A(`wissen-${w}`)]).length;
