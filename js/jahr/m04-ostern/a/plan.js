// Raum-Baukasten für die Karten des Monats (wie plan() in js/quest/kraemer-missions.js, dort nicht exportiert):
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
// Bildpfad im eigenen Ordner (ohne art/ und .png, wie die Engine ihn erwartet)
export const A = name => `jahr/m04-ostern/a/${name}`;
// Vorgaben aller Missionen des Monats: Erwischtwerden = festgequatscht, keine Zeitgrenze, nie gespiegelt, Ende mit dem Ziel
export const BASIS = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };
