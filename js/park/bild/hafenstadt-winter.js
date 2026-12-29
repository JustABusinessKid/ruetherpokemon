// Park-Welt, Bildschicht „hafenstadt-winter“: Wintertraum in der Hafenstadt (../hafenstadt/winter.js). Schnee auf Dächern und Pflaster im Umriss der Hafenstadt, Flocken, der Baum auf dem
// Hansaplatz, drei Buden, Heizstrahler, ein Glasdach auf Holzpfosten. Die Lichter am Baum blinken über der Nacht, Buden und Strahler leuchten.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { fern } from '../../quest/ibiza-life.js';
import { sanft } from './leben.js';
import { bogen, stueck, inSicht } from './hafenstadt.js';
import { an, WINTER, WMARKT } from '../hafenstadt/hilfe.js';
import { BUDEN, BAUM, PILZE, DACH, unterm } from '../hafenstadt/winter.js';

const T = 32, S = hashStr('hafenstadt-winter'), DOM = typeof document !== 'undefined';
export const UMRISS = [[110.2, 268], [173.4, 260.2], [194.5, 268], [228.9, 259.4], [250, 239.8], [259.4, 205.5], [245.3, 178.1], [231.2, 104.7], [225.8, 63.3], [196.9, 70.3], [145.3, 97.7], [114.1, 153.1], [104.7, 218.8]];
const LICHTER = Array.from({ length: 46 }, (_, i) => { const y = rnd(i, 1, S) ** 0.7; return [(rnd(i, 2, S) - 0.5) * 3.4 * y, -5.3 + y * 4.4, ['#FFE08A', '#FF6A5A', '#7AD0FF', '#FFF4D8'][i % 4], rnd(i, 3, S)]; });
const hier = v => v && v.x1 > 104 && v.x0 < 260 && v.y1 > 62 && v.y0 < 268;
let k = 0; // eingeblendet (0..1)

export default {
  id: 'hafenstadt-winter', karten: ['park'],
  takt(c, dt = 16) { k = Math.max(0, Math.min(1, k + (an(c.L, WINTER) ? 1 : -1) * dt / 1500)); },
  hell: (l, L, karte) => (karte === 'park' && k > 0 && !(l.schnee?.k > k) ? { ...l, schnee: { k: 0.92 * k, feld: UMRISS } } : l),
  boden(g, c) {
    const v = c.view; if (!k || !v || !inSicht(v, 175, 112, 14)) return;
    const im = bogen(c); if (!im) return; const a0 = g.globalAlpha; g.globalAlpha = k;
    stueck(g, im, 'baum', BAUM[0], BAUM[1], { fuss: true });
    for (const b of BUDEN) stueck(g, im, `bude${b.id}`, ...b.at, { fuss: true });
    for (const [x, y] of PILZE) stueck(g, im, 'heizpilz', x, y, { fuss: true });
    g.globalAlpha = a0;
  },
  figuren(g, c) { // Glasdach über den Leuten (wer selbst darunter steht, sieht besser durch), dann Flocken: nur im Ausschnitt, je Kachel dieselben, unter dem Glas keine
    const v = c.view; if (!k || !hier(v)) return; const a0 = g.globalAlpha, im = bogen(c);
    if (im && inSicht(v, DACH[0] + 2, DACH[3] - 2, 4)) { g.globalAlpha = k * ((c.v?.st?.units || []).some(u => unterm(u.x, u.y)) ? 0.78 : 1); stueck(g, im, 'glasdach', (DACH[0] + DACH[2]) / 2, DACH[3], { fuss: true }); g.globalAlpha = a0; }
    if (fern(g, 0.45)) return;
    const t = sanft() ? 0 : c.echt, W = v.x1 - v.x0, H = v.y1 - v.y0; g.fillStyle = '#FFFFFF';
    for (let i = 0; i < 80; i++) { const z = rnd(i, 4, S), x = ((rnd(i, 5, S) * W + Math.sin(t / 1400 + i) * 0.6 - v.x0 % W + t / 9000 * z) % W + W) % W, y = ((rnd(i, 6, S) * H + t / 1000 * (0.9 + z) - v.y0 % H) % H + H) % H, r = z > 0.7 ? 4 : z > 0.35 ? 3 : 2; if (unterm(v.x0 + x, v.y0 + y)) continue; g.globalAlpha = k * (0.45 + 0.5 * z); g.fillRect(Math.round((v.x0 + x) * T), Math.round((v.y0 + y) * T), r, r); }
    g.globalAlpha = a0;
  },
  kronen(g, c) {
    const v = c.view; if (!k || !DOM || !v || !inSicht(v, BAUM[0], BAUM[1] - 3, 6) || c.L.min < 1035) return; // um 17:15 geht der Baum an
    const a0 = g.globalAlpha, t = sanft() ? 0 : c.echt; g.globalCompositeOperation = 'lighter';
    for (const [x, y, f, z] of LICHTER) { g.globalAlpha = k * (0.45 + 0.55 * Math.abs(Math.sin(t / 900 + z * 9))); g.fillStyle = f; const X = Math.round((BAUM[0] + x) * T), Y = Math.round((BAUM[1] + y) * T); g.fillRect(X - 2, Y - 2, 5, 5); g.globalAlpha *= 0.3; g.fillRect(X - 5, Y - 5, 11, 11); }
    g.globalAlpha = a0; g.globalCompositeOperation = 'source-over';
  },
  licht(c) {
    const v = c.view, o = []; if (!k || !v || !inSicht(v, 175, 112, 16) || !(c.hell?.dunkel > 0.1)) return o;
    if (c.L.min >= 1035) o.push([BAUM[0], BAUM[1] - 2.5, 6.5, [1, 0.86, 0.6], 0.9 * k]);
    if (an(c.L, WMARKT)) { for (const b of BUDEN) o.push([b.at[0], b.at[1] - 0.8, 4.2, [1, 0.76, 0.42], 0.9 * k]); for (const [x, y] of PILZE) o.push([x, y - 1.2, 2.8, [1, 0.5, 0.25], 0.8 * k]); }
    return o;
  },
};
