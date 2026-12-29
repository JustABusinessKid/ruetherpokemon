// Paket „maschinen“: gemeinsame Bausteine der Teile (Kesselplatz, Mini-Fabrik, Kohlen-Lore, Gießhalle, Kinderwagen, Funde, Nachtschicht)
import { wirke } from '../../ibiza/kern.js';
import { M, absMin, uhr } from './takt.js';

export const B = n => `park/maschinen/${n}`; // art/park/maschinen/<n>.png
export const FUNDE = M('entdeckungen'), FOTOS = M('fotos');
export const finde = id => ({ sammle: { [FUNDE]: M(`e-${id}`) } });
export const hatFund = (k, id) => k.s.alben[FUNDE]?.[M(`e-${id}`)] != null;
export const und = (...l) => { const x = l.flat().filter(Boolean); return x.length > 1 ? x : x[0]; };
export const parkname = k => (k.s.flags['eigentuemer-umbenannt'] ? 'Rütherland' : 'Imaginelane');
export const hin = (ort, text = 'Spur dorthin legen') => ({ text, wirkung: { kennt: [ort], flag: { 'ziel-ort': ort }, sagt: 'Den goldenen Spuren nach.' } });
// „Warten, bis …“: um = Minute des Tages (Funktion), höchstens max Minuten; die Uhr läuft im Zeitraffer bis dahin
export const warten = (um, text, max = 30) => ({ text: k => `${text(k)} (${uhr(um(k))})`, wenn: k => { const u = um(k); return u != null && u > k.l.min && u - k.l.min <= max; }, wirkung: k => wirke({ dauert: Math.max(1, Math.ceil(um(k) - k.l.min)) }, k) });
export const istNacht = k => k.l.min >= 1050 || k.l.min < 400; // Februar: ab halb sechs ist es dunkel
export { M, absMin, uhr, wirke };

