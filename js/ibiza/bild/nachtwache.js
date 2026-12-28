// Ibiza-Welt: der Lichtkegel der Nachtwache (weltlauf/schluss.js). Er liegt auf dem Boden vor ihr, in Blickrichtung: Genau dorthin sieht sie.
import { figur, stand } from '../figuren.js';
export const WACHE = 'weltlauf-nachtwache';
const wo = c => { const f = c.W && figur(c.W, WACHE), p = f?.lokal && stand(c.W, f, c.L); return p?.karte === c.karte ? { p, r: Math.atan2(p.dy || 0, p.dx || (p.dy ? 0 : 1)) } : null; };
export default {
  id: WACHE,
  boden(g, c) {
    const q = wo(c), T = c.TILE; if (!q) return;
    for (let d = 0.7; d < 5.2; d += 0.45) for (let s = -3; s <= 3; s++) {
      const a = q.r + s * 0.13, x = q.p.x + Math.cos(a) * d, y = q.p.y + Math.sin(a) * d;
      g.fillStyle = `rgba(255,236,160,${(0.34 * (1 - d / 5.6) * (1 - Math.abs(s) * 0.18)).toFixed(3)})`; g.fillRect(Math.round((x - 0.22) * T), Math.round((y - 0.22) * T), Math.round(0.44 * T), Math.round(0.44 * T));
    }
  },
  licht(c) { const q = wo(c); return q ? [[q.p.x + Math.cos(q.r) * 2.4, q.p.y + Math.sin(q.r) * 2.4, 3, [1, 0.93, 0.7], 0.8]] : []; },
};
