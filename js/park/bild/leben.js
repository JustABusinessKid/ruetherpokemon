// Park-Welt, Bildschicht „leben“ der Außenkarte: Schornsteine rauchen, Ventile zischen alle 20 Sekunden, am Kesselplatz fährt alle fünf Parkminuten der große
// Dampfstoß hoch, zu den Öffnungszeiten mit Pfeife, von 18 Uhr an flackern Feuerschalen und Fackeln, Wasser schimmert und fällt, im Leuchtturm dreht sich das Licht, in den Pfützen
// schlagen Tropfen Ringe und stehen die Laternen (das nasse Pflaster selbst ist eine Lage: ./lagen.js).
// Die Stellen stehen in ./karten.gen.js (tools/park/wetterkarte.py liest sie beim Zeichnen der Karte ab). Gezeichnet wird nur, was im Ausschnitt liegt; wer wann
// raucht, folgt aus Uhr und Stelle. prefers-reduced-motion: Flammen und Lichtschein stehen still.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { fern } from '../../quest/ibiza-life.js';
import { schimmer } from '../../ibiza/bild/stadt.js';
import { oeffnet, schluss } from '../simwelt.js';
import { mobil } from '../ansicht.js';
import { OLE, schale } from './licht.js';
import { QUELLEN, FEUER, BIRNEN, LATERNEN, PFUETZEN } from './karten.gen.js';

const T = 32, KACHEL = 16 * T, H = hashStr('park-leben'), DOM = typeof document !== 'undefined', klemm = v => Math.max(0, Math.min(1, v));
let frage = null, wessen = null; // einmal fragen, die Antwort bleibt von selbst aktuell
export const sanft = () => { if (mobil()) return true; /* Bildstufe „Mobil“ */ const f = globalThis.matchMedia; if (f !== wessen) { wessen = f; frage = f?.call(globalThis, '(prefers-reduced-motion: reduce)'); } return frage?.matches === true; };
export const KESSELPLATZ = [250, 312], ZISCHT = 20_000, STOSS = 5; // Ventile: echte Zeit; Dampfstoß: Parkminuten
const TURM = [182, 189.1], FAELLE = [[351.4, 357.3, 147, 171, 1], [216.4, 217.5, 228.7, 234.4, 0.6]]; // Wasserfälle: x von, bis, y von, bis, Tempo

// ---------- Stellen in Kacheln von 16 Feldern ----------
let K = null;
export function stellen() {
  if (K) return K;
  K = new Map();
  const in_ = (x, y, art, e) => { const k = (Math.floor(x / KACHEL) << 8) | Math.floor(y / KACHEL); let q = K.get(k); if (!q) K.set(k, (q = { rauch: [], ventil: [], feuer: [], laterne: [], birne: [], pfuetze: [] })); q[art].push(e); };
  for (const art of ['esse', 'schlot']) for (const [x, y, b] of QUELLEN[art] || []) { const z = rnd(x, y, H); if (art === 'schlot' || z < 0.55) in_(x, y, 'rauch', { x, y, b, z, gross: art === 'schlot' }); } // gut die Hälfte der Häuser heizt gerade
  for (const [x, y] of QUELLEN.ventil || []) in_(x, y, 'ventil', { x, y, z: rnd(x, y, H + 1) });
  for (const [x, y, r, , flamme] of FEUER) if (flamme) in_(x, y, 'feuer', { x, y, r, z: rnd(x, y, H + 2), ole: OLE.feuer.findIndex(([a, b]) => Math.hypot(a * T - x, b * T - y) < 24) }); // Öfen, Gold und Grubenlampen glühen in der Karte selbst
  for (let i = 0; i < PFUETZEN.length; i += 3) in_(PFUETZEN[i], PFUETZEN[i + 1], 'pfuetze', [PFUETZEN[i], PFUETZEN[i + 1], PFUETZEN[i + 2], rnd(PFUETZEN[i], PFUETZEN[i + 1], H + 4)]);
  for (let i = 0; i < LATERNEN.length; i += 3) { // vierter Wert: So viel Schein trägt dieser Kopf, mehrere Köpfe an einem Mast zusammen so viel wie einer
    const [x, y, k] = LATERNEN.slice(i, i + 3); let n = 0; for (let j = 0; j < LATERNEN.length; j += 3) n += Math.abs(LATERNEN[j] - x) < 44 && Math.abs(LATERNEN[j + 1] - y) < 30; in_(x, y, 'laterne', [x, y, k, n ** -0.6]);
  }
  for (let i = 0; i < BIRNEN.length; i += 2) in_(BIRNEN[i], BIRNEN[i + 1], 'birne', [BIRNEN[i], BIRNEN[i + 1], rnd(BIRNEN[i], BIRNEN[i + 1], H + 3)]);
  return K;
}
const ARTEN = ['rauch', 'ventil', 'feuer', 'laterne', 'birne', 'pfuetze'], S = { key: '' };
function sicht(v) { // Rauch zieht bis zu acht Felder weit: Der Rand ist größer als das Bild
  const [x0, y0, x1, y1] = [v.x0 - 4, v.y0 - 3, v.x1 + 4, v.y1 + 8].map(q => Math.floor(q * T / KACHEL)), key = `${x0},${y0},${x1},${y1}`;
  if (key === S.key) return S;
  stellen(); S.key = key; for (const a of ARTEN) S[a] = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const q = x >= 0 && y >= 0 ? K.get((x << 8) | y) : null; if (q) for (const a of ARTEN) S[a].push(...q[a]); }
  return S;
}
const glut = (f, c) => (f.ole < 0 ? c.hell.feuer || 0 : schale(f.ole, c.L.min, schluss(c.s))); // die am Dorfplatz brennen, sobald Ole da war
const imBild = (v, x, y, r = 2) => x > (v.x0 - r) * T && x < (v.x1 + r) * T && y > (v.y0 - r) * T && y < (v.y1 + r) * T;

// ---------- Bilder auf Vorrat ----------
const TON = { esse: [[240, 236, 230], [208, 203, 198], [170, 165, 163]], schlot: [[186, 178, 171], [138, 130, 126], [96, 90, 90]], dampf: [[255, 255, 255], [234, 240, 246], [202, 214, 226]] };
const vorrat = new Map(), hol = (k, f) => { if (!vorrat.has(k)) vorrat.set(k, f()); return vorrat.get(k); }, flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function ballen(art, i, hell) { // ein Rauchballen, 36 Punkte: Licht von links oben, unten im Schatten, der Rand franst aus. hell 0..7: so hell ist es draußen
  return hol(`${art}${i}${hell}`, () => {
    const c = flaeche(36, 36), g = c.getContext('2d'), k = 0.2 + 0.8 * hell / 7, l = Array.from({ length: 6 }, (_, n) => { const a = n * 1.05 + i, d = n ? 7.5 : 0; return [18 + Math.cos(a) * d, 18 + Math.sin(a) * d * 0.85, n ? 6 + 3 * rnd(i, n, H) : 9.5]; });
    for (let y = 0; y < 36; y++) for (let x = 0; x < 36; x++) {
      let tief = 0, u = 0; for (const [cx, cy, r] of l) { const q = 1 - Math.hypot(x - cx, y - cy) / r; if (q > tief) { tief = q; u = (cx - x + cy - y) / r; } }
      if (tief <= 0 || (tief < 0.16 && (x + y) % 2)) continue;
      const m = u * 0.5 + (18 - y) / 30 + ((x + y) % 2) * 0.12, f = TON[art][m > 0.22 ? 0 : m > -0.25 ? 1 : 2];
      g.fillStyle = `rgba(${f.map((v, n) => Math.round(v * Math.min(1, k * [0.94, 0.98, 1.16][n]))).join()},${tief < 0.3 ? 0.6 : 0.92})`; g.fillRect(x, y, 1, 1);
    }
    return c;
  });
}
function flamme(i) { // vier Bilder, 16 × 22, Fuß unten in der Mitte
  return hol(`f${i}`, () => {
    const c = flaeche(16, 22), g = c.getContext('2d');
    for (const [farbe, k] of [['#E8501E', 1], ['#FF9A2E', 0.74], ['#FFD860', 0.48], ['#FFF6C8', 0.22]]) { g.fillStyle = farbe; for (let y = 0; y < 21 * (0.35 + 0.65 * k); y++) { const q = y / (21 * (0.35 + 0.65 * k)), b = 6.4 * k * Math.sin(Math.PI * Math.min(1, 0.28 + q * 0.72)) ** 0.8, x = 8 + Math.sin(y * 0.5 + i * 1.57) * 2.2 * q * q * 1.6; g.fillRect(Math.round(x - b), 21 - y, Math.max(1, Math.round(b * 2)), 1); } }
    return c;
  });
}
const schein = (r, gr, b) => hol(`s${r},${gr},${b}`, () => { const c = flaeche(48, 48), g = c.getContext('2d'), v = g.createRadialGradient(24, 24, 0, 24, 24, 24); for (const [k, a] of [[0, 0.95], [0.12, 0.6], [0.35, 0.22], [0.7, 0.05], [1, 0]]) v.addColorStop(k, `rgba(${r},${gr},${b},${a})`); g.fillStyle = v; g.fillRect(0, 0, 48, 48); return c; });
const hof = (r, gr, b) => hol(`h${r}`, () => { const c = flaeche(64, 64), g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, a] of [[0, 0.34], [0.25, 0.22], [0.55, 0.08], [1, 0]]) v.addColorStop(k, `rgba(${r},${gr},${b},${a})`); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return c; }); // Schein in der Luft: ohne harten Kern, sonst wird die Laterne im Nebel ein Klecks
const kegel = () => hol('kegel', () => { const c = flaeche(128, 64), g = c.getContext('2d'); for (let x = 0; x < 128; x++) for (let y = 0; y < 64; y++) { const b = 2 + x * 0.22, d = Math.abs(y - 31.5) / b; if (d >= 1) continue; g.fillStyle = `rgba(255,244,206,${(0.42 * (1 - d * d) * (1 - x / 128) ** 1.3).toFixed(3)})`; g.fillRect(x, y, 1, 1); } return c; });
const spiegel = () => hol('spiegel', () => { const c = flaeche(12, 48), g = c.getContext('2d'); for (let y = 0; y < 48; y++) { const k = (1 - y / 48) ** 1.2, b = 2 + 3 * rnd(y >> 1, 5, H); g.fillStyle = `rgba(255,226,158,${(0.75 * k * (0.5 + 0.5 * rnd(y >> 1, 9, H))).toFixed(2)})`; g.fillRect(Math.round(6 - b + 2 * rnd(y >> 1, 6, H)), y, Math.round(b * 1.6), 1); } return c; });

export const heller = c => { const s = c.hell.sonne; return Math.round(klemm((s[0] + s[1] + s[2]) / 3 * 1.12 - 0.12) * 7); };
// Säule aus Ballen: jeder wandert von der Öffnung nach oben, wächst und vergeht. dauer ms, hoch und zug in Weltpunkten, von/bis Größe
function saeule(g, c, q, art, n, dauer, hoch, von, bis, kraft) {
  const w = c.L.wind || { x: 0.6, y: 0, kraft: 0.2 }, h = heller(c), zug = 14 + 90 * w.kraft;
  for (let i = 0; i < n; i++) {
    const a = ((c.t / dauer + i / n + q.z) % 1 + 1) % 1, nr = Math.floor(rnd(i, Math.floor(q.z * 97), H) * 4), s = von + (bis - von) * a ** 0.75, e = a * a * 0.65 + a * 0.35;
    const x = q.x + w.x * zug * e * (hoch / 90) + Math.sin(a * 5 + i * 2.1 + q.z * 9) * s * 0.16, y = q.y - hoch * a ** 0.85 + w.y * zug * 0.4 * e;
    g.globalAlpha = kraft * Math.min(1, a * 7) * (1 - a) ** 1.25; g.drawImage(ballen(art, nr, h), Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s));
  }
}
// Der Dampfstoß: 0..1 über gut eine Parkminute, sonst null
export function stoss(L) { const m = L.min % STOSS; return m < 1.4 ? m / 1.4 : null; }
export const pfiff = (L, s) => (stoss(L) != null && L.min >= oeffnet(s) && L.min < schluss(s) ? L.tag * 288 + Math.floor(L.min / STOSS) : null); // Nummer des Stoßes, zu dem die Pfeife geht: jeder zu den Öffnungszeiten
let gepfiffen = null;
const PFEIFE = [[587, 612], [740, 770], [880, 916]]; // die Dampfpfeife: drei Töne zugleich, sie ziehen mit dem Druck an

export default {
  id: 'park-leben', karten: ['park'],
  boden(g, c) {
    if (!DOM) return;
    if (!(c.hell.ruhe > 0.6)) schimmer(g, c); // nach Parkschluss liegt es still
    const v = c.view, a0 = g.globalAlpha, weit = fern(g, 0.45);
    for (const [xa, xb, ya, yb, tempo] of FAELLE) { // Wasserfall: helle Strähnen laufen hinunter, unten steht die Gischt
      if (weit || xb < v.x0 || xa > v.x1 || yb < v.y0 || ya > v.y1) continue;
      const l = (yb - ya) * T, n = Math.ceil((xb - xa) * 9), nacht = c.hell.dunkel > 0.5; g.fillStyle = '#F2FDFF';
      for (let i = 0; i < n; i++) { const x = xa * T + 3 + rnd(i, 1, H) * ((xb - xa) * T - 8), p = (c.t / (2600 / tempo / (0.7 + 0.6 * rnd(i, 2, H))) + rnd(i, 3, H)) % 1, z = 12 + 26 * rnd(i, 4, H); g.globalAlpha = 0.5 * Math.sin(Math.PI * p) + 0.12; g.fillRect(Math.round(x), Math.round(ya * T + p * (l - z)), 2 + (i % 3 === 0), Math.round(z)); }
      const h = nacht ? 5 : 7; for (let i = 0; i < 9 * tempo; i++) { const a = (c.t / 1500 + i / 9) % 1, s = 16 + 26 * a; g.globalAlpha = 0.6 * (1 - a) * Math.min(1, a * 6); g.drawImage(ballen('dampf', i % 4, h), Math.round((xa + (xb - xa) * rnd(i, 6, H)) * T - s / 2), Math.round(yb * T - 14 * a - s / 2), Math.round(s), Math.round(s)); }
    }
    const nass = c.L.wetter.naesse || 0, lat = c.hell.lampen || 0;
    if (nass > 0.1 && lat > 0.1 && !weit) for (const [x, y] of sicht(v).laterne) if (imBild(v, x, y + 60, 3)) { g.globalAlpha = 0.8 * nass * lat; g.drawImage(spiegel(), x - 9 + Math.round(Math.sin(c.t / 700 + x)), y + 44, 18, 76); }
    if (nass > 0.3 && c.L.wetter.regen && !weit && !sanft()) { // Ringe in den Pfützen: zwei je Pfütze, jeder an seiner Stelle
      g.fillStyle = (c.hell.dunkel || 0) > 0.5 ? '#8FA6C4' : '#E6F0F6';
      for (const [x, y, b, z] of sicht(v).pfuetze) if (imBild(v, x, y, 0)) for (let i = 0; i < 2; i++) { const p = c.t / 640 + z * 7 + i * 0.5, n = Math.floor(p), q = p - n, r = 3 + q * 9, X = Math.round(x + (rnd(n + i * 31, x, H) - 0.5) * b), Y = Math.round(y + (rnd(n + i * 31, y, H) - 0.5) * b * 0.35); g.globalAlpha = (1 - q) * 0.75 * nass; g.fillRect(X - r, Y, 2, 2); g.fillRect(X + r, Y, 2, 2); g.fillRect(X - r / 2, Y - r * 0.4, r, 1); g.fillRect(X - r / 2, Y + r * 0.4 + 1, r, 1); }
    }
    g.globalAlpha = a0;
  },
  kronen(g, c) {
    if (!DOM) return;
    const v = c.view, s = sicht(v), a0 = g.globalAlpha, weit = fern(g) ? 2 : fern(g, 0.6) ? 1 : 0, still = sanft(), lat = c.hell.lampen || 0, dunkel = c.hell.dunkel || 0;
    if (lat > 0.05 && weit < 2) { // Hof um die Laternen: bei Nebel und Regen steht das Licht in der Luft
      const stark = Math.min(1, 0.3 + 0.7 * (c.L.wetter.nebel || 0) + 0.3 * (c.L.wetter.staerke || 0) + 0.2 * (c.L.wetter.faellt || 0)) * lat * Math.min(1, dunkel * 1.5), gr = 64 + 76 * (c.L.wetter.nebel || 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = stark;
      for (const [x, y, k, teil] of s.laterne) if (imBild(v, x, y)) { g.globalAlpha = stark * teil; g.drawImage(k ? hof(190, 216, 255) : hof(255, 196, 110), x - gr / 2, y - gr / 2, gr, gr); }
      g.globalCompositeOperation = 'source-over';
      if (!weit) { g.fillStyle = '#FFF3C4'; for (const [x, y, z] of s.birne) if (imBild(v, x, y, 0)) { const k = still ? 0.4 : 0.5 + 0.5 * Math.sin(c.t / 900 + z * 40); g.globalAlpha = lat * 0.5 * k; g.fillRect(x - 3, y - 3, 7, 7); g.globalAlpha = lat * k; g.fillRect(x - 1, y - 1, 3, 3); } } // Lichterketten: jede Birne atmet für sich
    }
    if (weit < 2) for (const f of s.feuer) { const brennt = glut(f, c); if (brennt < 0.02 || !imBild(v, f.x, f.y)) continue;
      const i = still ? 0 : Math.floor(c.t / 120 + f.z * 40) % 4, k = Math.max(0.7, Math.min(1.7, f.r / 2.7)), b = Math.round(16 * k), h = Math.round(22 * k * (still ? 1 : 0.92 + 0.12 * Math.sin(c.t / 170 + f.z * 9)));
      g.globalAlpha = brennt; g.drawImage(flamme(i), f.x - (b >> 1), f.y + 6 - h, b, h);
      if (!still && !weit) for (let n = 0; n < 3; n++) { const a = (c.t / 1400 + n / 3 + f.z) % 1; g.globalAlpha = (1 - a) * brennt; g.fillStyle = a < 0.4 ? '#FFE08A' : '#FF8A3A'; g.fillRect(Math.round(f.x + Math.sin(a * 6 + n * 2 + f.z * 9) * 6 * k), Math.round(f.y - h * 0.7 - a * 34), 2, 2); }
    }
    for (const q of s.rauch) { if (weit === 2 && !q.gross) continue; if (q.gross) saeule(g, c, q, 'schlot', weit === 2 ? 5 : 11, 9000, 210, Math.max(16, q.b * 0.7), 104, 0.82); else if (imBild(v, q.x, q.y, 4)) saeule(g, c, q, 'esse', weit ? 4 : 7, 6200, 92, 9, 40, 0.66); }
    if (weit < 2) for (const q of s.ventil) if (imBild(v, q.x, q.y, 4)) { const p = (c.t + q.z * ZISCHT) % ZISCHT; if (p < 2600) saeule(g, c, q, 'dampf', 9, 760, 74, 7, 38, 0.95 * Math.min(1, p / 160) * klemm((2600 - p) / 700)); else saeule(g, c, q, 'dampf', 3, 3400, 30, 5, 15, 0.4); }
    const k = stoss(c.L), [kx, ky] = KESSELPLATZ;
    if (k != null && kx > v.x0 - 14 && kx < v.x1 + 14 && ky > v.y0 - 12 && ky < v.y1 + 20) { // großer Dampfstoß: aus den beiden Schloten des Kessels steigt es hoch und zieht über den Platz
      const h = heller(c), w = c.L.wind || { x: 0.6, y: 0, kraft: 0.2 };
      for (let i = 0; i < (weit ? 12 : 26); i++) { const a = k * 1.35 - i * 0.013; if (a <= 0 || a >= 1) continue; const s2 = 30 + 190 * a ** 0.8, x = (kx - 2.1 + (i % 2) * 1.2) * T + Math.sin(i * 2.4) * 90 * a + w.x * 150 * a * a, y = (ky - 2.5) * T - 260 * a ** 0.7 + Math.cos(i * 1.9) * 44 * a; g.globalAlpha = 0.85 * Math.min(1, a * 9) * (1 - a) ** 1.1; g.drawImage(ballen('dampf', i % 4, h), Math.round(x - s2 / 2), Math.round(y - s2 / 2), Math.round(s2), Math.round(s2)); }
      const nr = pfiff(c.L, c.s); if (nr && gepfiffen !== nr) { gepfiffen = nr; const ton = !weit && c.kx?.().env?.ton; if (ton) { ton('gas'); for (const [f, f2] of PFEIFE) ton({ f, f2, type: 'triangle', t: 1.2, g: 0.06 }); } }
    }
    if (dunkel > 0.35 && !c.hell.ohneStrom && !c.hell.turmAus) { // Leuchtturm: zwei Kegel, eine Umdrehung in 16 Sekunden
      const [x, y] = TURM, r = 26; if (x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r) {
        const a = still ? 0.5 : c.t / 16000 * Math.PI * 2; g.globalCompositeOperation = 'lighter'; g.globalAlpha = klemm(dunkel * 1.3 - 0.3);
        for (const d of [0, Math.PI]) { g.save(); g.translate(x * T, y * T); g.rotate(a + d); g.scale(1, 0.8); g.drawImage(kegel(), 0, -4.5 * T, r * T, 9 * T); g.restore(); }
        g.drawImage(schein(255, 240, 190), (x - 3) * T, (y - 3) * T, 6 * T, 6 * T); g.globalCompositeOperation = 'source-over';
      }
    }
    g.globalAlpha = a0;
  },
  licht(c) {
    if (!(c.hell?.dunkel > 0.05)) return [];
    const v = c.view, out = [], still = sanft(); // der ruhige Teil des Feuerscheins liegt in der Lichtkarte (./licht.js fest), hier flackert er
    for (const f of sicht(v).feuer) { if (out.length >= 40) break; const brennt = glut(f, c); if (brennt > 0.02 && imBild(v, f.x, f.y, 5)) out.push([f.x / T, f.y / T + 0.4, f.r * 1.25, [1, 0.62, 0.28], brennt * (0.18 + (still ? 0 : 0.09 * Math.sin(c.t / 190 + f.z * 30) + 0.05 * Math.sin(c.t / 83 + f.z * 70)))]); }
    if (!c.hell.ohneStrom && !c.hell.turmAus) { // der Kegel des Leuchtturms läuft über Dächer und Wasser
      const [x, y] = TURM, a = still ? 0.5 : c.t / 16000 * Math.PI * 2; if (x > v.x0 - 30 && x < v.x1 + 30 && y > v.y0 - 30 && y < v.y1 + 30) for (const d of [0, Math.PI]) for (let i = 1; i <= 6; i++) out.push([x + Math.cos(a + d) * i * 3.9, y + Math.sin(a + d) * i * 3.1, 1.6 + i * 0.75, [1, 0.95, 0.78], 0.62 - i * 0.075]);
      const mx = (v.x0 + v.x1) / 2, my = (v.y0 + v.y1) / 2, weg = Math.hypot(mx - x, my - y); // weiter weg streift er nur noch alle acht Sekunden übers Pflaster, bis ans Dschungeltor: das Letzte, was man vom Hafen sieht
      if (weg > 26 && weg < 80 && mx < 258) for (const d of [0, Math.PI]) { const X = x + Math.cos(a + d) * weg, Y = y + Math.sin(a + d) * weg; if (Math.abs(X - mx) < 14 && Math.abs(Y - my) < 18) out.push([X, Y, 7, [1, 0.95, 0.78], 0.6]); }
    }
    return out;
  },
};
export { flamme, saeule, schein }; // für die Bildschichten der Pakete: derselbe Dampf, dieselbe Flamme
