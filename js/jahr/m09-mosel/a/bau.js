// Weinlese an der Mosel: Karten-Baukasten der Missionen (gleiche Idee wie plan() in js/quest/kraemer-missions.js).
// Raster aus Wand; room schneidet Boden hinein (Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen.
// from(rows) startet mit einer fertigen Karte (für den Campingplatz aus „Nie wieder duschen“).
export function plan(w, h, fill = '#') {
  return wrap(Array.from({ length: h }, () => Array(w).fill(fill)));
}
export const from = rows => wrap(rows.map(r => r.split('')));

function wrap(g) {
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

// Gemeinsame Grundwerte: Event-Mission ohne Kampf, ohne Zeitgrenze, nie gespiegelt, Ende mit dem Ziel
export const GRUND = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };
// Bildname eines eigenen Bildes (art/jahr/m09-mosel/a/<name>.png) für Missionsdaten und Gegnertypen
export const A = name => `jahr/m09-mosel/a/${name}`;
// Bausteine für die Führung (Ziele, Bogen um Kreise, Leiste für Wettläufer): dieselben wie im Juli
export { stellen, holBring, besetzt, meide, rivale, uhr, imTakt } from '../../m07-splash/a/bau.js';
// Takt { a, b }: a ms schaut jemand hin, b ms ist er abgelenkt. weg(st, rest): gerade abgelenkt, und zwar noch mindestens rest ms? leiste(): was gerade gilt
export const pause = (T, schaut, abgelenkt) => {
  const ph = st => st.time % (T.a + T.b);
  return {
    weg: (st, rest = 0) => ph(st) >= T.a && T.a + T.b - ph(st) >= rest,
    leiste(st) { const p = ph(st), an = p >= T.a; return { text: an ? abgelenkt : `${schaut} ${Math.ceil((T.a - p) / 1000)} s`, k: an ? 1 - (p - T.a) / T.b : p / T.a, low: !an }; },
  };
};
