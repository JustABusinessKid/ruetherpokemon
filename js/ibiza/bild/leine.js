// Ibiza-Welt, Bildschicht. Die Wäscheleine auf dem Balkon von Zimmer 3102 und was der Wind davon ins Beet vor dem Haus geholt hat. Es hängen genau die
// Stücke, die der Spielstand aufgehängt hat (zimmer/stoff.js); von unten zeigt sie das eigene Fenster in ./fassaden.js. Schnittstelle: ./index.js
import { aufLeine, imBeet, farbeVon, stoffe, teil, NASS } from '../zimmer/stoff.js';

const X0 = 1.15, Y0 = 24.02, BEET = [73.2, 122.4];
// Hemd mit Ärmeln, Hose mit zwei Beinen, Schuhe als Paar; oben fest, unten um d verweht
const FORM = { oben: d => [[-3, 1, 3, 6], [12, 1, 3, 6], [0, 0, 12, 8], [d, 8, 12, 8]], beine: d => [[0, 0, 12, 4], [d, 4, 5, 12], [d + 7, 4, 5, 12]], fuss: () => [[0, 6, 5, 7], [7, 6, 5, 7]] };
function stueck(R, id, x, y, d, nass) {
  const l = FORM[teil(id).platz](d);
  for (const [a, b, w, h] of l) R('#1E2A22', x + a - 1, y + b - 1, w + 2, h + 2);
  for (const [a, b, w, h] of l) { R(farbeVon(id), x + a, y + b, w, h); if (nass) R('rgba(14,34,70,.38)', x + a, y + b, w, h); }
}
export default {
  id: 'leine', karten: ['out', 'wing-3000'],
  boden(g, c) {
    const T = c.TILE, V = c.view, [x0, y0] = c.karte === 'out' ? BEET : [X0, Y0], R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
    if (x0 < V.x0 - 5 || x0 > V.x1 + 1 || y0 < V.y0 - 2 || y0 > V.y1 + 1) return;
    if (c.karte === 'out') return imBeet(c.s).slice(0, 4).forEach((id, i) => { // zerknüllt und mit Erde
      const x = Math.round((x0 + i * 0.55) * T), y = Math.round((y0 - 0.2 + (i % 2) * 0.35) * T);
      stueck(R, id, x, y, 4); R('#6B4423', x + 2, y + 2, 2, 2); R('#6B4423', x + 8, y + 6, 3, 2); R('#6B4423', x + 5, y + 11, 2, 2);
    });
    R('#F4E8C8', Math.round(1.02 * T), Math.round(y0 * T), Math.round(3.9 * T), 1);
    const kraft = c.L.wind?.kraft ?? 0, wx = c.L.wind?.x ?? 0;
    aufLeine(c.s).slice(0, 6).forEach((id, i) => { // von rechts nach links, oben fest, unten weht es; nass ist es dunkler und tropft
      const nass = stoffe(c.s)[id].n >= NASS, x = Math.round((x0 + (5 - i) * 0.62) * T), y = Math.round(y0 * T), weht = Math.round((wx * 4 + Math.sin(c.t / (420 - 260 * kraft) + i * 1.3) * 2.5) * kraft * 1.7);
      stueck(R, id, x, y, weht, nass);
      if (nass) R('#8FD0F0', x + weht + 6, Math.round(y + 17 + ((c.t / 1100 + i * 0.4) % 1) * 16), 3, 3);
    });
  },
};
