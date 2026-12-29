// Paket „maschinen“: gemeinsame Bausteine der Teile (Kesselplatz, Mini-Fabrik, Kohlen-Lore, Gießhalle, Kinderwagen, Funde, Nachtschicht)
import { wirke, satsJeEuro } from '../../ibiza/kern.js';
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

// ---------- Die Rechnung der Kohlen-Lore: Alles Süße wird angeschrieben und auf einmal bezahlt (Merker in Cent) ----------
const KONTO = M('rechnung');
export const offenCent = s => +s.flags[KONTO] || 0;
export const euro = c => `${(c / 100).toFixed(2).replace('.', ',')} Euro`;
export const zahl = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.');
export const anschreiben = preis => ({ flag: { [KONTO]: `+${Math.round(preis * 100)}` }, zaehle: M('lore-verkauf') });
export const zahlbar = k => Math.round(offenCent(k.s) / 100 * satsJeEuro(k));
export function bezahle(k, wo = 'an der Kohlen-Lore') { // alles auf einmal; reicht es nicht, bleibt der Zettel hängen
  const c = offenCent(k.s), sats = zahlbar(k); if (!c || (k.env?.sats?.get?.() ?? 0) < sats) return false;
  wirke({ sats: -sats, flagWeg: KONTO, tagebuch: `Rechnung ${wo} bezahlt: ${euro(c)}.` }, k); return true;
}
