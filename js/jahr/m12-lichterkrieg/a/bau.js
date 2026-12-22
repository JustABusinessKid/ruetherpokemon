// Lichterkrieg mit den Rubberts, Agent A: Baukasten für die Karten und die Bausteine, die sich die Missionen des Monats teilen.
// Karten werden wie bei den Krämer-Missionen aus Räumen gebaut (plan) statt als Zeilen getippt; die kleinen Karten der 24 Türen
// stehen als Zeilen in a/tueren1.js und a/tueren2.js. test/jahr/m12-lichterkrieg-a-karten.test.mjs prüft Rand, Türen, Wege, Standorte.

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

// Bildpfad einer eigenen Grafik (art/jahr/m12-lichterkrieg/a/q-<name>.png) in der Schreibweise der Missionsdaten
export const art = n => `jahr/m12-lichterkrieg/a/q-${n}`;
// Bilder anderer Monate (nur gelesen): fremd('m06-sommerfest', 'q-katze')
export const fremd = (monat, n) => `jahr/${monat}/a/${n}`;

// Alle Missionen des Monats: Erwischtwerden kostet Zeit, keine Zeitgrenze, Ende mit dem Ziel, nie gespiegelt (die Hinweise nennen links und rechts)
export const BASIS = { timeMs: null, nofight: true, mirror: false, finish: 'goal' };

// ---------- Die Grundkarte: zwei Häuser, zwei Vorgärten, eine Straße (48×30) ----------
// Links Hildegards Haus (Küche oben links, Wohnzimmer oben rechts, Diele darunter), rechts das Nachbarhaus der Rubberts (Wohnzimmer,
// Küche, Diele), dazwischen die Gasse mit je einem Seiteneingang. Davor die Vorgärten, getrennt durch eine Hecke, die oben an den
// Häusern offen ist. Unten die Straße hinter dem Gartenzaun mit je einem Tor. Jede Mission stellt ihre Sachen hinein.
export const W = 48, H = 30;
export const HAUS_H = [1, 1, 21, 14], HAUS_R = [26, 1, 46, 14], GASSE = [22, 1, 25, 14], GARTEN_H = [1, 15, 22, 23], GARTEN_R = [25, 15, 46, 23], STRASSE = [1, 25, 46, 28];
export const DRAUSSEN = [[1, 15, 46, 28], GASSE];
// Lichtfiguren der Rubberts (Kachelmaler in a/schauplatz.js malt auf diesen T-Kacheln Leuchtfiguren statt Tannen)
export const LICHTER = [[28, 16], [44, 16], [31, 22], [45, 21], [27, 20], [41, 16]];
export function nachbarn() {
  return plan(W, H)
    .room(1, 15, 46, 28).room(...GASSE)
    .room(2, 2, 9, 7).room(11, 2, 20, 7).room(2, 9, 20, 13)                          // Hildegard: Küche, Wohnzimmer, Diele
    .put('D', [5, 8], [16, 8], [10, 5], [12, 14], [21, 11])
    .room(27, 2, 35, 7).room(37, 2, 45, 7).room(27, 9, 45, 13)                       // Rubberts: Wohnzimmer, Küche, Diele
    .put('D', [31, 8], [41, 8], [36, 5], [35, 14], [26, 11])
    .v('T', 23, 16, 23).v('T', 24, 16, 23)                                           // Hecke zwischen den Vorgärten
    .h('T', 24, 1, 46).put('.', [11, 24], [12, 24], [35, 24], [36, 24])              // Gartenzaun mit zwei Toren
    .put('T', ...LICHTER)                                                            // Lichtfiguren im Vorgarten der Rubberts
    .room(2, 26, 4, 28, 'P');                                                        // Start an der Straße
}
export const LAYOUT = { outdoor: DRAUSSEN, lichter: LICHTER.map(([x, y]) => `${x},${y}`), strasse: [STRASSE] };

// ---------- Bausteine ----------
// Ablenkung: Der Knall kommt 3 s später und lockt alle in Hörweite an, nach der Sperrzeit wieder benutzbar
export const laerm = (bild, name, text, say, r = 13) => ({ art: bild, name, ms: 1500, quiet: true, n: 99, cd: 30_000, fuse: { ms: 3000, r, text }, done: 'Gleich geht es los.', say });
// Fundstück mit Spruch (zählt nicht zum Ziel)
export const fund = (bild, name, say) => ({ art: bild, name, ms: 2000, quiet: true, done: 'Angesehen.', say });
