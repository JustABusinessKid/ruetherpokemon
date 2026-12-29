// Park-Welt, Bildschicht „hafenstadt-turm“: der Blick aus dem Glas des Leuchtturms (Lampenraum und Gondel). Der gemalte Park unten liegt im Tageslicht; hier wird er Nacht, mit den Lichtern der
// vier Welten in ihrer Richtung. Zur Abendshow (../hafenstadt/show.js) geht das Feuer aus, und ringsum steigt das Wasser: Man steht mittendrin. Was gerade läuft, sagt showMinute().
import { rnd, hashStr } from '../../ibiza/kern.js';
import { tageslicht } from '../../ibiza/licht.js';
import { schluss } from '../simwelt.js';
import { sanft } from './leben.js';
import { bogen, stueck, inSicht } from './hafenstadt.js';
import { akt, duesen, showMinute, bildLauf, fontaene } from './hafenstadt-show.js';
import { INSEL } from '../hafenstadt/hilfe.js';

const T = 32, S = hashStr('hafenstadt-turm'), klemm = v => Math.max(0, Math.min(1, v)), weich = v => { const q = klemm(v); return q * q * (3 - 2 * q); };
const OG = 'park-leuchtturm-og1', GONDEL = 'park-leuchtturm-gondel', MITTE = [7, 6.6];
// Glas und Himmel: Felder [x, y, b, h] außerhalb der Mauern, dazu die Scheiben der Nordwand (tools/park/innen_hafen.py, leuchtturm_og1 und leuchtturm_gondel)
const FERN = [[-12, -14, 38, 14], [-12, 14, 38, 14], [-12, 0, 12, 14], [14, 0, 12, 14]]; // über den Kartenrand hinaus: Der Raum steht in der Nacht
const RING = [[0, 4, 2, 6], [12, 4, 2, 6], [0, 10, 3, 1], [11, 10, 3, 1], [0, 11, 4, 1], [10, 11, 4, 1], [0, 12, 14, 2], [0, 0, 2, 4], [12, 0, 2, 1], [13, 1, 1, 3]];
const NORD = { [OG]: [[3.1, 0.15, 2.8, 1.6], [8.1, 0.15, 1.9, 1.6], [11.05, 2.1, 0.9, 1.6]], [GONDEL]: [[3.1, 0.15, 2.8, 1.6], [6.1, 0.1, 1.8, 0.75], [8.1, 0.15, 2.8, 1.6], [2.05, 2.1, 0.9, 1.6], [11.05, 2.1, 0.9, 1.6]] };
const glas = (g, l) => { g.beginPath(); for (const [x, y, b, h] of l) g.rect(x * T, y * T, b * T, h * T); };
// Lichter unten: Hafen ringsum warm, Süden Maschinen, Osten Polar, Nordosten Dschungel
const FARBE = (x, y) => { const w = Math.atan2(y - MITTE[1], x - MITTE[0]); return w > 0.9 && w < 2.3 ? ['#FF9A4A', '#FFC46A'] : w > -0.25 && w <= 0.9 ? ['#9FE4FF', '#DFF6FF'] : w > -1.3 && w <= -0.25 ? ['#8BE08A', '#FFD27A'] : ['#FFD98A', '#FFE9B8']; };
const LICHTER = {}; const lichter = karte => LICHTER[karte] ||= [...RING, ...NORD[karte], ...FERN].flatMap(([x, y, b, h], i, L) => Array.from({ length: Math.ceil(b * h * (i < L.length - 4 ? 4.5 : 1.1)) }, (_, j) => { const X = x + b * rnd(i, j, S), Y = y + h * (i < RING.length || i >= L.length - 4 ? rnd(i, j + 60, S) : 0.45 + 0.5 * rnd(i, j + 60, S)); return [X, Y, FARBE(X, Y)[j % 2], rnd(i, j + 120, S)]; }));
const TON = { sturm: '#6AA8FF', fontaenen: '#7A6AFF', fassaden: '#2F8FE0', schiff: '#4AD0E0', finale: '#FFB054' };

export default {
  id: 'hafenstadt-turm', karten: [OG, GONDEL],
  kronen(g, c) {
    const dunkel = tageslicht(c.L.min).lampen; if (dunkel < 0.02) return;
    const m = showMinute(c.L), a = m == null ? null : akt(m), still = sanft(), t = still ? 0 : c.echt, a0 = g.globalAlpha, wo = [...RING, ...NORD[c.karte], ...FERN], im = bogen(c), zu = c.L.min > schluss(c.s) || c.L.min < 360;
    const aus = a ? weich(m / 0.6) * (1 - weich((m - 13.1) / 1.2)) : 0; // dieselbe Dunkelheit wie unten am Becken
    g.save();
    if (aus) { g.globalAlpha = 0.4 * aus; g.fillStyle = '#060B1C'; g.fillRect(0, 0, 14 * T, 14 * T); if (c.karte === OG) { g.globalAlpha = 0.72 * aus; g.beginPath(); g.ellipse(7 * T, 5.72 * T, 0.76 * T, 0.32 * T, 0, Math.PI, 0); g.lineTo(7.74 * T, 7.4 * T); g.ellipse(7 * T, 7.4 * T, 0.74 * T, 0.3 * T, 0, 0, Math.PI); g.fill(); } } // das Leuchtfeuer ist aus
    g.save(); glas(g, wo); g.clip(); g.globalAlpha = 0.86 * dunkel; g.fillStyle = '#081230'; g.fillRect(-12 * T, -14 * T, 38 * T, 42 * T);
    for (const [x, y, f, z] of lichter(c.karte)) { if (!inSicht(c.view, x, y, 1) || (zu && z > 0.35) || (a && z < 0.8 * aus)) continue; g.globalAlpha = dunkel * (0.55 + 0.4 * Math.abs(Math.sin(t / 1400 + z * 40))); g.fillStyle = f; g.fillRect(Math.round(x * T), Math.round(y * T), z > 0.7 ? 3 : 2, z > 0.7 ? 3 : 2); }
    if (a) {
      g.globalCompositeOperation = 'lighter'; const D = duesen(a, m * 5);
      if (D) { g.save(); g.translate(MITTE[0] * T, MITTE[1] * T); g.scale(0.62, 0.62); g.translate(-INSEL[0] * T, -INSEL[1] * T); for (const i of [0, 11, 1, 10, 2, 9, 3, 8, 4, 7, 5, 6]) fontaene(g, i, D[i][0], D[i][1], t, 1); g.restore(); }
      if (a.id === 'sturm') { g.fillStyle = '#A8D0F4'; for (let i = 0; i < 120; i++) { const p = (t / (420 + 260 * rnd(i, 4, S)) + rnd(i, 5, S)) % 1; g.globalAlpha = 0.6 * weich(a.p * 4) * (1 - p * 0.6); g.fillRect(Math.round((15 * rnd(i, 6, S) - p) * T), Math.round((p * 15 - 1) * T), 2, 18); } if (!still) { const n = Math.floor(t / 900), q = (t % 900) / 900; if (rnd(n, 8, S) < 0.6 && q < 0.4) { g.globalAlpha = 0.45 * (1 - q / 0.4) * weich(a.p * 5); g.fillStyle = '#BFD8FF'; g.fillRect(0, 0, 14 * T, 14 * T); } } }
      if (im && a.id === 'schiff') { glas(g, NORD[c.karte]); g.clip(); g.globalAlpha = 0.95; stueck(g, im, 'geisterschiff', 1 + a.p * 12, 1 + Math.sin(t / 900) * 0.06, { gross: 0.42 }); }
      if (im && a.id === 'fassaden') { glas(g, NORD[c.karte]); g.clip(); g.globalAlpha = 0.9; stueck(g, im, 'pwal', 13 - a.p * 12, 0.9, { gross: 0.8, flip: true }); for (let i = 0; i < 9; i++) stueck(g, im, `pfisch${1 + i % 3}`, (3 + 9 * rnd(i, 3, S) + m * 1.5) % 10 + 2.5, 0.4 + 1.2 * rnd(i, 2, S), { gross: 0.7 }); }
    } else if (bildLauf(c.L)) { glas(g, NORD[c.karte]); g.clip(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3 + 0.08 * Math.sin(t / 700); g.fillStyle = '#2F8FE0'; g.fillRect(0, 0, 14 * T, 4 * T); }
    g.restore();
    if (a && TON[a.id]) { g.globalCompositeOperation = 'lighter'; const n = still ? 0.5 : 0.5 + 0.5 * Math.sin(t / 700); g.fillStyle = TON[a.id]; for (let r = 5; r > 1; r--) { g.globalAlpha = 0.035 + 0.02 * n; g.beginPath(); g.ellipse(MITTE[0] * T, 7 * T, r * 1.05 * T, r * T, 0, 0, 7); g.fill(); } } // der Schein der Show auf dem Boden
    g.restore(); g.globalAlpha = a0;
  },
};
