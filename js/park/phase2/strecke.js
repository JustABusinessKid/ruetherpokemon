// Park-Welt, Paket „phase2“: die zwei Schienenbahnen der fertigen „Naturgewalt“, ohne DOM. Punkte [x, y in Feldern, Höhe in Metern]; das Tempo kommt aus Fallhöhe und
// Reibung, nicht aus einer Tabelle. art/park/phase2/massiv.py liest dieselben Punkte (über node) und schneidet danach Schluchten und Tunnel in den Fels.
import { F, huelle } from './flaeche.js';

export const JE_M = 0.35; // so viele Felder rückt ein Meter Höhe im Bild nach oben (Schrägblick; Berg, Schienen und Züge gleich)
const G = 9.81, STUFE = 0.5; // Meter je Schritt
// glatt: Die Linie wird über so viele Meter gerundet (die Punkte ziehen dann nur noch): Damit bleiben die Kräfte unter 4,5 g und über -1,2 g
// zug: [ab Punkt, bis Punkt, m/s] zieht (Lift) · bremst: [ab Punkt, bis m/s, Verzögerung m/s²] · tunnel: [[ab Punkt, bis Punkt]] · taeler: Punkte, an denen Wasser hochschießt
const ROH = {
  bahn: { form: 'phase2-fels', wagen: [7, 2.4], reibung: 0.03, glatt: 10, zug: [2, 6, 7.5], bremst: [30.6, 7, 8], tunnel: [], taeler: [9.5, 14, 18.8, 24, 28.7],
    p: [[52, 336, 2], [62, 336, 2], [71, 335, 2], [78.2, 327.4, 3.1], [79, 294.5, 10.2], [77.5, 261.2, 73.4], [76.7, 242.8, 72.3], [72.4, 239.1, 58.3], [68, 240.7, 25.9], [50.9, 237.7, 5.1], [26.9, 235.9, 5], [9.7, 236.3, 27.4], [7.2, 248.5, 72.7], [4, 263.5, 16.3], [5.4, 288.5, 1.3], [5.2, 312.7, 15.9], [5.2, 328.6, 66.5], [5.8, 345, 33.6], [5.5, 357.3, 9.2], [10.1, 377.8, 2], [14.7, 394.2, 12.9], [28.6, 401.7, 30.8], [48.9, 405.4, 28.8], [61.4, 407.2, 9.7], [76.8, 401, 3.4], [89.7, 392, 10], [90.9, 374.4, 24.8], [85, 355.4, 21.2], [75.7, 349.4, 6.6], [57.2, 350.6, 1.8], [45.7, 352.1, 10.4], [34.1, 356.2, 14.3], [22.6, 352.3, 14.7], [21, 344, 8], [27, 337.5, 6], [38, 336, 3], [52, 336, 2]] },
  felsen: { form: 'lore', wagen: [8, 1.5], reibung: 0.03, zug: [1, 5.8, 4], bremst: [12.2, 3, 5], tunnel: [[3.8, 4.9], [6.5, 7.5], [10.5, 11.6]], taeler: [],
    p: [[38, 303, 2], [30, 303, 2], [25, 300.5, 4], [22, 294, 8], [18, 284, 13], [16, 270, 18], [24, 257, 18], [40, 253, 16], [56, 255, 14], [68, 263, 14], [72, 277, 12], [69.5, 290, 10], [61, 297.8, 8], [52, 298, 7.2], [46.5, 299, 5.6], [42, 301.4, 3], [38, 303, 2]] },
};
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
function rechne(R) { // → { m: Meter, t: Sekunden, x, y, h, v, g, i: Punktnummer mit Nachkomma } alle halben Meter
  const P = R.p, n = P.length - 1, at = i => P[((i % n) + n) % n], roh = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < 60; k++) { const t = k / 60, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; roh.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), Math.max(1.5, cr(a[2], b[2], c[2], d[2], t)), i + t]); }
  roh.push([...P[n], n]);
  const teile = roh => { const S = []; let m = 0, ziel = 0; for (let i = 1; i < roh.length; i++) { const a = roh[i - 1], b = roh[i], d = Math.hypot((b[0] - a[0]) * F, (b[1] - a[1]) * F, b[2] - a[2]); while (ziel <= m + d) { const q = d ? (ziel - m) / d : 0; S.push(a.map((w, j) => w + (b[j] - w) * q)); ziel += STUFE; } m += d; } return S; };
  let L = teile(roh); if (R.glatt) { const w = R.glatt * 3 / STUFE, K = Array.from({ length: 2 * w + 1 }, (_, i) => Math.exp(-(((i - w) * STUFE / R.glatt) ** 2) / 2)), sum = K.reduce((a, b) => a + b); const N = L.length, rund = L.map((p, i) => { const o = [0, 0, 0, p[3]]; K.forEach((g, j) => { const q = L[((i + j - w) % N + N) % N]; for (let a = 0; a < 3; a++) o[a] += q[a] * g / sum; }); o[2] = Math.max(1.5, o[2]); return o; }); L = teile([...rund, [...rund[0].slice(0, 3), n]]); }
  const S = L.map(([x, y, h, i], k) => ({ m: k * STUFE, x, y, h, i }));
  let v = 2, t = 0; S.forEach((p, k) => { if (k) { const q = S[k - 1]; v = Math.sqrt(Math.max(4, v * v - 2 * G * (p.h - q.h) - 2 * G * R.reibung * STUFE)); if (p.i < R.zug[1]) v = p.i < R.zug[0] ? Math.min(R.zug[2], 2 + p.m / 8) : R.zug[2]; if (p.i > R.bremst[0]) v = Math.max(Math.min(R.bremst[1], v, 2 + (S.at(-1).m - p.m) / 4), Math.sqrt(Math.max(0, v * v - 2 * R.bremst[2] * STUFE))); t += STUFE / v; } p.v = v; p.t = t; });
  S.forEach((p, k) => { const N = S.length, a = S[(k - 6 + N) % N], b = S[(k + 6) % N], q = v => v * p.v * p.v / G / 9, z = 1 + q(a.h + b.h - 2 * p.h), u = Math.hypot(q((a.x + b.x - 2 * p.x) * F), q((a.y + b.y - 2 * p.y) * F)); p.g = z < 0 && -z > u / 2 ? z : Math.hypot(z, u); }); // Kraft im Sitz, gemessen über sechs Meter Schiene; die Schienen liegen in der Kurve schräg
  return S;
}
export const BAHN = Object.fromEntries(Object.entries(ROH).map(([id, R]) => { const S = rechne(R), v = Math.max(...S.map(p => p.v)); return [id, { id, ...R, S, laenge: S.at(-1).m, zeit: S.at(-1).t, kmh: Math.round(v * 3.6), hoch: Math.max(...S.map(p => p.h)), nach: i => S.find(p => p.i >= i)?.m ?? 0, imTunnel: p => R.tunnel.some(([a, b]) => p.i >= a && p.i <= b) }]; }));
export const beiMeter = (B, m) => B.S[Math.max(0, Math.min(B.S.length - 1, Math.round(m / STUFE)))];
export function beiZeit(B, t) { let a = 0, z = B.S.length - 1; while (z - a > 1) { const k = (a + z) >> 1; if (B.S[k].t < t) a = k; else z = k; } const p = B.S[a], q = B.S[z]; return p.m + (q.m - p.m) * Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1))); }
/** Alle Wagen, der vorderste zuerst; Bildlage schon mit Höhe: { x, y, h, rx, ry, eng, p } */
export function wagen(B, m) {
  return Array.from({ length: B.wagen[0] }, (_, i) => { const rund = v => beiMeter(B, (v + B.laenge) % B.laenge), s = m - i * B.wagen[1] * F, p = rund(s), a = rund(s - 1.5), b = rund(s + 1.5), rx = b.x - a.x, ry = b.y - a.y - (b.h - a.h) * JE_M; return { x: p.x, y: p.y - p.h * JE_M, h: p.h, rx, ry, eng: Math.max(0.35, Math.min(1, Math.hypot(rx, ry) * F / 3)), p }; });
}
const inhalt = l => Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
export const grundflaeche = B => inhalt(huelle(B.S.map(p => [p.x, p.y]))) * F * F; // m², gemessen wie in flaeche.js
