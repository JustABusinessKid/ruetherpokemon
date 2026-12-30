// Park-Welt: was über der Kulisse der Orte (klang-Regeln der Welten) zu hören ist. Das Gemurmel der Gäste, die im Bild sind; was die Jahreszeit dazugibt; der Funk in den Servicegängen.
// Alles sind kurze Töne oder der Dauerklang „stimmen“ (js/audio.js), alles geht mit dem Ton des Spiels aus.
import { rnd, wirke } from '../../ibiza/kern.js';
import { park, schluss, stoerfaelle } from '../simwelt.js';
import { M } from '../besucher/bild.js';
import { UNTEN } from '../gaenge/kart.js';
import { jahr } from './jahr.js';

const VIELE = 45, zahl = n => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), hz = m => 440 * 2 ** ((m - 69) / 12), P = t => ({ f: 0, t }); // so viele Gäste im Bild sind volle Lautstärke · P: Pause
/** Je Jahreszeit: wo (Orte), wann (Minute von, bis; true: Parkschluss) und die Töne; z: Zufall 0..1 */
export const TOENE = {
  fruehling: { orte: ['park.dschungel', 'park.verteilerplatz', 'park.hafen'], von: 330, bis: 1140, ton: z => (z < 0.5 ? [2700, 3300, 2900] : [3400, 3000, 3700, 3100]).map((f, i) => ({ f: f * (0.92 + z * 0.16), f2: f * (i % 2 ? 0.8 : 1.2), type: 'sine', t: 0.07, g: 0.035 })) }, // Vögel
  sommer: { orte: ['park'], von: 1110, bis: true, ton: () => Array.from({ length: 6 }, () => [{ f: 4300, type: 'triangle', t: 0.035, g: 0.02 }, P(0.05)]).flat() }, // Grillen
  halloween: { orte: ['park.maschinen'], von: 1060, bis: true, ton: z => (z < 0.55 ? [{ f: 190 + z * 60, f2: 330, type: 'sine', t: 0.9, g: 0.06 }, { f: 330, f2: 165, type: 'sine', t: 1.3, g: 0.06 }] : [{ f: 70, f2: 130 + z * 40, type: 'sawtooth', t: 0.5, g: 0.03 }, { f: 120, f2: 85, type: 'sawtooth', t: 0.35, g: 0.03 }]) }, // Heulen im Rohr, eine Tür
  winter: { orte: ['park.hafen', 'park.verteilerplatz'], von: 840, bis: true, ton: z => [[79, 76, 72, 76, 79, 84], [84, 83, 81, 79, 76], [72, 76, 79, 76, 81, 79]][Math.floor(z * 3)].map(m => ({ f: hz(m), type: 'triangle', t: 0.22, g: 0.045 })) }, // Glockenspiel vom Markt
};
const KNACK = [{ f: 1700, type: 'square', t: 0.03, g: 0.03 }, { f: 900, type: 'square', t: 0.02, g: 0.02 }];
export const FUNK = ['Küche an Lager: Wir haben zu viele Zwiebeln. Nein, das war kein Auftrag.', 'Lager an alle: Der Zwiebelwagen steht im Weg. Er bleibt da.', 'Streife Polar: Tür zu, Licht aus, Nase kalt.', 'Werkstatt: Wer hat den Zwölfer? Zurücklegen. Keine Fragen.', 'Zentrale: Wer da gerade singt, hat die Taste gedrückt.',
  'Wäscherei: Ein Kostüm ist eingelaufen. Wir suchen einen sehr kleinen Matrosen.', 'Technik: Der Lift klemmt nicht. Er überlegt.', 'Zentrale an Technik: Wie lange überlegt er noch?'];
/** Was gerade über Funk kommt: ein laufender Störfall zuerst, dann reihum das Tor mit seiner Zahl und der Rest der Mannschaft */
export function funkspruch(k, n) {
  const S = stoerfaelle(k)[0], G = park(k)?.lies('gaeste'); if (S && n % 2 === 0) return `Zentrale an alle: ${S.name}, ${S.ort.name}. ${S.wer?.length ? `Dran: ${S.wer[0]}.` : 'Team ist unterwegs.'}`;
  return G && n % 3 === 1 ? (G.imPark > 20 ? `Tor an Zentrale: ${zahl(G.imPark)} im Park.` : 'Tor an Zentrale: Keiner mehr da. Ich höre mich selbst.') : FUNK[(n * 5 + k.l.tag) % FUNK.length];
}
let gemurmelAb = 0, tonAb = 0, funkAb = 0, nr = 0, wo = '', zuletzt = 0;
export const schicht = {
  id: 'jahreszeit-klang',
  takt(c) {
    if (!c.u) return; const t = c.echt, ton = x => { const k = c.kx(); wirke({ ton: x }, k); c.fertig(k); };
    if (t < zuletzt) gemurmelAb = tonAb = funkAb = 0; zuletzt = t; // eine andere Welt, ihre Uhr fängt vorn an
    if (wo !== c.karte) { wo = c.karte; funkAb = t + 7000; tonAb = Math.max(tonAb, t + 3000); }
    if (t >= gemurmelAb) { gemurmelAb = t + 700; const n = Math.min(1, (M.gezeichnet || 0) / VIELE); if (n > 0.04) ton({ stimmen: Math.sqrt(n) }); } // wer nichts nachlegt, hört es ausklingen
    if (c.karte === 'park' && t >= tonAb) { tonAb = t + 6000 + rnd(Math.floor(t / 1000), 7) * 9000; const J = TOENE[jahr(c.s).id], m = c.L.min; if (J && m >= J.von && m < (J.bis === true ? schluss(c.s) : J.bis) && J.orte.some(o => o === 'park' || c.kx().orte.has(o))) ton(J.ton(rnd(Math.floor(t / 1000), 8))); }
    if (c.karte === UNTEN && t >= funkAb) { const k = c.kx(); if (k.gerade?.().some(q => q.blatt || q.akt)) { funkAb = t + 4000; return; } funkAb = t + 45_000 + rnd(nr, 9) * 30_000; ton(KNACK); c.sag(`Funk: „${funkspruch(k, nr++)}“`, 4200); }
  },
};
