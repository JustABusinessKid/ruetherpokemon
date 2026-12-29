// Park-Welt, Paket „hotels“: Bildschichten. Was sich in den elf Unterkünften bewegt (Wasserwand, Fische, Leerfahrt am Bullauge, Polarlicht …), wann es dort Nacht wird,
// Regen und Schnee auf der Terrasse des Hafenhotels und die Abendshow auf dem Hafenwasser, wie man sie aus Bar, Terrasse und Suite sieht. Maße in Weltpunkten (32 je Feld).
import { rnd, hashStr, stellen } from '../../ibiza/kern.js';
import { tageslicht } from '../../ibiza/licht.js';
import { wetter } from '../wetter.js';
import { sanft } from '../bild/leben.js';
import { HAUS, P } from './gemein.js';
import { VERSTECK } from './verstecke.js';

const T = 32, H = hashStr('hotels-bild'), klemm = v => Math.max(0, Math.min(1, v)), rampe = (m, a, b) => klemm((m - a) / (b - a)), U = id => `park-u-${id}`;
const R = (g, f, x, y, b, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(b)), Math.max(1, Math.round(h))); };
const kasten = (g, l, fn) => { g.save(); g.beginPath(); for (const [x, y, b, h] of l) g.rect(x, y, b, h); g.clip(); fn(); g.restore(); };
const nacht = m => Math.max(rampe(m, 1230, 1290), 1 - rampe(m, 360, 430)); // in den Unterkünften wird es ab halb neun dunkel, ab sechs hell

// ---------- Bausteine ----------
// Fallendes Wasser: Strähnen in Bahnen, farbe(i) je Bahn
const faelle = (g, t, x, y, b, h, farbe, dicht = 1) => kasten(g, [[x, y, b, h]], () => { for (let i = 0; i < b / 5 * dicht; i++) { const q = rnd(i, 1, H), l = 14 + 26 * rnd(i, 2, H), v = 0.1 + 0.09 * q; g.globalAlpha = 0.25 + 0.45 * rnd(i, 3, H); R(g, farbe(i), x + rnd(i, 4, H) * b, y - l + ((t * v + q * 997) % (h + l)), 1 + (q > 0.6), l); } g.globalAlpha = 1; });
// Ein Fisch von links nach rechts oder zurück
const fisch = (g, x, y, s, f, nach) => { R(g, f, x, y, 7 * s, 3 * s); R(g, f, x + (nach > 0 ? -3 : 7) * s, y - s, 3 * s, 5 * s); R(g, '#0B1B33', x + (nach > 0 ? 5 : 1) * s, y, s, s); };
const FISCH = ['#FF9A3C', '#FFD860', '#CFE6F4', '#7FB7FF'];
const schwarm = (g, t, n, [x, y, b, h], salz, s = 1) => kasten(g, [[x, y, b, h]], () => { for (let i = 0; i < n; i++) { const q = rnd(i, salz, H), nach = i % 3 ? 1 : -1, w = b + 40, p = (t * (0.012 + 0.02 * q) + q * 5000) % w; fisch(g, nach > 0 ? x - 20 + p : x + b + 20 - p, y + 8 + (h - 16) * rnd(i, salz + 1, H) + Math.sin(t / 700 + i) * 3, s, FISCH[i % 4], nach); } });
const flamme = (g, t, x, y, s = 1) => { const z = Math.floor(t / 110), a = rnd(z, x | 0, H), b = rnd(z, y | 0, H + 1); R(g, '#E8501E', x - 5 * s, y - (9 + 5 * a) * s, 10 * s, (9 + 5 * a) * s); R(g, '#FF9A2E', x - 3.5 * s + a, y - (8 + 7 * b) * s, 7 * s, (8 + 7 * b) * s); R(g, '#FFD860', x - 2 * s, y - (6 + 5 * a) * s, 4 * s, (6 + 5 * a) * s); };
const dampf = (g, t, x, y, n, hoch, zufall = 7) => { for (let i = 0; i < n; i++) { const a = ((t / 3400 + i / n + rnd(x | 0, i, H)) % 1), s = 4 + 12 * a; g.globalAlpha = 0.34 * Math.min(1, a * 5) * (1 - a); R(g, '#FFFFFF', x + Math.sin(a * 6 + i * 2) * zufall - s / 2, y - hoch * a - s / 2, s, s); } g.globalAlpha = 1; };
const wellen = (g, t, [x, y, b, h], n, f, a) => kasten(g, [[x, y, b, h]], () => { for (let i = 0; i < n; i++) { const q = rnd(i, 9, H), l = 8 + 16 * rnd(i, 10, H); g.globalAlpha = a * (0.5 + 0.5 * Math.sin(t / 900 + q * 40)); R(g, f, x + (rnd(i, 11, H) * b + Math.sin(t / 1600 + i) * 5), y + rnd(i, 12, H) * h, l, 2); } g.globalAlpha = 1; });
const band = (g, t, x0, x1, y, h, f, a, salz) => { g.fillStyle = f; for (let x = x0; x < x1; x += 4) { const w = Math.sin(x / 38 + t / 2600 + salz) * 14 + Math.sin(x / 17 - t / 1900 + salz * 2) * 5; g.globalAlpha = a * (0.55 + 0.45 * Math.sin(x / 23 + t / 1300 + salz)); g.fillRect(x, Math.round(y + w), 4, h); } g.globalAlpha = 1; };

// ---------- Die elf Unterkünfte: feuer [x, y, Größe] brennt immer, wand(g, t, m, n) über der Karte, boden(…) unter den Figuren; m Uhr in Minuten, n Nacht 0..1 ----------
const RAUM = {
  [U('maschinenkammer')]: { feuer: [[481, 140, 1]], lampen: [[9.4, 2, 3, 0.8], [7, 4, 4, 0.5]], wand(g, t, m) {
    // Leerfahrt am Bullauge: alle 40 Sekunden ein Zug, gegen halb sieben jede zehnte Sekunde (die Bahn fährt sich warm)
    const takt = m > 380 && m < 440 ? 10_000 : 40_000, q = (t % takt) / 2400; if (q >= 1) return;
    g.save(); g.beginPath(); g.arc(289, 61, 22, 0, 7); g.clip(); for (let i = 0; i < 5; i++) { const x = 240 + q * 230 - i * 24; R(g, i ? '#B3432B' : '#F2C230', x, 56, 21, 12); R(g, '#FFE9A8', x + 4, 58, 5, 4); R(g, '#FFE9A8', x + 12, 58, 5, 4); } g.restore();
    g.globalAlpha = 0.25; R(g, '#FFD98A', 262, 90, 56, 3); g.globalAlpha = 1; } },
  [U('untergrundgrotte')]: { lampen: [[9.5, 3.6, 3, 0.7], [6.6, 7.5, 3, 0.7]], wand(g, t) { const p = 0.25 + 0.25 * Math.sin(t / 1300); g.globalAlpha = p; R(g, '#FF7A30', 291, 110, 26, 5); R(g, '#FFB060', 195, 238, 26, 4); g.globalAlpha = 1; dampf(g, t, 306, 104, 6, 60); dampf(g, t, 208, 232, 7, 70); dampf(g, t + 900, 60, 90, 3, 34); } },
  [U('unterwasserkapsel')]: { feuer: [[64, 92, 1.5]], lampen: [[12, 4, 5, 0.6], [2, 2.6, 5, 0.9]], boden(g, t, m) {
    // Boote über dem Bett: morgens dicht an dicht, sonst ab und zu eins; ihr Schatten zieht über das Glas
    const n = m > 400 && m < 560 ? 3 : m > 560 && m < 1200 ? 1 : 0; kasten(g, [[257, 94, 223, 128]], () => { wellen(g, t, [257, 94, 223, 128], 14, '#BFE6F2', 0.3); for (let i = 0; i < n; i++) { const x = 200 + ((t * 0.014 * (1 + i * 0.3) + i * 190) % 360), y = 116 + i * 36; g.globalAlpha = 0.42; for (let j = 0; j < 7; j++) R(g, '#10141F', x + Math.abs(j - 3) * 6, y + j * 4, 92 - Math.abs(j - 3) * 12, 4); } g.globalAlpha = 1; }); },
    wand(g, t) { schwarm(g, t, 9, [514, 0, 94, 384], 20); schwarm(g, t, 5, [259, 38, 220, 48], 30); for (let i = 0; i < 9; i++) { const a = (t / 5200 + i / 9) % 1; g.globalAlpha = 0.6 * (1 - a); R(g, '#DFF6FF', 524 + rnd(i, 40, H) * 70 + Math.sin(a * 9) * 4, 384 - 384 * a, 2 + (i % 3), 2 + (i % 3)); } g.globalAlpha = 1; } },
  [U('kanalgrotte')]: { lampen: [[5.5, 2, 4, 0.8], [8.5, 2, 4, 0.8]], boden(g, t) { wellen(g, t, [322, 98, 92, 188], 16, '#8FD6CF', 0.5); }, wand(g, t, m, n) { g.save(); for (let i = 0; i < 7; i++) { g.globalAlpha = (0.08 + 0.1 * n) * (0.5 + 0.5 * Math.sin(t / 700 + i * 2)); R(g, '#A8E8E0', 290 + i * 18 + Math.sin(t / 1100 + i) * 6, 40 + (i % 3) * 14, 16, 2); } g.restore(); } },
  [U('grabkammer')]: { feuer: [[49, 66, 0.9], [433, 66, 0.9]], lampen: [[1.5, 2, 4, 0.9], [13.5, 2, 4, 0.9]], wand(g, t, m, n) {
    // Lichtschacht: am Tag ein breiter Strahl, um sieben liegt er genau auf dem Kopfkissen, nachts kommt der Mond herunter
    const frueh = m > 400 && m < 480, a = frueh ? 0.34 : 0.1 + 0.08 * (1 - n); for (let i = 0; i < 24; i++) { g.globalAlpha = a * (1 - i / 26); R(g, n > 0.5 ? '#9DB4E8' : '#FFE9A0', 226 - i * 1.6, 40 + i * 6, 30 + i * 3.2, 6); }
    for (let i = 0; i < 14; i++) { const q = (t / 9000 + rnd(i, 50, H)) % 1; g.globalAlpha = 0.7 * Math.sin(q * 3.14); R(g, '#FFF6D0', 206 + rnd(i, 51, H) * 70 + Math.sin(q * 7 + i) * 6, 46 + q * 140, 2, 2); } g.globalAlpha = 1; } },
  [U('herz-der-pyramide')]: { feuer: [[433, 66, 0.9], [593, 66, 0.9], [49, 324, 0.9]], lampen: [[13.5, 2, 5, 0.8], [18.5, 2, 5, 0.8], [1.5, 10, 4, 0.8], [16.5, 6.5, 4, 0.6]], wand(g, t) {
    faelle(g, t, 640, 0, 96, 176, () => '#9CC8F0', 1.3); // nebenan fällt das Wasser den Schacht hinunter; alle 50 Sekunden stürzt ein Boot vorbei
    const q = (t % 50_000) / 1100; if (q < 1) kasten(g, [[640, 0, 96, 190]], () => { const y = -40 + q * q * 260; R(g, '#7A4A22', 664, y, 48, 26); R(g, '#C8823A', 668, y + 4, 40, 18); for (let i = 0; i < 4; i++) R(g, ['#E8C39E', '#C98A4A', '#F0D0B0', '#8A5A3A'][i], 672 + i * 9, y + 8, 6, 6); g.globalAlpha = 0.6; R(g, '#FFFFFF', 656, y + 26, 64, 5); g.globalAlpha = 1; }); } },
  [U('dschungelversteck')]: { lampen: [[11, 3.4, 5, 0.9], [13.5, 10.2, 4, 0.7], [10, 10, 3, 0.4]], wand(g, t, m, n) {
    dampf(g, t, 320, 320, 6, 46); // der Zuber
    kasten(g, [[291, 41, 218, 58]], () => { const f = rampe(m, 370, 400) * (1 - rampe(m, 440, 480)); if (n > 0.02) { g.globalAlpha = 0.72 * n * (1 - f); R(g, '#0A1230', 291, 41, 218, 58); for (let i = 0; i < 22; i++) { g.globalAlpha = n * (1 - f) * (0.5 + 0.5 * Math.sin(t / 600 + i * 3)); R(g, '#FFFFFF', 293 + rnd(i, 60, H) * 214, 43 + rnd(i, 61, H) * 26, 1 + (i % 4 === 0), 1); } } if (f > 0.02) { for (let i = 0; i < 8; i++) { g.globalAlpha = f * 0.55 * (i / 8); R(g, i > 5 ? '#FFD36A' : '#FF8A4A', 291, 41 + i * 7, 218, 7); } g.globalAlpha = f * 0.9; const y = 88 - 26 * rampe(m, 380, 430); R(g, '#FFF0B0', 424, y, 14, 14); R(g, '#FFF0B0', 421, y + 3, 20, 8); } g.globalAlpha = 1; });
    if (n > 0.2) for (let i = 0; i < 18; i++) { const x = 20 + rnd(i, 62, H) * 660 + Math.sin(t / 1900 + i) * 16, y = 110 + rnd(i, 63, H) * 320 + Math.cos(t / 1500 + i * 2) * 10; g.globalAlpha = n * Math.max(0, Math.sin(t / 800 + i * 1.7)); R(g, '#E8FF9A', x, y, 3, 3); } g.globalAlpha = 1; } }, // Glühwürmchen
  [U('wurzelhoehle')]: { lampen: [[6.4, 6, 4, 0.5], [10, 8.6, 3, 0.6], [2.3, 2, 2, 0.5], [10.4, 2, 2, 0.5]], wand(g, t, m, n) { const tau = m > 360 && m < 540; for (let i = 0; i < 26; i++) { const a = Math.sin(t / 900 + i * 2.3); if (a < 0.2) continue; g.globalAlpha = (tau ? 0.95 : 0.45) * a; const x = 74 + rnd(i, 70, H) * 330, y = 92 + rnd(i, 71, H) * 24; R(g, tau ? '#F2FFFF' : '#7FE0E8', x, y, 2 + tau, 2 + tau); } if (tau) for (let i = 0; i < 6; i++) { const q = (t / 2600 + rnd(i, 72, H)) % 1; g.globalAlpha = 0.9 * (1 - q); R(g, '#DFF8FF', 110 + i * 52, 104 + q * q * 90, 2, 5); } g.globalAlpha = 1; } },
  [U('wasserfallgrotte')]: { feuer: [[369, 66, 0.8]], lampen: [[11.5, 2, 4, 0.9], [5.5, 7, 3, 0.4]], wand(g, t) { faelle(g, t, 144, 38, 196, 49, i => ['#FFFFFF', '#D8F2FF', '#8FCBE8'][i % 3], 1.6); dampf(g, t, 200, 92, 4, 22, 30); dampf(g, t + 1500, 290, 92, 4, 22, 30); wellen(g, t, [164, 234, 24, 14], 4, '#D8F8FF', 0.8); } },
  [U('wasserfall')]: { feuer: [[274, 180, 1.4], [529, 66, 0.9], [208, 92, 0.6], [273, 314, 0.6]], lampen: [[8.5, 5.6, 5, 1], [16.5, 2, 3, 0.8], [8.5, 9.8, 3, 0.7], [12.5, 5, 2, 0.6], [15.5, 5, 2, 0.6]], wand(g, t, m) {
    // abends leuchtet die Wasserwand grün und gold, die Farben wandern
    const show = m >= 1080 && m < 1380; if (show) for (let i = 0; i < 24; i++) { const k = Math.sin(t / 2600 + i / 3.8); g.globalAlpha = 0.4; R(g, k > 0 ? '#27B36A' : '#F2B632', 96 + i * 16, 37, 16, 55); } g.globalAlpha = 1;
    faelle(g, t, 96, 37, 384, 56, i => (show ? ['#CFFFE2', '#FFF0B8', '#FFFFFF'] : ['#FFFFFF', '#DFF6FF', '#9CD8F0'])[i % 3], 1.5); for (const x of [150, 250, 350, 450]) dampf(g, t + x * 7, x, 98, 3, 20, 26); dampf(g, t, 144, 112, 4, 30, 24); } },
  [U('eishoehle')]: { lampen: [[7.5, 2, 3, 0.7], [9.7, 4.8, 3, 0.7]], wand(g, t, m, n) { const k = 0.1 + 0.22 * n; kasten(g, [[97, 94, 192, 128]], () => { band(g, t, 97, 289, 118, 26, '#4DFFB0', k, 0); band(g, t, 97, 289, 142, 18, '#5AD0FF', k, 2); band(g, t, 97, 289, 166, 22, '#B070FF', k * 0.8, 4); }); for (let i = 0; i < 16; i++) { g.globalAlpha = 0.8 * Math.max(0, Math.sin(t / 700 + i * 2.7)); R(g, '#FFFFFF', 40 + rnd(i, 80, H) * 380, 50 + rnd(i, 81, H) * 220, 2, 2); } g.globalAlpha = 1; } },
};
const raeume = {
  id: 'hotels-verstecke', karten: Object.keys(RAUM),
  boden(g, c) { RAUM[c.karte].boden?.(g, sanft() ? 0 : c.t, c.L.min, nacht(c.L.min)); },
  kronen(g, c) { const r = RAUM[c.karte], t = sanft() ? 0 : c.t; r.wand?.(g, t, c.L.min, nacht(c.L.min)); for (const f of r.feuer || []) flamme(g, t, ...f); },
  licht(c) { return RAUM[c.karte].lampen.map(([x, y, r, s], i) => [x, y, r, [1, 0.8, 0.5], s * (sanft() ? 1 : 0.92 + 0.08 * Math.sin(c.t / 260 + i * 2))]); },
  hell(l, L, karte) { // nachts dunkel, nur Lampen und Feuer; im Baumhaus gilt der Himmel
    if (!RAUM[karte] || l.ohneStrom) return l; const n = nacht(L.min); if (n < 0.02) return l;
    const z = karte === U('dschungelversteck') ? tageslicht(L.min) : { sonne: [0.56, 0.52, 0.66], schatten: [0.44, 0.42, 0.6] }, f = k => z[k].map(v => 1 + (v - 1) * n); return { ...l, sonne: f('sonne'), schatten: f('schatten'), dunkel: n, drin: true };
  },
};

// ---------- Hafenhotel: Wetter über der Terrasse und draußen vor den Scheiben, Abendshow auf dem Wasser ----------
const DRAUSSEN = [[17, 126, 9, 10], [16, 136, 10, 7], [14.6, 143, 12, 7], [2, 148.1, 12.6, 2], [0, 126, 2, 24]].map(r => r.map(v => v * T)); // vor dem Haus auf derselben Karte
const TERRASSE = [7, 143, 7.6, 5].map(v => v * T), WASSER = [[15, 145, 7.4, 5], [18, 126, 6, 3.6]].map(r => r.map(v => v * T));
const DUESEN = [[15.7, 147.3], [16.8, 148], [17.9, 147.3], [19, 148], [20.1, 147.3], [21.2, 148], [19.2, 129], [20.8, 129.4], [22.4, 129]].map((p, i) => [p[0] * T, p[1] * T, i]);
const AKT = [['#FFFFFF', '#CFE6FF', '#6AA8FF'], ['#FFD0E0', '#FF7AA8', '#FFFFFF'], ['#4DE08A', '#F2C230', '#FFFFFF'], ['#FF6A4A', '#F2C230', '#4DE08A', '#6AA8FF', '#E07AE0']];
// Abendshow 19:30 bis 19:45 in vier Akten, danach bis elf jede Viertelstunde zwei Minuten Licht ohne Fontänen (Quelle: imaginelane-detailbuch.md)
export const showBei = m => (m >= 1170 && m < 1185 ? { akt: Math.min(3, Math.floor((m - 1170) / 3.75)), hoch: 1 } : m >= 1200 && m < 1380 && m % 15 < 2 ? { akt: 2, hoch: 0 } : null);
function show(g, t, S, unten) {
  const F = AKT[S.akt], f = i => F[((i % F.length) + F.length) % F.length], takt = Math.floor(t / 1400);
  WASSER.forEach(([x, y, b, h], j) => kasten(g, [[x, y, b, h]], () => { g.globalAlpha = 0.2 + 0.08 * Math.sin(t / 800); R(g, f(takt), x, y, b, h); for (let i = 0; i < 46; i++) { g.globalAlpha = 0.7 * Math.max(0, 0.4 + 0.6 * Math.sin(t / 500 + i * 1.9)); R(g, f(i + takt), x + rnd(i, 90 + j, H) * b, y + rnd(i, 92 + j, H) * h, 10 + 16 * rnd(i, 94, H), 2 + (i % 2)); } }));
  if (unten) { g.globalAlpha = 0.1 + 0.05 * Math.sin(t / 800); R(g, f(takt), ...TERRASSE); } // der Schein fällt auf die Terrasse
  if (S.hoch) for (const [x, y, i] of DUESEN) { // Strahl aus der Düse, oben fällt er in Tropfen auseinander, unten schäumt es
    const k = 0.5 + 0.5 * Math.sin(t / 620 + (S.akt === 1 ? 0 : i * 1.1)), hoch = 24 + (S.akt === 3 ? 96 : 64) * k;
    for (let j = 0; j < 9; j++) { const q = j / 9; g.globalAlpha = 0.85 - 0.4 * q; R(g, f(i), x - 3 - 2 * q, y - hoch * (q + 0.12), 6 + 4 * q, hoch / 9 + 1); R(g, '#FFFFFF', x - 1 + (rnd(j, Math.floor(t / 90) % 997, H) - 0.5) * 3, y - hoch * (q + 0.12), 2, hoch / 9 + 1); }
    for (let j = 0; j < 18; j++) { const a = (t / 900 + rnd(i, j, H)) % 1, w = (rnd(i, j + 30, H) - 0.5) * 44; g.globalAlpha = 0.95 * (1 - a * 0.7); R(g, j % 4 ? f(i + (j % 2)) : '#FFFFFF', x + w * a, y - hoch * (1 + 0.16 * Math.sin(a * 3.1) - a * a), 3, 4); }
    g.globalAlpha = 0.8; R(g, '#F4FBFF', x - 8, y - 2, 16, 3); R(g, '#F4FBFF', x - 5, y + 1, 10, 2);
  }
  g.globalAlpha = 1;
}
// Schnee bleibt liegen: vor dem Geländer und an der Hauswand, je vier Punkte Breite eine Höhe
const WEHE = Array.from({ length: 61 }, (_, i) => 3 + 5 * (0.5 + 0.5 * Math.sin(i / 5.3)) + 3 * rnd(i, 111, H));
function flocken(g, c, t, [x0, y0, b, h], f, unten) {
  if (unten) { const [x, y, B, Z] = TERRASSE; g.globalAlpha = 0.2 * f * (1 - 0.6 * tageslicht(c.L.min).lampen); R(g, '#F4F8FF', x, y, B, Z); g.globalAlpha = Math.min(1, 1.4 * f); WEHE.forEach((q, i) => { R(g, '#D3E0F0', x + i * 4, y + Z - q - 7, 4, q); R(g, '#FFFFFF', x + i * 4, y + Z - q - 9, 4, q); if (i < 24 || (i > 41 && i < 56)) /* vor der Tür ist gefegt */ R(g, '#FFFFFF', x + i * 4, y + 16, 4, WEHE[60 - i] * 0.6); }); }
  const w = c.L.wind || { x: 0, kraft: 0 }, n = Math.min(420, b * h / 800 * f);
  for (let i = 0; i < n; i++) { const q = rnd(i, 100, H), v = 0.03 + 0.045 * q, x = (rnd(i, 101, H) * b * 1.3 + t * w.x * (0.01 + 0.05 * w.kraft) + Math.sin(t / 900 + i) * 8) % b, s = 2 + (q > 0.5) + (q > 0.88); g.globalAlpha = 0.65 + 0.35 * q; R(g, '#FFFFFF', x0 + (x + b) % b, y0 + (rnd(i, 102, H) * h + t * v) % h, s, s); }
}
function regnet(g, t, [x0, y0, b, h], r, unten) {
  if (unten) { g.globalAlpha = 0.24 * r; R(g, '#16233C', ...TERRASSE); } // nasse Dielen
  const n = Math.min(380, b * h / 800 * r);
  for (let i = 0; i < n; i++) {
    const q = rnd(i, 103, H), y = (rnd(i, 104, H) * h + t * (0.62 + 0.3 * q)) % h; g.globalAlpha = 0.6; R(g, '#CFE2F6', x0 + (rnd(i, 105, H) * b * 1.2 - y * 0.18 + b) % b, y0 + y, 1, 13);
    if (i % 2 === 0) { const z = t / 420 + q, a = z % 1, m = Math.floor(z) % 997; g.globalAlpha = 0.6 * (1 - a); R(g, '#E6F2FF', x0 + rnd(i, m, H) * b - 5 * a, y0 + rnd(i, m + 1000, H) * h, 10 * a, 1); } // Ringe, wo ein Tropfen aufschlägt
  }
}
const hafen = {
  id: 'hotels-hafen', karten: [HAUS, `${HAUS}-og1`, `${HAUS}-og2`, `${HAUS}-og3`, `${HAUS}-og4`, `${HAUS}-og5`],
  kronen(g, c) {
    if (c.view.y1 < 125 || c.view.x0 > 26) return;
    const t = sanft() ? 0 : c.t, S = showBei(c.L.min), w = c.L.wetter, f = klemm(w.faellt || 0), r = f > 0.02 ? 0 : wetter(c.echt, c.L).rain || 0, unten = c.karte === HAUS, dunkel = tageslicht(c.L.min).lampen;
    if (dunkel > 0.02) { g.globalAlpha = 0.62 * dunkel; for (const q of DRAUSSEN) R(g, '#0A1230', ...q); g.globalAlpha = 1; } // die Lichtkarte kennt draußen nur die Terrasse
    if (S) show(g, t, S, unten);
    if (f < 0.02 && r < 0.02) return;
    const x0 = c.view.x0 * T, y0 = Math.max(c.view.y0, 125) * T, feld = [x0, y0, Math.min(c.view.x1, 26) * T - x0, c.view.y1 * T - y0];
    kasten(g, unten ? [...DRAUSSEN, TERRASSE] : DRAUSSEN, () => { if (f) flocken(g, c, t, feld, f, unten); else regnet(g, t, feld, r, unten); }); g.globalAlpha = 1;
  },
  // Abends ein Windlicht auf jedem Tisch der Terrasse, zur Show färbt sich der Rand am Wasser
  licht(c) {
    if (c.karte !== HAUS || c.hell.ohneStrom) return [];
    const S = showBei(c.L.min), t = sanft() ? 0 : c.t, l = stellen(`${HAUS}.terrasse`, 'tisch').map(([x, y], i) => [x, y, 2.1, [1, 0.8, 0.5], 0.56 + 0.05 * Math.sin(t / 210 + i * 2)]);
    if (S) { const f = AKT[S.akt], h = f[Math.floor(t / 1400) % f.length]; l.push([14.6, 145.5, 6, [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), 0.45]); }
    return l;
  },
  hell: (l, L, karte) => (karte === HAUS && !l.ohneStrom ? { ...l, dunkel: Math.max(l.dunkel || 0, tageslicht(L.min).lampen) } : l), // drinnen ist es hell, aber die Lichter der Terrasse zählen
};
// ---------- Die Wäschesäcke vor den Verstecken: groß genug, dass man im Vorbeigehen stutzt ----------
const SAECKE = Object.entries(VERSTECK).map(([id, { sack: [karte, x, y] }]) => ({ id, karte, x: (x + 0.5) * T, y: (y + 0.95) * T }));
const LEIB = [[-9, -4, 18], [-12, -8, 24], [-13, -12, 26], [-13, -16, 26], [-11, -20, 22], [-7, -23, 14]]; // Zeilen von unten nach oben: x, y, Breite
const saecke = {
  id: 'hotels-saecke', karten: [...new Set(SAECKE.map(q => q.karte))],
  figuren(g, c) {
    const v = c.view, t = sanft() ? 0 : c.t;
    for (const q of SAECKE) {
      if (q.karte !== c.karte || q.x < (v.x0 - 1) * T || q.x > (v.x1 + 1) * T || q.y < (v.y0 - 1) * T || q.y > (v.y1 + 2) * T || P(c.kx()).da[q.id]) continue;
      const w = Math.sin(t / 700 + q.x) * 1.6; g.globalAlpha = 0.28; R(g, '#101820', q.x - 14, q.y - 2, 30, 5); g.globalAlpha = 1;
      for (const [x, y, b] of LEIB) R(g, '#1B1B22', q.x + x - 2, q.y + y - 2, b + 4, 8); R(g, '#1B1B22', q.x - 9, q.y - 34, 18, 9);
      for (const [x, y, b] of LEIB) { R(g, '#F4EFE4', q.x + x, q.y + y, b, 4); R(g, '#CFC6B4', q.x + x + b - 5, q.y + y, 5, 4); }
      R(g, '#F4EFE4', q.x - 7, q.y - 32, 14, 6); R(g, '#CFC6B4', q.x + 3, q.y - 32, 4, 6); R(g, '#B3432B', q.x - 7, q.y - 26, 14, 3); // zugebunden, oben schaut ein Zipfel heraus
      R(g, '#2B4C7E', q.x - 11, q.y - 14, 19, 3); R(g, '#2B4C7E', q.x - 12, q.y - 9, 20, 2); // Streifen des Hotels
      R(g, '#B3432B', q.x + 7, q.y - 25, 5 + w / 2, 1); R(g, '#1B1B22', q.x + 9 + w, q.y - 25, 12, 10); R(g, '#F2C230', q.x + 11 + w, q.y - 23, 8, 6); R(g, '#1B1B22', q.x + 12 + w, q.y - 21, 5, 1); R(g, '#1B1B22', q.x + 12 + w, q.y - 19, 4, 1); // der Zettel baumelt
      const f = (t / 2600 + q.x) % 1; if (f < 0.16) { const s = 5 * Math.sin(f / 0.16 * Math.PI); R(g, '#FFFFFF', q.x - 8 - s, q.y - 18, s * 2 + 1, 1); R(g, '#FFFFFF', q.x - 8, q.y - 18 - s, 1, s * 2 + 1); }
    }
  },
};
export default { schichten: [raeume, hafen, saecke] };
