// Probekarten für test/ibiza-welt/zusatzkarten.test.mjs: vier kleine Zusatzkarten, wie tools/ibiza/zusatz.py sie schreibt, nur ohne gebackene Bilder
// (bake fehlt: die Ansicht malt dann Felder). Sie stehen in keinem Verzeichnis des Spiels; der Test meldet sie selbst an (meldeProbe).
//   probe-insel   unter freiem Himmel, ohne Tür nach draußen (wie die Stadt): ein Haus mit Tür, ein Teich, ein Platz mit Laterne
//   probe-haus    Raum auf der Insel: Ausgang 'back' führt an die Tür, durch die man kam; eine Treppe in den Keller
//   probe-keller  Raum unter dem Haus: Tür und Gegentür nennen einander beim Namen
//   probe-bude    Raum, der am Resort hängt: welt.tuer nennt die Stelle draußen, an die sein Ausgang führt
import { ORTE } from '../../../js/ibiza/orte.gen.js';

const tuer = (name, enter) => ({ art: 'q-tuerschild', name, ms: 150, n: 1e9, cd: 600, enter, quiet: true });
const karte = (id, name, theme, rows, legend, welt) => ({ id: `ibiza-${id}`, name, place: 'Probe', theme, timeMs: null, nofight: true, mirror: false, zoom: 1, objective: { type: 'reach', label: 'Erkunden' }, intro: '', hint: '',
  texts: { success: '', fail: 'Vorschau beendet.' }, legend, labels: [], welt,
  layouts: [{ id: 'innen', name, gate: (y => [rows[y].indexOf('P'), y])(rows.findIndex(r => r.includes('P'))), map: rows, variants: [{ id: 'sommer', name: 'Sommertag', desc: '', enemies: [] }] }] });

export const BUDE_TUER = [88, 57]; // ein Wegfeld an der Vorfahrt Palace
export const PROBE_KARTEN = {
  'probe-insel': karte('probe-insel', 'Probeinsel', 'ibiza', [
    '############################',
    '#..........................#',
    '#..######..................#',
    '#..######.........WWWW.....#',
    '#..######.........WWWW.....#',
    '#....h.....................#',
    '#..........................#',
    '#..........PP..............#',
    '#..........PP..............#',
    '#..........................#',
    '#..........................#',
    '############################',
  ], { h: tuer('Probehaus', 'probe-haus') }, { frei: true, massstab: 2, name: 'Probeinsel', hin: 'Zur Probeinsel fährt nur das Probeboot vom Strand.', zurueck: 'Zurück ins Hotel fährt nur das Probeboot.',
    plan: [['probe-insel.platz', 'Probeplatz', 'weg'], ['probe-insel.laden-01', 'Laden 1', 'haus'], ['probe-haus', 'Probehaus', 'haus']] }),
  'probe-haus': karte('probe-haus', 'Probehaus', 'ibizain', [
    '##########',
    '#........#',
    '#........k',
    '#........#',
    '#..PP....#',
    '#..PP....#',
    '####x#####',
  ], { x: tuer('Ausgang', 'back'), k: tuer('Keller', 'probe-keller') }, { massstab: 1 }),
  'probe-keller': karte('probe-keller', 'Probekeller', 'ibizain', [
    '########',
    'r......#',
    '#..PP..#',
    '#..PP..#',
    '########',
  ], { r: tuer('Nach oben', 'probe-haus') }, {}),
  'probe-bude': karte('probe-bude', 'Probebude', 'ibizain', [
    '########',
    '#......#',
    '#..PP..#',
    '#..PP..#',
    '###x####',
  ], { x: tuer('Ausgang', 'back') }, { tuer: { karte: 'out', at: BUDE_TUER } }),
};
const raum = (id, name, kind, extra = {}) => { const r = PROBE_KARTEN[id].layouts[0].map; return { name, map: id, rect: [0, 0, r[0].length - 1, r.length - 1], kind, tags: [], spots: {}, ...extra }; };
export const PROBE_ORTE = {
  'probe-insel': raum('probe-insel', 'Probeinsel', 'insel'),
  'probe-insel.platz': { name: 'Probeplatz', map: 'probe-insel', rect: [8, 6, 16, 10], kind: 'platz', tags: ['treffpunkt'], teil: 'probe-insel', spots: { treff: [[12.5, 9.5]], sitz: [[9.5, 9.5], [15.5, 9.5]], gecko: [[14.5, 6.5]] } },
  'probe-insel.laden-01': { name: 'Laden 1', map: 'probe-insel', rect: [20, 7, 25, 10], kind: 'laden', tags: ['keramik'], teil: 'probe-insel', spots: { verkauf: [[22.5, 8.5]] } },
  'probe-haus': raum('probe-haus', 'Probehaus', 'raum', { spots: { tuer: [[4.5, 6.5, 'back'], [9.5, 2.5, 'probe-keller']], sitz: [[2.5, 1.5]] } }),
  'probe-keller': raum('probe-keller', 'Probekeller', 'raum', { spots: { tuer: [[0.5, 1.5, 'probe-haus']] } }),
  'probe-bude': raum('probe-bude', 'Probebude', 'raum', { spots: { tuer: [[3.5, 4.5, 'back']] } }),
};
// Anmelden, wie es im Spiel die Verzeichnisse tun: Orte ins Ortsverzeichnis, Karten an die Testwelt (testWelt({ karten: PROBE_KARTEN }))
export function meldeProbe() { Object.assign(ORTE, PROBE_ORTE); return PROBE_KARTEN; }
