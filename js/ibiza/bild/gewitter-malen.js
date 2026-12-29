// Ibiza-Welt: Malwerkstatt des Gewitters (./gewitter.js). Alles hier entsteht einmal auf Vorrat und wird danach nur noch hingelegt: Bolzen, Wolkenbank, wehende Palmen,
// Regenwand, Dampf und die harten Schatten eines Blitzes. Die Rechnungen (weg, hoehenkarte, schattenZeilen) kommen ohne DOM aus, die Bilder geben ohne DOM null zurück.
import { rnd, hashStr, REG, weltDef } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { PALMEN, KRONEN } from './kronen.gen.js';
import { SCHIRME } from './schirme.gen.js';

const H = hashStr('gewitterbild'), DOM = typeof document !== 'undefined', clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const flaeche = (w, h) => (DOM ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : null);

// ---------- Bolzen: Hauptkanal und Äste, jeder anders ----------
export const BB = 190, BH = 300, BP = 3; // Bild in Punkten, ein Punkt = drei Weltpunkte; der Fuß steht unten in der Mitte
// hoch = Länge in Punkten: Liegt das Ziel weit oben im Bild, ist der Bolzen kürzer und hat trotzdem alle Äste → [{ dick, pts: [[x, y], …] }], der erste ist der Hauptkanal von oben nach unten
export function weg(saat, hoch = BH) {
  const R = (a, b = 0) => rnd(saat, H + a, b), out = [], f = Math.max(0.45, hoch / BH);
  const zacken = (x0, y0, x1, y1, weit, id) => { let l = [[x0, y0], [x1, y1]]; for (let e = 0, a = weit; Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) > 7 && e < 8; e++, a *= 0.56) l = l.flatMap((p, i) => { if (!i) return [p]; const q = l[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], n = Math.hypot(dx, dy) || 1, s = (R(id + e * 50, i) - 0.5) * 2 * a; return [[(p[0] + q[0]) / 2 - dy / n * s, (p[1] + q[1]) / 2 + dx / n * s * 0.6], p]; }); return l; };
  const haupt = zacken(BB / 2 + (R(1) - 0.5) * 110 * f, 0, BB / 2, hoch - 1, 34 * f, 100);
  out.push({ dick: 3, pts: haupt });
  const ast = (p, dir, len, dick, id, tiefe) => { const a = dir * (0.35 + 0.75 * R(id, 1)), l = zacken(p[0], p[1], p[0] + Math.sin(a) * len, p[1] + Math.cos(a) * len, len * 0.16, id + 400); out.push({ dick, pts: l }); if (tiefe) for (let i = 0, n = 1 + Math.floor(R(id, 2) * 3); i < n; i++) ast(l[Math.floor((0.2 + 0.6 * R(id, 3 + i)) * (l.length - 1))], R(id, 7 + i) < 0.3 ? -dir : dir, len * (0.35 + 0.3 * R(id, 11 + i)), 1, id * 3 + i + 900, tiefe - 1); };
  for (let i = 0, n = 6 + Math.floor(R(2) * 5); i < n; i++) { const k = 0.06 + 0.76 * (i + R(3, i)) / n; ast(haupt[Math.floor(k * (haupt.length - 1))], R(4, i) < 0.5 ? -1 : 1, (0.25 + 0.75 * R(5, i)) * (1 - k * 0.6) * 125 * f, R(6, i) < 0.35 ? 2 : 1, 20 + i, i % 2 ? 1 : 2); }
  return out;
}
// fuss: Zum Einschlag hin wird der Strich schmal, sonst steht der Bolzen wie eine Säule da
const strich = (g, pts, breit, farbe, fuss = 1e9) => { g.fillStyle = farbe; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), d = Math.max(Math.min(breit, 2), Math.round(breit * clamp((fuss - y1) / 34 + 0.12))), o = Math.floor(d / 2); for (let j = 0; j < n; j++) g.fillRect(Math.round(x0 + (x1 - x0) * j / n) - o, Math.round(y0 + (y1 - y0) * j / n) - o, d, d); } };
export function bolzen(saat, hoch = BH) { // → { hell, nach }: der Bolzen und sein dunkles Nachbild im Auge
  if (!DOM) return null;
  const l = weg(saat, hoch), hell = flaeche(BB, hoch), g = hell.getContext('2d'), nach = flaeche(BB, hoch), n = nach.getContext('2d');
  const dick = l.filter(a => a.dick > 1);
  for (const m of [9, 7, 5, 3]) for (const a of dick) strich(g, a.pts, a.dick * m, 'rgba(104,128,255,.016)', hoch); // der Schein läuft nach außen aus
  for (const a of l) strich(g, a.pts, a.dick * 3, 'rgba(140,168,255,.12)', hoch);
  for (const a of l) strich(g, a.pts, a.dick + 2, 'rgba(196,210,255,.42)', hoch);
  for (const a of l) strich(g, a.pts, a.dick, a.dick > 1 ? '#FFFFFF' : '#EEF2FF', hoch);
  for (const a of l) if (a.dick > 1) strich(n, a.pts, a.dick + 1, '#2A1150');
  return { hell, nach };
}

// ---------- Wolkenbank am oberen Rand: einmal dunkel, einmal von innen beleuchtet ----------
export const WB = 384, WH = 64;
const rausch = (x, y, s, w) => { const xf = Math.floor(x), yf = Math.floor(y), ax = x - xf, ay = y - yf, sx = ax * ax * (3 - 2 * ax), sy = ay * ay * (3 - 2 * ay), z = (a, b) => rnd(((a % w) + w) % w, b, H + s); return (z(xf, yf) * (1 - sx) + z(xf + 1, yf) * sx) * (1 - sy) + (z(xf, yf + 1) * (1 - sx) + z(xf + 1, yf + 1) * sx) * sy; };
export function wolken() {
  if (!DOM) return null;
  const mk = farben => { const c = flaeche(WB, WH), g = c.getContext('2d'), I = g.createImageData(WB, WH), d = I.data;
    for (let y = 0; y < WH; y++) for (let x = 0; x < WB; x++) {
      // Türme: grobe Buckel, darauf feine; unten eine ausgefranste Kante, aus der Regenfahnen hängen
      const n = 0.5 * rausch(x / 32, y / 15, 1, WB / 32) + 0.3 * rausch(x / 12, y / 8, 2, WB / 12) + 0.2 * rausch(x / 6, y / 4, 3, WB / 6), oben = 0.5 * rausch(x / 32, (y - 5) / 15, 1, WB / 32) + 0.3 * rausch(x / 12, (y - 3) / 8, 2, WB / 12) + 0.2 * rausch(x / 6, (y - 1) / 4, 3, WB / 6);
      const kante = 38 + 9 * rausch(x / 24, 0, 5, WB / 24) + 5 * rausch(x / 8, 0, 6, WB / 8), licht = clamp(0.5 + (n - oben) * 3.4 + (n - 0.5) * 0.5 - y / WH * 0.32 + ((x + y) % 2) * 0.05), i = (y * WB + x) * 4;
      let f = farben[Math.min(farben.length - 1, Math.floor(licht * farben.length))], a = 255;
      if (y > kante) { const k = (y - kante) / (WH - kante), fahne = rausch(x / 5 - y / 9, 0, 7, 77) + 0.35 * rausch(x / 2 - y / 5, 0, 8, 192); f = farben[1]; a = Math.round(255 * clamp((1 - k) * (0.25 + 0.75 * fahne)) * 0.9); }
      d[i] = f[0]; d[i + 1] = f[1]; d[i + 2] = f[2]; d[i + 3] = a;
    }
    g.putImageData(I, 0, 0); return c; };
  return { dunkel: mk([[10, 16, 20], [17, 26, 31], [25, 37, 42], [36, 51, 55], [50, 68, 70], [70, 90, 88]]), hell: mk([[52, 62, 112], [86, 100, 160], [126, 144, 206], [172, 188, 238], [214, 224, 255], [250, 252, 255]]) };
}

// Vorderkante des Wolkenschattens: ausgefranst, von oben nichts bis unten ganz; kachelt. Darunter liegt eine glatte Fläche derselben Farbe
export const KANTE = { b: 128, h: 80, farbe: [14, 26, 52] };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const kantenDeckung = (x, y) => { const s = y - 26 * rausch(x / 32, 0, 21, KANTE.b / 32) - 9 * rausch(x / 8, y / 10, 22, KANTE.b / 8), a = clamp(s / (KANTE.h - 36)); return a * a * (3 - 2 * a); }; // 0..1, ohne Raster
export function wolkenkante() {
  if (!DOM) return null;
  const { b, h, farbe } = KANTE, c = flaeche(b, h), g = c.getContext('2d'), I = g.createImageData(b, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < b; x++) I.data.set([...farbe, Math.round(255 * Math.min(1, Math.floor(kantenDeckung(x, y) * 8 + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16) / 8))], (y * b + x) * 4);
  g.putImageData(I, 0, 0); return c;
}

// ---------- Palme im Wind: Wedel, die sich nach Lee legen ----------
export const PHASEN = 8; // das Bild ist so groß wie nötig, die Krone sitzt in der Mitte
const GRUEN = [['#8CC63F', '#5E9E34'], ['#4F8F34', '#3A7430'], ['#2F6430', '#234E2A']], KOHLE = [['#6B5A4C', '#4A3B31'], ['#4E4036', '#33281F'], ['#372C25', '#221A15']];
const dunkler = (c, k) => `#${[1, 3, 5].map((i, j) => Math.round(parseInt(c.slice(i, i + 2), 16) * [0.8, 1, 1.02][j] * k).toString(16).padStart(2, '0')).join('')}`;
export function palmbild(art, R, dir, kraft, phase, kohle = false, licht0 = 1) { // dir = [x, y] wohin es weht · licht0 = so hell ist der Tag gerade (die Kronen liegen über der Lichtkarte)
  if (!DOM) return null;
  const PG = Math.ceil(R * 1.2) + 5, c = flaeche(PG * 2, PG * 2), g = c.getContext('2d'), n = 11 + (art % 3), F = kohle ? KOHLE : GRUEN.map(p => p.map(c => (licht0 < 1 ? dunkler(c, licht0) : c))), rand = licht0 < 1 ? dunkler('#1C3F26', licht0) : '#1C3F26', l = [];
  for (let i = 0; i < n; i++) {
    if (kohle && rnd(art, i, H) < 0.2) continue; // verbrannt: Es stehen nur noch ein paar Stiele
    const a = rnd(art, 1, H) * 6.28 + i * 6.283 / n, peitsch = Math.sin(phase / PHASEN * 6.283 + i * 1.7) * 0.22 * kraft;
    l.push([Math.cos(a), Math.sin(a), R * (kohle ? 1.02 : 1.04) * (0.8 + 0.22 * rnd(art, i, H + 1)), peitsch, i]);
  }
  l.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1])).reverse();
  for (const [ux, uy, L, p, i] of l) {
    const licht = -(ux + uy) * 0.7, f = F[licht > 0.25 ? 0 : licht > -0.35 ? 1 : 2], pts = [];
    for (let k = 0; k <= 14; k++) { const t = k / 14, b = kraft * t * t * 0.58; let x = ux * L * t * (1 - b * 0.3) + dir[0] * L * b + -dir[1] * p * L * t * t, y = uy * L * t * (1 - b * 0.3) + dir[1] * L * b + dir[0] * p * L * t * t; const m = Math.hypot(x, y); if (m > L * 1.18) { x *= L * 1.18 / m; y *= L * 1.18 / m; } pts.push([PG + x, PG + y]); }
    for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], dx = x1 - x0, dy = y1 - y0, m = Math.hypot(dx, dy) || 1, br = (kohle ? 2 : 5.5) * Math.sin(Math.PI * Math.min(1, k / 13)) ** 0.7;
      if (!kohle || (k + i) % 3) for (const s of [-1, 1]) for (let q = 1; q <= br; q++) { g.fillStyle = q > br - 1.4 ? rand : f[(k + (s > 0)) % 2]; if (kohle) g.fillStyle = f[1]; g.fillRect(Math.round(x1 - dy / m * s * q + dx / m * q * 0.6), Math.round(y1 + dx / m * s * q + dy / m * q * 0.6), 2, 2); }
      g.fillStyle = f[1]; const j = Math.ceil(m / 2); for (let q = 0; q < j; q++) g.fillRect(Math.round(x0 + dx * q / j), Math.round(y0 + dy * q / j), 2, 2); }
  }
  g.fillStyle = kohle ? '#120E0C' : licht0 < 1 ? dunkler('#8A5D36', licht0) : '#8A5D36'; g.fillRect(PG - 3, PG - 3, 6, 6);
  return c;
}

// ---------- Kleine Flecken: Lichthof, Dampf, Rauch ----------
export function fleck(r, g, b) { if (!DOM) return null; const c = flaeche(48, 48), x = c.getContext('2d'), v = x.createRadialGradient(24, 24, 0, 24, 24, 24); for (const [k, a] of [[0, 1], [0.2, 0.75], [0.45, 0.36], [0.75, 0.1], [1, 0]]) v.addColorStop(k, `rgba(${r},${g},${b},${a})`); x.fillStyle = v; x.fillRect(0, 0, 48, 48); return c; }
export function wolkchen(farbe) { // Dampf oder Rauch als Pixelballen
  if (!DOM) return null;
  const c = flaeche(20, 20), g = c.getContext('2d'); g.fillStyle = farbe;
  for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const d = Math.min(Math.hypot(x - 7, y - 11) / 6.5, Math.hypot(x - 13, y - 10) / 6, Math.hypot(x - 10, y - 6) / 5.5); if (d < 1 && (d < 0.7 || (x + y) % 2)) { g.globalAlpha = d < 0.6 ? 0.9 : 0.55; g.fillRect(x, y, 1, 1); } }
  return c;
}
export function regenwand() { // Kante der Regenwand: oben Gischt, darunter dichte Strähnen; 128 Punkte breit, kachelt
  if (!DOM) return null;
  const c = flaeche(128, 130), g = c.getContext('2d');
  for (let i = 0; i < 620; i++) { const x = Math.floor(rnd(i, 1, H) * 128), y = 15 + rnd(i, 2, H) ** 1.5 * 96, l = 6 + rnd(i, 3, H) * 15; g.fillStyle = i % 3 ? '#B9C8D2' : '#E8F1F6'; g.globalAlpha = 0.55 * clamp((112 - y) / 80) ** 1.3 * (0.4 + 0.6 * rnd(i, 4, H)); g.fillRect(x, y, 1, l); }
  for (let i = 0; i < 260; i++) { const x = Math.floor(rnd(i, 5, H) * 128), y = 6 + Math.abs(rnd(i, 6, H) + rnd(i, 7, H) - 1) * 26, b = 1 + Math.floor(rnd(i, 8, H) * 4); g.fillStyle = '#F4FAFD'; g.globalAlpha = 0.5 * rnd(i, 9, H) * clamp(y / 14); g.fillRect(x, y, b, 1 + (i % 2)); }
  return c;
}

export function schattenfigur() { // Schatten eines Menschen im Blitzlicht, von den Füßen (links) bis zum Kopf (rechts)
  if (!DOM) return null;
  const c = flaeche(30, 14), g = c.getContext('2d'); g.fillStyle = '#060A22';
  for (const [x, y, b, h] of [[0, 2, 7, 3], [0, 9, 7, 3], [6, 3, 6, 3], [6, 8, 6, 3], [11, 3, 11, 8], [12, 1, 8, 2], [12, 11, 8, 2], [22, 5, 1, 4], [23, 4, 1, 6], [24, 3, 5, 8], [29, 4, 1, 6]]) g.fillRect(x, y, b, h);
  return c;
}

// ---------- Harte Schatten: Höhenkarte (vier Punkte je Feld) und je Blitz ein Bild ----------
export const HK = 4; // Punkte je Feld
let karteH = null;
export function hoehenkarte(G, v = null) { // G = Gitter der Außenkarte → { d: Uint8Array in Zehntel Feldern, w, h, x0, y0: Feld der linken oberen Ecke }; einmal, in einer zweiten Welt (sechsmal so groß) nur die Gegend um v
  if (v && weltDef().gewitter) return weltDef().gewitter.hoehen?.(v) || gegend(G, v); // die Welt bringt eine genaue Karte mit; bis sie da ist, genügt das Raster
  if (karteH?.G === G) return karteH;
  return (karteH = { ...hoehen(G), G });
}
function gegend(G, v, N = 14) {
  const K = karteH; if (K?.von === G && v.x0 >= K.x0 + 4 && v.y0 >= K.y0 + 4 && v.x1 <= K.x0 + K.w / HK - 4 && v.y1 <= K.y0 + K.h / HK - 4) return K;
  const x0 = Math.floor(v.x0) - N, y0 = Math.floor(v.y0) - N, w = Math.ceil(v.x1) + N - x0, h = Math.ceil(v.y1) + N - y0;
  return (karteH = { ...hoehen({ w, h, rows: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => G.rows[y0 + y]?.[x0 + x])) }), von: G, x0, y0 });
}
function hoehen(G) {
  const w = G.w * HK, h = G.h * HK, d = new Uint8Array(w * h), wand = (x, y) => x >= 0 && y >= 0 && x < G.w && y < G.h && G.rows[y][x] === '#';
  for (let y = 0; y < G.h; y++) for (let x = 0; x < G.w; x++) {
    const c = G.rows[y][x]; if (c !== '#' && c !== 'T') continue;
    let n = 0; if (c === '#') for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (wand(x + a, y + b)) n++;
    const v = c === 'T' ? 22 : n >= 5 ? 42 : 10; // Wald, Haus, Hecke
    for (let b = 0; b < HK; b++) d.fill(v, ((y * HK + b) * w) + x * HK, ((y * HK + b) * w) + x * HK + HK);
  }
  // Dachkanten glätten: Das Raster hat Stufen von einem Feld, die Häuser stehen schräg
  const q = new Uint8Array(w * h), z = new Uint8Array(w * h), r = 4, haus = i => d[i] >= 42;
  for (let y = 0; y < h; y++) for (let x = 0, s = 0; x < w + r; x++) { if (x < w && haus(y * w + x)) s++; if (x > 2 * r && haus(y * w + x - 2 * r - 1)) s--; if (x >= r) q[y * w + x - r] = s; }
  for (let x = 0; x < w; x++) for (let y = 0, s = 0; y < h + r; y++) { if (y < h) s += q[y * w + x]; if (y > 2 * r) s -= q[(y - 2 * r - 1) * w + x]; if (y >= r) z[(y - r) * w + x] = s > 40 ? 1 : 0; }
  for (let i = 0; i < d.length; i++) { if (z[i]) d[i] = 42; else if (d[i] >= 42) d[i] = 0; }
  const rund = (px, py, R, hoch, stern) => { const x0 = px / 32 * HK, y0 = py / 32 * HK, r = R / 32 * HK, k = Math.ceil(r); for (let y = -k; y <= k; y++) for (let x = -k; x <= k; x++) { const m = Math.hypot(x, y), g = stern ? r * (0.5 + 0.55 * Math.abs(Math.cos(Math.atan2(y, x) * 5.5 + stern))) : r * 0.92, X = Math.round(x0 + x), Y = Math.round(y0 + y); if (m <= g && X >= 0 && Y >= 0 && X < w && Y < h) d[Y * w + X] = Math.max(d[Y * w + X], hoch); } };
  if (!weltDef().gewitter) for (const [x, y, R, art] of PALMEN) rund(x, y + 12, R, 30, 1 + art);
  if (!weltDef().gewitter) for (const [x, y, R] of KRONEN) rund(x, y + 8, R, 24, 0);
  return { w, h, d, x0: 0, y0: 0 };
}
// Was herumsteht, ist kleiner als ein Punkt der Höhenkarte und bekommt seinen Schatten als Form: Höhe in Feldern, Abstand vom Mittelpunkt, halbe Breite je Stelle vom Fuß (0) zur Spitze (1)
const FORM = {
  schirm: [1.7, 0, t => (t < 0.24 ? 0.07 : 0.17 * Math.min(1, (1 - t) * 3 + 0.25))], // bei Gewitter zugebunden
  liege: [0.45, 0.3, t => 0.28 * Math.sqrt(1 - t * t)], tagesbett: [1.1, 0.55, () => 0.5], schild: [1.5, 0, t => (t < 0.45 ? 0.07 : 0.34)],
};
let dinge = null;
const allerlei = () => (weltDef().gewitter ? [] : dinge ||= [...SCHIRME.map(([x, y]) => ['schirm', x / 32, y / 32]),
  ...Object.values(ORTE).filter(O => O.map === 'out').flatMap(O => ['liege', 'tagesbett'].flatMap(a => (O.spots?.[a] || []).map(([x, y]) => [a, x, y]))),
  ...[...REG.punkte.values()].filter(p => p.karte === 'out' && Array.isArray(p.at) && p.zeichne?.form === 'schild').map(p => ['schild', p.at[0], p.at[1]])]);
const flach = m => clamp((weltDef().gewitter?.lichthoehe || 7) / m, 0.16, 6); // so steil fällt das Licht eines Einschlags in m Feldern Entfernung
function glatt(B) { // Die Höhenkarte ist grob: Einzelne Klötze fallen weg, Ecken runden sich (Mehrheit von neun Punkten)
  const { px, w, h } = B, q = px.slice(), N = [-w - 1, -w, -w + 1, -1, 0, 1, w - 1, w, w + 1];
  for (let y = 1; y < h - 1; y++) for (let i = y * w + 1, e = i + w - 2; i < e; i++) { let n = 0, hell = 0; for (const a of N) { const p = q[i + a]; if (p === SCHWARZ) n++; else hell = p; } if (n > 4) px[i] = SCHWARZ; else if (q[i] === SCHWARZ) px[i] = hell; }
}
function kleines(B) {
  const { licht: L, r } = B;
  for (const [art, X, Y] of allerlei()) {
    if (X < B.x0 - 9 || Y < B.y0 - 9 || X > B.x0 + B.w / r + 9 || Y > B.y0 + B.h / r + 9) continue;
    const dx = L.at ? X - L.at[0] : -L.dir[0], dy = L.at ? Y - L.at[1] : -L.dir[1], m = Math.hypot(dx, dy); if (L.at && m < (L.frei || 0.4)) continue;
    const ux = dx / m, uy = dy / m, [hoch, ab, breit] = FORM[art], len = Math.min(8, hoch / (L.at ? flach(m) : L.steil)), n = Math.ceil(len * r);
    for (let i = 0; i <= n; i++) { const b = breit(i / n), q = Math.ceil(b * r * 1.5); for (let j = -q; j <= q; j++) { const c = j / r / 1.5; if (Math.abs(c) > b) continue; const x = Math.floor((X + ux * (ab + i / r) - uy * c - B.x0) * r), y = Math.floor((Y + uy * (ab + i / r) + ux * c - B.y0) * r); if (x >= 0 && y >= 0 && x < B.w && y < B.h) B.px[y * B.w + x] = SCHWARZ; } }
  }
}
// Schattenbild für ein Licht: { at: [x, y], frei } (Einschlag: die Schatten laufen von ihm weg; frei = so viele Felder um ihn wirft nichts Schatten, sonst zerhackt die getroffene Krone ihr eigenes Licht) oder { dir: [x, y], steil } (Blitz am Himmel in Richtung dir).
// B = { x0, y0, w, h, r (Punkte je Feld), px: Uint32Array | null, zeile }. Rechnet die Zeilen von B.zeile bis bis; licht[] zählt mit, was im Schatten liegt
const naehe = (L, weit) => (L.at ? clamp(1.15 - weit / 34, 0.32, 1) : 0.42);
export const lichtBei = (L, x, y) => { const k = naehe(L, L.at ? Math.hypot(L.at[0] - x, L.at[1] - y) : 99); return `rgba(${Math.round(214 + 34 * k)},${Math.round(232 + 14 * k)},255,${(88 * k / 255).toFixed(3)})`; }; // dasselbe Licht auf freiem Boden, für Streifen neben dem Bild
// Der Ausschnitt, den die Kamera bis zum Ende des Blitzes noch zeigt, wenn sie weiterzieht wie jetzt. zug = [x, y] in Feldern je ms
export const ausblick = (v, zug, ms) => { const [x, y] = zug.map(q => clamp(q * ms, -10, 10)); return { x0: v.x0 + Math.min(0, x), y0: v.y0 + Math.min(0, y), x1: v.x1 + Math.max(0, x), y1: v.y1 + Math.max(0, y) }; };
export function schattenBild(view, licht) {
  const x0 = Math.floor(view.x0) - 1, y0 = Math.floor(view.y0) - 1, b = Math.ceil(view.x1) + 1 - x0, h = Math.ceil(view.y1) + 1 - y0, r = clamp(Math.floor(170 / b), 1, 8);
  return { x0, y0, r, sicht: { x0, y0, x1: x0 + b, y1: y0 + h }, w: b * r, h: h * r, licht, px: new Uint32Array(b * r * h * r), zeile: 0, cv: null };
}
const HELL = (a, k) => ((a << 24) | (255 << 16) | (Math.round(232 + 14 * k) << 8) | Math.round(214 + 34 * k)) >>> 0, SCHWARZ = ((168 << 24) | (34 << 16) | (10 << 8) | 6) >>> 0, WEICH = ((118 << 24) | (52 << 16) | (22 << 8) | 14) >>> 0; // WEICH: Schatten in einer zweiten Welt, dort liegen sie geglättet (./gewitter.js einschlag)
export function schattenZeilen(B, K, bis = B.h) {
  const { d, w: W, h: Hh, x0: KX = 0, y0: KY = 0 } = K, { licht: L, r } = B, S = 0.25 * HK, HOCH = 42;
  for (; B.zeile < Math.min(bis, B.h); B.zeile++) for (let i = 0, y = B.y0 + (B.zeile + 0.5) / r; i < B.w; i++) {
    const x = B.x0 + (i + 0.5) / r; let ux, uy, steil, weit;
    if (L.at) { const dx = L.at[0] - x, dy = L.at[1] - y, m = Math.hypot(dx, dy) || 0.01; ux = dx / m; uy = dy / m; steil = flach(m); weit = m; } else { [ux, uy] = L.dir; steil = L.steil; weit = 99; }
    let X = (x - KX) * HK, Y = (y - KY) * HK; const z = d[(clamp(Y | 0, 0, Hh - 1)) * W + clamp(X | 0, 0, W - 1)], n = Math.min(44, Math.ceil((HOCH - z) / (steil * 2.5)), Math.floor((weit - (L.frei || 0)) * 4) - 1); let dunkel = false;
    for (let s = 1; s <= n; s++) { X += ux * S; Y += uy * S; if (X < 0 || Y < 0 || X >= W || Y >= Hh) break; if (d[(Y | 0) * W + (X | 0)] > z + s * steil * 2.5 + (z > 20 && z < 40 ? 8 : 1)) { dunkel = true; break; } }
    const nah = naehe(L, weit);
    B.px[B.zeile * B.w + i] = dunkel ? SCHWARZ : HELL(Math.round((z > 35 ? 118 : 88) * nah + (L.at ? 96 * clamp(1 - weit / 4.5) : 0)), nah);
  }
  if (B.zeile >= B.h && !B.fertig) { B.fertig = true; glatt(B); kleines(B); }
  if (B.zeile >= B.h && !B.cv && DOM) { B.cv = flaeche(B.w, B.h); const g = B.cv.getContext('2d'), I = g.createImageData(B.w, B.h); new Uint32Array(I.data.buffer).set(weltDef().gewitter ? B.px.map(p => (p === SCHWARZ ? WEICH : p)) : B.px); g.putImageData(I, 0, 0); }
  return B.zeile >= B.h;
}
export const imSchatten = (B, x, y) => B.px[Math.floor((y - B.y0) * B.r) * B.w + Math.floor((x - B.x0) * B.r)] === SCHWARZ;
