// Belegschaft: Fahrzeuge der Belegschaft in den Servicegängen (Mannschaftswagen zum Schichtwechsel, die gemeldeten Warenfahrten der Simulation) und Bogdans Enten im Kanal.
// Der allgemeine Gangverkehr gehört dem Paket gaenge. Die Simulation fährt 750 Meter je Parkminute; zu sehen sind echte 45 km/h, darum dauert eine Fahrt hier länger als ihr Dienstbeginn.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { park, personal } from '../simwelt.js';
import { weg } from '../sim/betrieb/index.js';
import { KNOTEN } from '../sim/betrieb/gaenge.js';
import { anzug } from './kleidung.js';
import { enten } from './hinten.js';

const M = 1.28, V = 9, RECHTS = 0.78, SITZE = 8, TAKT = 2.2, KARTE = 'park-gaenge', PLATZ = [1, 4, 7, 2, 5, 0, 3, 6]; // Meter je Feld, Felder je Sekunde, Spur rechts der Mitte, Sekunden zwischen zwei Wagen
export const ABFAHRT = [[397, 'frueh', 1], [547, 'haupt', 1], [787, 'spaet', 1], [899, 'frueh', -1], [1319, 'spaet', -1], [1327, 'nacht', 1]], DAUER = 30; // Minute, Schicht, hin oder zurück
export const bahnAus = l => { const p = l.filter((q, i) => !i || Math.hypot(q[0] - l[i - 1][0], q[1] - l[i - 1][1]) > 0.05), cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])); return { p, cum, l: cum.at(-1) }; };
export function auf({ p, cum, l }, s) { // Punkt und Richtung, rechts der Mitte; in Kurven weich
  const roh = t => { const c = Math.max(0, Math.min(l, t)); let i = 1; while (i < cum.length - 1 && cum[i] < c) i++; const n = cum[i] - cum[i - 1] || 1, k = (c - cum[i - 1]) / n; return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k]; };
  const [ax, ay] = roh(s - 1.1), [bx, by] = roh(s + 1.1), n = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / n, dy = (by - ay) / n, [x, y] = roh(s); return { x: x - dy * RECHTS, y: y + dx * RECHTS, dx, dy };
}
/** Die Wagen eines Schichtwechsels: je Zugang zu acht, nach Kleidung geordnet, die Ziele gemischt. leute = personal(k), z = Stand des Moduls betrieb */
export function kolonne(z, leute, schicht, richtung) {
  const g = new Map(), wege = new Map();
  for (const q of leute) { if (q.id.split(':')[1] !== schicht) continue; const w = wege.get(q.station) || wege.set(q.station, weg(z, q.station)).get(q.station); if (w.aussen || !w.zugang || w.unten.length < 4) continue; const key = w.zugang; (g.get(key) || g.set(key, { unten: w.unten, l: [] }).get(key)).l.push(q); }
  const out = [];
  for (const { l } of g.values()) l.sort((a, b) => (a.kleid < b.kleid ? -1 : a.kleid > b.kleid ? 1 : 0));
  for (const [key, { unten, l }] of g) for (let i = 0, je = Math.ceil(l.length / Math.ceil(l.length / SITZE)); i < l.length; i += je) { const wer = l.slice(i, i + je); if (wer.length < 3) continue; const p = unten.slice(1).map(([x, y]) => [x / M, y / M]); out.push({ id: `${key}|${i}`, wer: wer.reduce((a, q, j) => { a[PLATZ[j]] = anzug(q.kleid, q.id); return a; }, []), bahn: bahnAus(richtung < 0 ? p.reverse() : p), s: 0, v: 0 }); }
  return out.sort((a, b) => hashStr(a.id) - hashStr(b.id)).map((w, i) => ({ ...w, ab: i * TAKT }));
}

let S = null; // { was: Tag und Schicht, l: Wagen, ware: Fahrtnummer → Wagen, min }
export const flotte = () => S; // nur Tests
function neu(c, plan, tag) { const z = park(c.kx())?.z.m.betrieb, el = plan ? (c.L.min - plan[0]) * 5 : 0; S.was = plan ? `${tag}|${plan[0]}` : ''; S.l = plan && z ? kolonne(z, personal(c.kx()), plan[1], plan[2]) : []; for (const w of S.l) { w.s = Math.max(0, (el - w.ab) * V); w.v = w.s ? V : 0; } }
function takt(c) {
  if (c.karte !== KARTE) { S = null; return; }
  const L = c.L, plan = ABFAHRT.findLast(([a]) => L.min >= a && L.min < a + DAUER) || null, was = plan ? `${L.tag}|${plan[0]}` : '', minute = Math.floor(L.min); S ||= { was: null, l: [], ware: new Map(), min: L.min, minute: -1 };
  if (S.was !== was) neu(c, plan, L.tag);
  if (S.minute !== minute) { // gemeldete Fahrten mit Ware und Müll: kommt eine dazu, fährt sie los
    S.minute = minute; const z = park(c.kx())?.z.m.betrieb;
    for (const f of z?.v.fahrten || []) if ((f.k === 'ware' || f.k === 'reinigung') && !f.aussen && f.kn.length > 1 && !S.ware.has(f.nr)) S.ware.set(f.nr, { id: `ware${f.nr}`, text: f.text, fahrer: anzug('arbeit', `fahrer${f.nr}`, 'rampe'), bahn: bahnAus(f.kn.map(n => KNOTEN[n].map(v => v / M))), s: 0, v: 0, ab: 0 });
  }
  const dt = Math.min(0.25, Math.max(0, (L.min - S.min) * 5)), el = plan ? (L.min - plan[0]) * 5 : 0; S.min = L.min; if (!dt) return;
  const alle = fahrend(), wir = (c.v?.st?.units || []).map(q => c.v.upos(q));
  for (const w of alle) if (w.s < w.bahn.l && (w.text || el >= w.ab)) {
    const q = w.q || auf(w.bahn, w.s), vor = (p, weit) => { const x = p.x - q.x, y = p.y - q.y, a = x * q.dx + y * q.dy; return a > 0 && a < weit && Math.abs(y * q.dx - x * q.dy) < 0.95; };
    const wer = wir.some(p => vor(p, 2.6 + w.v * 0.35)), zu = wer || alle.some(o => o !== w && o.q && o.s < o.bahn.l && o.q.dx * q.dx + o.q.dy * q.dy > 0.3 && vor(o.q, 3.9 + w.v * 0.12));
    w.v = Math.max(0, Math.min(V, w.v + (zu ? -22 : 5) * dt)); w.s = Math.min(w.bahn.l, w.s + w.v * dt); w.q = auf(w.bahn, w.s);
    if (w.text && !w.gesagt && wir.some(p => Math.hypot(p.x - w.q.x, p.y - w.q.y) < 7)) { w.gesagt = 1; c.blase?.({ x: w.q.x, y: w.q.y }, `${w.text}. Vorsicht!`); }
    else if (wer && w.v === 0 && L.ms > (w.hupt || 0)) { w.hupt = L.ms + 9000; c.blase?.({ x: w.q.x, y: w.q.y }, w.wer ? 'Wir haben Schicht!' : 'Darf ich mal?'); }
  }
}
const fahrend = () => [...S.l, ...S.ware.values()].filter(w => w.s < w.bahn.l), dran = (w, L) => { const plan = ABFAHRT.findLast(([a]) => L.min >= a); return !!w.text || (plan && (L.min - plan[0]) * 5 >= w.ab - TAKT * 3); };

// Ein Wagen von oben schräg gesehen: Ladefläche, Räder, darauf zwei Reihen Leute oder Kisten. u = zwei Bildpunkte wie bei den Figuren
function male(g, w, T, t) {
  const { x, y, dx, dy } = w.q, quer = Math.abs(dx) >= Math.abs(dy), X = x * T, Y = y * T, R = (c, a, b, bw, h) => { g.fillStyle = c; g.fillRect(Math.round(X + a * 2), Math.round(Y + b * 2), Math.max(1, Math.round(bw * 2)), Math.max(1, Math.round(h * 2))); }, r = quer ? Math.sign(dx) : Math.sign(dy), rollt = w.v > 1 && Math.floor(t / 90) % 2 ? 0.5 : 0;
  const B = quer ? 25 : 12, H = quer ? 7 : 22; // halbe Länge, halbe Tiefe
  R('rgba(16,22,26,.34)', -B - 1, -1, 2 * B + 2, 5);
  const wer = w.wer || [], gesicht = quer || r > 0, kopf = (l, a, b) => { R(l.hemd, a - 3, b - 6, 6, 5); R(l.haut, a - 3, b - 12, 6, 6); R(l.haar, a - 3, b - 13, 6, 2); if (gesicht) { R('#1E2A22', a - 2, b - 9, 1, 1); R('#1E2A22', a + 1, b - 9, 1, 1); } for (const [c, p, q, bw, h] of l.teile) if (q < -5) R(c, a + p, b + q + 4, bw, Math.min(h, -q - 5)); };
  const kiste = (a, b, i) => { const c = ['#E9E4D6', '#8FB3C9', '#D8C49A', '#E9E4D6'][i % 4]; R(c, a - 4, b - 9, 8, 8); R('rgba(0,0,0,.18)', a - 4, b - 2.5, 8, 1.5); R('rgba(255,255,255,.5)', a - 4, b - 9, 8, 1.2); };
  if (quer) {
    for (const a of [-17, 15]) { R('#1B2126', a - 3, -1 - rollt * 0.4, 6, 5); R('#8A949B', a - 1, 0.6, 2, 2); }
    R('#3B4852', -B, -9, 2 * B, 9); R('#2E6E8E', -B, -4, 2 * B, 4); R('#E8E24A', -B, -1, 2 * B, 1);
    for (let i = 0; i < 4; i++) { const a = -r * (B - 5) + r * i * 9.4; if (w.wer) { if (wer[i * 2]) kopf(wer[i * 2], a, -8); } else if (i < 3) kiste(a, -9, i); }
    if (w.wer) R('#4E5C66', -B, -7, 2 * B, 1.4);
    for (let i = 0; i < 4; i++) { const a = -r * (B - 5) + r * i * 9.4; if (w.wer) { if (wer[i * 2 + 1]) kopf(wer[i * 2 + 1], a, -3); } else if (i < 3) kiste(a, -3.4, i + 1); else kopf(w.fahrer, a, -4); }
    R('#2E6E8E', -B, -4, 2 * B, 3.2); R('#E8E24A', -B, -1.2, 2 * B, 1); // Bordwand vor den Leuten
    R('#22303A', r > 0 ? B - 2 : -B - 2, -13, 4, 13); R('#FFF2B8', r > 0 ? B + 1 : -B - 2, -4, 1.4, 2);
  } else {
    for (const b of [-H + 4, 0]) for (const a of [-B - 1, B - 1]) R('#1B2126', a, b - 2 + rollt, 2.4, 6);
    R('#3B4852', -B, -H, 2 * B, H + 2);
    if (r < 0) R('#22303A', -B, -H - 6, 2 * B, 7);
    for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const n = r > 0 ? 3 - i : i, b = -H + 8 + i * 5.2, a = s ? 5 : -5; if (w.wer) { if (wer[n * 2 + s]) kopf(wer[n * 2 + s], a, b); } else if (n) kiste(a, b, i + s); else if (s) kopf(w.fahrer, 0, b); }
    R('#2E6E8E', -B, -1, 2 * B, 4); R('#E8E24A', -B, 2, 2 * B, 1);
    if (r > 0) { R('#22303A', -B, -4, 2 * B, 5); R('#FFF2B8', -B + 1, 0, 3, 1.6); R('#FFF2B8', B - 4, 0, 3, 1.6); } else { R('#E4572E', -B + 1, 0, 3, 1.4); R('#E4572E', B - 4, 0, 3, 1.4); }
  }
}

// ---------- Dreihundertsechzig Enten im Kanal am Hansaplatz (eine davon ist zu viel) ----------
const GEGEND = [150, 118, 212, 150]; let nass = null;
function entenplatz(G) { const l = []; for (let y = GEGEND[1]; y < GEGEND[3]; y++) for (let x = GEGEND[0]; x < GEGEND[2]; x++) if (G.wasser?.(x, y) && G.wasser(x + 1, y) && G.wasser(x, y + 1) && G.wasser(x - 1, y) && G.wasser(x, y - 1)) l.push([x, y]); return l; }
export function entenListe(G, n = 361) { const l = entenplatz(G), h = hashStr('bogdan') | 0; return l.length ? Array.from({ length: n }, (_, i) => { const [x, y] = l[Math.floor(rnd(h, i) * l.length)]; return [x + rnd(h, i, 1), y + rnd(h, i, 2), rnd(h, i, 3)]; }).sort((a, b) => a[1] - b[1]) : []; }
function maleEnten(g, c) {
  const v = c.view, T = c.TILE; if (v.x1 < GEGEND[0] || v.x0 > GEGEND[2] || v.y1 < GEGEND[1] || v.y0 > GEGEND[3] || !enten(c.kx())) return;
  nass ||= entenListe(c.W.N.G.park);
  for (const [ex, ey, r] of nass) { if (ex < v.x0 - 1 || ex > v.x1 + 1 || ey < v.y0 - 1 || ey > v.y1 + 1) continue; const x = Math.round((ex + Math.sin(c.t / 2300 + r * 40) * 0.25) * T), y = Math.round((ey + Math.sin(c.t / 700 + r * 60) * 0.03) * T), d = r < 0.5 ? -1 : 1, R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(x + (d > 0 ? a : -a - w), y + b, w, h); };
    R('rgba(255,255,255,.35)', -7, 2, 15, 2); R('#F2C94C', -6, -4, 11, 6); R('#D9A92F', -6, 0, 11, 2); R('#F7DC6F', 1, -10, 7, 7); R('#E4572E', 8, -7, 3, 2); R('#1E2A22', 4, -8, 1, 2); }
}
export default { id: 'belegschaft-wagen', karten: [KARTE, 'park'], takt,
  boden(g, c) { if (c.karte === 'park') maleEnten(g, c); },
  figuren(g, c) { if (c.karte !== KARTE || !S) return; const v = c.view; for (const w of fahrend().filter(w => dran(w, c.L)).map(w => (w.q ||= auf(w.bahn, w.s), w)).sort((a, b) => a.q.y - b.q.y)) if (w.q.x > v.x0 - 3 && w.q.x < v.x1 + 3 && w.q.y > v.y0 - 3 && w.q.y < v.y1 + 3) male(g, w, c.TILE, c.t); },
  licht: c => (c.karte !== KARTE || !S ? [] : fahrend().filter(w => w.q && dran(w, c.L) && w.q.x > c.view.x0 - 6 && w.q.x < c.view.x1 + 6 && w.q.y > c.view.y0 - 6 && w.q.y < c.view.y1 + 6).map(({ q }) => [q.x + q.dx * 3, q.y + q.dy * 3, 2.6, [1, 0.94, 0.78], 0.6])) };
