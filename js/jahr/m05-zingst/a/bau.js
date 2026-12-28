// Ostsee-Kur in Zingst (m05-zingst): Raum-Baukasten für die Karten in a/zingst.js (gleiche Idee wie plan() in
// js/quest/kraemer-missions.js, dort nicht exportiert).
// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
// test/jahr/m05-zingst-a-karten.test.mjs prüft jede Karte: Rand, Türen, Wege, Standorte.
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
// Alle Event-Missionen: Erwischtwerden = festgequatscht, kein Kampf
export const EVENT = { nofight: true, mirror: false, finish: 'goal' };
// Bildpfad eines eigenen Bildes (art/jahr/m05-zingst/a/<name>.png) für Missionsdaten und Gegnertypen
export const A = name => `jahr/m05-zingst/a/${name}`;
// Auslöser für Tipps (wann.wenn): eine verschlossene Tür in der Nähe eines Rüthers
export const anTuer = st => st.doors.find(d => d.locked && st.units.some(u => Math.hypot(u.x - d.x - 0.5, u.y - d.y - 0.5) < 4)) || null;
