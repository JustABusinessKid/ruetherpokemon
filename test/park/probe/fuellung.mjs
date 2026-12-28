// Probefüllung für test/park/einstieg.test.mjs. Sie steht dort, wo js/app.js zur Laufzeit js/park/index.js lädt, und hat dessen Exportform
// (docs/park/rahmen-entwurf.md, „Arbeitspakete des Rahmens“): WELT, PAKETE, ORTE, ZUSATZKARTEN, FREI und alles aus js/ibiza/kern.js.
// Kein Inhalt des Parks: zwei Karten aus wenigen Feldern (oben und die Gänge darunter, je eine Tür mit dem Ziel '<karte>:<x>,<y>') und
// ein Grundpaket mit zwei Größen. Lädt nie js/ibiza/index.js: Beide Füllungen hängen 'basis' ein, das zweite Laden wirft.
import { installPaket, setOrte, setKarten } from '../../../js/ibiza/kern.js';

const tuer = (name, enter) => ({ art: 'q-tuerschild', name, ms: 150, n: 1e9, cd: 600, enter, quiet: true });
const karte = (id, name, theme, rows, legend, welt) => ({ id: `ibiza-${id}`, name, place: 'Probe', theme, timeMs: null, nofight: true, mirror: false, zoom: 1, objective: { type: 'reach', label: 'Erkunden' }, intro: '', hint: '',
  texts: { success: '', fail: '' }, legend, labels: [], welt,
  layouts: [{ id: 'innen', name, gate: (y => [rows[y].indexOf('P'), y])(rows.findIndex(r => r.includes('P'))), map: rows, variants: [{ id: 'sommer', name: 'Sommertag', desc: '', enemies: [] }] }] });

export const ZUSATZKARTEN = {
  park: karte('park', 'Probe oben', 'ibiza', [
    '################',
    '#..............#',
    '#.PP...###.....#',
    '#.PP...###.....#',
    '#.......g......#',
    '#..............#',
    '#..............#',
    '################',
  ], { g: tuer('Abgang', 'park-gaenge:3,3') }, { frei: true, massstab: 1.28, name: 'Probe' }),
  'park-gaenge': karte('park-gaenge', 'Probe unten', 'ibizain', [
    '##########',
    '#PP......#',
    '#PP......#',
    '#........#',
    '#......h.#',
    '##########',
  ], { h: tuer('Aufgang', 'park:8,5') }, { massstab: 1.28, name: 'Probe' }),
};
export const ORTE = {
  park: { name: 'Probe oben', map: 'park', rect: [1, 1, 14, 6], kind: 'zone', tags: [], spots: {} },
  'park-gaenge': { name: 'Probe unten', map: 'park-gaenge', rect: [1, 1, 8, 4], kind: 'gang', tags: [], spots: {} },
};
export const FREI = {};
export const WELT = { stand: 'park', haupt: 'park', worte: { ort: 'Probewelt' } };

const basis = {
  id: 'basis',
  erstes: { gib: { generalschluessel: 1 }, band: 'gold' },
  groessen: { satt: { leib: true, name: 'Satt', start: 55, h: -7, morgen: 30 }, laune: { name: 'Laune', start: 60 } },
  dinge: { generalschluessel: { name: 'Generalschlüssel', text: 'Öffnet jede Tür der Probe.', stapel: 1, zeichen: 'karte' } },
};
export const PAKETE = [basis];
setOrte(ORTE);
setKarten(ZUSATZKARTEN);
for (const p of PAKETE) installPaket(p);
export * from '../../../js/ibiza/kern.js';
