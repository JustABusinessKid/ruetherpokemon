// Park-Welt, Bildschicht „kueche“: In den Küchen der siebzehn Lokale wird gearbeitet. Fett spritzt, Suppe blubbert, Dampf zieht in die Haube, Spieße tropfen ins Feuer, der
// Speiseaufzug fährt, und unter der Haube hängen so viele Bons, wie der Rechenkern „betrieb“ gerade verkauft. Zu, geräumt oder ohne Strom: alles still, alles kalt.
// Gezeichnet wird auf die Geräte der gebackenen Karten (Stellen in Feldern, von den Bildern abgelesen). prefers-reduced-motion: Glut und Dampf stehen.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { lage, betrieb } from '../kueche/bau.js';
import maschinen, { lounge } from '../kueche/lokale/maschinen.js';
import hafen from '../kueche/lokale/hafen.js';
import dschungel from '../kueche/lokale/dschungel.js';
import polar from '../kueche/lokale/polar.js';
import { sanft } from './leben.js';

const LOKAL = Object.fromEntries([...maschinen, lounge, ...hafen, ...dschungel, ...polar].map(l => [l.id, l]));
const paar = (y, ...x) => x.flatMap(a => [['topf', a - 0.22, y], ['topf', a + 0.24, y]]); // je Herdfeld eine Pfanne und ein Topf
// Karte → { l: Lokal, geraete: [[Art, x, y, …]], bons: [x von, x bis, y] (Unterkante der Haube) }
export const KUECHEN = {
  'park-kesselhaus': { l: 'kesselhaus', bons: [2.2, 7.8, 13.98], geraete: [...[2.25, 2.75, 3.25, 3.75].map(x => ['fett', x, 14.28]), ...[4.25, 4.75, 5.25, 5.75].map(x => ['blasen', x, 14.32, '#FFE08A']), ['dampf', 5, 14.2], ['glut', 6.5, 14.32], ['glut', 7.5, 14.32], ['glut', 14, 5.78], ['glut', 14, 13.78], ['ventil', 14.62, 3.3], ['ventil', 14.62, 11.3]] },
  'park-dampfkessel': { l: 'dampfkessel', bons: [4.2, 7.8, 7.98], geraete: [['presse', 4.5, 8.2], ['presse', 5.5, 8.2], ['dampf', 7.25, 8.2], ['dampf', 7.75, 8.2], ['glut', 4, 5.78], ['ventil', 4.62, 3.3]] },
  'park-schornstein-lounge': { l: 'schornstein', geraete: [['dampf', 3.4, 4.05], ['ventil', 3.62, 3.7], ['presse', 4.3, 4.25], ['presse', 4.72, 4.25]] },
  'park-hafenkneipe': { l: 'hafenkneipe', geraete: paar(3.24, 6.5) }, 'park-kapitaenskajuete': { l: 'kajuete', geraete: [...paar(2.24, 8.5), ['aufzug', 9.5, 1.45]] },
  'park-markthalle': { l: 'markthalle', geraete: paar(11.24, 10.5) }, 'park-hafenhotel': { l: 'hotelbar', bons: [5.2, 7.8, 126.98], geraete: paar(127.24, 5.5, 6.5, 7.5) },
  'park-pyramide': { l: 'tempelsaal', bons: [22.2, 24.8, 7.98], geraete: [...paar(8.24, 22.5, 23.5, 24.5), ...[10.4, 11.15, 11.8, 12.5].flatMap(x => [['glut', x, 3.42], ['dampf', x, 2.35]])] },
  'park-dschungelcamp': { l: 'dschungelcamp', bons: [3.2, 5.8, 6.98], geraete: [...paar(7.24, 3.5, 4.5), ['fett', 11.3, 5.3], ['fett', 11.7, 5.3], ...[12.2, 12.6, 13.2, 13.6].map(x => ['spiess', x, 5.5]), ...[14.25, 14.8, 15.3, 15.8].map(x => ['dampf', x, 5.2]), ['feuer', 15.5, 7.45, 0.8]] },
  'park-expeditionscafe': { l: 'expeditionscafe', geraete: paar(3.24, 7.5) },
  'park-forschungsstation-ug': { l: 'forschungsstation', bons: [4.2, 7.8, 5.98], geraete: [...paar(6.24, 4.5, 5.5), ['blasen', 6.5, 6.2, '#FFC79A'], ['blasen', 7.5, 6.2, '#FFE9A8'], ['dampf', 6.5, 6.1], ['dampf', 7.5, 6.1], ['aufzug', 3.5, 3.5]] },
  'park-polarimbiss': { l: 'polarimbiss', bons: [2.2, 3.8, 4.98], geraete: [['blasen', 2.5, 5.2, '#C9DE8E'], ['blasen', 3.5, 5.2, '#FFC79A'], ['dampf', 2.5, 5.1], ['dampf', 3.5, 5.1]] },
  'park-arktisches-cafe': { l: 'arktiscafe', geraete: [...paar(6.24, 4.5), ['glut', 6.5, 3.55]] },
  'park-premium-lounge': { l: 'lounge', geraete: [[5.3, 0.55], [5.65, 0.7], [6, 0.85], [6.35, 0.7], [6.7, 0.5]].map(([x, h]) => ['feuer', x, 8.8, h]) },
};
const H = hashStr('park-kueche'), DEMO = 3; // ohne Simulation hängen drei Bons

let stand = null; // einmal je Sekunde: { karte, ab, an, bons }
function jetzt(c, D) {
  if (stand?.karte === c.karte && c.t >= stand.ab && c.t < stand.ab + 1000) return stand;
  const k = c.kx(), l = LOKAL[D.l], an = lage(k, l).offen, B = betrieb(k, l), m = k.l.min, alt = stand?.karte === c.karte && stand.v != null && B ? stand : null;
  const neu = alt && m > alt.m ? Math.max(0, B.verkauft - alt.v) / (m - alt.m) : alt?.takt; // Portionen je Minute
  stand = { karte: c.karte, ab: c.t, an, takt: neu, m: alt && m <= alt.m ? alt.m : m, v: alt && m <= alt.m ? alt.v : B?.verkauft ?? null, bons: an ? (neu == null ? DEMO : Math.min(10, 2 + Math.round(neu * 4))) : 0 };
  return stand;
}
const puff = (g, x, y, t, z, U, staerke = 0.5, hoch = 0.95, dauer = 2100) => { for (let j = 0; j < 3; j++) { const p = (t / dauer + z + j / 3) % 1, r = Math.round((2 + p * 4) * U), px = Math.round(x + Math.sin(p * 5 + z * 9) * 4 * U), py = Math.round(y - p * hoch * 32 * U); g.fillStyle = `rgba(255,255,255,${(staerke * (1 - p) * Math.min(1, p * 6)).toFixed(2)})`; g.fillRect(px - r, py - r + U, 2 * r, 2 * r - 2 * U); g.fillRect(px - r + U, py - r, 2 * r - 2 * U, 2 * r); } };
function flamme(g, x, y, t, z, U, h) { const q = Math.floor(t / 110); for (const [farbe, b, k] of [['#E8501E', 9, 1], ['#FF9A2E', 6, 0.72], ['#FFE27A', 3, 0.42]]) { const hh = Math.round(h * 32 * k * (0.75 + 0.35 * rnd(q, z * 97, b)) * U), bb = b * U; g.fillStyle = farbe; g.fillRect(Math.round(x - bb / 2), Math.round(y - hh), bb, hh); g.fillRect(Math.round(x - bb / 4 + (rnd(q, z * 31, 3) - 0.5) * 3 * U), Math.round(y - hh - 3 * U * k), Math.ceil(bb / 2), Math.ceil(3 * U * k)); } }
const MALE = {
  // unter den Figuren
  boden: {
    fett(g, x, y, t, z, U) { const q = Math.floor(t / 130); for (let i = 0; i < 4; i++) { const a = rnd(q, i, z * 999); if (a > 0.6) continue; g.fillStyle = i % 2 ? '#FFF3B8' : '#FFC85A'; g.fillRect(Math.round(x + (rnd(q, i, 7) - 0.5) * 13 * U), Math.round(y - rnd(q, i, 8) * 8 * U), U, U); } },
    blasen(g, x, y, t, z, U, farbe) { for (let i = 0; i < 4; i++) { const q = Math.floor(t / 360 + i * 0.4 + z), a = (t / 360 + i * 0.4 + z) % 1, r = Math.round((1 + a * 2) * U); g.fillStyle = farbe; g.fillRect(Math.round(x + (rnd(q, i, 11) - 0.5) * 15 * U), Math.round(y + (rnd(q, i, 12) - 0.5) * 5 * U), r, Math.max(U, r - U)); } },
    topf(g, x, y, t, z, U) { const q = Math.floor(t / 90); g.fillStyle = q % 3 ? '#6FB7FF' : '#BFE3FF'; for (let i = -1; i <= 1; i++) g.fillRect(Math.round(x + (i * 3 - 1) * U), Math.round(y + 6 * U), 2 * U, U + (rnd(q, i + 2, z * 99) > 0.5 ? U : 0)); }, // Gasflamme unter dem Topf
    glut(g, x, y, t, z, U, sanft) { const a = 0.22 + (sanft ? 0.1 : 0.13 * (1 + Math.sin(t / 420 + z * 9))); g.fillStyle = `rgba(255,150,40,${a.toFixed(2)})`; g.fillRect(Math.round(x - 7 * U), Math.round(y - 4 * U), 14 * U, 8 * U); g.fillStyle = `rgba(255,230,140,${a.toFixed(2)})`; g.fillRect(Math.round(x - 4 * U), Math.round(y - 2 * U), 8 * U, 4 * U); },
    spiess(g, x, y, t, z, U) { flamme(g, x, y + 2 * U, t, z, U, 0.28); if ((t / 900 + z) % 1 < 0.3) { g.fillStyle = '#FFC85A'; g.fillRect(Math.round(x), Math.round(y - 8 * U + ((t / 900 + z) % 1) * 28 * U), U, 2 * U); } }, // das Fett tropft
    feuer(g, x, y, t, z, U, h) { flamme(g, x, y, t, z, U, h); },
    aufzug(g, x, y, t, z, U) { // Speiseaufzug: alle zwölf Sekunden kommt etwas, erst die Lampe, dann fährt der Teller hoch
      const p = t % 12000 / 12000, an = p < 0.45, w = 12 * U, hh = 15 * U, x0 = Math.round(x - w / 2), y0 = Math.round(y - hh / 2); g.fillStyle = an ? '#8BE28B' : '#C0503A'; g.fillRect(Math.round(x + 12 * U), y0, 2 * U, 2 * U); if (!an) return;
      g.fillStyle = '#1B1F22'; g.fillRect(x0, y0, w, hh); const ty = y0 + hh - Math.round(Math.min(1, p / 0.2) * hh * 0.5); g.fillStyle = '#F4EFE4'; g.fillRect(x0 + 2 * U, ty, w - 4 * U, U); g.fillStyle = '#B8C0C6'; g.fillRect(x0 + 3 * U, ty - 3 * U, w - 6 * U, 3 * U); g.fillRect(x0 + 5 * U, ty - 4 * U, 2 * U, U); },
  },
  // über den Figuren: Dampf
  kronen: {
    topf: (g, x, y, t, z, U) => puff(g, x, y, t, z, U, 0.42), dampf: (g, x, y, t, z, U) => puff(g, x, y, t, z, U, 0.5), blasen: null,
    presse(g, x, y, t, z, U) { const p = (t / 7000 + z) % 1; if (p < 0.3) puff(g, x, y, t, z, U, 0.75 * (1 - p / 0.3), 1.1, 900); }, // die Presse geht auf
    ventil(g, x, y, t, z, U) { const p = (t / 11000 + z) % 1; if (p < 0.2) puff(g, x, y, t, z, U, 0.8 * (1 - p / 0.2), 1.6, 1200); },
  },
};
function zeichne(was, g, c) {
  const D = KUECHEN[c.karte]; if (!D) return; const S = jetzt(c, D); if (!S.an) return; const { view: v, TILE } = c, U = Math.max(1, TILE / 32), ruhig = sanft(), t = ruhig ? 700 : c.t;
  for (const [art, x, y, extra] of D.geraete) { const f = MALE[was][art]; if (f && x > v.x0 - 2 && x < v.x1 + 2 && y > v.y0 - 3 && y < v.y1 + 3) f(g, x * TILE, y * TILE, t, rnd(Math.round(x * 100), Math.round(y * 100), H), U, art === 'glut' ? ruhig : extra); }
  if (was === 'boden' && D.bons && S.bons) { const [a, b, y] = D.bons, n = S.bons; for (let i = 0; i < n; i++) { const x = Math.round((a + (b - a) * (i + 0.5) / Math.max(n, 5)) * TILE), w = ruhig ? 0 : Math.round(Math.sin(t / 700 + i * 2)), yy = Math.round(y * TILE), h = Math.round((10 + 4 * rnd(i, H)) * U); g.fillStyle = '#223A2C'; g.fillRect(x + w - U, yy - U, 9 * U, h + 2 * U); g.fillStyle = '#FFFDF4'; g.fillRect(x + w, yy, 7 * U, h); g.fillStyle = '#8A8478'; for (const [q, b2] of [[2, 5], [4, 3], [6, 4]]) g.fillRect(x + w + U, yy + q * U, b2 * U, U); g.fillStyle = '#C0503A'; g.fillRect(x + 2 * U, yy - 2 * U, 2 * U, 3 * U); } }
}
const FEUER = new Set(['feuer', 'spiess', 'glut']);
export default { id: 'kueche', karten: Object.keys(KUECHEN), boden: (g, c) => zeichne('boden', g, c), kronen: (g, c) => zeichne('kronen', g, c),
  licht(c) { const D = KUECHEN[c.karte]; if (!D || !jetzt(c, D).an) return []; const f = sanft() ? 1 : 0.9 + 0.1 * Math.sin(c.t / 170); return D.geraete.filter(([a]) => FEUER.has(a)).map(([a, x, y]) => [x, y, a === 'glut' ? 1.6 : 3.2, [1, 0.62, 0.28], (a === 'glut' ? 0.35 : 0.5) * f]); } };
