// Paket „maschinen“, Geräuschkulisse: ein tiefes Grollen, das mit der Nähe zum Schwungrad wächst, und drei Übergänge (Eingang, Hafen, Polar), in denen der Lärm über die ganze
// Weglänge geht und leiser etwas anderes kommt. Alle vier Orte fragen dieselbe Funktion, die nur nach dem Feld und der Uhr rechnet: Darum springt an keiner Ortsgrenze etwas.
// js/audio.js blendet zwei Stufen ineinander, darum genügen Achtel. Hubschläge der Maschine und des Presshammers: Bildschichten.
import { M, wirke } from './hilfe.js';
import { HIER, H, fahrt, schluss, spukt, absMin } from './takt.js';
import { rnd } from '../../ibiza/kern.js';
import { imBetrieb } from '../oeffnung.js';

const klemm = v => Math.max(0, Math.min(1, v)), achtel = v => Math.round(v * 8) / 8, r2 = v => Math.round(v * 100) / 100;
const rampe = (v, a, b) => klemm((v - a) / (b - a));
const laeuft = k => fahrt(k.l.min, schluss(k.s)) > 0.3;
export const naehe = () => (HIER.x == null ? 0.5 : klemm(1 - Math.hypot(HIER.x - 255, HIER.y - 309) / 95)); // 1 am Schwungrad, 0 am Rand des Reichs
// Je Übergang: wie weit man schon drüben ist (0 mitten in der Fabrikstadt, 1 am Ende des Wegs) und wie es da klingt. Die zweite Rampe hält ihn aus den Nachbargassen heraus
export const UEBERGANG = {
  tor: { teil: () => rampe(HIER.y, 366, 398) * rampe(Math.abs(HIER.x - 280), 30, 12), klang: { laut: 0.12, tief: 1500, hoch: 220, welle: 0.25 } }, // zum Vorplatz hin Stimmen
  hafen: { teil: () => rampe(HIER.y, 278, 220) * rampe(HIER.x, 215, 185), klang: { laut: 0.14, tief: 640, hoch: 110, welle: 0.16 } }, // zum Hafen hin langsames Wasser
  polar: { teil: () => rampe(HIER.x, 322, 349) * rampe(HIER.y, 320, 305), klang: { laut: 0.12, tief: 2600, hoch: 900, welle: 0.09 } } }; // zur Kälte hin dünner Wind
const teil = id => (HIER.x == null ? 0 : UEBERGANG[id].teil());
export const misch = (a, b, q) => Object.fromEntries(Object.keys(a).map(n => [n, a[n] + (b[n] - a[n]) * q]));
const STILL = { laut: 0.1, tief: 420, hoch: 60, welle: 0.06 }; // die Maschine steht: Wind in den Rohren
const FERN = { laut: 0.18, tief: 700, hoch: 90, welle: 0.3 }, NAH = { laut: 0.5, tief: 1100, hoch: 45, welle: 0.6 };
export function rauschen(min = 720, s) {
  let r = misch(STILL, misch(FERN, NAH, achtel(naehe())), achtel(fahrt(min, schluss(s))));
  for (const id in UEBERGANG) r = misch(r, UEBERGANG[id].klang, achtel(teil(id)));
  return { laut: r2(r.laut), tief: Math.round(r.tief), hoch: Math.round(r.hoch), welle: r2(r.welle) };
}
const SPUK = { wenn: k => spukt(k.l, k.s), rauschen: { laut: 0.32, tief: 380, hoch: 40, welle: 0.07 }, musik: { bpm: 44, noten: [33, 0, 0, 34, 0, 0, 33, 0, 40, 0, 39, 0, 0, 0], form: 'triangle', laut: 0.5 } };
let jetzt = null; // kulisse() in welt.js prüft erst wenn und liest dann rauschen
const REICH = { klang: [SPUK, { wenn: k => { jetzt = k; return true; }, get rauschen() { return rauschen(jetzt?.l.min, jetzt?.s); } }] };

export default {
  orte: {
    'park.maschinen': REICH, 'park.weg-schmugglertor': REICH, 'park.weg-dampfgasse-1': REICH, // im Kühlhaustor legt das Paket polar sein Stampfen über dieselbe Kulisse, im Hafen mischt das Paket hafenstadt das Wasser hinein
    'park-giesshalle': { klang: [{ wenn: laeuft, rauschen: { laut: 0.6, tief: 520, hoch: 35, welle: 0.4 } }, { rauschen: { laut: 0.18, tief: 300, hoch: 35, welle: 0.1 } }] },
    'park-turbinenhalle': { klang: [{ wenn: laeuft, rauschen: { laut: 0.45, tief: 900, hoch: 180, welle: 2.2 }, musik: { bpm: 60, noten: [[38, 45]], form: 'sine', laut: 0.35 } }, { rauschen: { laut: 0.12, tief: 400, hoch: 60, welle: 0.1 } }] },
  },
  sprueche: [
    { wenn: [{ ort: 'park.kesselplatz' }, imBetrieb()], wer: 'christian', sagt: 'Zwölf Meter Rad. Das ist mein Portfolio, nur dass es sich dreht.' },
    { wenn: { ort: 'park.kesselplatz', wetter: 'regen' }, wer: 'viktor', sagt: 'Erst Wasser von oben, dann als Dampf von vorn. Ich gehe.' },
    { wenn: { ort: 'park.mini-fabrik' }, wer: 'hildegard', sagt: 'Die Kinder brauchen was Warmes in den Bauch. Alle.' },
    { wenn: { ort: 'park.weg-ventilgasse' }, wer: 'daniel', sagt: 'Fünf Ventile. Mein Rücken hat nur eins, und das klemmt.' },
    { wenn: { ort: 'park.info-ma' }, wer: 'ramona', sagt: 'So ordentlich parkt bei uns keiner.' },
    { wenn: { ereignis: M('nachtschicht') }, wer: 'viktor', sagt: 'Der mit dem Rohr hat Wasser dabei. Das ist nicht lustig.' },
    { wenn: { ereignis: M('nachtschicht') }, wer: 'hildegard', sagt: 'So blass, der Junge. Hat der gegessen?' },
  ],
  minute(k) { // Möwen am Schmugglertor: je näher am Wasser, desto öfter und lauter
    if (!k.orte.has('park.weg-schmugglertor') || k.l.min < 420 || k.l.min > 1140) return;
    const see = teil('hafen'), t = Math.floor(absMin(k.l)); if (rnd(t, 91, H) > 0.15 + 0.5 * see) return;
    const f = 1500 + 500 * rnd(t, 92, H), g = r2(0.02 + 0.05 * see); wirke({ ton: [0, 1, 2].slice(0, 1 + Math.floor(rnd(t, 93, H) * 3)).map(i => ({ f: f * (1 - 0.06 * i), f2: f * 0.62, type: 'sawtooth', t: 0.22, g })) }, k);
  },
};
