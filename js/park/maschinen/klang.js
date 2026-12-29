// Paket „maschinen“, Geräuschkulisse: ein tiefes Grollen, das mit der Nähe zum Schwungrad wächst, und drei Übergänge (Eingang, Hafen, Polar), in denen der Lärm über die ganze
// Weglänge kommt oder geht. js/audio.js blendet zwei Stufen ineinander, darum genügen Stufen von einem Achtel. Hubschläge der Maschine und des Presshammers: Bildschichten.
import { M, wirke } from './hilfe.js';
import { HIER, H, fahrt, schluss, spukt, absMin } from './takt.js';
import { rnd } from '../../ibiza/kern.js';

const klemm = v => Math.max(0, Math.min(1, v)), N = 8;
const rampe = (v, a, b) => klemm((v - a) / (b - a));
const ORTE = { // je Übergang: 0 = drüben, 1 = mitten in der Fabrikstadt
  tor: () => rampe(HIER.y ?? 385, 398, 366), hafen: () => rampe(HIER.y ?? 240, 218, 266), polar: () => rampe(HIER.x ?? 335, 349, 322) };
export const naehe = () => (HIER.x == null ? 0.5 : klemm(1 - Math.hypot(HIER.x - 255, HIER.y - 309) / 95)); // 1 am Schwungrad, 0 am Rand des Reichs
const stufe = f => Math.round(f() * N), laeuft = k => fahrt(k.l.min, schluss(k.s)) > 0.3;
const r2 = v => Math.round(v * 100) / 100;
// Stufe n von N: laut und offen nah an der Maschine; was darunter bleibt, ist das Geräusch von drüben
const kette = (f, drueben, von = 0) => Array.from({ length: N + 1 }, (_, n) => ({ wenn: k => laeuft(k) && stufe(f) === n, rauschen: { laut: r2(drueben.laut * (1 - n / N) + (0.16 + 0.34 * n / N) * (n / N || von)), tief: Math.round(drueben.tief + (620 + 60 * n - drueben.tief) * n / N), hoch: Math.round(drueben.hoch + (45 - drueben.hoch) * n / N), welle: r2(drueben.welle + (0.6 - drueben.welle) * n / N) } }));
const SPUK = { wenn: k => spukt(k.l, k.s), rauschen: { laut: 0.32, tief: 380, hoch: 40, welle: 0.07 }, musik: { bpm: 44, noten: [33, 0, 0, 34, 0, 0, 33, 0, 40, 0, 39, 0, 0, 0], form: 'triangle', laut: 0.5 } };
const NACHTS = { rauschen: { laut: 0.1, tief: 420, hoch: 60, welle: 0.06 } }; // die Maschine steht: Wind in den Rohren
const STADT = { laut: 0.18, tief: 700, hoch: 90, welle: 0.3 };

export default {
  orte: {
    'park.maschinen': { klang: [SPUK, ...kette(naehe, STADT, 0.6), NACHTS] },
    'park.weg-schmugglertor': { klang: [SPUK, ...kette(ORTE.hafen, { laut: 0.42, tief: 760, hoch: 120, welle: 0.18 }), { rauschen: { laut: 0.3, tief: 700, hoch: 110, welle: 0.16 } }] }, // zum Hafen hin wird es Wasser
    'park.weg-nordlichtgasse-8': { klang: [SPUK, ...kette(ORTE.polar, { laut: 0.2, tief: 2600, hoch: 900, welle: 0.09 }), { rauschen: { laut: 0.18, tief: 2400, hoch: 800, welle: 0.08 } }] }, // zur Kälte hin dünner Wind
    'park.weg-dampfgasse-1': { klang: [SPUK, ...kette(ORTE.tor, { laut: 0.24, tief: 1500, hoch: 220, welle: 0.25 }), NACHTS] }, // vom Vorplatz herein: erst Stimmen, dann die Stadt
    'park-giesshalle': { klang: [{ wenn: laeuft, rauschen: { laut: 0.6, tief: 520, hoch: 35, welle: 0.4 } }, { rauschen: { laut: 0.18, tief: 300, hoch: 35, welle: 0.1 } }] },
    'park-turbinenhalle': { klang: [{ wenn: laeuft, rauschen: { laut: 0.45, tief: 900, hoch: 180, welle: 2.2 }, musik: { bpm: 60, noten: [[38, 45]], form: 'sine', laut: 0.35 } }, { rauschen: { laut: 0.12, tief: 400, hoch: 60, welle: 0.1 } }] },
  },
  sprueche: [
    { wenn: { ort: 'park.kesselplatz', zeit: ['09:00', '20:00'] }, wer: 'christian', sagt: 'Zwölf Meter Rad. Das ist mein Portfolio, nur dass es sich dreht.' },
    { wenn: { ort: 'park.kesselplatz', wetter: 'regen' }, wer: 'viktor', sagt: 'Erst Wasser von oben, dann als Dampf von vorn. Ich gehe.' },
    { wenn: { ort: 'park.mini-fabrik' }, wer: 'hildegard', sagt: 'Die Kinder brauchen was Warmes in den Bauch. Alle.' },
    { wenn: { ort: 'park.weg-ventilgasse' }, wer: 'daniel', sagt: 'Fünf Ventile. Mein Rücken hat nur eins, und das klemmt.' },
    { wenn: { ort: 'park.info-ma' }, wer: 'ramona', sagt: 'So ordentlich parkt bei uns keiner.' },
    { wenn: { ereignis: M('nachtschicht') }, wer: 'viktor', sagt: 'Der mit dem Rohr hat Wasser dabei. Das ist nicht lustig.' },
    { wenn: { ereignis: M('nachtschicht') }, wer: 'hildegard', sagt: 'So blass, der Junge. Hat der gegessen?' },
  ],
  minute(k) { // Möwen am Schmugglertor: je näher am Wasser, desto öfter und lauter
    if (!k.orte.has('park.weg-schmugglertor') || k.l.min < 420 || k.l.min > 1140) return;
    const see = 1 - ORTE.hafen(), t = Math.floor(absMin(k.l)); if (rnd(t, 91, H) > 0.15 + 0.5 * see) return;
    const f = 1500 + 500 * rnd(t, 92, H), g = r2(0.02 + 0.05 * see); wirke({ ton: [0, 1, 2].slice(0, 1 + Math.floor(rnd(t, 93, H) * 3)).map(i => ({ f: f * (1 - 0.06 * i), f2: f * 0.62, type: 'sawtooth', t: 0.22, g })) }, k);
  },
};
export { ORTE as UEBERGANG, kette, stufe };
