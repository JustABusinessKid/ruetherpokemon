// Park-Welt, Bildschicht „hafenstadt-salz“: der Übergang Maschinen → Hafen. Aus fünf Fässern zwischen Mini-Kiosk und Schmugglertor zieht Salzluft über den Weg, zum Hafen hin dichter; darüber kreisen
// Möwen, eine bei den Maschinen, vier am Tor, und wenn jemand auf „Fisch“ gestellt hat, kommen sieben ans Fass. Uhr und Stelle, kein Zufall. prefers-reduced-motion: Schleier stehen, Möwen fehlen.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { fern } from '../../quest/ibiza-life.js';
import { sanft, ballen } from './leben.js';
import { bogen, stueck, inSicht } from './hafenstadt.js';
import { FAESSER, duft } from '../hafenstadt/hilfe.js';

const T = 32, S = hashStr('salzluft'), DOM = typeof document !== 'undefined', TAKT = 11000, TAU = Math.PI * 2, klemm = v => Math.max(0, Math.min(1, v));
export const KREISE = [[174, 271, 2.6], [172, 261, 3.4], [168, 259, 2.8], [163, 256, 3.6], [159, 252, 3]]; // Mitte und Halbmesser je Möwe, von den Maschinen zum Hafen
/** Wie salzig ist es hier: 0 bei den Maschinen, 1 am Hafen (dieselbe Richtung wie der Klang in ../maschinen/klang.js) */
export const salzig = y => klemm((282 - y) / 26);
export default {
  id: 'hafenstadt-salz', karten: ['park'],
  figuren(g, c) { // unter den Gesichtern der Gruppe, über dem Pflaster und den Gästen
    const v = c.view; if (!DOM || !v || v.x1 < 150 || v.x0 > 190 || v.y1 < 246 || v.y0 > 288 || fern(g, 0.4)) return;
    const art = duft(c.s, c.L), t = sanft() ? 3000 : c.echt, a0 = g.globalAlpha, w = c.L.wind || { x: 0.4 }, sturm = art === 2;
    FAESSER.forEach(([x, y, k], n) => { if (!inSicht(v, x, y, 9)) return; // jedes Fass atmet elf Sekunden: aus, Pause, aus
      for (let i = 0; i < (sturm ? 16 : 10); i++) { const q = ((t / (sturm ? TAKT / 3 : TAKT) + n * 0.37 + i * (sturm ? 0.06 : 0.08)) % 1) * 1.15; if (q >= 1) continue; const z = rnd(i, n, S), s = (18 + 104 * q ** 0.7) * (sturm ? 1.35 : 1);
        g.globalAlpha = klemm(k * (sturm ? 0.75 : 0.55) * Math.min(1, q * 6) * (1 - q)); g.drawImage(ballen('dampf', i & 3, 7), Math.round((x + (1 + (sturm ? 3 : 1.6) * z + 0.5 * w.x) * q * 2.4) * T - s / 2), Math.round((y - 0.7 + (rnd(n, i, S + 1) - 0.4) * 4 * q) * T - s / 2), Math.round(s), Math.round(s * 0.8));
        if (i % 2 && q > 0.15) { g.globalAlpha = 0.9 * (1 - q); g.fillStyle = '#FFFFFF'; g.fillRect(Math.round((x + (1 + 3.2 * z) * q * 2) * T), Math.round((y - 0.6 + (rnd(n, i, S) - 0.4) * 3 * q) * T), 2, 2); } } }); // Salz glitzert
    g.globalAlpha = a0; const im = bogen(c); if (!im || sanft() || c.L.min < 420 || c.L.min > 1140 || c.L.wetter?.gewitter) return;
    const fliegt = (x, y, i, links) => { if (!inSicht(v, x, y, 2)) return; g.globalAlpha = 0.2; g.fillStyle = '#10202C'; g.fillRect(Math.round(x * T) - 6, Math.round((y + 2.6) * T), 12, 4); g.globalAlpha = a0; stueck(g, im, (t / 2600 + i * 0.37) % 1 < 0.45 ? 'moewe0' : ['moewe0', 'moewe1', 'moewe0', 'moewe2'][Math.floor(t / 130 + i * 1.3) % 4], x, y, { dreh: links ? -0.35 : 0.35 }); };
    KREISE.forEach(([x, y, r], i) => { const a = t / (2600 + 300 * i) + i * 2.1; fliegt(x + Math.cos(a) * r, y - 1.5 + Math.sin(a) * r * 0.6, i, Math.sin(a) > 0); });
    if (art === 1) for (let i = 0; i < 7; i++) { const a = t / 700 + i * TAU / 7, r = 1.3 + 0.5 * Math.sin(t / 400 + i * 2); fliegt(FAESSER[0][0] + Math.cos(a) * r, FAESSER[0][1] - 1.6 + Math.sin(a) * r * 0.6, i + 9, Math.sin(a) > 0); }
    g.globalAlpha = a0;
  },
};
