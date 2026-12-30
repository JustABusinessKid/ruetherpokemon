// Park-Welt, Paket „hotels“: Bildschichten. Was sich in den elf Unterkünften bewegt (Wasserwand, Fische, Leerfahrt am Bullauge, Polarlicht …), wann es dort Nacht wird,
// Regen und Schnee auf der Terrasse des Hafenhotels, das Ufer gegenüber und die Abendshow, wie man sie aus Bar, Terrasse und Suite sieht. Maße in Weltpunkten (32 je Feld).
import { rnd, hashStr, stellen } from '../../ibiza/kern.js';
import { tageslicht } from '../../ibiza/licht.js';
import { wetter } from '../wetter.js';
import { sanft } from '../bild/leben.js';
import { bogen, stueck } from '../bild/hafenstadt.js';
import { showMinute, bildLauf, motivVon, ruht } from '../bild/hafenstadt-show.js';
import { HAUS, P } from './gemein.js';
import { VERSTECK, FRUEH, weckzeit } from './verstecke.js';

const T = 32, H = hashStr('hotels-bild'), klemm = v => Math.max(0, Math.min(1, v)), rampe = (m, a, b) => klemm((m - a) / (b - a)), U = id => `park-u-${id}`;
const R = (g, f, x, y, b, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(b)), Math.max(1, Math.round(h))); };
const kasten = (g, l, fn) => { g.save(); g.beginPath(); for (const [x, y, b, h] of l) g.rect(x, y, b, h); g.clip(); fn(); g.restore(); };
const nacht = m => Math.max(rampe(m, 1230, 1290), 1 - rampe(m, 360, 430)); // in den Unterkünften wird es ab halb neun dunkel, ab sechs hell
const offen = m => m >= 540 && m < 1200; // Züge und Boote fahren nur, solange der Park offen ist
// Der Morgen eines Verstecks, 0..1: So lange, wie man dort hinsehen kann (verstecke.js: um, FRUEH), zeigt ihn auch das Bild
export const frueh = (id, m) => { const um = weckzeit(id); return rampe(m, um - 20, um) * (1 - rampe(m, um + FRUEH - 5, um + FRUEH + 10)); };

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
const REGENBOGEN = ['#FF5A5A', '#FFA03C', '#FFE45A', '#5AE08A', '#5AB4FF', '#B07AFF'];
const band = (g, t, x0, x1, y, h, f, a, salz) => { g.fillStyle = f; for (let x = x0; x < x1; x += 4) { const w = Math.sin(x / 38 + t / 2600 + salz) * 14 + Math.sin(x / 17 - t / 1900 + salz * 2) * 5; g.globalAlpha = a * (0.55 + 0.45 * Math.sin(x / 23 + t / 1300 + salz)); g.fillRect(x, Math.round(y + w), 4, h); } g.globalAlpha = 1; };

// ---------- Die elf Unterkünfte: feuer [x, y, Größe] brennt immer, wand(g, t, m, n, F, w) über der Karte, boden(…) unter den Figuren; m Uhr in Minuten, n Nacht 0..1, F Morgen 0..1, w Wetter ----------
const RAUM = {
  [U('maschinenkammer')]: { feuer: [[481, 140, 1]], lampen: [[9.4, 2, 3, 0.8], [7, 4, 4, 0.5]], wand(g, t, m, n, F) {
    // Leerfahrt am Bullauge: am Morgen alle sieben Sekunden (die Bahn fährt sich warm), im Betrieb alle 40, nach Betriebsschluss keine
    const q = F > 0 || offen(m) ? (t % (F > 0 ? 7000 : 40_000)) / 2400 : 1; if (F > 0) { g.globalAlpha = 0.3 * F; R(g, '#FFD98A', 267, 40, 44, 42); g.globalAlpha = 1; } if (q >= 1) return;
    g.save(); g.beginPath(); g.arc(289, 61, 22, 0, 7); g.clip(); for (let i = 0; i < 5; i++) { const x = 240 + q * 230 - i * 24; R(g, i ? '#B3432B' : '#F2C230', x, 56, 21, 12); R(g, '#FFE9A8', x + 4, 58, 5, 4); R(g, '#FFE9A8', x + 12, 58, 5, 4); } g.restore();
    g.globalAlpha = 0.25; R(g, '#FFD98A', 262, 90, 56, 3); g.globalAlpha = 1; } },
  [U('untergrundgrotte')]: { lampen: [[9.5, 3.6, 3, 0.7], [6.6, 7.5, 3, 0.7]], wand(g, t, m, n, F) { const p = 0.25 + 0.25 * Math.sin(t / 1300) + 0.4 * F; g.globalAlpha = p; R(g, '#FF7A30', 291, 110, 26, 5); R(g, '#FFB060', 195, 238, 26, 4); g.globalAlpha = 1; dampf(g, t, 306, 104, 6, 60); dampf(g, t, 208, 232, 7, 70); dampf(g, t + 900, 60, 90, 3, 34); if (F > 0) for (const [x, y] of [[306, 104], [208, 232], [120, 96], [250, 100]]) dampf(g, t * 1.7 + x, x, y, Math.round(11 * F), 110, 20); } }, // morgens fährt der Kessel hoch, alle vier Ventile zischen
  [U('unterwasserkapsel')]: { feuer: [[64, 92, 1.5]], lampen: [[12, 4, 5, 0.6], [2, 2.6, 5, 0.9]], boden(g, t, m, nacht, F) {
    // Boote über dem Bett: morgens dicht an dicht, im Betrieb ab und zu eins; ihr Schatten zieht über das Glas
    const n = F > 0 ? 3 : offen(m) ? 1 : 0; kasten(g, [[257, 94, 223, 128]], () => { wellen(g, t, [257, 94, 223, 128], 14, '#BFE6F2', 0.3); for (let i = 0; i < n; i++) { const x = 200 + ((t * 0.014 * (1 + i * 0.3) + i * 190) % 360), y = 116 + i * 36; g.globalAlpha = 0.42; for (let j = 0; j < 7; j++) R(g, '#10141F', x + Math.abs(j - 3) * 6, y + j * 4, 92 - Math.abs(j - 3) * 12, 4); } g.globalAlpha = 1; }); },
    wand(g, t) { schwarm(g, t, 9, [514, 0, 94, 384], 20); schwarm(g, t, 5, [259, 38, 220, 48], 30); for (let i = 0; i < 9; i++) { const a = (t / 5200 + i / 9) % 1; g.globalAlpha = 0.6 * (1 - a); R(g, '#DFF6FF', 524 + rnd(i, 40, H) * 70 + Math.sin(a * 9) * 4, 384 - 384 * a, 2 + (i % 3), 2 + (i % 3)); } g.globalAlpha = 1; } },
  [U('kanalgrotte')]: { lampen: [[5.5, 2, 4, 0.8], [8.5, 2, 4, 0.8]], boden(g, t, m, n, F) { if (F > 0) { const h = 26 * F, s = Math.sin(t / 900) * 3; g.globalAlpha = 0.6; R(g, '#2F6F7A', 322 - h - s, 98, h + s, 188); g.globalAlpha = 0.9; for (let i = 0; i < 24; i++) R(g, '#DFF8F4', 320 - h - s + Math.sin(t / 500 + i) * 2, 98 + i * 7.8, 3, 6); g.globalAlpha = 1; } /* oben laufen die Pumpen an, das Wasser steigt über die Kante */ wellen(g, t, [322 - 24 * F, 98, 92 + 24 * F, 188], 16 + 10 * F, '#8FD6CF', 0.5); }, wand(g, t, m, n) { g.save(); for (let i = 0; i < 7; i++) { g.globalAlpha = (0.08 + 0.1 * n) * (0.5 + 0.5 * Math.sin(t / 700 + i * 2)); R(g, '#A8E8E0', 290 + i * 18 + Math.sin(t / 1100 + i) * 6, 40 + (i % 3) * 14, 16, 2); } g.restore(); } },
  [U('grabkammer')]: { feuer: [[49, 66, 0.9], [433, 66, 0.9]], lampen: [[1.5, 2, 4, 0.9], [13.5, 2, 4, 0.9]], wand(g, t, m, n, F) {
    // Lichtschacht: am Tag ein breiter Strahl, morgens liegt er genau auf dem Kopfkissen, nachts kommt der Mond herunter
    const a = 0.1 + 0.08 * (1 - n) + 0.3 * F; if (F > 0) { g.globalAlpha = 0.55 * F; R(g, '#FFF3B8', 212, 166, 58, 20); R(g, '#FFFBE0', 222, 170, 38, 12); } for (let i = 0; i < 24; i++) { g.globalAlpha = a * (1 - i / 26); R(g, n > 0.5 ? '#9DB4E8' : '#FFE9A0', 226 - i * 1.6, 40 + i * 6, 30 + i * 3.2, 6); }
    for (let i = 0; i < 14; i++) { const q = (t / 9000 + rnd(i, 50, H)) % 1; g.globalAlpha = 0.7 * Math.sin(q * 3.14); R(g, '#FFF6D0', 206 + rnd(i, 51, H) * 70 + Math.sin(q * 7 + i) * 6, 46 + q * 140, 2, 2); } g.globalAlpha = 1; } },
  [U('herz-der-pyramide')]: { feuer: [[433, 66, 0.9], [593, 66, 0.9], [49, 324, 0.9]], lampen: [[13.5, 2, 5, 0.8], [18.5, 2, 5, 0.8], [1.5, 10, 4, 0.8], [16.5, 6.5, 4, 0.6]], wand(g, t, m, n, F) {
    faelle(g, t, 640, 0, 96, 176, () => '#9CC8F0', 1.3); // nebenan fällt das Wasser den Schacht hinunter; alle 50 Sekunden stürzt ein Boot vorbei
    if (F > 0) { const x = 568, y = 92; g.globalAlpha = F; R(g, '#1B1B22', x - 1, y + 7, 50, 6); R(g, '#D9DEE6', x, y + 8, 48, 4); R(g, '#1B1B22', x + 3, y - 9, 22, 17); R(g, '#C6CEDA', x + 4, y - 4, 20, 12); R(g, '#EEF2F8', x + 7, y - 8, 14, 5); R(g, '#F2C230', x + 12, y - 12, 4, 4); R(g, '#FFFFFF', x + 31, y - 1, 11, 9); R(g, '#6B4226', x + 33, y, 7, 2); g.globalAlpha = 1; dampf(g, t, x + 36, y - 3, 4, 30, 3); } // das Frühstück unter der Haube, der Kaffee dampft
    const q = offen(m) ? (t % 50_000) / 1100 : 1; if (q < 1) kasten(g, [[640, 0, 96, 190]], () => { const y = -40 + q * q * 260; R(g, '#7A4A22', 664, y, 48, 26); R(g, '#C8823A', 668, y + 4, 40, 18); for (let i = 0; i < 4; i++) R(g, ['#E8C39E', '#C98A4A', '#F0D0B0', '#8A5A3A'][i], 672 + i * 9, y + 8, 6, 6); g.globalAlpha = 0.6; R(g, '#FFFFFF', 656, y + 26, 64, 5); g.globalAlpha = 1; }); } },
  [U('dschungelversteck')]: { lampen: [[11, 3.4, 5, 0.9], [13.5, 10.2, 4, 0.7], [10, 10, 3, 0.4]], wand(g, t, m, n, F, w) {
    dampf(g, t, 320, 320, 6, 46); // der Zuber
    kasten(g, [[291, 41, 218, 58]], () => { const f = F, um = weckzeit('dschungelversteck'), klar = w.klar || w.schoen; if (n > 0.02) { g.globalAlpha = 0.72 * n * (1 - f); R(g, '#0A1230', 291, 41, 218, 58); for (let i = 0; i < 22; i++) { g.globalAlpha = n * (1 - f) * (0.5 + 0.5 * Math.sin(t / 600 + i * 3)); R(g, '#FFFFFF', 293 + rnd(i, 60, H) * 214, 43 + rnd(i, 61, H) * 26, 1 + (i % 4 === 0), 1); } } if (f > 0.02) { for (let i = 0; i < 8; i++) { g.globalAlpha = f * 0.55 * (i / 8); R(g, klar ? (i > 5 ? '#FFD36A' : '#FF8A4A') : '#C9CDD6', 291, 41 + i * 7, 218, 7); } if (klar) { g.globalAlpha = f * 0.95; const y = 92 - 34 * rampe(m, um - 15, um + 50); R(g, '#FFF0B0', 424, y, 14, 14); R(g, '#FFF0B0', 421, y + 3, 20, 8); g.globalAlpha = f * 0.25; R(g, '#FFE08A', 408, y - 8, 46, 30); } } g.globalAlpha = 1; });
    if (n > 0.2) for (let i = 0; i < 18; i++) { const x = 20 + rnd(i, 62, H) * 660 + Math.sin(t / 1900 + i) * 16, y = 110 + rnd(i, 63, H) * 320 + Math.cos(t / 1500 + i * 2) * 10; g.globalAlpha = n * Math.max(0, Math.sin(t / 800 + i * 1.7)); R(g, '#E8FF9A', x, y, 3, 3); } g.globalAlpha = 1; } }, // Glühwürmchen
  [U('wurzelhoehle')]: { lampen: [[6.4, 6, 4, 0.5], [10, 8.6, 3, 0.6], [2.3, 2, 2, 0.5], [10.4, 2, 2, 0.5]], wand(g, t, m, n, F) { const tau = F > 0; for (let i = 0; i < 26; i++) { const a = Math.sin(t / 900 + i * 2.3); if (a < 0.2) continue; g.globalAlpha = (tau ? 0.95 : 0.45) * a; const x = 74 + rnd(i, 70, H) * 330, y = 92 + rnd(i, 71, H) * 24; R(g, tau ? '#F2FFFF' : '#7FE0E8', x, y, 2 + tau, 2 + tau); } if (tau) for (let i = 0; i < 6; i++) { const q = (t / 2600 + rnd(i, 72, H)) % 1; g.globalAlpha = 0.9 * (1 - q); R(g, '#DFF8FF', 110 + i * 52, 104 + q * q * 90, 2, 5); } g.globalAlpha = 1; } },
  [U('wasserfallgrotte')]: { feuer: [[369, 66, 0.8]], lampen: [[11.5, 2, 4, 0.9], [5.5, 7, 3, 0.4]], wand(g, t, m, n, F) { faelle(g, t, 144, 38, 196, 49, i => ['#FFFFFF', '#D8F2FF', '#8FCBE8'][i % 3], 1.6);
    // morgens steht die Sonne hinter dem Wasser: drei Regenbogen laufen über Scheibe und Bett
    if (F > 0) { g.globalAlpha = 0.18 * F; R(g, '#FFF0B0', 144, 38, 196, 49); for (let j = 0; j < 3; j++) { const cx = 176 + j * 62 + Math.sin(t / 2400 + j * 2) * 16, r = 40 + j * 7; for (let i = 0; i < 6; i++) for (let a = 0; a <= 18; a++) { const w = Math.PI * a / 18, q = r - i * 3; g.globalAlpha = F * (0.42 - j * 0.06); R(g, REGENBOGEN[i], cx + Math.cos(w) * q * 1.15 - 3, 128 + j * 12 - Math.sin(w) * q, 7, 3); } } g.globalAlpha = 1; } dampf(g, t, 200, 92, 4, 22, 30); dampf(g, t + 1500, 290, 92, 4, 22, 30); wellen(g, t, [164, 234, 24, 14], 4, '#D8F8FF', 0.8); } },
  [U('wasserfall')]: { feuer: [[274, 180, 1.4], [529, 66, 0.9], [208, 92, 0.6], [273, 314, 0.6]], lampen: [[8.5, 5.6, 5, 1], [16.5, 2, 3, 0.8], [8.5, 9.8, 3, 0.7], [12.5, 5, 2, 0.6], [15.5, 5, 2, 0.6]], wand(g, t, m, n, F) {
    // abends leuchtet die Wasserwand grün und gold, die Farben wandern
    const show = m >= 1080 && m < 1380; if (show) for (let i = 0; i < 24; i++) { const k = Math.sin(t / 2600 + i / 3.8); g.globalAlpha = 0.4; R(g, k > 0 ? '#27B36A' : '#F2B632', 96 + i * 16, 37, 16, 55); } g.globalAlpha = 1;
    faelle(g, t, 96, 37, 384, 56, i => (show ? ['#CFFFE2', '#FFF0B8', '#FFFFFF'] : ['#FFFFFF', '#DFF6FF', '#9CD8F0'])[i % 3], 1.5); for (const x of [150, 250, 350, 450]) dampf(g, t + x * 7, x, 98, 3, 20, 26); dampf(g, t, 144, 112, 4, 30, 24); if (F > 0) { g.globalAlpha = 0.16 * F; R(g, '#FFE9A0', 96, 37, 384, 90); g.globalAlpha = 1; dampf(g, t + 700, 144, 116, 14, 64, 34); } } }, // morgens ist die Steinwanne eingelassen, die Sonne steht im Wasser
  [U('eishoehle')]: { lampen: [[7.5, 2, 3, 0.7], [9.7, 4.8, 3, 0.7]], wand(g, t, m, n, F) { const k = 0.1 + 0.22 * n + 0.62 * F; /* morgens läuft es noch einmal ganz durch: grün, violett, aus */ kasten(g, [[97, 94, 192, 128]], () => { band(g, t, 97, 289, 118, 26, '#4DFFB0', k, 0); band(g, t, 97, 289, 142, 18, '#5AD0FF', k, 2); band(g, t, 97, 289, 166, 22, '#B070FF', k * 0.8, 4); }); for (let i = 0; i < 16; i++) { g.globalAlpha = 0.8 * Math.max(0, Math.sin(t / 700 + i * 2.7)); R(g, '#FFFFFF', 40 + rnd(i, 80, H) * 380, 50 + rnd(i, 81, H) * 220, 2, 2); } g.globalAlpha = 1; } },
};
const raeume = {
  id: 'hotels-verstecke', karten: Object.keys(RAUM),
  boden(g, c) { RAUM[c.karte].boden?.(g, sanft() ? 0 : c.t, c.L.min, nacht(c.L.min), frueh(c.karte.slice(7), c.L.min), c.L.wetter); },
  kronen(g, c) { const r = RAUM[c.karte], t = sanft() ? 0 : c.t; r.wand?.(g, t, c.L.min, nacht(c.L.min), frueh(c.karte.slice(7), c.L.min), c.L.wetter); for (const f of r.feuer || []) flamme(g, t, ...f); },
  licht(c) { return RAUM[c.karte].lampen.map(([x, y, r, s], i) => [x, y, r, [1, 0.8, 0.5], s * (sanft() ? 1 : 0.92 + 0.08 * Math.sin(c.t / 260 + i * 2))]); },
  hell(l, L, karte) { // nachts dunkel, nur Lampen und Feuer; im Baumhaus gilt der Himmel
    if (!RAUM[karte] || l.ohneStrom) return l; const n = Math.max(nacht(L.min), karte === U('eishoehle') ? 0.4 * frueh('eishoehle', L.min) : 0); if (n < 0.02) return l;
    const z = karte === U('dschungelversteck') ? tageslicht(L.min) : { sonne: [0.56, 0.52, 0.66], schatten: [0.44, 0.42, 0.6] }, f = k => z[k].map(v => 1 + (v - 1) * n); return { ...l, sonne: f('sonne'), schatten: f('schatten'), dunkel: n, drin: true };
  },
};

// ---------- Hafenhotel: Wetter über der Terrasse und draußen vor den Scheiben, Abendshow auf dem Wasser ----------
const DRAUSSEN = [[17, 126, 9, 10], [16, 136, 10, 7], [14.6, 143, 12, 7], [2, 148.1, 12.6, 2], [0, 126, 2, 24]].map(r => r.map(v => v * T)); // vor dem Haus auf derselben Karte
const TERRASSE = [7, 143, 7.6, 5].map(v => v * T), WASSER = [[15, 145, 7.4, 5], [18, 126, 6, 3.6]].map(r => r.map(v => v * T));
// Die Abendshow des Pakets hafenstadt, von hier oben (docs/park, Detailbuch C17): Aus ihren sechs Akten werden vier Bilder. Der Leuchtturm erlischt, Kapitän Sturmwind ruft den Sturm;
// Fontänen und Projektionen auf den Fassaden; ein Schiff fährt über die Häuser; ruhiges Finale mit warmem Licht. Danach dieselben Lichtbilder wie unten am Ufer. p: wie weit das Bild ist, 0..1
const AKT = [['#6AA8FF', '#CFE6FF', '#3E6FC8'], ['#FFFFFF', '#CFE6FF', '#6AA8FF'], ['#FFFFFF', '#9FD8FF', '#F2C230'], ['#F2C230', '#FFB054', '#FF8A4A']];
const SCHEIN = ['#3E6FC8', '#6AA8FF', '#5A9AF0', '#E0883A']; // so färbt sich das Wasser
const AB = [0, 4.5, 10.5, 13, 15]; // Minuten der Show: Stille und Sturm, Fontänen und Fassaden, Schiff, Finale
export function showIn(L) { const m = showMinute(L), K = m == null && bildLauf(L); if (K) return { akt: 2, hoch: 0, p: K.m / (K.m + K.rest), motiv: motivVon(L, K.von) }; if (m == null) return null; const a = AB.findIndex((_, i) => m < AB[i + 1]); return { akt: a, hoch: 1, p: (m - AB[a]) / (AB[a + 1] - AB[a]) }; }
// Die Leinwand: Kontorhäuser am Nordufer, daneben der Leuchtturm. Maße ab der linken Uferkante. Von oben (Suite, Galerien) sieht man über das Becken hinweg, das Ufer
// liegt dort weiter nördlich; unten verdeckte sonst das Blatt die ganze Vorstellung
const oben = karte => karte !== HAUS, uferY = karte => (oben(karte) ? 139.6 : 144.9) * T, BX = 16.1 * T, BB = 206;
const HAEUSER = [[0, 32, 82, '#7A3B32'], [32, 40, 104, '#5B4A58'], [72, 34, 90, '#8A5A3A'], [106, 42, 110, '#6E3630'], [148, 30, 80, '#4E5A66']]; // x, Breite, Höhe, Klinker
const GIEBEL = HAEUSER.flatMap(([x, b, h]) => [[x, -h + 21, b, h - 21], [x + 4, -h + 14, b - 8, 7], [x + 8, -h + 7, b - 16, 7], [x + 12, -h, b - 24, 7]]), TURMX = 193, TURMH = 128;
const KAPITAEN = ['.....MMMMMMMM', '....MMMMMMMMMM', '....MMMMGGMMMM', '....BBBBBBBBBB', '...KKKKKKKKKKKKK', '....HHHHHHHHH', '....HKHHHKHHHH......TT', '....HHHHHHHRRH....TTTT', '...WWHHWWWWWH..TTTTTTT', '...WWWWWWWWWOTTTTTTTTT', '...WWWWWWWWWOTTTTTTTTT', '...WWWWWWWWWH..TTTTTTT', '....WWWWWWWW.BB...TTTT', '....WWWWWWW.BBB.....TT', '..BBBWWWWWBBBB', '.BBBBBWWWBBBBB', 'BBBBBBBWBBBBB', 'BBBBBBBGBBBBB', 'BBBBBBBBBBBBB', 'BBBBBBBGBBBBB', 'BBBBBBBBBBBBB'];
const FARBE = { M: '#FFFFFF', G: '#F2C230', B: '#2F5FA8', K: '#14213C', H: '#EBC7A0', R: '#E08A6A', W: '#F1F6FF', O: '#7A1F2B', T: '#F2C230' };
const DUESEN = [[15.7, 147.3], [16.8, 148], [17.9, 147.3], [19, 148], [20.1, 147.3], [21.2, 148], [19.2, 129], [20.8, 129.4], [22.4, 129]].map((p, i) => [p[0] * T, p[1] * T, i]);
const HOCH = [30, 128, 74, 58]; // Fontänen je Akt: erst flach, im Sturm hoch, im Finale niedrig
// Häuser, Fenster und Leuchtturm; d Dunkelheit 0..1, S Vorstellung oder null. In der Vorstellung gehen drüben die Lichter aus und im Finale eins nach dem anderen wieder an
function ufer(g, t, y0, d, S) {
  const Z = (f, a, x, y, b, h) => { g.globalAlpha = a; R(g, f, BX + x, y0 + y, b, h); }, spiel = S?.hoch, aus = !spiel ? 0 : S.akt === 0 ? klemm(S.p * 6) : S.akt === 3 ? 1 - klemm(S.p * 1.4) : 1;
  HAEUSER.forEach(([x, b, h, f], i) => {
    for (const [gx, gy, gb, gh] of GIEBEL.slice(i * 4, i * 4 + 4)) { Z('#0B1020', d, gx - 1, gy - 1, gb + 2, gh + 1); Z(f, d * 0.8, gx, gy, gb, gh); }
    Z('#0A1230', d * (0.35 + 0.3 * aus), x, -h + 21, b, h - 21); Z('#1B1410', d, x + b / 2 - 4, -12, 8, 12);
    for (let r = 0; r < Math.floor((h - 38) / 14); r++) for (let c = 0; c < Math.floor((b - 8) / 9); c++) { const q = rnd(i * 40 + r * 7 + c, 120, H), an = q > 0.4 && (!spiel || q > 0.4 + 0.6 * aus); Z(an ? '#FFD98A' : '#1A2338', d * (an ? 0.95 : 0.8), x + 6 + c * 9, -h + 27 + r * 14, 5, 8); }
  });
  for (let i = 0; i < 8; i++) { const h = TURMH - 26, b = 20 - i * 1.4; Z(i % 2 ? '#C9CDD6' : '#A63A32', d * 0.85, TURMX - b / 2, -h / 8 * (i + 1), b, h / 8 + 1); }
  Z('#1B1B22', d, TURMX - 8, -TURMH + 22, 16, 4); Z('#1B1B22', d, TURMX - 6, -TURMH + 2, 12, 5); Z(aus > 0.9 ? '#2A3350' : '#FFF3B8', d, TURMX - 4, -TURMH + 7, 8, 15); Z('#10141F', d, -4, 0, BB + 6, 3);
  const an = d * (1 - aus); if (an > 0.02) { const w = Math.cos(t / 2600); for (const s of [-1, 1]) for (let i = 0; i < 26; i++) Z('#FFF0B0', an * 0.34 * (1 - i / 26), TURMX + s * (5 + i * 7 * Math.abs(w)) - 4, -TURMH + 13 - i * 0.9, 8, 3 + i * 1.8); }
}
function schiff(g, t, y0, p) { // Dreimaster als Projektion, fährt von links nach rechts über die Fassaden
  const x = BX - 118 + p * (BB + 130), y = y0 - 10 + Math.sin(t / 700) * 3, Z = (f, a, dx, dy, b, h) => { g.globalAlpha = a; R(g, f, x + dx, y + dy, b, h); };
  for (let i = 0; i < 7; i++) Z(i === 1 ? '#F2C230' : i > 4 ? '#4A2C1A' : '#8A5A34', 0.95, 2 + i * 2.5, -20 + i * 3, 112 - i * 5, 3);
  Z('#8A5A34', 0.95, 0, -30, 22, 10); for (let i = 0; i < 9; i++) Z('#FFE9A0', 0.95, 14 + i * 10, -10, 4, 4);
  for (const [mx, h] of [[26, 74], [58, 88], [88, 68]]) { Z('#5A3A22', 0.95, mx, -20 - h, 3, h); for (let j = 0; j < 3; j++) { const b = 32 - j * 6, sy = -34 - j * (h / 3.6), hh = h / 4.4; for (let q = 0; q < hh; q += 3) Z(q > hh - 5 ? '#A9C6EE' : '#FFFFFF', 0.92, mx + 2 - b / 2 + 5 * Math.sin(q / hh * 3.1), sy - hh + q, b, 3); } Z('#E05A4A', 0.95, mx - 12 + Math.sin(t / 240) * 2, -24 - h, 12, 5); }
  for (let i = 0; i < 9; i++) Z('#5A3A22', 0.95, 112 + i * 3, -24 - i * 2, 4, 2); // Bugspriet
  for (let i = 0; i < 26; i++) Z(i % 2 ? '#BFE2FF' : '#6AA8FF', 0.8, -8 + i * 5.4, 1 + Math.sin(t / 260 + i) * 2, 6, 4);
}
// Nach der Show: dasselbe Lichtbild wie am Nordufer (MOTIVE in ../bild/hafenstadt-show.js), klein auf den Kontorhäusern gegenüber
const WAS = { wale: ['pwal', 2, 1.5], fische: ['pfisch1', 12, 1.2], quallen: ['pqualle', 9, 1.1], sterne: ['pstern', 26, 0.8], kompass: ['pkompass', 3, 1.5], anker: ['panker', 7, 1.2], flocken: ['pflocke', 22, 0.8] };
function lichtbild(g, c, S, t, y0) {
  const [was, n, gross] = WAS[S.motiv], im = bogen(c), k = Math.min(1, S.p * 8, (1 - S.p) * 8); if (!im) return;
  g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35 * k; R(g, '#2A6FB4', BX, y0 - 112, 180, 112);
  for (let i = 0; i < n; i++) { const p = (t / (9000 + 5000 * rnd(i, 150, H)) + rnd(i, 151, H)) % 1, faellt = 'flocken anker'.includes(S.motiv), x = faellt || S.motiv === 'kompass' ? rnd(i, 152, H) * 178 : p * 220 - 20, y = faellt ? p * 112 : 12 + rnd(i, 153, H) * 84; g.globalAlpha = 0.9 * k; stueck(g, im, was, (BX + x) / T, (y0 - 110 + y) / T, { gross, flip: !faellt, dreh: S.motiv === 'kompass' ? t / 2600 : 0 }); }
  g.restore();
}
function show(g, c, t, S) {
  const { karte } = c;
  const y0 = uferY(karte), hoch = oben(karte), dy = hoch ? y0 - 144.9 * T : 0, F = AKT[S.akt], f = i => F[((i % F.length) + F.length) % F.length], takt = Math.floor(t / 1400), still = sanft(), Z = (c, a, x, y, b, h) => { g.globalAlpha = a; R(g, c, BX + x, y0 + y, b, h); };
  (hoch ? [[BX - 2, y0 + 4, 330, 340]] : WASSER).forEach(([x, y, b, h], j) => kasten(g, [[x, y, b, h]], () => { g.globalAlpha = 0.24 + 0.06 * Math.sin(t / 800); R(g, SCHEIN[S.akt], x, y, b, h); for (let i = 0; i < 46; i++) { g.globalAlpha = 0.7 * Math.max(0, 0.4 + 0.6 * Math.sin(t / 500 + i * 1.9)); R(g, f(i + takt), x + rnd(i, 90 + j, H) * b, y + rnd(i, 92 + j, H) * h, 10 + 16 * rnd(i, 94, H), 2 + (i % 2)); } }));
  if (!hoch) { g.globalAlpha = 0.1 + 0.05 * Math.sin(t / 800); R(g, f(takt), ...TERRASSE); } // der Schein fällt auf die Terrasse
  // ---- Projektionen auf den Fassaden ----
  const wand = GIEBEL.map(([x, y, b, h]) => [BX + x, y0 + y, b, h]);
  if (S.akt === 1) kasten(g, wand, () => { for (let r = 0; r < 7; r++) for (let x = 0; x < 180; x += 5) { const w = Math.sin(x / 19 + t / 420 + r * 1.3) * 7 + Math.sin(x / 8 - t / 300) * 3; Z(['#2F6FC8', '#6AA8FF', '#FFFFFF'][r % 3], 0.75, x, -8 - r * 15 + w, 5, r % 3 === 2 ? 3 : 9); } });
  if (S.akt === 3) kasten(g, wand, () => { const a = Math.min(1, S.p * 2.4); for (let r = 0; r < 9; r++) Z(['#FF8A4A', '#FFB054', '#FFD98A'][r % 3], a * (0.2 + 0.07 * Math.sin(t / 1100 + r)), 0, -r * 13 - 13, 180, 13); });
  if (S.akt === 0) { // Kapitän Sturmwind, vier Stockwerke hoch, mit dem Sprachrohr
    const a = klemm((S.p - 0.12) * 6) * (1 - klemm((S.p - 0.94) * 16)), ruft = still || Math.sin(t / 380) > -0.2, hebt = Math.sin(t / 900) * 2;
    if (a > 0) { Z('#0A1230', 0.55 * a, 28, -110, 122, 108); KAPITAEN.forEach((z, r) => [...z].forEach((c, i) => { if (c !== '.' && !(c === 'O' && !ruft)) Z(FARBE[c], a * (r % 2 ? 0.96 : 0.88), 30 + i * 5, -107 + r * 5 + (c === 'T' ? hebt : 0), 5, 5); }));
      if (ruft) for (let j = 0; j < 3; j++) { const q = still ? j / 3 : (t / 900 + j / 3) % 1; Z('#FFFFFF', a * (1 - q), 142 + q * 40, -62 - q * 14 + hebt, 3, 12 + q * 28); } }
  }
  if (S.akt === 2) kasten(g, [[BX - 4, y0 - 122, 184, 126]], () => { if (S.motiv) return lichtbild(g, c, S, t, y0); Z('#0A1230', 0.4, 0, -84, 178, 84); schiff(g, t, y0, still ? 0.5 : S.p); });
  // ---- Sturm: Regen und weiches Wetterleuchten, nie ein hartes Flackern ----
  const sturm = S.akt === 1 ? 1 - klemm((S.p - 0.85) * 7) : S.akt === 0 ? klemm((S.p - 0.6) * 3) : 0;
  if (sturm > 0) { for (let i = 0; i < 90 * sturm; i++) { const q = rnd(i, 130, H), y = (rnd(i, 131, H) * 250 + t * (0.4 + 0.25 * q)) % 250; Z('#BFD8F2', 0.5, (rnd(i, 132, H) * 250 - y * 0.25 + 250) % 250 - 6, -128 + y, 1, 12); } if (!still) kasten(g, hoch ? [[BX - 2, 120 * T, 10 * T, 31 * T]] : DRAUSSEN, () => Z('#CFE2FF', 0.2 * sturm * Math.max(0, Math.sin(t / 1300)) ** 14, -20 * T, -20 * T, 40 * T, 40 * T)); }
  if (S.hoch) for (const [x, yy, i] of DUESEN) { // Strahl aus der Düse, oben fällt er in Tropfen auseinander, unten schäumt es
    if (hoch && (i > 5 || !i)) continue; const y = yy + dy, k = 0.5 + 0.5 * Math.sin(t / 620 + (S.akt === 3 ? 0 : i * 1.1)), h = 18 + HOCH[S.akt] * (0.45 + 0.55 * k) * (S.akt === 0 ? klemm(S.p * 2) : 1), z = S.akt === 1 ? 1.3 : 1;
    for (let j = 0; j < 9; j++) { const q = j / 9; g.globalAlpha = 0.85 - 0.4 * q; R(g, f(i), x - (3 + 2 * q) * z, y - h * (q + 0.12), (6 + 4 * q) * z, h / 9 + 1); R(g, '#FFFFFF', x - 1 + (rnd(j, Math.floor(t / 90) % 997, H) - 0.5) * 3, y - h * (q + 0.12), 2, h / 9 + 1); }
    for (let j = 0; j < 18; j++) { const a = (t / 900 + rnd(i, j, H)) % 1, w = (rnd(i, j + 30, H) - 0.5) * 44; g.globalAlpha = 0.95 * (1 - a * 0.7); R(g, j % 4 ? f(i + (j % 2)) : '#FFFFFF', x + w * a, y - h * (1 + 0.16 * Math.sin(a * 3.1) - a * a), 3, 4); }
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
const AUF = { an: false, breit: 412 };
const hafen = {
  // In der Suite reicht Stehenbleiben: Ist unten Show, zieht das Bild auf und rückt zum Fenster (ruht in ../bild/hafenstadt-show.js)
  takt(c, dt) { AUF.an = c.karte === `${HAUS}-og5` && ruht(c, dt) > 2000 && c.u.x > 7 && showMinute(c.L) != null; if (c.view && c.v) AUF.breit = (c.view.x1 - c.view.x0) * c.v.zoom; },
  blick: karte => (AUF.an && karte === `${HAUS}-og5` ? { x: 16.6, y: 140.5, zoom: AUF.breit / 15 } : null),
  id: 'hotels-hafen', karten: [HAUS, `${HAUS}-og1`, `${HAUS}-og2`, `${HAUS}-og3`, `${HAUS}-og4`, `${HAUS}-og5`],
  kronen(g, c) {
    if (c.view.y1 < 125 || c.view.x0 > 26) return;
    const t = sanft() ? 0 : c.t, S = showIn(c.L), w = c.L.wetter, f = klemm(w.faellt || 0), r = f > 0.02 ? 0 : wetter(c.echt, c.L).rain || 0, unten = c.karte === HAUS, dunkel = tageslicht(c.L.min).lampen;
    if (dunkel > 0.02) { g.globalAlpha = 0.62 * dunkel; for (const q of DRAUSSEN) R(g, '#0A1230', ...q); g.globalAlpha = 1; } // die Lichtkarte kennt draußen nur die Terrasse
    if (dunkel > 0.02) { // drüben am Ufer: Häuser mit Licht in den Fenstern. Von oben liegt davor nur noch dunkles Wasser
      const y0 = uferY(c.karte);
      if (!unten) { for (let i = 0; i < 12; i++) { g.globalAlpha = dunkel * (i + 1) / 13; R(g, '#0C1A38', 16 * T, (125.5 + i / 2) * T, 10 * T, T / 2); } g.globalAlpha = dunkel; for (const [x, y, b, h] of [[16, 131.5, 10, 19], [15, 143, 1, 7]]) R(g, '#0C1A38', x * T, y * T, b * T, h * T); if (w.klar || w.schoen) for (let i = 0; i < 40; i++) { g.globalAlpha = dunkel * (0.45 + 0.35 * Math.sin(t / 900 + i * 2.1)); R(g, '#DCE8FF', (16.2 + rnd(i, 140, H) * 8) * T, (125.8 + rnd(i, 141, H) * 9) * T, 1 + (i % 5 === 0), 1 + (i % 5 === 0)); } g.globalAlpha = 1; wellen(g, t, [16 * T, y0 + 6, 320, 200], 26, '#4A78B0', 0.5 * dunkel); }
      ufer(g, t, y0, dunkel, S); g.globalAlpha = 1;
    }
    if (S) show(g, c, t, S);
    if (S?.hoch && c.karte.endsWith('-og5') && c.kx().gerade?.().some(q => q.akt?.id === 'hotels-abendshow')) { g.globalAlpha = 0.5; R(g, '#0A1230', 0, 125 * T, 15 * T, 26 * T); R(g, '#0A1230', 15 * T, 125 * T, T, 18 * T); g.globalAlpha = 1; } // in der Suite ist für die Vorstellung das Licht aus
    if (f < 0.02 && r < 0.02) return;
    const x0 = c.view.x0 * T, y0 = Math.max(c.view.y0, 125) * T, feld = [x0, y0, Math.min(c.view.x1, 26) * T - x0, c.view.y1 * T - y0];
    kasten(g, unten ? [...DRAUSSEN, TERRASSE] : DRAUSSEN, () => { if (f) flocken(g, c, t, feld, f, unten); else regnet(g, t, feld, r, unten); }); g.globalAlpha = 1;
  },
  // Abends ein Windlicht auf jedem Tisch der Terrasse, zur Show färbt sich der Rand am Wasser
  licht(c) {
    if (c.karte !== HAUS || c.hell.ohneStrom) return [];
    const S = showIn(c.L), t = sanft() ? 0 : c.t, l = stellen(`${HAUS}.terrasse`, 'tisch').map(([x, y], i) => [x, y, 2.1, [1, 0.8, 0.5], 0.56 + 0.05 * Math.sin(t / 210 + i * 2)]);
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
