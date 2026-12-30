// Park-Welt, Paket „hafenstadt“: wie der Hafen klingt. Wellen am Becken, Musik zu jedem Akt der Abendshow, Weihnachtsmarkt, und ab und zu ruft eine Möwe. Alles erzeugt (js/audio.js), keine Dateien.
import { rnd, wirke } from '../../ibiza/kern.js';
import { H, WMARKT } from './hilfe.js';
import { HIER } from '../maschinen/takt.js';
import { rauschen as grollen, misch } from '../maschinen/klang.js';

const akt = (id, musik, rauschen) => ({ vor: true, wenn: { ereignis: H(`akt-${id}`) }, musik, ...(rauschen && { rauschen }) }), WASSER = { laut: 0.6, tief: 2600, hoch: 300, welle: 0.5 };
const AKTE = [
  akt('stille', { bpm: 60, form: 'sine', laut: 0.35, noten: [57, 0, 0, 64, 0, 0, 62, 0] }, { laut: 0.2, tief: 500, welle: 0.1 }),
  akt('sturm', { bpm: 168, form: 'sawtooth', laut: 0.3, oktave: -1, noten: [57, 57, 60, 57, 63, 62, 60, 57, 55, 55, 58, 55, 61, 60, 58, 55] }, { laut: 1, tief: 900, welle: 0.35 }),
  akt('fontaenen', { bpm: 150, form: 'triangle', laut: 0.45, noten: [[53, 69], 72, 77, [58, 74], 77, 82, [48, 76], 79, 84, [53, 77], 81, 84] }, WASSER),
  akt('fassaden', { bpm: 116, form: 'square', laut: 0.28, noten: [62, 65, 69, 0, 67, 65, 64, 62, 60, 64, 67, 0, 65, 64, 62, 0] }, { ...WASSER, laut: 0.3 }),
  akt('schiff', { bpm: 72, form: 'sine', laut: 0.5, noten: [[45, 57], 0, [52, 64], 0, [50, 65], 0, [48, 64], 67] }, { laut: 0.5, tief: 420, welle: 0.12 }),
  akt('finale', { bpm: 176, form: 'square', laut: 0.36, noten: [[53, 65], 69, 72, 77, [58, 74], 77, 82, 77, [60, 76], 79, 84, 79, [53, 77], 81, 84, 89] }, { ...WASSER, laut: 0.9 }),
];
// Bis Drei gezählt: „O Tannenbaum“, eine alte Volksweise
const BAUMLIED = { vor: true, wenn: { ereignis: WMARKT }, musik: { bpm: 132, form: 'triangle', laut: 0.3, noten: [60, 65, 65, 65, 67, 69, 0, 69, 69, 67, 69, 70, 0, 64, 0, 67, 0, 65, 0, 0] }, rauschen: { laut: 0.35, tief: 1300, hoch: 260, welle: 0.2 } };
// Das Wasser: am Becken laut, in den Gassen dahinter ein fernes Schwappen, und nach Süden, zum Schmugglertor hin, geht es Stück für Stück in das Grollen der Maschine über
const klemm = v => Math.max(0, Math.min(1, v)), achtel = v => Math.round(v * 8) / 8, BECKEN = [163, 184, 199, 209], FERN = { laut: 0.24, tief: 620, hoch: 40, welle: 0.1 }, NAH = { laut: 0.5, tief: 760, hoch: 40, welle: 0.13 };
let jetzt = null; // kulisse() in welt.js prüft erst wenn und liest dann rauschen
export function wellen(min, s) {
  const { x, y } = HIER; if (x == null) return NAH;
  const weg = Math.hypot(Math.max(BECKEN[0] - x, 0, x - BECKEN[2]), Math.max(BECKEN[1] - y, 0, y - BECKEN[3])), r = misch(grollen(min, s), misch(FERN, NAH, achtel(klemm(1 - weg / 16))), achtel(klemm((226 - y) / 18)));
  return { laut: Math.round(r.laut * 100) / 100, tief: Math.round(r.tief), hoch: Math.round(r.hoch), welle: Math.round(r.welle * 100) / 100 };
}
const WELLEN = { wenn: k => { jetzt = k; return true; }, get rauschen() { return wellen(jetzt?.l.min, jetzt?.s); } };
export const orte = {
  'park.hafenbecken': { klang: [...AKTE, WELLEN] }, 'park.leuchtturm': { klang: [...AKTE, { rauschen: { laut: 0.6, tief: 1000, welle: 0.17 } }] },
  'park.hansaplatz': { klang: [BAUMLIED, { rauschen: { laut: 0.22, tief: 1500, hoch: 280, welle: 0.15 } }] },
  'park.hafen': { klang: [...AKTE, WELLEN] },
};
/** Jede Urlaubsminute (fünf echte Sekunden) vielleicht ein Möwenruf, nur am Tag und nur, wer im Hafen steht */
export function minute(k) {
  if (!k.orte?.has?.('park.hafen') && !k.orte?.includes?.('park.hafen')) return;
  const z = rnd(k.l.tag, k.l.min, 77); if (k.l.min < 390 || k.l.min > 1230 || z > 0.35) return;
  const f = 1150 + 500 * rnd(k.l.min, 3, 78); wirke({ ton: Array.from({ length: 2 + (z > 0.18 ? 1 : 0) }, () => ({ f, f2: f * 0.62, type: 'sawtooth', t: 0.22, g: 0.012 })) }, k);
}
