// Park-Welt, Paket „phase2“: der Eröffnungstag der „Naturgewalt“, umschaltbar am Modell. Berg, Seen und Platz sind gebacken (art/park/phase2/massiv.py), alles, was sich
// bewegt, entsteht hier: Schienen, Züge, Wasserfälle, Fontänen, Gäste, Lichter, dazu die Fahrten der Gruppe (Achterbahn, Felsenbahn, Turm, Höhle), Zimmer und Tische.
import { wirke, rnd, MIN_MS } from '../../ibiza/kern.js';
import { male as maleFigur } from '../../ibiza/figuren.js';
import { kasten, imBild } from '../nacht/nacht.js';
import { FORMEN, maleWagen, maleSchatten } from '../bahnen/malen.js';
import { FALL } from '../bahnen/szenen.js';
import { rechne, zahl, F } from './flaeche.js';
import { Q, fertig, gesichter, nacht, saeule, wo } from './bild.js';
import { BAHN, JE_M, beiMeter, beiZeit, wagen } from './strecke.js';
import MASSIV from './massiv.gen.js';
import { FEUER, LAMPEN, TISCH } from './fest.js';

const klemm = (v, a = 0, z = 1) => Math.max(a, Math.min(z, v)), weich = q => { q = klemm(q); return q * q * (3 - 2 * q); }, INK = '#181E22';
const zwischen = (S, t) => { let i = 0; while (i < S.length - 2 && t > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], q = weich((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * q); };
// Hier wird angetippt; daneben steht, wer dort arbeitet (index.js)
export const ORT = { boote: [71, 306], ausblick: [77, 311], hotel: [64.6, 301.2], plateau: [60, 309.6], hinter: [49, 303], turm: [46, 301], felsen: [34, 306], grotte: [13.5, 309.2], bahn: [57, 333.2] };
export const AUF = 510, BIS = 1410, offen = min => min >= AUF && min < BIS; // 08:30 bis 23:30: So lange steht an jeder Station jemand, davor und danach fährt nichts und kocht keiner
const SCHLOT = MASSIV.schlot;
const WEGE = [[[81.5, 262], [82, 302], [70, 310.6], [48, 311.6], [30, 311], [20, 312.6], [30, 311], [48, 311.6], [70, 310.6], [82, 302]], [[21, 313], [27, 322], [46, 320.6], [66, 320], [67.5, 311], [52, 311.4], [38, 311]], [[66, 330.4], [49, 330.2], [32, 330.6], [29, 322.5], [47, 321], [66, 320.6]]];
const gast = (i, look = { kurz: false }) => ({ id: `phase2-gast#${i}`, def: { id: 'phase2-gast', look }, seed: 4100 + i * 137 });
const LAEUFER = Array.from({ length: 30 }, (_, i) => ({ f: gast(i), P: WEGE[i % 3], ab: Math.floor(i / 6) * 19 + (i % 6 > 2 ? 0.9 : 0) + (i % 3) * 7, dx: (i % 6 > 2 ? 0.7 : 0), dy: rnd(i, 3) * 0.8 - 0.4 }));
const REIHE = { bahn: [[62, 333.9, -1, 0, 9]], felsen: [[31, 305.2, -1, 0, 6]], turm: [[44.6, 299.6, -1, 0, 5]], boote: [[74.8, 305.4, 1, 0, 6]] }; // Warteschlangen: Kopf, Richtung, Leute
const WARTET = Object.values(REIHE).flat().flatMap(([x, y, dx, dy, n], r) => Array.from({ length: n }, (_, i) => ({ f: gast(100 + r * 20 + i), x: x + dx * i * 0.85, y: y + dy * i * 0.85 + rnd(r, i) * 0.3 })));
const KELLNER = gast(200, { kurz: false, hut: '', hemd: '#F4EFE4', hose: '#20262B', haar: '#3A2A20', hand: 'tablett' }), GRILL = gast(202, { kurz: false, hemd: '#B8322A', hose: '#33302C', haar: '#E8B23A', hut: 'kappe', hand: 'tablett' }), STILLE = gast(201, { kurz: false, hut: '', hemd: '#20262B', hose: '#3A4048', haar: '#C9572B', hand: 'tablett' }); // in der Grotte ist es Kiesewetter, am Feuer der Junge von Frau Funke, hinter dem Wasserfall eine, die kein Wort sagt
FORMEN['phase2-fels'] = { l: 72, b: 50, sitze: [[12, -13], [12, 13], [-14, -13], [-14, 13]], male(g, o) { // Basalt mit Wasseradern, vorn ein Keil aus Fels
  const v = (f, l) => { g.fillStyle = f; g.beginPath(); l.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  v('#3B444E', [[-34, -19], [-28, -24], [24, -24], [33, -14], [33, 14], [24, 24], [-28, 24], [-34, 19]]); v('#5A6672', [[-30, -17], [-26, -21], [22, -21], [28, -13], [-30, -10]]); R('#22282F', -24, -19, 46, 38); R('#3FC1D8', -33, -2, 66, 4); R('#A8ECF4', -20, -1, 12, 2); for (const x of [0, -26]) R('#7A3F2E', x, -20, 6, 40);
  if (!o.i) { v('#8C96A0', [[18, -20], [35, 0], [18, 20]]); v('#C3CBD0', [[18, -20], [35, 0], [20, -4]]); R('#FFE58A', 24, -9, 4, 5); R('#FFE58A', 24, 4, 4, 5); } } };

// ---------- was die Gruppe gerade tut ----------
let geladen = false, Z = null; // { art, t, ids, wo?, von: [[x, y]], m, v }
export const zustand = () => Z, HOEHLE = 58, SCHUB = 36, ZIMMER = 22, ESSEN = 16, MAHL = 25, VOR = 2.5;
export const dauer = (art, wo) => (wo === 'hinter' ? MAHL : ({ bahn: VOR + BAHN.bahn.zeit + 1.5, felsen: VOR + BAHN.felsen.zeit + 1.5, turm: SCHUB, boote: HOEHLE, tisch: ESSEN, zimmer: ZIMMER })[art]);
export const los = (art, wo = null, min = 0) => k => { Z = { art, wo, min, ab: k.l.ms, t: 0, m: 0, v: 0, ids: [...k.team], rufe: [] }; return 1; };
export const aus = () => { if (Z?.units) for (const [u, x, y] of Z.units) { u.x = x; u.y = y; u.versteckt = false; u.path = []; u.goal = null; } Z = null; };
const drinnen = () => Z?.art === 'boote' || Z?.art === 'zimmer' || Z?.wo === 'hinter' || Z?.wo === 'grotte';
export const weit = () => (Z ? Math.min(1, Z.t / dauer(Z.art, Z.wo)) : 1); // das Blatt läuft mit dem Bild, auch wenn das Handy ruckelt
const GAENGE = [['Suppe, sehr klar', '#D9B45A'], ['Forelle, im Vorbeifallen gefangen', '#C98F7A'], ['Moos. Es ist Petersilie.', '#5F9A4C'], ['Braten, vier Stunden geschmort', '#7A4326'], ['Eis vom Gipfel', '#EAF6FA']], gang = t => Math.max(0, Math.min(4, Math.floor(t / MAHL * 5)));
// Die Zeile unter dem Balken sagt, was gerade ist; der Satz darüber steht die ganze Fahrt und muss an jeder Stelle stimmen
const HIER = { einfahrt: 'Hinter euch wird das Tageslicht kleiner', tropfstein: 'Im Tropfsteingang', leuchten: 'Auf dem leuchtenden See', geysire: 'Zwischen den Geysiren', wasserfall: 'Durch den Wasserfall', ausfahrt: 'Vor euch wird es wieder hell' };
export function anzeige() {
  if (!Z) return ''; const t = Z.t, B = BAHN[Z.art];
  if (Z.art === 'tisch') return `${gang(t) + 1}. Gang: ${GAENGE[gang(t)][0]}`; if (Z.art === 'boote') return HIER[szeneBei(t)];
  if (Z.art === 'turm') { const h = Math.round(schubHoehe(t)); return t < 4.5 ? 'Dunkel. Wasser tropft.' : t < 8 ? 'Unter euch holt jemand Luft.' : t > 28 && h < 2 ? 'Wieder im Schacht.' : `${h} m über dem Schlot${t > 11.4 && t < 15 ? '. Da hinten liegt der Hafen.' : ''}`; }
  if (!B || t < VOR) return 'Die Bügel gehen zu'; const p = beiMeter(B, Z.m); if (!Z.v) return 'Angekommen';
  return `${p.i < B.zug[1] ? 'Der Lift klackt · ' : B.imTunnel(p) ? 'Im Tunnel · ' : p.i > B.bremst[0] ? 'Bremse · ' : ''}${Math.round(Z.v * 3.6)} km/h · ${Math.round(p.h)} m hoch · ${p.g.toFixed(1).replace('.', ',')} g`;
}
export const schubHoehe = t => zwischen([[0, 0], [8, 0], [9.2, 62], [16.5, 62], [18, 10], [19.2, 46], [20.6, 6], [21.6, 32], [23, 3], [24, 18], [25.4, 1], [28, 9], [30, 0], [99, 0]], t)[0];
// Was ohne die Gruppe fährt: Nach Feierabend läuft die angefangene Runde noch zu Ende, dann ruht es bis halb neun. Bei Gewitter steht alles gleich, und danach geht es mit der nächsten Runde weiter
const ruht = {}, pause = (id, q, bis, c) => { const sturm = !!c.L.wetter?.gewitter; return (ruht[id] = sturm || !offen(c.L.min) ? !!(ruht[id] || sturm || q >= bis || c.L.min < AUF || c.L.min > BIS + 16) : !!(ruht[id] && q < bis)); };
function zug(B, c, ab) { const q = (c.t / 1000 + ab) % (B.zeit + 26); return pause(B.id, q, B.zeit, c) ? { m: 0, q: B.zeit + 9 } : { m: q < B.zeit ? beiZeit(B, q) : 0, q }; }
export const zuege = c => [['bahn', 0], ['felsen', 9]].map(([id, ab]) => { const B = BAHN[id], eigen = Z?.art === id, m = eigen ? Z.m : zug(B, c, ab).m; return { id, B, eigen, m, W: wagen(B, m) }; });
const TAL = BAHN.bahn.taeler.map(i => { const p = beiMeter(BAHN.bahn, BAHN.bahn.nach(i)); return { m: p.m, x: p.x, y: p.y, t: p.t }; });
const hoch = (c, tal) => { const q = Z?.art === 'bahn' ? Z.t - VOR : zug(BAHN.bahn, c, 0).q, d = q - tal.t + 0.5; return d > 0 && d < 3.2 ? Math.min(1, d * 3) * klemm((3.2 - d) / 1.6) : 0; };
const klang = (c, ton) => wirke({ ton }, c.kx()), SPLASH = [{ f: 2200, f2: 300, type: 'sawtooth', t: 0.5, g: 0.05 }, { f: 160, f2: 60, type: 'triangle', t: 0.6, g: 0.14 }];

// ---------- Schienen: Schwellen, zwei Schienen, Stützen bis auf den Fels ----------
const LINIE = Object.fromEntries(Object.entries(BAHN).map(([id, B]) => [id, B.S.map((p, i) => { const G = MASSIV.schienen[id], zu = G.zu.some(([a, b]) => i >= a && i <= b), a = B.S[Math.max(0, i - 1)], b = B.S[Math.min(B.S.length - 1, i + 1)], rx = b.x - a.x, ry = b.y - a.y - (b.h - a.h) * JE_M, d = Math.hypot(rx, ry) || 1; return { x: p.x, y: p.y - p.h * JE_M, nx: -ry / d, ny: rx / d, h: p.h, boden: G.boden[Math.min(G.boden.length - 1, Math.floor(i / 10))], fuss: p.y, zu }; })]));
const FARBE = { bahn: ['#14586B', '#2B8CA3', '#EAF4F6', 11], felsen: ['#4A2E1C', '#8A5D36', '#D9A066', 8] };
function schienen(g, c, id) {
  const T = c.TILE, V = c.view, L = LINIE[id], [tief, mitte, hell, br] = FARBE[id], da = p => !p.zu && imBild(V, p.x, p.y, 3), breit = V.x1 - V.x0 > 40;
  for (let i = 0; i < L.length; i += id === 'bahn' ? 14 : 10) { // Stützen
    const p = L[i], u = p.fuss - p.boden * JE_M, h = u - p.y; if (p.zu || h < 0.5 || !imBild(V, p.x, (p.y + u) / 2, h / 2 + 2)) continue; const x = p.x * T, y = p.y * T, z = u * T, sp = Math.min(20, 5 + h * 0.8); g.lineCap = 'butt';
    for (const [f, w] of [[INK, 8], [mitte, 4]]) { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - sp, z); g.moveTo(x + 3, y); g.lineTo(x + sp, z); g.stroke(); }
    if (h > 3 && !breit) { g.strokeStyle = tief; g.lineWidth = 2; g.beginPath(); for (let q = y + 2 * T, s = 1; q < z - 8; q += 2 * T, s = -s) { const b = a => 3 + (sp - 3) * (a - y) / (z - y); g.moveTo(x - b(q), q); g.lineTo(x + b(q), q); g.moveTo(x - s * b(q), q); g.lineTo(x + s * b(Math.min(z, q + 2 * T)), Math.min(z, q + 2 * T)); } g.stroke(); }
    g.fillStyle = '#6B6F76'; g.fillRect(Math.round(x - sp - 6), Math.round(z - 4), 12, 7); g.fillRect(Math.round(x + sp - 6), Math.round(z - 4), 12, 7);
  }
  const strich = (f, w, s) => { g.strokeStyle = f; g.lineWidth = w; g.beginPath(); let an = false; for (let i = 0; i < L.length; i += breit ? 2 : 1) { const p = L[i]; if (!da(p)) { an = false; continue; } const x = p.x * T + p.nx * s, y = p.y * T + p.ny * s; if (an) g.lineTo(x, y); else g.moveTo(x, y); an = true; } g.stroke(); };
  g.lineJoin = 'round'; strich(INK, br * 2 + 7, 0); g.strokeStyle = tief; g.lineWidth = 5; g.beginPath(); for (let i = 0; i < L.length; i += breit ? 3 : 1) { const p = L[i]; if (da(p)) { g.moveTo((p.x) * T - p.nx * br, p.y * T - p.ny * br); g.lineTo(p.x * T + p.nx * br, p.y * T + p.ny * br); } } g.stroke();
  strich(mitte, 7, 0); strich(hell, 3, -br); strich(hell, 3, br);
}
function maleZug(g, c, z) {
  const G = MASSIV.schienen[z.id], T = c.TILE, sichtbar = w => { const i = z.B.S.indexOf(w.p); return !G.zu.some(([a, b]) => i >= a && i <= b); }, W = z.W.map((w, i) => ({ ...w, i, da: sichtbar(w) })).filter(w => w.da && imBild(c.view, w.x, w.y, 4));
  for (const w of W) { const b = LINIE[z.id][z.B.S.indexOf(w.p)].boden, d = Math.max(0, w.h - b); maleSchatten(g, z.B.form, { ...w, x: w.p.x + 0.172 * d, y: w.p.y + 0.086 * d - b * JE_M, h: 0.6 }, { i: w.i, saat: 60 + w.i }); }
  for (const w of [...W].sort((a, b) => a.y - b.y)) maleWagen(g, z.B.form, w, { i: w.i, saat: 60 + w.i, arme: z.eigen ? Z.v > 14 : true, leer: !z.eigen && ruht[z.id] });
  if (z.eigen) { const r = 15 / Math.max(0.5, c.v.zoom || 1) ** 0.75, L = z.W.filter(sichtbar); if (L.length) gesichter(g, c, i => { const w = z.W[Math.min(z.W.length - 1, i + (z.id === 'bahn' ? 0 : 1))]; return sichtbar(w) ? [w.x, w.y - 0.35] : [-99, -99]; }, Z.ids, r * 2); }
}

// ---------- Wasser ----------
function fall(g, c, [x0, x1, y0, y1], nr, dicht = 1) {
  const T = c.TILE, w = (x1 - x0) * T, h = (y1 - y0) * T, k = kasten(g, 1, x0 * T, y0 * T), n = Math.round(w / 5); g.globalAlpha = dicht; k('#2E86A6', -3, -4, w + 6, h + 4); k('#6CC3DA', 0, -4, w, h + 4);
  for (let i = 0; i < n * 3; i++) { const q = (c.t / (620 + rnd(i, nr) * 420) + rnd(i, nr, 6)) % 1, b = 2 + Math.floor(rnd(i, nr, 7) * 4); k(['#E9F8FC', '#BFE9F4', '#3F9CBB'][i % 3], rnd(i, nr, 8) * (w - b), q * (h - 22), b, 14 + rnd(i, nr, 9) * 26); }
  k('#F4FBFD', 0, -4, w, 4); for (let i = 0; i < n; i++) { const q = (c.t / 800 + rnd(i, nr, 3)) % 1; g.globalAlpha = dicht * (1 - q) * 0.9; const r = 7 + q * 14; k('#F2FAFD', i / n * w - r / 2 + Math.sin(i * 3 + c.t / 400) * 4, h - 6 - q * 26, r, r * 0.8); } g.globalAlpha = 1;
}
function glitzern(g, c) { // Lichter auf den Seen und Ringe, wo etwas springt
  const T = c.TILE; MASSIV.seen.forEach(([x, y, a, b], s) => { if (!imBild(c.view, x, y, a + 2)) return; for (let i = 0, n = Math.min(60, a * b / 3); i < n; i++) { const q = (c.t / 2800 + rnd(i, s, 1)) % 1, w = rnd(i, s, 2) * 6.28, r = Math.sqrt(rnd(i, s, 3)) * 0.8; g.globalAlpha = Math.sin(q * Math.PI) * 0.75; g.fillStyle = i % 3 ? '#BFE9F4' : '#FFFFFF'; g.fillRect(Math.round((x + Math.cos(w) * a * r) * T + q * 16), Math.round((y + Math.sin(w) * b * r) * T), 10 + (i % 5) * 4, 2); } }); g.globalAlpha = 1;
}
const TISCHE = [TISCH.plateau, TISCH.grotte, [9.9, 302.3], [16.7, 302.1], [66, 307.4], [56.6, 308.4]]; // am ersten sitzt die Gruppe, an den anderen Gäste
const ESSER = TISCHE.slice(1).flatMap(([x, y], i) => [-1, 1].map(s => ({ f: gast(220 + i * 2 + (s > 0)), x: x + s * 0.95, y: y + 0.12, dx: -s })));
const STEINE = [[14.9, 307.3], [14.3, 306.5], [13.9, 305.7]]; // vom Ufer zur mittleren Insel vor der Höhle
const zuGast = c => c.L.min >= 540 && c.L.min < 1380 && !c.L.wetter?.gewitter; // Gäste kommen eine halbe Stunde nach dem Personal und gehen eine halbe Stunde davor
const GEYSIRE = [[26, 366, 11, 0], [58, 368, 9, 17], [44, 389, 12, 31], [70, 385, 8, 44]]; // im großen See, reihum
const geysir = (t, ab) => { const q = (t / 1000 + ab) % 58; return q < 6 ? Math.sin(q / 6 * Math.PI) : 0; };

// ---------- Kleines auf dem Platz ----------
function tisch(g, c, [x, y], essen) { const k = kasten(g, c.TILE, x, y); k('rgba(6,10,14,.3)', -20, -2, 44, 14); k(INK, -21, -13, 42, 20); k('#8F9092', -19, -11, 38, 16); k('#B4B3AC', -19, -11, 38, 5); k('#5B5F66', -5, 5, 10, 8); k('#F4EFE4', -2, -17, 4, 7); if (offen(c.L.min)) k('#FFD27A', -1, -21 - (c.t / 90 | 0) % 2, 3, 4);
  if (essen) for (const [a, b] of [[-14, -9], [8, -9], [-13, -1], [9, -1]]) { k('#F4EFE4', a - 3, b, 10, 5); k('#B9572E', a - 1, b, 6, 3); } }
function feuer(g, c, [x, y], gr = 1) { const k = kasten(g, c.TILE, x, y); for (let i = 0; i < 10; i++) k(i % 2 ? '#8F9092' : '#5B5F66', Math.cos(i / 10 * 6.28) * 26 * gr - 6, Math.sin(i / 10 * 6.28) * 13 * gr - 4, 13, 9); k('#2A1E16', -16 * gr, -7, 32 * gr, 14); k('#6B4326', -14, -4, 26, 5); k('#8A5D36', -9, 1, 22, 5); if (!offen(c.L.min)) { for (let i = 0; i < 9; i++) { g.globalAlpha = 0.55 + 0.35 * Math.sin(c.t / 700 + i * 2); k(i % 2 ? '#E2512B' : '#8E2F1C', rnd(i, 16) * 26 - 14, rnd(i, 17) * 9 - 5, 5, 3); } g.globalAlpha = 1; return; } /* nachts nur Glut */ for (let i = 0; i < 26; i++) { const q = (c.t / 620 + rnd(i, 14)) % 1; g.globalAlpha = 1 - q; k(['#FFE27A', '#F59A2E', '#E2512B'][i % 3], (rnd(i, 15) - 0.5) * 30 * (1 - q * 0.6), -q * 54 - 4, 10 - q * 6, 11 - q * 6); } g.globalAlpha = 1; }
function bahnsteig(g, c, x0, x1, y, h) { const T = c.TILE, k = kasten(g, T, x0, y), w = (x1 - x0) * T; k('rgba(6,10,14,.28)', 6, 6, w + 4, h + 4); k(INK, -3, -3, w + 6, h + 8); k('#9A958A', 0, 0, w, h); for (let i = 0; i * 26 < w; i++) { k(i % 2 ? '#A9A498' : '#B8B2A4', i * 26, 0, 24, h - 6); } k('#5A5A5E', 0, h - 3, w, 6); k('#F2C94C', 0, h - 8, w, 3); }

// ---------- Ganze Bilder: Höhle und Zimmer (über den Ausschnitt gemalt, in Handybreite) ----------
function flaeche(g, c) { const T = c.TILE, V = c.view, X = V.x0 * T, Y = V.y0 * T, W = (V.x1 - V.x0) * T, H = (V.y1 - V.y0) * T, m = W / 412; return { X, Y, W, H, m, R: (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(X + x * m), Math.round(Y + y * m), Math.ceil(w * m), Math.ceil(h * m)); }, hoch: H / m }; }
export const szeneBei = t => (t < 6 ? 'einfahrt' : t < 20 ? 'tropfstein' : t < 35 ? 'leuchten' : t < 47 ? 'geysire' : t < 54 ? 'wasserfall' : 'ausfahrt');
const SAGT = { einfahrt: 'Es wird dunkel. Der Fluss kennt den Weg.', tropfstein: 'Jeder Zapfen: tausend Jahre. Nicht dranstoßen.', leuchten: 'Das Wasser leuchtet, weil ihr es stört.', geysire: 'Links. Rechts. Der nächste ist eurer.', wasserfall: 'Das Boot zögert kurz. Dann nicht mehr.', ausfahrt: 'Tageslicht. Alle tun, als wäre nichts gewesen.' };
function hoehle(g, c, t) {
  const { R, hoch: H, m, X, Y } = flaeche(g, c), s = szeneBei(t), an = (a, b) => klemm((t - a) / 1.6) * klemm((b - t) / 1.6), glut = an(18, 37), lauf = t * 46, wl = H * 0.53;
  R('#070B12', 0, 0, 413, H + 1); const hell = Math.max(klemm(1 - t / 4), klemm((t - 53) / 4)); if (hell > 0) { g.globalAlpha = hell * 0.75; R('#9CD6E6', 0, 0, 413, wl); g.globalAlpha = 1; }
  for (const [tief, f, f2, v] of [[0, '#121A26', '#1A2534', 0.35], [1, '#1C2735', '#2A3848', 0.65], [2, '#2C3644', '#455364', 1]]) // drei Felskulissen, jede schneller als die dahinter
    for (let i = -1; i < 19; i++) { const n = Math.floor(lauf * v / 26) + i, x = n * 26 - lauf * v, a = (rnd(n, tief) * 0.7 + rnd(n >> 2, tief, 5) * 0.8) * (52 + (2 - tief) * 34) + 18 + (2 - tief) * 26, b = (rnd(n, tief, 2) * 0.6 + rnd(n >> 2, tief, 6) * 0.6) * (30 + (2 - tief) * 40) + (2 - tief) * 34; R(f, x, 0, 27, a); R(f2, x, a - 5, 27, 5); if (rnd(n, tief, 3) < 0.45) for (let j = 0; j < 6; j++) { R(f, x + 6 + j, a, 15 - j * 2, 7 + j * (4 + rnd(n, 4) * 6)); } R(f, x, wl - b, 27, b + 4); R(f2, x, wl - b, 27, 4); if (tief < 2 && glut && rnd(n, tief, 8) < 0.7) { g.globalAlpha = glut * (0.6 + 0.4 * Math.sin(t * 2 + n)); for (let j = 0; j < 5; j++) R(j % 2 ? '#5CF2D6' : '#8FE3FF', x + rnd(n, j, 1) * 24, a - 4 - rnd(n, j, 2) * a * 0.8, 3, 3); g.globalAlpha = 1; } }
  R('#0C2C3E', 0, wl, 413, H - wl + 1); for (let i = 0; i < 46; i++) { const y = wl + 4 + rnd(i, 1) * (H - wl), x = ((rnd(i, 2) * 460 - lauf * (0.8 + (y - wl) / (H - wl))) % 460 + 460) % 460 - 30; R(i % 3 ? '#174A62' : '#2B6E88', x, y, 20 + rnd(i, 3) * 34, 2); }
  if (glut) { for (let i = 0; i < 9; i++) { g.globalAlpha = glut * 0.055 * (1 + 0.3 * Math.sin(t * 1.3 + i)); R('#3FF0D0', 0, wl + i * 9, 413, H - wl); g.globalAlpha = glut * 0.07; R('#5CF2D6', 0, wl - 12 - i * 11, 413, 12 + i * 11); } for (let i = 0; i < 7; i++) { const x = ((rnd(i, 21) * 560 - lauf) % 560 + 560) % 560 - 70, y = wl + 26 + rnd(i, 22) * (H * 0.2), w = 34 + rnd(i, 23) * 44; for (let j = 0; j < 4; j++) { g.globalAlpha = glut * (0.24 + 0.12 * Math.sin(t * 2.2 + i)); R('#8FFFE8', x - w / 2 + j * 6, y - 6 + j * 3, w - j * 12, 14 - j * 5 + 4); } } g.globalAlpha = 1; for (let i = 0; i < 130; i++) { const y = wl + 6 + rnd(i, 4) ** 1.6 * (H - wl), q = (t * 0.4 + rnd(i, 5)) % 1, x = ((rnd(i, 6) * 460 - lauf * (0.8 + (y - wl) / (H - wl))) % 460 + 460) % 460 - 30; g.globalAlpha = glut * Math.sin(q * Math.PI); R(i % 4 ? '#5CF2D6' : '#B8FBFF', x, y, 5, 4); } for (let i = 0; i < 26; i++) { const x = 96 - i * 7 + Math.sin(i + t * 3) * 3, d = i * 2.3; g.globalAlpha = glut * (1 - i / 28); R('#7DFBE4', x, wl + 44 - d * 0.4, 9, 3); R('#7DFBE4', x, wl + 52 + d, 9, 3); } g.globalAlpha = 1; }
  if (s === 'geysire') for (let i = 0; i < 5; i++) { const ab = 35.6 + i * 2.2, q = klemm((t - ab) / 1.9), x = [70, 330, 40, 372, 206][i] + (i < 4 ? -q * 40 : 0); if (q <= 0 || q >= 1) continue; const h = Math.sin(q * Math.PI) * (wl - 60) * (i === 4 ? 1.05 : 0.85), y = wl + (i === 4 ? 26 : 8); R('#5AA9C8', x - 13, y - h, 26, h); R('#BFE9F4', x - 7, y - h, 14, h); R('#FFFFFF', x - 2, y - h, 4, h); for (let j = 0; j < 40; j++) { const p = (t * 1.6 + rnd(j, 3)) % 1; g.globalAlpha = 1 - p; R(j % 2 ? '#FFFFFF' : '#9FD6EA', x + (rnd(j, 1) - 0.5) * 90 * (0.3 + p), y - h * (1 - rnd(j, 2) * 0.3) + p * 60, 7, 7); } g.globalAlpha = 1; }
  if (s === 'wasserfall') { const x = 460 - (t - 47) * 92; for (let i = 0; i < 26; i++) { const w = rnd(i, 1); R(['#6CC3DA', '#BFE9F4', '#F2FAFD'][i % 3], x + w * 116, ((t * (420 + w * 200) + rnd(i, 2) * 900) % (wl + 160)) - 140, 7, 130); } g.globalAlpha = 0.5; R('#6CC3DA', x, 0, 120, wl + 10); g.globalAlpha = 1; for (let i = 0; i < 24; i++) { const p = (t * 1.3 + rnd(i, 7)) % 1; g.globalAlpha = 1 - p; R('#F2FAFD', x - 20 + rnd(i, 8) * 160, wl + 6 - p * 50, 12, 9); } g.globalAlpha = 1; }
  const wippt = Math.sin(t * 1.7) * 3 + (s === 'geysire' ? Math.sin(t * 6) * 2 : 0), by = wl + 34 + wippt; // das Boot mit Laterne
  for (const [f, a, b, w, h] of [[INK, 92, by, 236, 36], ['#6E4526', 96, by + 4, 228, 28], ['#9C6A3A', 96, by + 4, 228, 7], ['#4A2E1C', 104, by + 24, 212, 8], [INK, 312, by - 52, 5, 56], ['#FFD27A', 306, by - 62, 17, 15], ['#FFF3C8', 311, by - 58, 7, 8]]) R(f, a, b, w, h);
  g.globalAlpha = 0.10; for (const r of [90, 60, 34]) { g.fillStyle = '#FFD27A'; g.beginPath(); g.arc(X + 314 * m, Y + (by - 54) * m, r * m, 0, 7); g.fill(); } g.globalAlpha = 1;
  const T = c.TILE; gesichter(g, c, (i, n) => [(X + (206 + (i - (n - 1) / 2) * Math.min(48, 190 / n)) * m) / T, (Y + (by - 12 - Math.abs(Math.sin(t * 1.3 + i)) * 3) * m) / T], Z.ids, 42 * m); R('#6E4526', 96, by + 11, 228, 14);
}
export const RAUM = { hoehle: { name: 'Standardhöhle', euro: 160, von: 50 }, suite: { name: 'Wasserfall-Suite', euro: 280, von: 18 }, gipfel: { name: 'Gipfelzimmer', euro: 380, von: 12 } };
function zimmer(g, c, t) {
  const { R, hoch: H, m, X, Y } = flaeche(g, c), T = c.TILE, art = Z.wo, D = nacht(c) ? 1 : 0, by = H * 0.62; R('#5B4636', 0, 0, 413, H + 1);
  for (let y = 0; y < by + 30; y += 15) for (let i = 0; i < 9; i++) { const v = rnd(i, y); R(['#6B5342', '#75604E', '#604B3B', '#826B56'][Math.floor(v * 4)], i * 48 + (y % 30 ? 0 : 22) - 20 + v * 8, y, 44 + v * 6, 13); } // Wand aus gewachsenem Stein
  for (let i = 0; i < 28; i++) { const a = 26 + rnd(i, 3) * 38 + Math.abs(i - 14) ** 2 * 0.5; R('#2E2420', i * 15 - 4, 0, 16, a); R('#42342B', i * 15 - 4, a - 5, 16, 5); } R('#8A6A4C', 0, by + 28, 413, H); for (let i = 0; i < 16; i++) R('#7A5C40', rnd(i, 5) * 400, by + 34 + rnd(i, 6) * (H - by), 40, 3);
  const fx = 168, fy = by - 236, fw = 168, fh = 170;
  if (art === 'hoehle') { R('#2E2420', 262, by - 170, 74, 84); R('#FFB84D', 268, by - 164, 62, 72); R('#FFE2A0', 284, by - 146, 30, 40); R('#5B4636', 290, by - 128, 18, 30); } // kein Fenster: eine Nische mit Kerze
  else { R(INK, fx - 7, fy - 7, fw + 14, fh + 14); const himmel = D > 0.5 ? ['#0B1330', '#1B2750'] : ['#7FC4E8', '#CBE8F2']; R(himmel[0], fx, fy, fw, fh); R(himmel[1], fx, fy + fh * 0.45, fw, fh * 0.55);
    if (art === 'gipfel') { // der ganze Park unter dem Fenster, und alle paar Sekunden ein Zug davor
      if (D > 0.5) for (let i = 0; i < 40; i++) R('#FFFFFF', fx + rnd(i, 1) * fw, fy + rnd(i, 2) * fh * 0.4, 2, 2); for (let i = 0; i < 24; i++) { const h = 8 + rnd(i, 4) * 26; R(D > 0.5 ? '#141B33' : '#6E8A78', fx + i * 7, fy + fh * 0.72 - h, 7, h); if (D > 0.5 && i % 2) R('#FFD27A', fx + i * 7 + 2, fy + fh * 0.72 - h * 0.6, 2, 2); } R(D > 0.5 ? '#0F2130' : '#7FAE62', fx, fy + fh * 0.72, fw, fh * 0.28);
      for (let i = 0; i < 42; i++) { const q = i / 41, y = fy + fh * (0.72 - 0.42 * Math.abs(Math.sin(q * 6.5)) * (1 - q * 0.4)); R('#EAF4F6', fx + q * (fw - 4), y, 5, 3); } const q = t % 7 / 5; if (q < 1) for (let i = 0; i < 5; i++) { const p = klemm(q - i * 0.022); R('#D8443A', fx + p * (fw - 10), fy + fh * (0.72 - 0.42 * Math.abs(Math.sin(p * 6.5)) * (1 - p * 0.4)) - 6, 8, 6); } }
    else { R('#4FA9C6', fx, fy, fw, fh); for (let i = 0; i < 54; i++) { const p = (t * (0.9 + rnd(i, 7)) + rnd(i, 8)) % 1; R(['#E9F8FC', '#9BDCEB', '#2E86A6'][i % 3], fx + rnd(i, 9) * (fw - 5), fy + p * (fh - 30), 4, 30); } }
    R(INK, fx + fw / 2 - 2, fy, 4, fh); }
  R(INK, 24, by - 40, 250, 92); R('#6E4526', 28, by - 36, 242, 84); R('#F2EDE2', 34, by - 30, 230, 40); for (let i = 0; i < 3; i++) R('#FFFFFF', 42 + i * 76, by - 26, 66, 22); R(art === 'gipfel' ? '#B03B2B' : '#3F7E94', 34, by + 6, 230, 40); R('rgba(255,255,255,.18)', 34, by + 6, 230, 6); // ein Bett, breit genug für alle
  gesichter(g, c, (i, n) => [(X + (150 + (i - (n - 1) / 2) * Math.min(52, 210 / n)) * m) / T, (Y + (by - 12 + Math.sin(t * 1.4 + i) * 1.2) * m) / T], Z.ids, 40 * m); R('rgba(63,126,148,.35)', 34, by + 6, 230, 8);
  if (t > 5) for (let i = 0; i < 3; i++) { const q = ((t - 5) / 3 + i / 3) % 1; c.v.label?.(X + (170 + i * 26 + q * 18) * m, Y + (by - 60 - q * 70) * m, 'Z', '#FFFFFF', 12 + i * 3); }
  R(INK, 300, by - 6, 44, 60); R('#8A5D36', 303, by - 3, 38, 54); R('#FFD27A', 312, by - 34, 20, 24); R('#FFF3C8', 317, by - 28, 10, 12); g.globalAlpha = weich((t - 4) / 5) * 0.4; R('#05070C', 0, 0, 413, H + 1); g.globalAlpha = 1;
}

function vorhang(g, c, t) { // von innen: Fels ringsum, davor fällt das Wasser, dahinter ist irgendwo der Park
  const { R, hoch: H, m, X, Y } = flaeche(g, c), T = c.TILE, D = nacht(c) ? 1 : 0, by = H * 0.56; R(D > 0.5 ? '#16324A' : '#7CC4DA', 0, 0, 413, H + 1);
  for (const [x, y, f, w] of [[120, 0.4, '#FF9A3C', 26], [286, 0.36, '#FFD27A', 14], [232, 0.44, D > 0.5 ? '#FFD27A' : '#5F9A4C', 20], [70, 0.47, '#D8443A', 12], [330, 0.46, '#4F86C6', 12]]) for (let i = 0; i < 3; i++) { g.globalAlpha = 0.22; R(f, x - w * (i + 1) / 2 + Math.sin(t * 5 + x + i) * 3, H * y - w * (i + 1) / 2, w * (i + 1), w * (i + 1)); } // Feuer, Lampen und Leute, vom Wasser verwischt
  for (let i = 0; i < 150; i++) { const w = 2 + rnd(i, 2) * 5, l = 40 + rnd(i, 3) * 110; g.globalAlpha = 0.35 + rnd(i, 4) * 0.5; R(D > 0.5 ? ['#3F7E9A', '#8CC4D8', '#28536E'][i % 3] : ['#BFE9F4', '#F4FBFD', '#4FA9C6'][i % 3], 20 + rnd(i, 1) * 372, (t * (330 + rnd(i, 5) * 260) + rnd(i, 6) * 900) % (by + 200) - 160, w, l); } g.globalAlpha = 1;
  for (let i = 0; i < 28; i++) { const a = 30 + rnd(i, 3) * 34 + Math.abs(i - 14) ** 2 * 0.75; R('#1C2430', i * 15 - 4, 0, 16, a); R('#33404E', i * 15 - 4, a - 5, 16, 5); } for (let y = 0; y < H; y += 17) for (const s of [0, 1]) { const w = 16 + rnd(y, s) * 26 + Math.abs(y / H - 0.35) * 34; R('#232D3A', s ? 413 - w : 0, y, w, 18); R('#3E4C5B', s ? 413 - w : w - 4, y, 4, 16); }
  R('#2A3440', 0, by + 20, 413, H); for (let i = 0; i < 40; i++) R(i % 3 ? '#33404E' : '#222B36', rnd(i, 7) * 400, by + 24 + rnd(i, 8) * (H - by), 30 + rnd(i, 9) * 40, 4); for (let i = 0; i < 26; i++) { const q = (t * 0.9 + rnd(i, 10)) % 1; g.globalAlpha = (1 - q) * 0.8; R('#F2FAFD', 30 + rnd(i, 11) * 350, by + 18 - q * 34, 12 - q * 4, 9); } g.globalAlpha = 1;
  for (let i = 0; i < 16; i++) { g.globalAlpha = 0.10 + 0.08 * Math.sin(t * 2.4 + i * 1.7); R('#BFE9F4', 40 + rnd(i, 12) * 320 + Math.sin(t + i) * 12, by + 26 + rnd(i, 13) * 130, 40 + rnd(i, 14) * 50, 3); } g.globalAlpha = 1; // das Licht vom Wasser wandert über den Boden
  gesichter(g, c, (i, n) => [(X + (206 + (i - (n - 1) / 2) * Math.min(66, 240 / n)) * m) / T, (Y + (by + 14 - Math.abs(Math.sin(t * 1.1 + i * 2)) * 3) * m) / T], Z.ids, 44 * m);
  R('rgba(6,10,14,.4)', 50, by + 96, 316, 14); R(INK, 56, by + 34, 300, 66); R('#F4EFE4', 59, by + 37, 294, 34); R('#D9D2C2', 59, by + 71, 294, 26); for (let i = 0; i < 12; i++) R('#C9C0AE', 66 + i * 25, by + 73, 3, 22);
  const n = Z.ids.length; for (let i = 0; i < n; i++) { const x = 206 + (i - (n - 1) / 2) * Math.min(66, 240 / n); R('#FFFFFF', x - 17, by + 46, 34, 14); R('#C9D4D8', x - 17, by + 58, 34, 3); const p = t * 5 / MAHL % 1, weg = klemm(p * 2.2 - 1); if (p > 0.26) R(GAENGE[gang(t)][1], x - 10, by + 45, 20 * (1 - weg * 0.8), 9); }
  for (const x of [84, 328]) { R('#8F9092', x - 3, by + 28, 6, 22); R('#FFE58A', x - 3, by + 16 - (t * 9 | 0) % 2, 6, 11); g.globalAlpha = 0.12; g.fillStyle = '#FFD27A'; for (const q of [70, 44, 22]) { g.beginPath(); g.arc(X + x * m, Y + (by + 20) * m, q * m, 0, 7); g.fill(); } g.globalAlpha = 1; }
  const p = t * 5 / MAHL % 1 * 5, rein = weich(p / 1.1), raus = weich((p - 1.9) / 1.1), geht = p < 1.1 || (p > 1.9 && p < 3); if (p < 3) bedient(g, c, STILLE, X + (478 - 122 * (rein - raus)) * m, Y + (by + 108) * m, 2.3 * m, p < 1.9 ? -1 : 1, geht); // jeden Gang bringt sie, stellt ab und ist wieder weg
}
const bedient = (g, c, f, x, y, k, dx, geht) => maleFigur(g, f, { haltung: 'steht', geht, dx, dy: 0, pi: -1, e: { als: {} } }, x, y, c.t, { img: c.v.img, faceFrame: c.v.faceFrame }, k);
function grotte(g, c, t) { // Drinnen: Der Fluss kommt hinten aus dem Fels und läuft durch den Raum, die Tische stehen auf Steininseln. Vom Ufer links sind es vier Steine bis zur größten
  const { R, hoch: H, m, X, Y } = flaeche(g, c), T = c.TILE, wl = H * 0.3, ty = H * 0.56, oval = (f, x, y, a, b) => { for (let i = -6; i <= 6; i++) { const w = a * Math.sqrt(1 - (i / 6.6) ** 2); R(f, x - w, y + i / 6 * b, w * 2, b / 6 + 1.5); } };
  R('#2A211B', 0, 0, 413, H + 1); for (let y = 0; y < wl + 10; y += 15) for (let i = 0; i < 10; i++) { const v = rnd(i, y, 7); R(['#3A2E26', '#453729', '#33281F', '#4E3F31'][Math.floor(v * 4)], i * 46 + (y % 30 ? 0 : 20) - 20 + v * 8, y, 42 + v * 6, 13); }
  R('#120E0B', 150, wl - 96, 116, 100); for (let i = 0; i < 8; i++) { R('#5A4938', 150 + i * 14.5, wl - 104 - Math.sin(i / 7 * 3.14) * 16, 15, 14 + Math.sin(i / 7 * 3.14) * 12); } R('#0E3040', 158, wl - 30, 100, 36); for (let i = 0; i < 16; i++) { const q = (t * 0.7 + rnd(i, 31)) % 1; R(i % 2 ? '#6CC3DA' : '#BFE9F4', 160 + rnd(i, 32) * 90, wl - 30 + q * 34, 7, 3); } // hier kommt er herein
  R('#123C4E', 0, wl, 413, H - wl + 1); for (let i = 0; i < 90; i++) { const q = (t * (0.10 + rnd(i, 33) * 0.05) + rnd(i, 34)) % 1, y = wl + q * q * (H - wl), w = 0.28 + q * 0.95; g.globalAlpha = Math.min(1, q * 5) * 0.8; R(['#1D5870', '#2F7C97', '#7CC6DA'][i % 3], 206 + (rnd(i, 35) - 0.5) * 470 * w, y, (10 + rnd(i, 36) * 26) * (0.5 + q), 2 + q * 1.5); } g.globalAlpha = 1;
  for (let i = 0; i < 28; i++) { const a = 22 + rnd(i, 37) * 40 + Math.abs(i - 14) ** 2 * 0.42; R('#1C1511', i * 15 - 4, 0, 16, a); R('#5A4938', i * 15 - 4, a - 5, 16, 5); if (rnd(i, 38) < 0.4) for (let j = 0; j < 5; j++) R('#1C1511', i * 15 - 2 + j, a, 13 - j * 2.4, 6 + j * (3 + rnd(i, 39) * 5)); }
  const kerze = (x, y, r) => { R('#F4EFE4', x - 2, y - 9, 5, 10); R('#FFD27A', x - 2, y - 17 - (t * 9 + x | 0) % 2, 5, 8); g.fillStyle = '#FFB84D'; for (const q of [1, 0.62, 0.32]) { g.globalAlpha = 0.09; g.beginPath(); g.arc(X + x * m, Y + (y - 10) * m, r * q * m, 0, 7); g.fill(); } g.globalAlpha = 1; };
  const insel = (x, y, a, b) => { oval('rgba(4,16,22,.45)', x + 4, y + 9, a + 8, b + 5); g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 1.6 + x); oval('#8FD0E2', x, y + 6, a + 6, b + 3); g.globalAlpha = 1; oval('#3E4046', x, y + 7, a, b); oval('#6F7076', x, y, a, b); oval('#85868A', x - a * 0.08, y - b * 0.14, a * 0.82, b * 0.7); for (let i = 0; i < 5; i++) R('#5B5F66', x + (rnd(i, x) - 0.5) * a * 1.2, y + (rnd(i, y) - 0.5) * b, 12, 3); };
  [[74, H * 0.385, 0], [338, H * 0.40, 2]].forEach(([x, y, n]) => { insel(x, y, 62, 17); for (const s of [-1, 1]) bedient(g, c, ESSER[n + (s > 0)].f, X + (x + s * 32) * m, Y + (y + 5) * m, 1.35 * m, -s, false); R(INK, x - 21, y - 21, 42, 24); R('#E9E1D0', x - 19, y - 19, 38, 9); R('#B7AE9B', x - 19, y - 10, 38, 11); kerze(x, y - 20, 34); }); // andere Gäste, andere Inseln
  for (let i = 0; i < 7; i++) { const w = 58 - Math.abs(i - 3) * 8 + rnd(i, 41) * 7; R('#4A3C30', 0, ty + 8 + i * 13, w, 14); R('#6B5846', 0, ty + 8 + i * 13, w - 6, 5); } // das Ufer mit der Anrichte
  R(INK, 0, ty - 26, 44, 40); R('#6E4526', 0, ty - 23, 41, 35); R('#9C6A3A', 0, ty - 23, 41, 7); for (const x of [6, 22]) { R('#F4EFE4', x, ty - 29, 12, 6); R('#B9572E', x + 3, ty - 31, 6, 4); }
  insel(276, ty + 34, 128, 52); const TRITT = [[72, ty + 52], [92, ty + 40], [113, ty + 53], [134, ty + 42]]; for (const [x, y] of TRITT) { oval('#8FD0E2', x, y + 4, 12, 5); oval('#3E4046', x, y + 4, 10, 4); oval('#9A9BA0', x, y, 10, 4); }
  gesichter(g, c, (i, n) => [(X + (280 + (i - (n - 1) / 2) * Math.min(58, 200 / n)) * m) / T, (Y + (ty + 2 - Math.abs(Math.sin(t * 1.1 + i * 2)) * 2.5) * m) / T], Z.ids, 42 * m);
  R('rgba(6,10,14,.35)', 176, ty + 70, 212, 12); R(INK, 174, ty + 20, 212, 54); R('#E9E1D0', 177, ty + 23, 206, 28); R('#B7AE9B', 177, ty + 51, 206, 20); const n = Z.ids.length, da = t > 4.5, weg = klemm((t - 7.5) / 7); for (let i = 0; i < n; i++) { const x = 280 + (i - (n - 1) / 2) * Math.min(58, 200 / n); if (!da) continue; R('#FFFFFF', x - 15, ty + 29, 30, 12); R('#C9D4D8', x - 15, ty + 39, 30, 3); R('#C98F7A', x - 9, ty + 28, 18 * (1 - weg * 0.85), 8); } for (const x of [186, 374]) kerze(x, ty + 26, 58);
  const lauf = t < 9.4 ? (t < 4 ? klemm((t - 0.5) / 3.3) : 1 - klemm((t - 5.8) / 3.3)) * 5 : 0, W = [[36, ty + 44], ...TRITT, [160, ty + 58]], s = Math.min(4, Math.floor(lauf)), q = lauf - s, h = q > 0 && q < 1 ? Math.sin(q * Math.PI) * 13 : 0; bedient(g, c, KELLNER, X + (W[s][0] + (W[s + 1][0] - W[s][0]) * q) * m, Y + (W[s][1] + (W[s + 1][1] - W[s][1]) * q - h) * m, 2 * m, t < 5.8 ? 1 : -1, h > 0); // Kiesewetter kennt die Steine
}

// ---------- Die Schicht ----------
export const schicht = {
  id: 'phase2-fertig', karten: ['park'], geht() { Z = null; for (const id in ruht) delete ruht[id]; },
  blick(karte) {
    if (!Z || karte !== 'park') return null; const t = Z.t, B = BAHN[Z.art];
    if (B) { const w = wagen(B, Z.m)[1], d = Math.hypot(w.rx, w.ry) || 1, v = Z.v * 0.13, z = 1 - 0.5 * klemm((Z.v * 3.6 - 14) / 60) - (Z.art === 'bahn' ? 0.42 * klemm((w.h - 40) / 30) * klemm((16 - Z.v) / 9) : 0.22); return { x: w.x + w.rx / d * v, y: w.y + w.ry / d * v + 1.6 / z, zoom: Math.max(0.42, z), ohneSchilder: true }; }
    if (Z.art === 'turm') { const h = schubHoehe(t) * JE_M, rund = weich((t - 9.3) / 1.4) * weich((16.4 - t) / 1.3), z = 1 - 0.42 * klemm(h / 8), hin = (a, b) => a + (b - a) * rund; return { x: hin(SCHLOT[0], 66 + 150 * Math.sin(Math.PI * klemm((t - 10) / 5.6))), y: hin(SCHLOT[1] - h + 2, 236), zoom: z * (0.12 / z) ** rund, ohneSchilder: true }; } // oben der Rundblick: von der Wiese über die Maschinen bis zum Hafen und zurück
    if (Z.wo === 'plateau') return { x: 59.6, y: 301.2, zoom: 0.85 }; // Tisch, Feuer rechts daneben und der ganze Wasserfall dahinter
    if (Z.art !== 'tisch' || t < dauer(Z.art, Z.wo) - 0.4) return { x: 50, y: 262, zoom: 1, ohneSchilder: true }; // mitten im Berg: kein Schild und kein Rufer von draußen im Bild
    return null;
  },
  takt(c, dt) {
    if (!Z) return; if (!fertig(c.s)) return aus(); const U = c.v.st.units.filter(u => Z.ids.includes(u.id)); Z.units ||= U.map(u => [u, u.x, u.y]); Z.t = Z.min ? Math.max(Z.t, (c.L.ms - Z.ab) / MIN_MS / Z.min * dauer(Z.art, Z.wo)) /* Schlafen und Essen laufen mit der Uhr: Zwei Stunden sind zwei Stunden, auch auf einem langsamen Handy */ : Z.t + dt / 1000; if (Z.t > dauer(Z.art, Z.wo) + 4) return aus();
    for (const u of U) u.versteckt = true; // die Welt lässt sie stehen, wo sie eingestiegen sind; gemalt werden sie in Wagen, Boot, Bett oder am Tisch
    if (Z.art === 'tisch') return;
    const B = BAHN[Z.art]; if (B) {
      const m0 = Z.m, sek = Math.max(0, Z.t - VOR); Z.m = beiZeit(B, sek); const p = beiMeter(B, Z.m); Z.v = sek > 0 && Z.m < B.laenge ? p.v : 0; Z.h = p.h; Z.g = p.g; const ueber = i => { const m = B.nach(i); return m0 < m && Z.m >= m; };
      if (p.i > B.zug[0] && p.i < B.zug[1] && Math.floor(Z.t * 1.8) !== Z.klack) { Z.klack = Math.floor(Z.t * 1.8); klang(c, [{ f: 190, f2: 120, type: 'square', t: 0.04, g: 0.05 }]); }
      const ruf = (n, ms = 1700) => { const id = Z.ids[n % Z.ids.length]; Z.rufe.push({ id, n: n % Z.ids.length, text: (FALL[id] || ['UAAAH!'])[n % 2], bis: Z.t + ms / 1000 }); };
      if (Z.art === 'bahn') { if (ueber(6.2)) { c.effekt?.({ art: 'bebt', ms: 900 }); klang(c, [{ f: 700, f2: 90, type: 'sawtooth', t: 1.6, g: 0.05 }]); ruf(0); } for (const i of [12.4, 17, 22, 26.6]) if (ueber(i)) ruf(Math.round(i)); B.taeler.forEach(i => { if (ueber(i)) { klang(c, SPLASH); c.effekt?.({ art: 'bebt', ms: 260 }); } }); }
      else if (ueber(11.2)) { klang(c, SPLASH); ruf(1); }
    }
    if (Z.art === 'turm') { if (Z.t > 7.6 && !Z.knall) { Z.knall = true; c.effekt?.({ art: 'bebt', ms: 1200 }); klang(c, [{ f: 60, f2: 620, type: 'sawtooth', t: 1.1, g: 0.16 }, { f: 1500, f2: 200, type: 'triangle', t: 1.2, g: 0.08 }]); } if (Math.floor(Z.t * 1.4) !== Z.tropf && Z.t < 7) { Z.tropf = Math.floor(Z.t * 1.4); klang(c, [{ f: 880 - (Z.tropf % 4) * 70, f2: 500, type: 'sine', t: 0.12, g: 0.07 }]); } }
    if (Z.art === 'boote') { const s = szeneBei(Z.t); if (s !== Z.szene) { Z.szene = s; c.sag?.(SAGT[s], 4200); if (s === 'leuchten') klang(c, [0, 4, 7, 11, 14].map((n, i) => ({ f: 330 * 2 ** (n / 12), type: 'sine', t: 1.4, g: 0.05, d: i * 0.35 }))); } for (let i = 0; i < 5; i++) if (Z.t > 36.2 + i * 2.2 && !(Z.g & (1 << i))) { Z.g |= 1 << i; klang(c, SPLASH); if (i === 4) c.effekt?.({ art: 'bebt', ms: 400 }); } }
    Z.rufe = Z.rufe.filter(r => r.bis > Z.t);
  },
  boden(g, c) {
    const T = c.TILE, V = c.view; if (!fertig(c.s) || !(V.x0 < 100 && V.y1 > 200 && V.y0 < 412)) return;
    if (!geladen) { geladen = true; for (const [cx, cy] of MASSIV.stuecke) c.v.loadImg?.(`art/park/phase2/massiv-${cx}-${cy}.webp`); } // alle auf einmal: Der Zug ist schneller als das Nachladen
    for (const [cx, cy, w, h] of MASSIV.stuecke) { const x = MASSIV.links + cx * 32, y = MASSIV.oben + cy * 32; if (V.x1 < x || V.x0 > x + w / 16 || V.y1 < y || V.y0 > y + h / 16) continue; const src = `art/park/phase2/massiv-${cx}-${cy}.webp`, im = c.v.img?.(src); if (im) g.drawImage(im, x * T, y * T, w / 16 * T, h / 16 * T); else c.v.loadImg?.(src); }
    glitzern(g, c); MASSIV.faelle.forEach((f, i) => { if (imBild(V, (f[0] + f[1]) / 2, (f[2] + f[3]) / 2, 7)) fall(g, c, f, i); });
    if (imBild(V, 57, 334, 12)) bahnsteig(g, c, 51, 64, 333.7, 48); if (imBild(V, 34, 305, 8)) bahnsteig(g, c, 29.5, 38.5, 304.1, 26);
    for (const [x, y] of STEINE) if (imBild(V, x, y, 3)) { const k = kasten(g, T, x, y); k('#BFE9F4', -13, -3, 26, 11); k('#3E4046', -11, -2, 22, 9); k('#9A9BA0', -11, -5, 22, 7); }
    const gaeste = zuGast(c); TISCHE.forEach((p, i) => { if (imBild(V, ...p, 4)) tisch(g, c, p, i ? gaeste : Z?.wo === 'plateau' && Z.t > 4); });
    if (imBild(V, ...FEUER, 4)) feuer(g, c, FEUER);
    for (const [x, y] of LAMPEN) if (imBild(V, x, y, 3)) { const k = kasten(g, T, x, y); k('rgba(6,10,14,.3)', -8, -3, 22, 8); k(INK, -5, -42, 10, 44); k('#6B6F76', -3, -40, 6, 40); k(INK, -9, -58, 18, 19); k(nacht(c) ? '#FFE2A0' : '#CFE6EA', -6, -55, 12, 13); }
    const dunkel = c.hell?.dunkel ?? 0; for (const [x, y] of MASSIV.fenster) if (imBild(V, x, y, 2)) { const k = kasten(g, T, x, y); k(INK, -9, -11, 18, 22); k(dunkel > 0.35 || nacht(c) ? '#FFD27A' : '#8FB6C4', -6, -8, 12, 16); k(dunkel > 0.35 || nacht(c) ? '#FFF3C8' : '#CFE6EA', -6, -8, 5, 7); }
  },
  figuren(g, c) {
    if (!fertig(c.s)) return; const V = c.view; if (V.x0 > 92 || V.y1 < 255 || V.y0 > 340) return; const api = { img: c.v.img, faceFrame: c.v.faceFrame }, T = c.TILE, auf = zuGast(c), L = []; let amTisch = null;
    if (auf) { for (const q of LAEUFER) { const p = wo(q.P, c.t / 1000 + q.ab), x = p.x + q.dx, y = p.y + q.dy; if (imBild(V, x, y, 2)) L.push([q.f, x, y, !p.steht, p.dx]); } for (const q of WARTET) if (imBild(V, q.x, q.y, 2)) L.push([q.f, q.x, q.y, false, 1]); for (const q of ESSER) if (imBild(V, q.x, q.y, 2)) L.push([q.f, q.x, q.y, false, q.dx, 'sitzt']); }
    if (Z?.wo === 'plateau') { const [x, y] = TISCH.plateau, q = klemm(Z.t / 3.4) - klemm((Z.t - 5.5) / 3.4); amTisch = () => gesichter(g, c, (i, n) => { const a = (i + 0.5) / n * Math.PI; return [x - Math.cos(a) * 1.15, y - 0.45 - Math.sin(a) * 0.75]; }, Z.ids, 30); if (Z.t < 9) L.push([GRILL, x + 7 - 5.2 * q, y + 2.2 - 0.9 * q, Z.t < 3.4 || Z.t > 5.5, Z.t < 5 ? -1 : 1]); }
    L.sort((a, b) => a[2] - b[2]).forEach(([f, x, y, geht, dx, haltung = 'steht']) => maleFigur(g, f, { haltung, geht, dx, dy: 0, pi: -1, e: { als: {} } }, x * T, y * T, c.t, api, c.US || 1)); amTisch?.();
  },
  kronen(g, c) {
    if (!fertig(c.s)) return; const T = c.TILE, V = c.view; if (!(V.x0 < 105 && V.y1 > 200 && V.y0 < 412)) return;
    if (Z?.art === 'boote') return hoehle(g, c, Z.t); if (Z?.art === 'zimmer') return zimmer(g, c, Z.t);
    if (Z?.wo === 'hinter') return vorhang(g, c, Z.t); if (Z?.wo === 'grotte') return grotte(g, c, Z.t);
    for (const [x, y, h, ab] of GEYSIRE) { const q = geysir(c.t, ab); if (q > 0.02 && imBild(V, x, y - h / 2, h)) saeule(g, c, x, y, h * q, Math.min(1, q * 2)); }
    schienen(g, c, 'felsen'); schienen(g, c, 'bahn'); const spritzt = TAL.map(t => [t, hoch(c, t)]).filter(([t, q]) => q > 0.02 && imBild(V, t.x, t.y - 5, 12)); const wand = (dx, dy) => { for (const [t, q] of spritzt) for (const [a, h] of [[-3.1, 0.6], [0, 1], [3.1, 0.7]]) saeule(g, c, t.x + dx + a * 0.55, t.y + dy + Math.abs(a) * 0.12, 11 * q * h, Math.min(1, q * 2)); }; wand(-1.2, -1.5);
    for (const z of zuege(c)) maleZug(g, c, z); wand(1.2, 1.6);
    if (Z?.rufe?.length) for (const r of Z.rufe) { const w = wagen(BAHN[Z.art], Z.m)[r.n], s = 1 / Math.max(0.4, c.v.zoom || 1); c.v.label?.(w.x * T, (w.y - 1.1 * s) * T, r.text, '#FFFFFF', 17); }
    // Schlot: Dampf, und alle vierzig Sekunden eine Gondel mit anderen Leuten; sitzt die Gruppe drin, ist es ihre
    const [sx, sy] = SCHLOT; if (Z?.art !== 'turm') { const q = c.t / 1000 % 40; if (!pause('turm', q, 30.5, c) && q > 7.6 && q < 30.5 && imBild(V, sx, sy - 11, 14)) gondel(g, c, schubHoehe(q)); if (imBild(V, sx, sy, 5)) for (let i = 0; i < 8; i++) { const p = (c.t / 2600 + i / 8) % 1; g.globalAlpha = (1 - p) * 0.4; kasten(g, T, sx, sy)('#E6EEF2', Math.sin(i * 2 + p * 3) * 18 - 10, -p * 70, 14 + p * 22, 12 + p * 14); } g.globalAlpha = 1; return; }
    const h = schubHoehe(Z.t); if (Z.t > 8) gondel(g, c, h, true);
    if (Z.t < 8.3) { const { R, hoch: H, m, X, Y } = flaeche(g, c), t = Z.t, steigt = weich((t - 4.5) / 3.4); g.globalAlpha = klemm(t * 1.4) * klemm((8.3 - t) / 0.3); R('#05080C', 0, 0, 413, H + 1); for (let y = 0; y < H; y += 26) { const s = Math.sin(y * 0.05) * 9; for (const [x, v] of [[70 + s, 1], [306 + s, -1]]) R(rnd(y, v) < 0.5 ? '#141B22' : '#1C252E', v > 0 ? 0 : x, y, v > 0 ? x : 120, 25); } // im Schacht: nur Tropfen, unten kommt das Wasser
      for (let i = 0; i < 9; i++) { const q = (t * 0.8 + rnd(i, 18)) % 1; R('#7FB9CC', 90 + rnd(i, 19) * 230, q * H * 0.75, 3, 11); } R('#0E3A4C', 60, H * (1 - 0.3 * steigt), 292, H); for (let i = 0; i < 22 * steigt; i++) { const q = (t * 1.5 + rnd(i, 20)) % 1; R(i % 2 ? '#4FA9C6' : '#BFE9F4', 70 + rnd(i, 21) * 270, H * (1 - 0.3 * steigt * (0.3 + q)), 8, 8); }
      const wackelt = steigt * Math.sin(t * 40) * 2, y = H * 0.52 + wackelt; R(INK, 116, y - 6, 180, 56); R('#4E6B78', 121, y - 1, 170, 46); R('#C9A24A', 116, y + 42, 180, 7); gesichter(g, c, (i, n) => [(X + (206 + (i - (n - 1) / 2) * Math.min(38, 150 / n)) * m) / T, (Y + (y + 14) * m) / T], Z.ids, 34 * m); R(`rgba(5,8,12,${0.62 - steigt * 0.3})`, 0, 0, 413, H + 1); g.globalAlpha = 1; }
  },
  licht(c) {
    if (!fertig(c.s) || !nacht(c)) return []; const V = c.view, l = [], an = (x, y, r, f, s) => { if (imBild(V, x, y, r + 3)) l.push([x, y, r, f, s]); }, warm = [1, 0.84, 0.55];
    for (const [x, y] of LAMPEN) an(x, y - 1, 4.6, warm, 0.85); for (const [x, y] of MASSIV.fenster) an(x, y, 1.7, warm, 0.7); MASSIV.faelle.forEach(f => an((f[0] + f[1]) / 2, (f[2] + f[3]) / 2, 3 + (f[1] - f[0]), [0.55, 0.88, 1], 0.7)); an(71, 299, 6, [0.35, 1, 0.9], 0.95); an(13.4, 299, 6.5, warm, 0.9); an(64.4, 297, 2.4, warm, 0.8);
    const auf = offen(c.L.min); if (auf) for (const p of TISCHE) an(p[0], p[1] - 0.6, 2.6, warm, 0.8); an(...FEUER, auf ? 6 + Math.sin(c.t / 140) * 0.3 : 2.2, [1, 0.66, 0.3], auf ? 1 : 0.45); an(...SCHLOT, 4.5, [0.6, 0.9, 1], 0.6); an(57, 334, 7, warm, 0.7); an(34, 304, 5, warm, 0.7); for (const [x, y, h, ab] of GEYSIRE) { const q = geysir(c.t, ab); if (q > 0.05) an(x, y - h * q / 2, 7, [0.6, 0.92, 1], q); } for (const t of TAL) { const q = hoch(c, t); if (q > 0.05) an(t.x, t.y - 4, 8, [0.6, 0.92, 1], q); }
    for (const z of zuege(c)) { const w = z.W[0]; an(w.x, w.y, 4.2, [0.8, 0.95, 1], 0.8); } if (Z?.art === 'turm') an(SCHLOT[0], SCHLOT[1] - schubHoehe(Z.t) * JE_M, 7, [0.7, 0.92, 1], 1); return l;
  },
  hell(l) { return drinnen() ? { ...l, dunkel: 0, himmel: 0 } : l; }, // Höhle, Zimmer und Grotte bringen ihr eigenes Licht mit, und über ihnen ist Fels
};
function gondel(g, c, h, eigen = false) { // fünf Sitze auf einer Wassersäule
  const [x, y0] = SCHLOT, y = y0 - h * JE_M; if (h < 0.3) return; saeule(g, c, x, y0 + 0.4, h * JE_M + 0.6, 0.92); const k = kasten(g, c.TILE, x, y); k(INK, -58, -24, 116, 46); k('#4E6B78', -54, -20, 108, 38); k('#6F92A0', -54, -20, 108, 6); k('#C9A24A', -58, 16, 116, 6);
  if (eigen) gesichter(g, c, (i, n) => [x + (i - (n - 1) / 2) * 0.75, y - 0.15], Z.ids, 30 / Math.max(0.55, c.v.zoom || 1) ** 0.6); else for (let i = 0; i < 5; i++) { k(['#E2622B', '#3F6FB5', '#E8B23A', '#3F8F5A', '#7A4FA0'][i], -48 + i * 20, -8, 14, 18); k(['#F6C9A8', '#C98F62', '#E8B48C', '#8E5D3B', '#F6C9A8'][i], -46 + i * 20, -20, 11, 12); }
}
export const luecke = k => { const r = rechne(k.s.pakete.phase2); return r.fehlt > 0 ? `Es fehlen ${zahl(r.fehlt)} Quadratmeter` : 'Es passt'; }, WERTE = { kmh: BAHN.bahn.kmh, laenge: Math.round(BAHN.bahn.laenge), F };
