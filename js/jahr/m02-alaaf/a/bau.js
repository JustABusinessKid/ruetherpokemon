// Alaaf, Agent A: Raum-Baukasten für die Karten (gleiche Idee wie plan() in js/quest/kraemer-missions.js, dort nicht exportiert).
// Auch die Karten der Ostsee-Kur in Zingst bauen damit (js/jahr/m05-zingst/a/zingst.js; die Kur ist aus diesem Monat in den Mai gezogen).
// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
// test/jahr/m02-alaaf-a-karten.test.mjs und m05-zingst-a-karten.test.mjs prüfen jede Karte: Rand, Türen, Wege, Standorte.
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
// Bildpfad eines eigenen Bildes (art/jahr/m02-alaaf/a/<name>.png) für Missionsdaten und Gegnertypen
export const A = name => `jahr/m02-alaaf/a/${name}`;
// Auslöser für Tipps (wann.wenn): eine verschlossene Tür in der Nähe eines Rüthers
export const anTuer = st => st.doors.find(d => d.locked && st.units.some(u => Math.hypot(u.x - d.x - 0.5, u.y - d.y - 0.5) < 4)) || null;
