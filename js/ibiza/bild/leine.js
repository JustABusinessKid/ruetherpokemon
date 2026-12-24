// Ibiza-Welt, Bildschicht. Die Wäscheleine auf dem Balkon von Zimmer 3102 und was der Wind davon ins Beet vor dem Haus geholt hat. Es hängen genau die
// Stücke, die der Spielstand aufgehängt hat (zimmer/stoff.js); von unten zeigt sie das eigene Fenster in ./fassaden.js. Schnittstelle: ./index.js
import { aufLeine, imBeet, farbeVon, stoffe, NASS } from '../zimmer/stoff.js';

const X0 = 1.15, Y0 = 24.02, BEET = [74.4, 119.1];
export default {
  id: 'leine', karten: ['out', 'wing-3000'],
  boden(g, c) {
    const T = c.TILE, V = c.view, [x0, y0] = c.karte === 'out' ? BEET : [X0, Y0], R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    if (x0 < V.x0 - 5 || x0 > V.x1 + 1 || y0 < V.y0 - 2 || y0 > V.y1 + 1) return;
    if (c.karte === 'out') return imBeet(c.s).slice(0, 4).forEach((id, i) => { // zerknüllt und mit Erde
      const x = Math.round((x0 + i * 0.35) * T), y = Math.round((y0 + (i % 2) * 0.2) * T);
      R('#1E2A22', x - 1, y - 1, 14, 9); R(farbeVon(id), x, y, 12, 5); R(farbeVon(id), x + 3, y + 3, 8, 4); R('#6B4423', x + 2, y + 2, 2, 2); R('#6B4423', x + 8, y + 4, 2, 1);
    });
    R('#F4E8C8', Math.round(1.02 * T), Math.round(y0 * T), Math.round(3.9 * T), 1);
    const kraft = c.L.wind?.kraft ?? 0, wx = c.L.wind?.x ?? 0;
    aufLeine(c.s).slice(0, 6).forEach((id, i) => { // oben fest, unten weht es; nass ist es dunkler und tropft
      const nass = stoffe(c.s)[id].n >= NASS, x = Math.round((x0 + i * 0.62) * T), y = Math.round(y0 * T), weht = Math.round((wx * 4 + Math.sin(c.t / (420 - 260 * kraft) + i * 1.3) * 2.5) * kraft * 1.7);
      for (const [dx, dy] of [[0, 0], [weht, 8]]) { R('#1E2A22', x + dx - 1, y + dy, 14, 9); R(farbeVon(id), x + dx, y + dy, 12, 8); if (nass) R('rgba(14,34,70,.38)', x + dx, y + dy, 12, 8); }
      if (nass) R('#8FD0F0', x + weht + 6, Math.round(y + 17 + ((c.t / 1100 + i * 0.4) % 1) * 16), 3, 3);
    });
  },
};
