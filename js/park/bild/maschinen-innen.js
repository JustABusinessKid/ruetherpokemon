// Park-Welt, Bildschicht „maschinen-innen“ (Paket maschinen): die Gießhalle von innen. Der Presshammer schlägt im Takt, Öfen und Schmelze pulsieren, alle halbe Stunde fährt der
// Kran die Pfanne an die Rinne, das Eisen läuft hell durch das Kokillenfeld und kühlt bis zum nächsten Abstich ab. Uhr: ../maschinen/takt.js. Flicken über dem Standbild: bau.py.
import { rnd } from '../../ibiza/kern.js';
import { sanft, ballen, flamme, schein } from './leben.js';
import { H, abstich, fahrt, schluss } from '../maschinen/takt.js';
import { BAHNEN, wagenLage } from '../bahnen/plan.js';
import { einheiten, vorbei } from '../bahnen/lauf.js';

const T = 32, DOM = typeof document !== 'undefined', TAU = Math.PI * 2, klemm = v => Math.max(0, Math.min(1, v));
const bild = (c, n) => { const p = `art/park/maschinen/${n}.png`, im = c.v?.img?.(p); if (!im) c.v?.loadImg?.(p); return im || null; };
const da = (v, x0, y0, x1, y1) => x1 > v.x0 && x0 < v.x1 && y1 > v.y0 && y0 < v.y1;
const OEFEN = [[3.5, 6.5], [3.5, 12.5], [3.5, 18.5], [21.5, 8.6], [31.5, 28.6], [3.5, 28.6], [3.5, 34.6], [3.5, 40.6], [3.5, 46.6], [15.5, 36.6], [15.5, 40.6], [15.5, 46.6], [32.5, 48.6]];
const HUB = 2600; // Millisekunden je Hammerschlag
const heiss = L => { const a = abstich(L), m = (L.min % 30) - 20; return a != null ? 1 : L.min < 560 || L.min > 1230 ? 0 : klemm(1 - (m < 0 ? m + 30 : m) / 25); }; // Kokillen: 1 = frisch gegossen, kühlt in 25 Minuten aus
const farbe = h => (h > 0.75 ? '#FFF0B0' : h > 0.5 ? '#FFB347' : h > 0.25 ? '#E8501E' : h > 0.05 ? '#8A2A18' : '#3A2622');
const hub = t => { const q = (t % HUB) / HUB; return q < 0.62 ? Math.sin(q / 0.62 * Math.PI / 2) : q < 0.7 ? 1 - ((q - 0.62) / 0.08) ** 2 : 0; }; // langsam hoch, schnell herunter
let schlag = null;

function hammer(g, c) {
  if (!da(c.view, 11, 13, 16, 20)) return;
  const x = 13.5 * T, u = 18.05 * T, an = fahrt(c.L.min) > 0.5 && !sanft(), h = an ? hub(c.t) : 0, y = Math.round(u - 24 - 34 * h), q = (c.t % HUB) / HUB, frisch = an ? klemm(1 - (q - 0.7) / 0.5) : 0.2;
  const boden = bild(c, 'giess-boden'); if (!boden) return; g.drawImage(boden, 0, 0, 70, 77, 12.4 * T, 15.6 * T, 70, 77); // das Standbild von Stange, Bär und Werkstück zudecken
  g.fillStyle = '#59636B'; g.fillRect(x - 3, 15.6 * T, 7, y - 15.6 * T); g.fillStyle = '#A8B4BC'; g.fillRect(x - 2, 15.6 * T, 2, y - 15.6 * T);
  g.fillStyle = '#14101A'; g.fillRect(x - 18, y - 1, 36, 22); g.fillStyle = '#3E464C'; g.fillRect(x - 16, y + 1, 32, 18); g.fillStyle = '#6E7981'; g.fillRect(x - 16, y + 1, 32, 4); g.fillStyle = frisch > 0.7 ? '#C8502A' : '#5A3A30'; g.fillRect(x - 16, y + 16, 32, 3);
  g.fillStyle = '#14101A'; g.fillRect(x - 18, u + 2, 36, 14); g.fillStyle = '#34383E'; g.fillRect(x - 16, u + 4, 32, 11); g.fillStyle = frisch > 0.6 ? '#FFD27A' : frisch > 0.3 ? '#FF8A3A' : '#D8501E'; g.fillRect(x - 12, u - 4, 24, 7); g.fillStyle = 'rgba(255,240,200,0.6)'; g.fillRect(x - 9, u - 4, 15, 2);
  if (!an || q < 0.68) return;
  const a = (q - 0.68) / 0.32; for (let i = 0; i < 26; i++) { const w = Math.PI * (1.02 + 0.96 * rnd(i, 4, H)), r = (20 + 70 * rnd(i, 5, H)) * a; g.globalAlpha = 1 - a; g.fillStyle = i % 3 ? '#FFB347' : '#FFF0B0'; g.fillRect(Math.round(x + Math.cos(w) * r), Math.round(u - 4 + Math.sin(w) * r * 0.7 + 50 * a * a), 3, 3); } g.globalAlpha = 1;
}
function rinne(g, c) { // Kokillenfeld: das Eisen läuft von der Gießpfanne rechts nach links
  if (!da(c.view, 14, 27, 32, 32)) return;
  const L = c.L, a = abstich(L), h = heiss(L), x0 = 15.1 * T, x1 = 28 * T, y = 29.33 * T, voll = a == null ? 1 : klemm(a * 1.6);
  g.fillStyle = farbe(a == null ? h : heiss({ min: L.min - (L.min % 30) + 14 })); g.fillRect(x0, y, x1 - x0, 9);
  if (a != null) { const s = x1 - (x1 - x0) * voll; g.fillStyle = '#FFB347'; g.fillRect(s, y - 1, x1 - s, 11); g.fillStyle = '#FFF6D0'; g.fillRect(s, y + 2, x1 - s, 5); if (!sanft()) for (let i = 0; i < 8; i++) { const q = (c.t / 500 + i / 8) % 1; g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.8 * (1 - q); g.fillRect(Math.round(x1 - (x1 - s) * q), y + 3, 10, 2); } g.globalAlpha = 1; }
  if (!sanft() && h > 0.55 && a == null) for (let i = 0; i < 14; i++) { const q = (c.t / 3600 + rnd(i, 7, H)) % 1, s = 14 + 40 * q; g.globalAlpha = 0.45 * (h - 0.55) / 0.45 * (1 - q) * Math.min(1, q * 6); g.drawImage(ballen('dampf', i & 3, 4), x0 + (x1 - x0) * rnd(i, 8, H) - s / 2, y - 60 * q - s / 2, s, s); } // die Kokillen dampfen nach
  g.globalAlpha = 1;
}
function pfanne(g, c) { // der Kran bringt die Pfanne vom Ofen; beim Abstich kippt sie über der Rinne
  const L = c.L, a = abstich(L); if (a == null || !da(c.view, 26, 24, 33, 32)) return;
  const x = 29 * T, y = 28.2 * T, an = Math.sin(Math.PI * Math.min(1, a * 1.15));
  if (sanft()) return;
  g.fillStyle = '#FFF0B0'; g.fillRect(x - 34, y + 8, 5, 30); g.fillStyle = '#FFB347'; g.fillRect(x - 36, y + 8, 2, 30); // der Strahl
  for (let i = 0; i < 60; i++) { const p = c.t / (700 + 600 * rnd(i, 1, H)) + rnd(i, 2, H), q = p % 1, n = Math.floor(p), w = Math.PI * (1.1 + 0.8 * rnd(i, n, H)), r = (60 + 110 * rnd(n, i, H)) * q; g.globalAlpha = an * (1 - q); g.fillStyle = q < 0.3 ? '#FFFFFF' : q < 0.6 ? '#FFD27A' : '#FF7A2A'; g.fillRect(Math.round(x - 32 + Math.cos(w) * r), Math.round(y + 34 + Math.sin(w) * r + 90 * q * q), q < 0.5 ? 3 : 2, 3); }
  g.globalAlpha = 1;
}
function kran(g, c) { // Laufkatze: pendelt zwischen den Öfen, vor dem Abstich eilig
  if (!da(c.view, 11, 10, 26, 16)) return;
  const fl = bild(c, 'giess-balken'), im = bild(c, 'laufkatze'); if (!fl || !im) return;
  const m = c.L.min % 30, x = sanft() || fahrt(c.L.min) < 0.5 ? 18.5 : 18 + 5 * Math.sin(TAU * m / 7.5), s = sanft() ? 0 : Math.sin(c.t / 700) * 3;
  g.drawImage(fl, 18 * T, 11 * T); g.strokeStyle = '#8A969E'; g.lineWidth = 2; g.beginPath(); g.moveTo(x * T, 11.6 * T); g.lineTo(x * T + s, 12.7 * T); g.stroke(); g.drawImage(im, Math.round(x * T - 16), Math.round(11 * T)); const p = bild(c, 'pfanne'); if (p) g.drawImage(p, Math.round(x * T + s - 18), Math.round(12.6 * T));
}
function glut(g, c) {
  const v = c.view, a = abstich(c.L), f = sanft() ? 0 : 1; g.globalCompositeOperation = 'lighter';
  for (const [i, [x, y]] of OEFEN.entries()) if (da(v, x - 4, y - 4, x + 4, y + 5)) { g.globalAlpha = 0.34 + f * (0.1 * Math.sin(c.t / 420 + i * 1.9) + 0.05 * Math.sin(c.t / 97 + i)); g.drawImage(schein(255, 130, 50), x * T - 100, y * T - 90, 200, 200); }
  const h = heiss(c.L); if (h > 0.05 && da(v, 12, 25, 32, 34)) { g.globalAlpha = (a != null ? 0.7 : 0.35) * h; g.drawImage(schein(255, 140, 50), 13 * T, 25.5 * T, 18 * T, 8 * T); }
  if (a != null) { g.globalAlpha = 0.55 * Math.sin(Math.PI * a) + f * 0.05 * Math.sin(c.t / 60); g.drawImage(schein(255, 190, 110), 20 * T, 20 * T, 18 * T, 17 * T); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (f) for (const [i, [x, y]] of OEFEN.entries()) if (da(v, x - 1, y, x + 1, y + 3)) g.drawImage(flamme(Math.floor(c.t / 110 + i) % 4), x * T - 8, (y + 1.55) * T, 16, 20);
}

export default {
  id: 'park-maschinen-innen', karten: ['park-giesshalle'],
  takt(c) { // jeder Hammerschlag ein Schlag, umso leiser, je weiter weg
    const n = Math.floor((c.t + HUB * 0.3) / HUB); if (n === schlag) return; const erster = schlag == null; schlag = n;
    const k = c.u ? klemm(1 - Math.hypot(c.u.x - 13.5, c.u.y - 17) / 26) : 0; if (erster || sanft() || k <= 0 || fahrt(c.L.min) < 0.5) return;
    const ton = c.kx?.().env?.ton; ton?.({ f: 96, f2: 30, type: 'triangle', t: 0.3, g: 0.22 * k * k }); ton?.({ f: 1900, f2: 1500, type: 'triangle', t: 0.18, g: 0.04 * k * k });
  },
  geht() { schlag = null; },
  boden(g, c) { if (!DOM) return; const a0 = g.globalAlpha; rinne(g, c); hammer(g, c); g.globalAlpha = a0; },
  kronen(g, c) { if (!DOM) return; const a0 = g.globalAlpha; kran(g, c); pfanne(g, c); glut(g, c); g.globalAlpha = a0; },
};

// ---------- Volldampf: Turbinensaal und Wartebereich. Kupplungen und Läufer drehen, Zeiger zittern; reißt sich ein Zug los, heulen die Turbinen auf und das Licht jagt mit ihm durch die Tore der Abschussgasse ----------
const TURBINEN = { 'park-turbinenhalle': [[13, 3], [19, 3], [25, 3], [31, 3], [37, 3], [6, 13], [13, 13], [6, 18], [13, 18], [33, 13], [33, 17]], 'park-warte-mlc': [[4, 5], [6, 8]] }; // linkes oberes Feld je Turbine (tools/park/innen_maschinen.py)
const TORE = Array.from({ length: 11 }, (_, i) => 145 + 128 * i), TOR_Y = [810, 922], ABRISS = 53, FREI = 101; // Tore der Abschussgasse (Punkte); Meter, an denen der Zug abgeschossen wird und die Halle verlässt
const D = { w: 0, t: 0 }, MLC = BAHNEN.mlc;
export const abschuss = () => { const v = vorbei(MLC, ABRISS); return v && v.s >= 0 && v.s < 9 ? v.s : null; }; // Sekunden, seit sich der letzte Zug losgerissen hat
export const turbo = s => (s == null ? 0 : s < 1.2 ? s / 1.2 : Math.max(0, 1 - (s - 1.2) / 7)); // so viel legen die Turbinen dabei zu
function turbine(g, c, x, y, i, an, schub) {
  const X = x * T, Y = y * T; if (!da(c.view, x, y - 1, x + 5, y + 3)) return;
  const cx = X + 99, cy = Y + 30; g.fillStyle = '#14101A'; g.beginPath(); g.ellipse(cx, cy, 5.5, 21, 0, 0, TAU); g.fill(); g.fillStyle = '#6E757E'; g.beginPath(); g.ellipse(cx, cy, 4.5, 20, 0, 0, TAU); g.fill();
  g.fillStyle = '#C9D2DA'; for (let n = 0; n < 4; n++) { const w = D.w * (i % 2 ? 1 : 0.93) + n * TAU / 4 + i, q = Math.cos(w); if (Math.sin(w) > 0) g.fillRect(cx - 3, Math.round(cy + 17 * q) - 1, 6, 3); } // Kerben am Rand: Sie laufen vorn von unten nach oben
  if (an > 0.05) { g.fillStyle = '#FFC98A'; for (let n = 0; n < 3; n++) { const q = ((D.w * 0.7 + n * 2.1 + i) % TAU) / TAU; g.globalAlpha = an * 0.34 * Math.sin(Math.PI * q); g.fillRect(X + 110, Math.round(Y + 14 + 36 * (1 - q)), 46, 3); } g.globalAlpha = 1; } // der Läufer schimmert durch die Wicklung
  for (const [n, a] of [[17, 0.7], [30, 0.45]]) { const w = Math.PI * (0.8 + 1.4 * klemm(an * a + 0.3 * schub + an * 0.04 * Math.sin(c.t / 70 + n + i * 3))); g.fillStyle = '#E8E0C8'; g.beginPath(); g.arc(X + n + 0.5, Y + 48.5, 4, 0, TAU); g.fill(); g.strokeStyle = schub > 0.4 ? '#D8402E' : '#28201E'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X + n + 0.5, Y + 48.5); g.lineTo(X + n + 0.5 + 3.6 * Math.cos(w), Y + 48.5 + 3.6 * Math.sin(w)); g.stroke(); }
}
function pumpenrad(g, c) { // Speisepumpe im Wartebereich
  if (c.karte !== 'park-warte-mlc' || !da(c.view, 7, 12, 10, 14)) return; g.save(); g.translate(266.5, 414.5); g.rotate(D.w * 0.6); g.fillStyle = '#23262C'; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.fill(); g.fillStyle = '#5B636C'; for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); g.fillRect(2, -2, 11, 4); } g.fillStyle = '#C08A3E'; g.fillRect(-3, -3, 6, 6); g.restore();
}
function abschussgasse(g, c, an) {
  if (c.karte !== 'park-turbinenhalle' || !da(c.view, 1, 23, 47, 32)) return;
  const zug = einheiten(MLC).filter(z => z.meter > 30 && z.meter < FREI + 12).map(z => ({ m: z.meter, x: wagenLage(MLC, z)[0].x * T })), wartet = zug.some(z => z.m < ABRISS); g.globalCompositeOperation = 'lighter';
  TORE.forEach((x, i) => {
    const lauf = sanft() ? 0 : klemm(1 - ((((c.t / (wartet ? 700 : 2600)) * 14 - (10 - i)) % 14) + 14) % 14 / 3) * (wartet ? 0.8 : 0.4), blitz = Math.max(0, ...zug.map(z => (z.m < ABRISS ? 0 : z.x < x + 40 ? klemm(1 - (x - z.x) / 420) : 0))), k = an * Math.max(lauf, blitz); if (k < 0.03 || !da(c.view, x / T - 4, 22, x / T + 4, 32)) return;
    for (const y of TOR_Y) { const s = 90 + 130 * blitz; g.globalAlpha = 0.75 * k; g.drawImage(schein(150, 205, 255), x - s / 2, y - s / 2, s, s); g.globalAlpha = Math.min(1, 1.3 * k); g.fillStyle = '#F2FAFF'; g.fillRect(x - 3, y - 6, 6, 12); }
    if (blitz > 0.3) { g.globalAlpha = 0.5 * blitz; g.fillStyle = '#CFE8FF'; g.fillRect(x - 1, TOR_Y[0], 2, TOR_Y[1] - TOR_Y[0]); }
  });
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
export const turbinen = {
  id: 'park-turbinen', karten: Object.keys(TURBINEN),
  boden(g, c) {
    if (!DOM) return; const an = fahrt(c.L.min, schluss(c.s)), schub = turbo(abschuss()), dt = Math.min(0.1, Math.max(0, (c.t - D.t) / 1000)), a0 = g.globalAlpha; D.t = c.t; if (!sanft()) D.w = (D.w + dt * an * (3.4 + 9 * schub)) % (TAU * 1000);
    TURBINEN[c.karte].forEach(([x, y], i) => turbine(g, c, x, y, i, an, schub)); pumpenrad(g, c); g.globalAlpha = a0;
  },
  kronen(g, c) { if (!DOM) return; const a0 = g.globalAlpha; abschussgasse(g, c, fahrt(c.L.min, schluss(c.s))); g.globalAlpha = a0; },
};
