// Rabino Expo, Agent A: Karten-Baukasten und gemeinsame Vorgaben der acht Missionen.
// plan() wie in js/quest/kraemer-missions.js (dort nicht exportiert): Raster aus Wand, room schneidet Boden hinein (Ränder
// eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen. test/jahr/m03-expo-a-karten.test.mjs prüft Türen, Wege, Standorte.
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
// Alle Missionen des Monats: kein Kampf (erwischt = festgequatscht), nie gespiegelt (Wege und Sprüche hängen an der Karte)
export const BASIS = { nofight: true, mirror: false, timeMs: null };
// Bilder dieses Monats (art/jahr/m03-expo/a/<name>.png)
export const A = name => `jahr/m03-expo/a/${name}`;
