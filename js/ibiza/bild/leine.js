// Ibiza-Welt, Bildschicht. Die Wäscheleine auf dem Balkon von Zimmer 3102 (innen und von unten an der Fassade) und was der Wind davon ins Beet
// geholt hat. Es hängen genau die Stücke, die der Spielstand aufgehängt hat (zimmer/stoff.js). Schnittstelle: ./index.js
import { aufLeine, imBeet, farbeVon, stoffe, NASS } from '../zimmer/stoff.js';

// Ein Stück an der Leine: oben fest, unten weht es (L.wind); nass ist es dunkler und tropft
function stueck(g, x, y, w, h, farbe, nass, c, i) {
  const kraft = c.L.wind?.kraft ?? 0, weht = Math.round(((c.L.wind?.x ?? 0) * 4 + Math.sin(c.t / (420 - 260 * kraft) + i * 1.3) * 2.5) * kraft * w / 7), R = (f, a, b, ww, hh) => { g.fillStyle = f; g.fillRect(Math.round(x + a), Math.round(y + b), ww, hh); }, h2 = Math.round(h / 2);
  for (const [dx, dy] of [[0, 0], [weht, h2]]) { R('#1E2A22', dx - 1, dy, w + 2, h2 + 1); R(farbe, dx, dy, w, h2); if (nass) R('rgba(14,34,70,.38)', dx, dy, w, h2); }
  if (nass) { const q = (c.t / 1100 + i * 0.4) % 1; R('#8FD0F0', weht + (w >> 1), h + 1 + q * h, Math.max(1, w >> 2), Math.max(1, w >> 2)); }
}
export default {
  id: 'leine', karten: ['out', 'wing-3000'],
  boden(g, c) {
    const T = c.TILE, V = c.view, aussen = c.karte === 'out', [x0, y0] = aussen ? [71.68, 117.28] : [1.15, 24.02];
    if (x0 < V.x0 - 3 || x0 > V.x1 + 3 || y0 < V.y0 - 3 || y0 > V.y1 + 3) return;
    const F = stoffe(c.s), l = aufLeine(c.s).map(id => [farbeVon(id), F[id].n >= NASS]);
    if (aussen && c.s.flags['zimmer-tuch-balkon']) l.unshift(['#3F8EF5', false]);
    // draußen hängt es am Geländer entlang (die Fassade steht schräg), innen an einer Schnur quer über den Balkon
    if (!aussen) { g.fillStyle = '#F4E8C8'; g.fillRect(Math.round(1.02 * T), Math.round(y0 * T), Math.round(3.9 * T), 1); }
    l.slice(0, 6).forEach(([farbe, nass], i) => (aussen ? stueck(g, (x0 + i * 0.22) * T, (y0 - i * 0.156) * T, 5, 9, farbe, nass, c, i) : stueck(g, (x0 + i * 0.62) * T, y0 * T, 12, 16, farbe, nass, c, i)));
    if (aussen) imBeet(c.s).slice(0, 4).forEach((id, i) => { const x = Math.round((74.4 + i * 0.35) * T), y = Math.round((119.1 + (i % 2) * 0.2) * T); g.fillStyle = '#1E2A22'; g.fillRect(x - 1, y - 1, 14, 9); g.fillStyle = farbeVon(id); g.fillRect(x, y, 12, 5); g.fillRect(x + 3, y + 3, 8, 4); g.fillStyle = '#6B4423'; g.fillRect(x + 2, y + 2, 2, 2); g.fillRect(x + 8, y + 4, 2, 1); });
  },
};
