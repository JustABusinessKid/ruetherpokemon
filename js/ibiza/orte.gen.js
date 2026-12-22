// Ibiza-Welt: Ortsdaten. VORLÄUFIG von Hand, aus js/quest/ibiza.js abgelesen (wenige echte Orte, damit der Rahmen etwas zum Prüfen hat).
// Der Karten-Agent ersetzt diese Datei durch die erzeugte Fassung gleicher Form (alle Orte der Anlage). Nicht von Paketen ändern.
// ORTE[<id>] = { name, map: 'out' | '<Innenraum>', rect: [x0, y0, x1, y1], kind, tags, spots: { <art>: [[x, y], …], tuer: [[x, y, '<ziel>']] } }
// Felder in Kacheln der jeweiligen Karte. Ein Ort, dessen id der Kennung eines Innenraums gleicht, ist dieser Raum als Ganzes: Seine
// Öffnungszeiten und Zugangsregeln gelten an der Tür. Sitz-, Liege- und Bettplätze dürfen auf Möbeln liegen, alle anderen sind begehbar.
export const ORTE = {
  'lobby-palace': { name: 'Lobby Select Palace', map: 'lobby-palace', rect: [1, 3, 34, 34], kind: 'lobby', tags: ['innen'], spots: { tuer: [[29, 35, 'out'], [35, 5, 'la-sal'], [16, 10, 'xtra-time'], [26, 2, 'shop']] } },
  rezeption: { name: 'Rezeption Palace', map: 'lobby-palace', rect: [23, 20, 34, 34], kind: 'rezeption', tags: ['innen'], spots: { theke: [[27, 22], [29, 22], [31, 22]], stehen: [[25, 26], [30, 27], [33, 26]] } },
  salinas: { name: 'Salinas Lobby Bar', map: 'lobby-palace', rect: [1, 11, 21, 34], kind: 'bar', tags: ['innen', 'bar'], spots: { theke: [[6, 31], [6, 32], [17, 31], [17, 32]], sitz: [[6, 16], [9, 16], [12, 16], [14, 16], [17, 16], [6, 18], [9, 18], [12, 18], [14, 18]] } },
  'la-sal': { name: 'La Sal', map: 'la-sal', rect: [1, 7, 45, 29], kind: 'buffet', tags: ['innen', 'essen'], spots: { theke: [[9, 9], [10, 9], [24, 9], [30, 9], [37, 9]],
    sitz: [[2, 22], [5, 22], [8, 22], [11, 22], [14, 22], [17, 22], [20, 22], [23, 22], [26, 22], [29, 22], [32, 22], [35, 22], [38, 22], [41, 22], [44, 22], [2, 25], [5, 25], [8, 25], [11, 25], [14, 25], [17, 25]], tuer: [[24, 30, 'out'], [3, 2, 'lobby-palace']] } },
  'la-sal-tuer': { name: 'Vor dem La Sal', map: 'out', rect: [50, 45, 56, 52], kind: 'platz', tags: ['draussen'], spots: { schlange: [[55, 47], [55, 48], [54, 49], [54, 50], [53, 50]] } },
  'xtra-time': { name: 'Xtra Time', map: 'xtra-time', rect: [1, 3, 24, 13], kind: 'bar', tags: ['innen', 'bar', 'sport'], spots: { theke: [[9, 7], [11, 7], [13, 7], [15, 7]], sitz: [[9, 6], [11, 6], [14, 6], [16, 6], [18, 6], [21, 6]], tuer: [[17, 22, 'lobby-palace'], [5, 2, 'out']] } },
  'pool-palace': { name: 'Pool Palace', map: 'out', rect: [40, 94, 66, 112], kind: 'pool', tags: ['draussen', 'pool'], spots: { liege: [[53, 106], [55, 106], [57, 106], [59, 106], [61, 106], [54, 108], [59, 108]], stehen: [[52, 105], [56, 105]] } },
  shop: { name: 'Boutique · Gift Shop', map: 'shop', rect: [1, 3, 18, 13], kind: 'shop', tags: ['innen', 'laden'], spots: {} },
};
