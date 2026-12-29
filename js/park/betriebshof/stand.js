// Betriebshof: Fach im Spielstand (s.pakete.betriebshof) und die Uhren der großen Sachen: Hubschrauber, Lieferwagen am Morgen, Drohnen
import { rnd } from '../../ibiza/kern.js';
import { parkuhr } from '../simwelt.js';
import { lies } from '../gaenge/stand.js';

export const leer = () => ({ uebung: 0, ueben: 0, tonne: 0, farbe: {}, puppe: { was: '', bis: 0 }, liefer: { tag: 0, wahl: '', um: 0, ware: 0, gut: 0 }, gericht: 0, drohne: null, blau: 0 });
export const fach = s => (s.pakete.betriebshof ||= leer());
export const jetzt = l => l.tag * 1440 + l.min; // Urlaubsminuten mit Bruchteil: danach bewegt sich alles
const zahl = (v, a, b, d = 0) => (Number.isFinite(v) && v >= a && v <= b ? v : d), obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
export const FARBEN = { rot: '#B8412F', blau: '#2F6FB4', gelb: '#E2B636', gruen: '#3E8E4E', rosa: '#E58FB0' }, PUPPE = ['winkt', 'lacht', 'spinnt'];
export function clean(raw) {
  const r = obj(raw), p = obj(r.puppe), l = obj(r.liefer), d = r.drohne && obj(r.drohne);
  return { uebung: zahl(r.uebung, 0, 1e9), ueben: zahl(r.ueben, 0, 1e9), tonne: zahl(r.tonne, 0, 1e9), farbe: Object.fromEntries(['hafen', 'maschinen'].filter(w => FARBEN[obj(r.farbe)[w]]).map(w => [w, r.farbe[w]])), puppe: { was: PUPPE.includes(p.was) ? p.was : '', bis: zahl(p.bis, 0, 1e9) },
    liefer: { tag: zahl(l.tag, 0, 1e6), wahl: ['frei', 'weg'].includes(l.wahl) ? l.wahl : '', um: zahl(l.um, 0, 1e9), ware: zahl(l.ware, 0, 3), gut: zahl(l.gut, 0, 3) }, gericht: zahl(r.gericht, 0, 90), drohne: d && Number.isFinite(d.x) && Number.isFinite(d.y) && Number.isFinite(d.bis) ? { x: zahl(d.x, 0, 700), y: zahl(d.y, 0, 700), ab: zahl(d.ab, 0, 1e9), bis: zahl(d.bis, 0, 1e9), nr: d.nr === 2 ? 2 : 1 } : null, blau: zahl(r.blau, 0, 1e9) };
}

// ---------- Hubschrauber ----------
// Die Luftrettung kommt aus dem Rechenkern der Sicherheit (landung in Parkminuten), die Übung aus dem Fach. Gerechnet wird in Minuten vor und nach dem Aufsetzen
export const ANFLUG = 2, STEHT = 12, ABFLUG = 2;
let merk = { ablauf: null, um: 0 };
export function landung(k) { // → { um, echt } oder null
  const z = fach(k.s), j = jetzt(k.l), L = lies(k, 'sicherheit')?.luftrettung, u = L && parkuhr(k);
  if (L?.landung != null && u && merk.ablauf !== `${L.ablauf}/${L.landung}`) merk = { ablauf: `${L.ablauf}/${L.landung}`, um: j + L.landung - ((u.tag - 1) * 1440 + u.minute) }; // einmal umgerechnet, dann läuft es glatt mit der Uhr der Welt
  if (merk.ablauf && j < merk.um + STEHT + ABFLUG && j > merk.um - 60) return { um: merk.um, echt: true };
  return z.uebung && j < z.uebung + STEHT + ABFLUG ? { um: z.uebung, echt: false } : null;
}
/** t: Minuten seit dem Aufsetzen → { x, y Versatz vom Platz in Feldern, h 0 (Boden) bis 1, w Blickrichtung, dreht Rotor 0 bis 1 } oder null (noch nicht zu sehen) */
export function flug(t) {
  if (t < -ANFLUG || t > STEHT + ABFLUG) return null;
  if (t < 0) { const u = -t / ANFLUG, d = 95 * u ** 1.6; return { x: d, y: -d * 0.42, h: Math.min(1, u * 2.2), w: Math.PI - 0.4, dreht: 1 }; }
  if (t <= STEHT) return { x: 0, y: 0, h: 0, w: Math.PI - 0.4, dreht: t < 0.6 ? 1 - t : t > STEHT - 0.6 ? 1 - (STEHT - t) : 0.4 };
  const u = (t - STEHT) / ABFLUG, d = 110 * Math.max(0, u - 0.12) ** 1.7; return { x: -d, y: -d * 0.5, h: Math.min(1, u * 2.4), w: Math.PI + 0.46, dreht: 1 };
}

// ---------- Lieferung am Morgen ----------
// Der Tag der Welt beginnt um 05:30, da läuft das Lieferfenster schon: Wagen 1 steht an der Rampe, Wagen 2 wartet am Tor auf die Prüfung
export const LIEFERUNG = { ab: 330, ohne: 352, ende: 390 }; // ohne: Prüft keiner von euch, winkt die Pforte ihn durch
export function wagen(k) { // → { nr: Kennzeichen am Wagen, liste: angemeldet, stimmt, wahl, um, posten } für heute, null außerhalb des Fensters
  const m = k.l.min, z = fach(k.s).liefer, t = k.l.tag; if (m < LIEFERUNG.ab || m >= LIEFERUNG.ende) return null; // Frischware kommt jeden Morgen; was die Simulation bestellt hat, steht in der Voranmeldung
  const n = 100 + Math.floor(rnd(t, 71) * 890), stimmt = rnd(t, 72) > 0.3, da = z.tag === t ? z : { wahl: '', um: 0, ware: 0 }, wahl = da.wahl || (m >= LIEFERUNG.ohne ? 'frei' : '');
  return { nr: `RP-GO ${n}`, liste: `RP-GO ${stimmt ? n : n + (n % 10 === 9 ? -3 : 3)}`, stimmt, wahl, um: da.wahl ? da.um : t * 1440 + LIEFERUNG.ohne, ware: da.ware };
}
// Drei Posten auf der Rampe: gemessene Werte gegen die Regel an der Tafel
const POSTEN = [['Fisch für die Kapitänskajüte', 'kuehl', 'Grad', 7], ['Pommes für den Dampfkessel', 'tk', 'Grad', -18], ['Milch für das Eis', 'kuehl', 'Tage haltbar', 2]];
export const posten = (tag, i) => { const [name, lager, einheit, grenze] = POSTEN[i], gut = rnd(tag, 80 + i) > 0.35, d = rnd(tag, 90 + i), wert = einheit === 'Grad' ? (gut ? grenze - 0.5 - d * 3 : grenze + 1 + d * 5) : gut ? grenze + 1 + Math.floor(d * 6) : Math.floor(d * 2); return { name, lager, einheit, grenze, gut, wert }; };
