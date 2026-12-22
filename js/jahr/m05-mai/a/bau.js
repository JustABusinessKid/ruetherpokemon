// Mai 2027, Agent A: Raum-Baukasten für die Karten (wie plan() in js/quest/kraemer-missions.js) und gemeinsame Vorgaben.
// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
export function plan(w, h) {
  const g = Array.from({ length: h }, () => Array(w).fill('#'));
  const P = {
    room(x0, y0, x1, y1, ch = '.') { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g[y][x] = ch; return P; },
    block(x0, y0, x1, y1) { return P.room(x0, y0, x1, y1, '#'); },
    put(ch, ...pts) { for (const [x, y] of pts) g[y][x] = ch; return P; },
    h(ch, y, x0, x1, step = 1) { for (let x = x0; x <= x1; x += step) g[y][x] = ch; return P; },
    v(ch, x, y0, y1, step = 1) { for (let y = y0; y <= y1; y += step) g[y][x] = ch; return P; },
    rows: () => g.map(r => r.join('')),
  };
  return P;
}
// Alle Mai-Missionen: niemand kämpft (erwischt = festgequatscht), Ende mit dem Ziel, nie gespiegelt (die Texte nennen Himmelsrichtungen)
export const MAI = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };
export const ART = 'jahr/m05-mai/a/'; // Bilder dieses Agenten: art/jahr/m05-mai/a/<name>.png
