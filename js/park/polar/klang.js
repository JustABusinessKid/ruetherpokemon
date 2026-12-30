// Park-Welt, Paket „polar“: Klang je Ort. Die Kulisse nimmt die erste Regel des kleinsten Orts, die gilt, und blendet beim Wechsel (js/audio.js): Eine Liste in Stufen klingt über die
// Weglänge weich. Klimaschleuse: Trommeln und Urwald → Wind → Windstille. Kühlhaustor: Stille und Kälte → Zischen und tiefes Stampfen; das Rauschen rechnet das Paket maschinen für beide
// Seiten des Tors, sonst gäbe es dort zwei Lautstärken.
import { P, stelle, klemm, fund, wirke, brennt } from './grund.js';
import { schritt, inSchleuse } from './kaelte.js';
import { rauschen as grollen } from '../maschinen/klang.js';
import { fahrt } from '../maschinen/takt.js';
import { oeffnet, schluss } from '../simwelt.js';

const H = 'park-polarhalle', TROMMEL = [38, 0, 38, 45, 0, 38, 0, 45, 38, 0, 43, 0, 38, 45, 0, 0];
const r2 = v => Math.round(v * 100) / 100;
export const schleusenklang = n => { // n = 0 (Dschungel) … 8 (Eis)
  const t = klemm(1 - n / 6), wind = [0, 0, 0.17, 0.17, 0.16, 0.15, 0.13, 0.1, 0.06][n]; // nie lauter als der Wald davor
  return { ...(t > 0.02 && { musik: { bpm: 108, noten: TROMMEL, form: 'triangle', laut: r2(0.75 * t), oktave: 0 } }),
    rauschen: n < 2 ? { laut: 0.2, tief: 5600 - 1400 * n, hoch: 1700, welle: 0.3 } : { laut: wind, tief: Math.round(1500 - n * 130), hoch: 220, welle: 0.12 } };
};
// Kühlhaustor: Weg von der Nordlichtgasse (345, 280) nach Südwesten (326, 297)
const A = [345, 279], B = [326, 297], LANG = (B[0] - A[0]) ** 2 + (B[1] - A[1]) ** 2;
export const glut = (x, y) => klemm(((x - A[0]) * (B[0] - A[0]) + (y - A[1]) * (B[1] - A[1])) / LANG);
export const glutStufe = k => { const q = stelle(k); return q ? Math.round(glut(q[0], q[1]) * 6) : 0; };
export const kuehlhausklang = n => ({ ...(n >= 2 && { musik: { bpm: 72, noten: [31, 0, 0, 31, 0, 36, 0, 0], form: 'triangle', laut: [0.16, 0.3, 0.42, 0.34, 0.2][n - 2], oktave: 0 } }) }); // ab der Mitte übernehmen die Hubschläge der echten Maschine
const schleuse = Array.from({ length: 9 }, (_, n) => ({ wenn: k => k.karte === 'park' && schritt(k) === n, ...schleusenklang(n) }));
let jetzt = null; // kulisse() in welt.js prüft erst wenn und liest dann rauschen
const kuehlhaus = [1, 0].flatMap(an => Array.from({ length: an ? 7 : 1 }, (_, n) => { const { musik } = kuehlhausklang(n); return { wenn: k => { jetzt = k; return !an || (glutStufe(k) === n && fahrt(k.l.min, schluss(k.s)) > 0.3); }, ...(an && musik && { musik }), get rauschen() { return grollen(jetzt?.l.min, jetzt?.s); } }; })); // steht die Maschine, stampft nichts
const GLAS = [76, 0, 0, 83, 0, 0, 0, 79, 0, 0, 88, 0, 0, 0, 0, 0]; // Klang der Halle: einzelne Töne wie an ein Glas getippt
export const orte = {
  ...Object.fromEntries(['park.tor-eis', 'park.weg-eisspalte-2', 'park.weg-eisspalte-3'].map(o => [o, { klang: schleuse }])),
  ...Object.fromEntries(['park.tor-kohle', 'park.weg-nordlichtgasse-8'].map(o => [o, { klang: kuehlhaus }])),
  'park.dorfplatz': { klang: [{ wenn: k => brennt(k), rauschen: { laut: 0.3, tief: 2600, hoch: 500, welle: 3.1 } }, { wenn: { wind: 2 }, rauschen: { laut: 0.3, tief: 900, hoch: 200, welle: 0.14 } }, { rauschen: { laut: 0.1, tief: 700, welle: 0.1 } }] },
  [H]: { licht: 0, klang: [{ wenn: k => k.l.min < schluss(k.s), rauschen: { laut: 0.12, tief: 420, welle: 0.07 }, musik: { bpm: 52, noten: GLAS, form: 'sine', laut: 0.3 } }, { rauschen: { laut: 0.07, tief: 320, welle: 0.05 }, musik: { bpm: 40, noten: GLAS, form: 'sine', laut: 0.18 } }] },
  [`${H}.eiswand`]: { klang: [{ wenn: k => k.l.min >= oeffnet(k.s) && k.l.min < schluss(k.s), rauschen: { laut: 0.28, tief: 1700, hoch: 300, welle: 0.4 } }] },
  [`${H}.station-funk`]: { klang: [{ rauschen: { laut: 0.4, tief: 5200, hoch: 1800, welle: 1.7 } }] },
  ...Object.fromEntries(['flug-warte', 'legende-warte', 'eis-warte'].map(o => [`${H}.${o}`, { klang: [{ rauschen: { laut: 0.24, tief: 2300, hoch: 700, welle: 4.3 } }] }])), // Ofenknistern
};

// Einmal ganz hindurch: Wer beide Enden und die Mitte gesehen hat, war drin. Die Bildschicht fragt viermal je Sekunde (js/park/bild/polar.js) → true, wenn eben einer durch ist
const gesehen = { schleuse: new Set(), kohle: new Set() };
export function uebergang(k) {
  let neu = false;
  const kohle = k.karte === 'park' && (k.orte.has('park.tor-kohle') || k.orte.has('park.weg-nordlichtgasse-8'));
  for (const [id, stufe, letzte, e] of [['schleuse', inSchleuse(k) ? schritt(k) : null, 8, 'schleuse'], ['kohle', kohle ? glutStufe(k) : null, 6, 'kuehlhaus']]) {
    const S = gesehen[id];
    if (stufe == null) { S.clear(); continue; }
    S.add(stufe);
    if ((S.has(0) || S.has(1)) && (S.has(letzte) || S.has(letzte - 1)) && [...S].some(n => n > 1 && n < letzte - 1)) { S.clear(); S.add(stufe); neu = true; wirke([{ wirkung: { zaehle: P(id) } }, { wirkung: fund(e) }], k); }
  }
  return neu;
}
