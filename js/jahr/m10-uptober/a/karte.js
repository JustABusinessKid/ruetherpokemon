// Uptober und Halloween, Agent A: Karten-Baukasten und die drei Grundkarten des Monats.
// Raster aus Wand; room schneidet Boden hinein (Innenmaße, Ränder eingeschlossen), block füllt wieder Wand, put/h/v setzen Zeichen
// (gleicher Baukasten wie in js/quest/kraemer-missions.js). Jede Mission nimmt eine Grundkarte und setzt ihre Objekte darauf;
// test/jahr/m10-uptober-a-karten.test.mjs prüft Türen, Wege und Standorte jeder Variante.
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

// ---------- Hildegards Haus (48×32) ----------
// Oben: Küche, Esszimmer, Wohnzimmer, Arbeitszimmer (durch Zwischentüren verbunden). Mitte: der lange Flur. Unten: Hildegards
// Schlafzimmer, Bad, Abstellkammer, Christians altes Zimmer, Vorratsraum mit der Bitcoin-Heizung. Ganz unten der Hof.
// Zwei Wege überall hin: durch den Flur oder oben durch die Zimmer; unten zusätzlich außen herum über den Hof.
export const HOF = [[1, 24, 46, 30]];
export function haus() {
  return plan(48, 32)
    .room(1, 1, 10, 8).room(12, 1, 22, 8).room(24, 1, 36, 8).room(38, 1, 46, 8)
    .room(1, 10, 46, 12)
    .room(1, 14, 10, 22).room(12, 14, 17, 22).room(19, 14, 24, 22).room(26, 14, 35, 22).room(37, 14, 46, 22)
    .room(1, 24, 46, 30)
    .put('D', [5, 9], [17, 9], [30, 9], [42, 9], [11, 4], [23, 5], [37, 4],              // Flur ↔ oben, Zwischentüren oben
      [6, 13], [15, 13], [21, 13], [30, 13], [41, 13], [11, 18], [36, 18],              // Flur ↔ unten, Zwischentüren unten
      [21, 23], [30, 23], [43, 23])                                                     // zum Hof
    .put('~', [4, 4], [5, 4], [9, 7])                                                   // Küche: Tisch, Hocker
    .room(15, 4, 19, 5, '~')                                                            // Esstisch
    .h('~', 6, 27, 31).put('~', [29, 3], [30, 3], [35, 7])                              // Wohnzimmer: Sofa, Couchtisch, Sessel
    .put('~', [40, 5], [41, 5], [45, 7])                                                // Arbeitszimmer: Schreibtisch
    .put('~', [12, 10], [26, 12], [38, 10])                                             // Flur: Kommoden
    .room(2, 17, 4, 19, '~').put('~', [9, 21]).put('T', [9, 14], [10, 14])              // Schlafzimmer: Bett, Stuhl, Schrank
    .put('~', [16, 21]).put('T', [12, 14])                                              // Bad
    .v('T', 19, 16, 18).put('~', [23, 20])                                              // Abstellkammer: Regal
    .put('~', [27, 15], [28, 15], [34, 21])                                             // Christians altes Zimmer: Bett, Sitzsack
    .h('T', 14, 38, 40).put('~', [45, 16], [38, 21])                                    // Vorratsraum: Regal, Kisten
    .h('T', 27, 8, 18).h('T', 27, 26, 40).put('~', [5, 26], [22, 28], [44, 29], [35, 25]).put('T', [1, 30], [46, 30]); // Hof: Hecken, Gartenmöbel
}

// ---------- Worringen (64×40) ----------
// Zwölf Häuserblöcke, dazwischen Straßen (3 breit). Sechs schmale Gassen führen quer durch Blöcke, jede mit einem Gartentor (D):
// Mit closable: true lassen sich die Tore schließen. Wer verfolgt wird, macht das Tor hinter sich zu, der Verfolger muss außen herum.
// Die Straßen bleiben immer offen, es gibt also immer einen Weg.
export function worringen() {
  const P = plan(64, 40).room(1, 1, 62, 38);
  for (const [x0, x1] of [[4, 15], [19, 30], [34, 45], [49, 59]]) for (const [y0, y1] of [[4, 11], [15, 23], [27, 35]]) P.block(x0, y0, x1, y1);
  return P
    .h('.', 19, 4, 15).h('.', 8, 34, 45).h('.', 19, 49, 59).h('.', 31, 19, 30)           // Gassen waagrecht
    .v('.', 25, 15, 23).v('.', 39, 27, 35)                                              // Gassen senkrecht
    .put('D', [10, 19], [40, 8], [54, 19], [25, 31], [25, 19], [39, 31])
    .put('T', [17, 2], [32, 2], [47, 2], [2, 13], [17, 13], [47, 13], [61, 13], [2, 25], [32, 25], [61, 25], [17, 37], [47, 37], [32, 13]) // Bäume
    .h('T', 2, 22, 27).h('T', 37, 36, 42).v('T', 61, 5, 9).v('T', 2, 29, 32).h('T', 25, 51, 56).v('T', 32, 17, 21)  // Hecken
    .put('~', [8, 2], [9, 2], [40, 2], [56, 2], [2, 9], [17, 8], [32, 6], [47, 9], [61, 18], [12, 13], [26, 13], [41, 13], [55, 13],
      [2, 20], [17, 18], [47, 21], [8, 25], [21, 25], [42, 25], [17, 30], [32, 33], [47, 29], [61, 31], [10, 37], [27, 37], [54, 37], [33, 29]); // Laubhaufen
}

// ---------- Rütherschanze (48×32) ----------
// Festwiese bei Nacht: oben die Schanze (Hütte), rechts hinter Absperrgittern das Abschussfeld, unten links der Parkplatz.
// Einzelne T = Laternen (bleiben im Dunkeln hell), T-Reihen = Absperrgitter, ~ = Stehtische.
export function schanze() {
  return plan(48, 32).room(1, 1, 46, 30)
    .block(18, 3, 29, 7)                                                                // die Schanze
    .block(3, 3, 8, 6)                                                                  // Getränkewagen
    .v('T', 36, 2, 12).v('T', 36, 19, 29)                                               // Absperrgitter vor dem Abschussfeld, Lücke in der Mitte
    .h('T', 22, 10, 16)                                                                 // Gitter am Parkplatz
    .put('T', [12, 10], [33, 10], [12, 20], [24, 16], [33, 22], [42, 15], [5, 16], [20, 27], [30, 27]) // Laternen
    .put('~', [15, 12], [16, 12], [22, 13], [27, 12], [28, 12], [31, 15], [18, 18], [19, 18], [27, 19], [8, 13], [9, 24], [26, 24], [40, 12], [40, 19], [44, 15], [39, 2], [39, 29]);
}
