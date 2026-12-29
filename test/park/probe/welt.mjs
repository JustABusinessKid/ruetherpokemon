// Stellvertreter für die Karten und Orte des Parks, solange js/park/karten/index.js keine Karte „park“ nennt (test/park/hilfe.mjs entscheidet das).
// Drei kleine Karten mit den Kennungen der echten: oben, die Gänge darunter, das Stockwerk mit der Eigentümersuite. Sie tragen Pflichtprüfungen und
// Tagesläufe; Paketdaten, die echte Orte nennen, lassen sich erst mit den echten Karten prüfen.
const tuer = (name, enter) => ({ art: 'q-tuerschild', name, ms: 150, n: 1e9, cd: 600, enter, quiet: true });
const karte = (id, name, theme, rows, legend, welt) => ({ id: `ibiza-${id}`, name, place: 'Probe', theme, timeMs: null, nofight: true, mirror: false, zoom: 1, objective: { type: 'reach', label: 'Erkunden' }, intro: '', hint: '', wetter: { rain: 0, dark: 0, storm: 0 },
  texts: { success: '', fail: '' }, legend, labels: [], welt: { massstab: 1.28, name: 'Probe', ...welt },
  layouts: [{ id: 'innen', name, gate: (y => [rows[y].indexOf('P'), y])(rows.findIndex(r => r.includes('P'))), map: rows, variants: [{ id: 'sommer', name: 'Sommertag', desc: '', enemies: [] }] }] });
export const KARTEN = {
  park: karte('park', 'Probeplatz', 'ibiza', [
    '##############################',
    '#............................#',
    '#..#####..........#######....#',
    '#..#####..........#######....#',
    '#..##g##..........###h###....#',
    '#............................#',
    '#....PP......................#',
    '#....PP........WWWWWW........#',
    '#..............WWWWWW........#',
    '#............................#',
    '#............................#',
    '##############################',
  ], { g: tuer('Abgang', 'park-gaenge:4,3'), h: tuer('Probehotel', 'park-hafenhotel-og5') }, { frei: true, plan: [['park.probebank', 'Probebank', 'weg'], ['park-hafenhotel-og5.zimmer-528', 'Eigentümersuite', 'haus']] }),
  'park-gaenge': karte('park-gaenge', 'Probegang', 'ibizain', ['####a#########', '#............#', '#..PP........#', '#..PP........#', '##############'], { a: tuer('Aufgang', 'park:5,6') }),
  'park-hafenhotel-og5': karte('park-hafenhotel-og5', 'Probesuite', 'ibizain', ['##########', '#........#', '#........#', '#..PP....#', '#..PP....#', '####x#####'], { x: tuer('Ausgang', 'back') }),
};
const ort = (name, map, rect, kind, mehr = {}) => ({ name, map, rect, kind, tags: [], spots: {}, ...mehr });
export const ORTE = {
  park: ort('Probeplatz', 'park', [0, 0, 29, 11], 'karte'),
  'park.probebank': ort('Probebank', 'park', [9, 8, 13, 10], 'platz', { teil: 'park', spots: { sitz: [[10.5, 9.5, 'bank'], [12.5, 9.5, 'bank']], treff: [[11.5, 9.5]] } }),
  'park-gaenge': ort('Probegang', 'park-gaenge', [0, 0, 13, 4], 'karte'),
  'park-hafenhotel-og5': ort('Probesuite', 'park-hafenhotel-og5', [0, 0, 9, 5], 'karte'),
  'park-hafenhotel-og5.zimmer-528': ort('Eigentümersuite', 'park-hafenhotel-og5', [1, 1, 8, 4], 'zimmer', { teil: 'park-hafenhotel-og5', spots: { bett: [[2.5, 1.5]], sitz: [[6.5, 1.5, 'sessel']] } }),
};
