// Park-Paket „bahnen“: die Fahrzeuge als Pixelbilder von oben. Jede Bauform ist einmal nach rechts fahrend gemalt; gedreht wird Punkt für Punkt auf dem Raster der Karte
// (48 Richtungen, vier Verkürzungen für Steigung und Sturz), Kante und Licht kommen danach dazu: von links oben, wie auf den Karten. Jedes Bild entsteht einmal und bleibt liegen.
import { rnd } from '../../ibiza/kern.js';

const DOM = () => typeof document !== 'undefined', INK = '#1E2A22';
const HAUT = ['#F6C9A8', '#E8B48C', '#C98F62', '#8E5D3B'], HAAR = ['#3A2A20', '#6B4526', '#C99A4A', '#1F1C1A', '#A33A22', '#8C8C8C'], STOFF = ['#C8503C', '#3F6FB5', '#E8B23A', '#3F8F5A', '#7A4FA0', '#E8E2D0', '#2F6F78', '#D9772B'];
// Ein Gast von oben: Schultern, Kopf, bei arme die Hände in der Luft
function gast(g, x, y, z, arme) {
  g.fillStyle = STOFF[Math.floor(rnd(z, 1) * 8)]; g.fillRect(x - 4, y - 5, 7, 10);
  g.fillStyle = HAUT[Math.floor(rnd(z, 2) * 4)]; g.fillRect(x - 2, y - 3, 6, 6); if (arme) { g.fillRect(x + 3, y - 7, 5, 3); g.fillRect(x + 3, y + 4, 5, 3); }
  g.fillStyle = HAAR[Math.floor(rnd(z, 3) * 6)]; g.fillRect(x - 3, y - 3, 4, 6);
}
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const vieleck = (g, c, l) => { g.fillStyle = c; g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const kreis = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
// form → { l, b: Maße in Punkten, sitze: [[x, y]], male(g, o) }: o.i Wagen, o.n Wagenzahl. +x ist vorn
const F = {
  presse: { l: 76, b: 48, sitze: [[14, -15], [14, 0], [14, 15], [-14, -15], [-14, 0], [-14, 15]], male(g, o) { // Messing und Schwarz, vorn der Pressenkopf
    R(g, '#26262A', -36, -9, 72, 18); R(g, '#C99A3A', -36, -2, 72, 4); for (const x of [-26, 2]) { R(g, '#17171A', x, -23, 24, 46); R(g, '#C99A3A', x + 21, -23, 3, 46); R(g, '#8E2F22', x + 1, -21, 5, 42); }
    if (!o.i) { R(g, '#C99A3A', 26, -20, 11, 40); R(g, '#F0CF7A', 26, -20, 11, 4); for (const y of [-14, -5, 4, 13]) R(g, '#17171A', 30, y, 4, 4); } else R(g, '#6B6B70', 32, -4, 6, 8); } },
  lok: { l: 62, b: 40, sitze: [[8, -9], [8, 9], [-14, -9], [-14, 9]], male(g, o) { // kleine Dampflok auf Kupferschienen
    if (!o.i) { R(g, '#2A2320', 0, -14, 30, 28); for (const x of [6, 15, 24]) R(g, '#D9853B', x, -14, 3, 28); kreis(g, '#17171A', 21, 0, 7); kreis(g, '#4A4A50', 21, 0, 4); R(g, '#B8322A', 28, -17, 4, 34); R(g, '#FFE58A', 29, -4, 3, 8); R(g, '#7A3A1E', -30, -18, 30, 36); R(g, '#D9853B', -30, -18, 30, 3); R(g, '#D9853B', -30, 15, 30, 3); }
    else { R(g, '#7A3A1E', -30, -18, 58, 36); R(g, '#D9853B', -30, -18, 58, 3); R(g, '#D9853B', -30, 15, 58, 3); R(g, '#3A2118', -24, -14, 46, 28); } } },
  schwinge: { l: 48, b: 62, sitze: [[0, -25], [0, -14], [0, 14], [0, 25]], male(g, o) { // Sitze links und rechts der Schiene
    R(g, '#8E3022', -24, -4, 48, 8); R(g, '#C9A24B', -8, -9, 18, 18); for (const s of [-1, 1]) { R(g, '#245E5C', -11, s < 0 ? -31 : 8, 18, 23); R(g, '#3F8F86', -9, s < 0 ? -30 : 9, 13, 21); R(g, '#E8C25A', 5, s < 0 ? -30 : 9, 3, 21); }
    if (!o.i) { vieleck(g, '#C9A24B', [[8, -14], [24, -6], [24, 6], [8, 14]]); R(g, '#1E6B52', 14, -6, 5, 4); R(g, '#1E6B52', 14, 2, 5, 4); } } },
  lore: { l: 38, b: 30, sitze: [[4, -7], [4, 7]], male(g, o) { // Forscherzug aus Holz
    if (!o.i) { R(g, '#2F4A3A', -17, -13, 34, 26); R(g, '#C9A24B', 4, -13, 3, 26); kreis(g, '#17171A', 11, 0, 5); R(g, '#FFE58A', 15, -3, 3, 6); R(g, '#8A5D36', -15, -11, 14, 22); return; }
    R(g, '#8A5D36', -17, -14, 34, 28); R(g, '#5C3A20', -14, -11, 28, 22); R(g, '#B9854E', -17, -14, 34, 3); R(g, o.i % 2 ? '#B03B2B' : '#2F6B4F', -8, -10, 6, 20); } },
  gondel: { l: 38, b: 26, sitze: [[7, -5], [7, 5], [-7, -5], [-7, 5]], male(g) { R(g, '#C98A3A', -17, -11, 34, 22); R(g, '#7A4A22', -14, -9, 28, 18); for (const x of [-7, 7]) for (const y of [-5, 5]) kreis(g, '#2F8F86', x, y, 4); R(g, '#E8C25A', -19, -3, 4, 6); R(g, '#E8C25A', 15, -3, 4, 6); } },
  flieger: { l: 68, b: 46, sitze: [[12, -13], [12, 13], [-18, -13], [-18, 13]], male(g, o) { // man liegt darin, Kopf voran
    R(g, '#3A6F96', -32, -5, 64, 10); for (const x of [-32, -2]) for (const y of [-21, 5]) { R(g, '#DCEBF5', x, y, 30, 16); R(g, '#8FC3E0', x + 2, y + 2, 25, 12); } if (!o.i) { vieleck(g, '#F4F8FB', [[24, -12], [33, 0], [24, 12]]); R(g, '#E8A33A', 28, -2, 5, 4); } } },
  eis: { l: 36, b: 32, sitze: [[2, -7], [2, 7]], male(g, o) { R(g, '#2E5F86', -17, -15, 34, 30); R(g, '#A9DCF2', -17, -15, 34, 3); R(g, '#A9DCF2', -17, 12, 34, 3); R(g, '#1B3A54', -13, -11, 26, 22); if (!o.i) { vieleck(g, '#DDF3FC', [[8, -14], [18, 0], [8, 14]]); R(g, '#FFE58A', 13, -2, 4, 4); } } },
  rundboot: { l: 58, b: 58, sitze: [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * 1.047) * 17, Math.sin(i * 1.047) * 17]), male(g) { kreis(g, '#1F2C34', 0, 0, 28); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#E8A33A' : '#33454F'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 27, i * 0.5236, (i + 1) * 0.5236); g.fill(); } kreis(g, '#52656E', 0, 0, 22); for (let i = 0; i < 6; i++) kreis(g, '#2C4A8A', Math.cos(i * 1.047) * 17, Math.sin(i * 1.047) * 17, 4); kreis(g, '#C9C2AE', 0, 0, 6); kreis(g, '#7A7F86', 0, 0, 3); } },
  kahn: { l: 92, b: 46, sitze: [[22, -9], [22, 9], [4, -9], [4, 9], [-14, -9], [-14, 9], [-32, -9], [-32, 9]], male(g) { vieleck(g, '#5C3A20', [[-44, -16], [-36, -21], [22, -21], [45, 0], [22, 21], [-36, 21], [-44, 16]]); vieleck(g, '#9C6A3A', [[-40, -13], [-34, -17], [20, -17], [39, 0], [20, 17], [-34, 17], [-40, 13]]); for (const x of [-38, -20, -2, 16]) R(g, '#6E4526', x, -16, 5, 32); R(g, '#FFE58A', 33, -3, 6, 6); } },
  barkasse: { l: 126, b: 60, sitze: [-1, 1].flatMap(s => [34, 14, -6, -26].flatMap(x => [[x, s * 9], [x, s * 19]])), male(g) { vieleck(g, '#16303A', [[-62, -28], [38, -28], [62, 0], [38, 28], [-62, 28]]); vieleck(g, '#2F6F78', [[-58, -25], [36, -25], [57, 0], [36, 25], [-58, 25]]); vieleck(g, '#B9854E', [[-54, -20], [33, -20], [49, 0], [33, 20], [-54, 20]]); for (const x of [28, 8, -12, -32]) R(g, '#5C3A20', x, -20, 5, 40); R(g, '#7A4A22', -54, -9, 12, 18); kreis(g, '#C9A24B', -46, 0, 4); R(g, '#FFE58A', 48, -2, 5, 5); } },
  barke: { l: 92, b: 28, sitze: [22, 9, -4, -17].flatMap(x => [[x, -5], [x, 5]]), male(g) { vieleck(g, '#8A6A22', [[-45, 0], [-38, -12], [36, -12], [45, 0], [36, 12], [-38, 12]]); vieleck(g, '#E8C25A', [[-42, 0], [-36, -10], [34, -10], [42, 0], [34, 10], [-36, 10]]); R(g, '#7A5A1E', -30, -7, 60, 14); R(g, '#3F6FB5', -40, -2, 6, 4); R(g, '#B03B2B', 35, -2, 5, 4); } },
  einbaum: { l: 92, b: 28, sitze: [24, 11, -2, -15, -28].flatMap(x => [[x, -5], [x, 5]]), male(g) { vieleck(g, '#7A5A1E', [[-44, 0], [-37, -12], [34, -12], [45, 0], [34, 12], [-37, 12]]); vieleck(g, '#C9A24B', [[-41, 0], [-35, -10], [32, -10], [42, 0], [32, 10], [-35, 10]]); R(g, '#4A3214', -34, -7, 66, 14); } },
  schlitten: { l: 92, b: 34, sitze: [20, 4, -12, -28].flatMap(x => [[x, -7], [x, 7]]), male(g) { R(g, '#3F6F96', -44, -16, 78, 3); R(g, '#3F6F96', -44, 13, 78, 3); vieleck(g, '#7A3A1E', [[-42, -12], [30, -12], [44, 0], [30, 12], [-42, 12]]); R(g, '#E9DFC8', -38, -9, 64, 18); for (const x of [-30, -14, 2, 18]) R(g, '#B03B2B', x, -9, 4, 18); R(g, '#FFE58A', 36, -2, 5, 5); } },
};
export const FORMEN = F;
export const sitzplaetze = form => F[form]?.sitze || [];

// ---------- Drehen auf dem Raster ----------
const N = 48, VOR = new Map(), DUNKEL = 0.62, HELL = 1.28;
const roh = (key, f) => { let q = VOR.get(key); if (!q) { if (VOR.size > 1400) VOR.clear(); VOR.set(key, q = f()); } return q; };
function quelle(form, o) { const D = F[form], w = D.l + 4, h = D.b + 4, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.translate(w / 2, h / 2);
  if (o.unten) { g.fillStyle = '#2B2F33'; g.fillRect(-D.l / 2 + 2, -D.b / 2 + 4, D.l - 4, D.b - 8); g.fillStyle = '#6B7076'; for (const x of [-0.32, 0.2]) for (const y of [-0.42, 0.24]) g.fillRect(D.l * x, D.b * y, D.l * 0.14, D.b * 0.18); g.fillStyle = '#4A4F55'; g.fillRect(-D.l / 2 + 4, -3, D.l - 8, 6); }
  else { D.male(g, o); if (!o.leer) D.sitze.forEach(([x, y], i) => { if (!o.frei?.includes(i) && rnd(o.saat, i, 9) < 0.93) gast(g, Math.round(x), Math.round(y), o.saat * 31 + i, o.arme && rnd(o.saat, i, 8) < 0.7); }); if (o.kanister) for (const [x, y] of D.sitze) { g.fillStyle = '#1B5E68'; g.fillRect(x - 4, y - 4, 9, 8); g.fillStyle = '#3FC1B0'; g.fillRect(x - 3, y - 3, 7, 6); g.fillStyle = '#D9F5EE'; g.fillRect(x + 1, y - 2, 2, 2); } } // Prüffahrt: ein Kanister Wasser auf jedem Platz
  return { w, h, d: g.getImageData(0, 0, w, h).data }; }
// Bild eines Wagens: a Richtung im Bogenmaß, eng 0..1 (von oben gesehen kürzer, wenn er steigt oder stürzt)
function bild(form, a, eng, o) {
  const i = ((Math.round(a / 6.2832 * N) % N) + N) % N, e = Math.max(1, Math.round(Math.max(0.3, eng) * 4)), wer = `${form}|${o.i === 0 ? 0 : 1 + o.i % 2}|${o.kanister ? 'k' : o.leer ? 'l' : o.saat}|${o.arme ? 1 : 0}|${o.unten ? 1 : 0}|${o.frei || ''}|${o.mal || 1}`;
  return roh(`${wer}|${i}|${e}`, () => {
    const Q = roh(wer, () => quelle(form, o)), w = i / N * 6.2832, c = Math.cos(w), s = Math.sin(w), m = o.mal || 1, k = e / 4 * m, r = Math.ceil(Math.hypot(Q.w * k, Q.h * m) / 2) + 2, n = 2 * r, cv = Object.assign(document.createElement('canvas'), { width: n, height: n }), g = cv.getContext('2d'), I = g.createImageData(n, n), d = I.data, da = new Uint8Array(n * n);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = x - r + 0.5, Y = y - r + 0.5, qx = Math.floor((X * c + Y * s) / k + Q.w / 2), qy = Math.floor((-X * s + Y * c) / m + Q.h / 2); if (qx < 0 || qy < 0 || qx >= Q.w || qy >= Q.h) continue; const p = (qy * Q.w + qx) * 4; if (Q.d[p + 3] < 128) continue; const z = (y * n + x) * 4; d[z] = Q.d[p]; d[z + 1] = Q.d[p + 1]; d[z + 2] = Q.d[p + 2]; d[z + 3] = 255; da[y * n + x] = 1; }
    const an = (x, y) => x >= 0 && y >= 0 && x < n && y < n && da[y * n + x];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const z = (y * n + x) * 4; if (da[y * n + x]) { const f = !an(x - 1, y) || !an(x, y - 1) ? HELL : !an(x + 1, y) || !an(x, y + 1) ? DUNKEL : 1; if (f !== 1) for (let j = 0; j < 3; j++) d[z + j] = Math.min(255, d[z + j] * f + (f > 1 ? 14 : 0)); } else if (an(x - 1, y) || an(x + 1, y) || an(x, y - 1) || an(x, y + 1)) { d[z] = 30; d[z + 1] = 42; d[z + 2] = 34; d[z + 3] = 255; } }
    g.putImageData(I, 0, 0); return { cv, r };
  });
}
const schwarz = B => (B.s ||= (() => { const c = Object.assign(document.createElement('canvas'), { width: B.cv.width, height: B.cv.height }), g = c.getContext('2d'); g.drawImage(B.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0B1016'; g.fillRect(0, 0, c.width, c.height); return c; })());
// w: Wagen aus plan.js (Felder), o: { i, saat, leer, arme, frei, mal: so viel größer als sonst }. Mitte auf ganzen Punkten
export function maleWagen(g, form, w, o) { if (!DOM()) return; const B = bild(form, Math.atan2(w.ry, w.rx) + (o.drehung || 0), w.eng ?? 1, { ...o, unten: !!w.kopf }); g.drawImage(B.cv, Math.round(w.x * 32) - B.r, Math.round(w.y * 32) - B.r); }
export const SCHATTEN = [5.5, 2.75]; // Punkte je Meter Höhe, wie auf der gebackenen Karte
export function maleSchatten(g, form, w, o) { if (!DOM()) return; const B = bild(form, Math.atan2(w.ry, w.rx) + (o.drehung || 0), w.eng ?? 1, { ...o, unten: !!w.kopf }), h = Math.max(0.6, w.h); g.globalAlpha = Math.max(0.14, 0.34 - h * 0.005); g.drawImage(schwarz(B), Math.round(w.x * 32 + h * SCHATTEN[0]) - B.r, Math.round(w.y * 32 + h * SCHATTEN[1]) - B.r); g.globalAlpha = 1; }

// ---------- Teilchen: Dampf, Funken, Gischt, Schnee, Gold ----------
const ART = { dampf: { f: ['#FFFFFF', '#E6EEF2', '#C9D6DE'], ms: 1500, g: [5, 15], v: 26, auf: -18, a: 0.62 }, rauch: { f: ['#8B8480', '#6A6462', '#A8A09A'], ms: 1700, g: [5, 13], v: 16, auf: -20, a: 0.55 }, funke: { f: ['#FFE58A', '#FF9A2E', '#FFF6C8'], ms: 520, g: [3, 1], v: 120, auf: 40, a: 1 },
  gischt: { f: ['#FFFFFF', '#BFE6F2', '#7FC6DC'], ms: 800, g: [3, 5], v: 90, auf: -30, a: 0.9 }, schnee: { f: ['#FFFFFF', '#DDEFF8'], ms: 1400, g: [3, 3], v: 30, auf: 12, a: 0.95 }, gold: { f: ['#FFE58A', '#F2C94C', '#FFFFFF'], ms: 1100, g: [2, 3], v: 34, auf: -12, a: 1 }, sand: { f: ['#E0C080', '#C9A45E'], ms: 900, g: [3, 3], v: 14, auf: 70, a: 0.95 },
  nebel: { f: ['#C9D6DE', '#A9BCC8'], ms: 2600, g: [12, 26], v: 10, auf: -3, a: 0.2 }, blitz: { f: ['#FFFFFF', '#9FD8FF', '#6FB8FF'], ms: 260, g: [4, 2], v: 160, auf: 0, a: 1 }, eis: { f: ['#E8FBFF', '#7FE0FF'], ms: 700, g: [3, 2], v: 40, auf: 0, a: 1 } };
const P = [], VOLL = 260; let nr = 0;
export const teilchen = () => P.length;
// n Teilchen der Art an (x, y) in Feldern; weit: Streuung in Feldern, mit: [vx, vy] in Punkten je Sekunde
export function stoss(art, karte, x, y, n = 8, { weit = 0.4, mit = [0, 0], v = 1 } = {}) { const A = ART[art]; for (let i = 0; i < n; i++) { if (P.length >= VOLL) P.shift(); const z = ++nr, a = rnd(z, 1) * 6.283, s = (0.3 + 0.7 * rnd(z, 2)) * A.v * v; P.push({ art, karte, x: (x + (rnd(z, 3) - 0.5) * 2 * weit) * 32, y: (y + (rnd(z, 4) - 0.5) * 2 * weit) * 32, vx: Math.cos(a) * s + mit[0], vy: Math.sin(a) * s * 0.7 + A.auf + mit[1], t: 0, ms: A.ms * (0.6 + 0.6 * rnd(z, 5)), f: A.f[Math.floor(rnd(z, 6) * A.f.length)] }); } }
export function teilchenTakt(dt) { for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt; if (p.t >= p.ms) { P.splice(i, 1); continue; } const s = dt / 1000; p.x += p.vx * s; p.y += p.vy * s; p.vx *= 1 - 1.6 * s; p.vy *= 1 - 1.6 * s; } }
export function maleTeilchen(g, karte, v) { for (const p of P) { if (p.karte !== karte || p.x < v.x0 * 32 - 30 || p.x > v.x1 * 32 + 30 || p.y < v.y0 * 32 - 30 || p.y > v.y1 * 32 + 30) continue; const A = ART[p.art], q = p.t / p.ms, s = Math.round(A.g[0] + (A.g[1] - A.g[0]) * q); g.globalAlpha = A.a * (1 - q * q); g.fillStyle = p.f; g.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s); if (s > 5) g.fillRect(Math.round(p.x - s / 2) + 2, Math.round(p.y - s / 2) - 2, s - 4, s + 4); } g.globalAlpha = 1; }
export const leereTeilchen = () => { P.length = 0; };
