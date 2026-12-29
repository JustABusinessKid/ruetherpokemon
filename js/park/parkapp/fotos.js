// Park-Welt, Paket „parkapp“: Onride-Fotos. Gemerkt und gemalt werden sie vom Paket bahnen (bahnen/foto.js): In der App liegen dieselben Bilder wie im Mitfahr-Pass und am Fotodruck.
import { bildVon, dasselbe } from '../bahnen/foto.js';
import { hashStr } from '../../ibiza/kern.js';
import { BAHNEN, st } from './daten.js';

/** Alle Bilder, das neueste zuerst: [{ x: Bahn, name, bild }] */
export const alle = k => BAHNEN.map(b => ({ x: b.id, name: b.name, bild: bildVon(k, b.id) })).filter(f => f.bild).sort((a, b) => b.bild.tag - a.bild.tag || b.bild.min - a.bild.min);
export const geteilt = (k, f) => st(k).chat.some(c => c.wer === 'ich' && c.foto?.x === f.x && dasselbe(c.foto.bild, f.bild));
const SPRUCH = [
  w => `${w.length > 1 ? 'Alle' : 'Einer'} mutig, ${w.length > 1 ? 'keiner' : 'er'} gibt es zu.`, () => 'Kurz vor dem Schrei.', () => 'Kurz nach dem Schrei.', () => 'Die Brille ist noch da. Glückwunsch.', () => 'Genau hier hat jemand „war doch gar nichts“ gesagt.', () => 'Das Passfoto fürs nächste Mal.',
];
export const spruch = f => { const n = hashStr(`${f.x}${f.bild.min}${f.bild.wahl}`) >>> 0; return f.bild.wer.includes('viktor') && n % 2 ? 'Viktor hat sich umgedreht. Er wollte sehen, ob das Wasser nachkommt.' : SPRUCH[n % SPRUCH.length](f.bild.wer); };
