// Park-Welt, Paket „hafenstadt“: wie der Hafen klingt. Wellen am Becken, Musik zu jedem Akt der Abendshow, Weihnachtsmarkt, und ab und zu ruft eine Möwe. Alles erzeugt (js/audio.js), keine Dateien.
import { rnd, wirke } from '../../ibiza/kern.js';
import { H, WMARKT, duft } from './hilfe.js';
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
const TOR = 'park.weg-schmugglertor', riecht = art => ({ wenn: k => k.orte.has(TOR) && duft(k.s, k.l) === art });
export const sprueche = [ // was die Familie sagt, wenn ihr am Schmugglertor die Salzluft in die Nase steigt
  { ...riecht(0), wer: 'hildegard', sagt: 'Salzluft. Alle tief einatmen. Durch die Nase, Viktor.' }, { ...riecht(0), wer: 'christian', sagt: 'Hier riecht es nach Meer. Ein Meer hab ich gar nicht gekauft.' }, { ...riecht(0), wer: 'micha', sagt: 'Das ist kein Meer. Das ist ein Fass mit Zeitschaltuhr. Respekt.' },
  { ...riecht(1), wer: 'viktor', sagt: 'Fisch. Endlich. Wo?' }, { ...riecht(1), wer: 'ramona', sagt: 'Wer hat denn da dran gedreht?' }, { ...riecht(2), wer: 'christian', sagt: 'Sturm aus dem Fass. Was kostet der im Monat?' }, { ...riecht(2), wer: 'daniel', sagt: 'Endlich mal Wetter, das man abstellen kann.' },
];
/** Jede Urlaubsminute (fünf echte Sekunden) vielleicht ein Möwenruf, nur am Tag und nur, wer im Hafen steht. Am Becken knarrt dazu, auch nachts, das Holz der Stege und Boote */
export function minute(k) {
  if (!k.orte?.has?.('park.hafen') && !k.orte?.includes?.('park.hafen')) return;
  const z = rnd(k.l.tag, k.l.min, 77), { x, y } = HIER;
  if (z > 0.6 && x > BECKEN[0] - 10 && x < BECKEN[2] + 10 && y > BECKEN[1] - 10 && y < BECKEN[3] + 14) { const f = 74 + 40 * rnd(k.l.min, 5, 79); wirke({ ton: [{ f, f2: f * 1.35, type: 'sawtooth', t: 0.34, g: 0.02 }, { f: f * 1.3, f2: f * 0.8, type: 'sawtooth', t: 0.46, g: 0.016 }] }, k); }
  if (k.l.min < 390 || k.l.min > 1230 || z > 0.35) return;
  const f = 1150 + 500 * rnd(k.l.min, 3, 78); wirke({ ton: Array.from({ length: 2 + (z > 0.18 ? 1 : 0) }, () => ({ f, f2: f * 0.62, type: 'sawtooth', t: 0.22, g: 0.012 })) }, k);
}
