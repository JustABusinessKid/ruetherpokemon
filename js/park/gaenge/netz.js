// Servicegänge als Fahrbahn: der Graph des Rechenkerns (js/park/sim/betrieb/gaenge.js) in Feldern, die Fahrspur rechts der Mitte, Tore und Marken am Weg.
// Rein und ohne Zustand: Geprüft in test/park/gaenge-fahren.test.mjs
import { KNOTEN as KM, KANTEN as KN, ZUGAENGE as ZM } from '../sim/betrieb/gaenge.js';
import KARTE from '../karten/park-gaenge.gen.js';

export const FELD = 1.28; // Meter je Feld
export const feld = kmh => kmh / 3.6 / FELD, kmh = v => v * FELD * 3.6; // Felder je Sekunde ↔ km/h
export const KNOTEN = KM.map(([x, y]) => [x / FELD, y / FELD]);
export const KANTEN = KN.map(({ a, b, m }) => ({ a, b, l: m / FELD }));
export const GRAD = KNOTEN.map((_, i) => KANTEN.filter(k => k.a === i || k.b === i).length);
export const ZUGAENGE = ZM.map(z => ({ name: z.name, lift: z.art === 'lift', at: z.at.map(v => v / FELD), knoten: z.knoten }));
const nah = ([x, y], k) => { const [a, b] = [KNOTEN[k.a], KNOTEN[k.b]], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))), px = a[0] + dx * t, py = a[1] + dy * t; return { x: px, y: py, s: t * k.l, d: Math.hypot(x - px, y - py) }; };
/** Das nächste Gangstück zu einem Punkt: { kante, s (Felder ab Knoten a), x, y, d } */
export function amGang(p) { let best = null; KANTEN.forEach((k, i) => { const q = nah(p, k); if (!best || q.d < best.d) best = { kante: i, ...q }; }); return best; }
// Brandtore: auf welchem Gangstück und wie weit von Knoten a
export const TORE = KARTE.netz.tore.map((t, i) => ({ nr: i, id: t.id, at: t.at, dir: t.dir, ...(({ kante, s }) => ({ kante, s }))(amGang(t.at)) }));
// Kreuzungen: Knoten, an denen sich drei oder mehr Gänge treffen
export const KREUZUNGEN = KNOTEN.map((p, i) => ({ nr: i, at: p })).filter(q => GRAD[q.nr] > 2);
// Haltlinie: so viele Felder vor der Mitte eines Knotens ist man aus allem heraus. Je spitzer zwei Gänge aufeinandertreffen, desto weiter vorn laufen ihre Spuren zusammen
export const HALT = KNOTEN.map((p, i) => { const r = KANTEN.flatMap(k => (k.a === i ? [KNOTEN[k.b]] : k.b === i ? [KNOTEN[k.a]] : [])).map(q => Math.atan2(q[1] - p[1], q[0] - p[0])); let eng = Math.PI; for (const a of r) for (const b of r) if (a !== b) eng = Math.min(eng, Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)))); return Math.max(2, Math.min(5, 1.5 / Math.tan(eng / 2) + 0.9)); });

const NACHBARN = KNOTEN.map((_, i) => KANTEN.flatMap((k, e) => (k.a === i ? [[k.b, e]] : k.b === i ? [[k.a, e]] : [])));
// kürzester Weg von Knoten zu Knoten ohne die gesperrten Stücke. → { l, kanten: [[Stück, Zielknoten], …] } | null
function kurz(von, nach, zu) {
  const weit = KNOTEN.map(() => Infinity), her = [], offen = new Set([von]); weit[von] = 0;
  while (offen.size) {
    let u = -1; for (const i of offen) if (u < 0 || weit[i] < weit[u]) u = i;
    offen.delete(u); if (u === nach) break;
    for (const [w, e] of NACHBARN[u]) { const l = weit[u] + KANTEN[e].l; if (!zu.has(e) && l < weit[w]) { weit[w] = l; her[w] = [e, u]; offen.add(w); } }
  }
  if (weit[nach] === Infinity) return null;
  const kanten = []; for (let i = nach; i !== von; i = her[i][1]) kanten.unshift([her[i][0], i]);
  return { l: weit[nach], kanten };
}
const winkel = (a, b, c) => { const u = Math.atan2(b[1] - a[1], b[0] - a[0]), w = Math.atan2(c[1] - b[1], c[0] - b[0]); return Math.abs(Math.atan2(Math.sin(w - u), Math.cos(w - u))) * 180 / Math.PI; };
const ZUGANG_AN = new Map(ZUGAENGE.map(z => [z.knoten, z]));
export const LANGSAM = feld(20), SCHRITT = feld(9), VOLL = feld(45); // Kreuzung und Knick, Zugang, Gerade (docs/park/sim-sicherheit.md S1; Schritttempo hier 9 km/h)
/**
 * Der Weg eines Fahrzeugs von Punkt zu Punkt über die Gangmitte: { pts: [[x, y, s], …], len, marken: [{ s, art: 'kreuzung' | 'knick' | 'zugang' | 'tor', v, knoten | nr, name }],
 * eng: [{ s, knoten, von, nach (Gangstücke), gerade }] Stellen, durch die nur einer passt: Kreuzungen und Knicke, an denen sich die Spuren schneiden } oder null.
 * gesperrt: Nummern der Gangstücke, die kein Fahrzeug befährt
 */
export function weg(von, nach, gesperrt = []) {
  const zu = new Set(gesperrt), A = amGang(von), B = amGang(nach), a = KANTEN[A.kante], b = KANTEN[B.kante]; let best = null;
  if (A.kante === B.kante) best = { l: Math.abs(A.s - B.s), kanten: [], start: null };
  else for (const [ka, da] of [[a.a, A.s], [a.b, a.l - A.s]]) for (const [kb, db] of [[b.a, B.s], [b.b, b.l - B.s]]) {
    const r = kurz(ka, kb, new Set([...zu, A.kante, B.kante])) || kurz(ka, kb, zu); if (!r) continue;
    const l = da + r.l + db; if (!best || l < best.l) best = { l, kanten: r.kanten, start: ka };
  }
  if (!best) return null;
  const kn = best.start == null ? [] : [best.start, ...best.kanten.map(k => k[1])], stuecke = best.start == null ? [A.kante] : [A.kante, ...best.kanten.map(k => k[0]), B.kante];
  const roh = [[A.x, A.y], ...kn.map(i => KNOTEN[i]), [B.x, B.y]], pts = [], marken = [], eng = []; let s = 0;
  roh.forEach((p, i) => {
    if (i) { const q = roh[i - 1], l = Math.hypot(p[0] - q[0], p[1] - q[1]); for (const T of TORE) if (T.kante === stuecke[i - 1]) { const d = Math.hypot(T.at[0] - q[0], T.at[1] - q[1]); if (d < l && Math.hypot(T.at[0] - p[0], T.at[1] - p[1]) < l) marken.push({ s: s + d, art: 'tor', nr: T.nr, v: VOLL }); } s += l; }
    if (!pts.length || s > pts.at(-1)[2] + 1e-6) pts.push([p[0], p[1], s]);
    if (i && i < roh.length - 1) {
      const n = kn[i - 1], Z = ZUGANG_AN.get(n);
      const g = winkel(roh[i - 1], p, roh[i + 1]);
      if (Z) marken.push({ s, art: 'zugang', knoten: n, name: Z.name, v: SCHRITT });
      if (GRAD[n] > 2) marken.push({ s, art: 'kreuzung', knoten: n, v: Z ? SCHRITT : LANGSAM }); else if (!Z && g > 15) marken.push({ s, art: 'knick', knoten: n, v: LANGSAM });
      if (GRAD[n] > 2 || g > 30) eng.push({ s, knoten: n, gerade: g < 30, von: stuecke[i - 1], nach: stuecke[i] });
    }
  });
  // Anfang oder Ende liegt schon in einer Kreuzung, ohne über ihre Mitte zu führen
  for (const [P, k, ende] of [[A, a, 0], [B, b, 1]]) for (const [n, d] of [[k.a, P.s], [k.b, k.l - P.s]]) if (GRAD[n] > 2 && d < HALT[n] && !kn.includes(n)) eng.push(ende ? { s: s + d, knoten: n, von: B.kante } : { s: -d, knoten: n, nach: A.kante });
  return { pts, len: s, marken: marken.sort((x, y) => x.s - y.s), eng: eng.sort((x, y) => x.s - y.s), stuecke };
}
/** Punkt auf der Gangmitte bei s Feldern */
export function punkt(w, s) {
  const P = w.pts; s = Math.max(0, Math.min(w.len, s));
  let i = 1; while (i < P.length - 1 && P[i][2] < s) i++;
  if (P.length < 2) return [P[0][0], P[0][1]];
  const a = P[i - 1], b = P[i], f = (s - a[2]) / (b[2] - a[2] || 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
}
const RUND = 1.3; // so weit vor und hinter einem Knick lenkt ein Fahrzeug
/** Stelle eines Fahrzeugs: quer Felder rechts der Mitte (Rechtsverkehr: positiv), → { x, y, w: Fahrtrichtung in Bogenmaß } */
export function stelle(w, s, quer = 0) {
  const [x, y] = punkt(w, s), a = punkt(w, s - RUND), b = punkt(w, s + RUND), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
  return { x: x - dy * quer, y: y + dx * quer, w: Math.atan2(dy, dx) };
}
