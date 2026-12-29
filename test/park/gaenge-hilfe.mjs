// Helfer der Tests zu den Paketen gaenge und betriebshof: Welt unten im Gang, echte Sekunden, Simulation ganz weg oder mit Störung
import { testWelt } from './hilfe.mjs';
import { R, zuruecksetzen, KARTS } from '../../js/park/gaenge/kart.js';
import { setSimulation, park } from '../../js/park/simwelt.js';

export { R, KARTS, park };
export function gang(zeit = '10:00', x = 373, y = 368, n = 3, karte = 'park-gaenge', o = {}) {
  zuruecksetzen(); const T = testWelt({ wetter: 'schoen', ...o }); T.welt.stelle({ zeit }); T.v = T.view(karte, x, y, n);
  T.sek = (s, ms = 50) => { for (let r = Math.round(s * 1000); r > 0; r -= ms) { T.e.t += ms; T.welt.takt(ms); } };
  T.k = () => T.welt.kontext(); T.s = () => T.welt.stand; T.fach = () => (T.s().pakete.gaenge);
  T.wahl = text => { const b = T.welt.blatt, i = b?.wahl?.findIndex(w => (w.text || w).startsWith(text)); if (!(i >= 0)) throw new Error(`Wahl „${text}“ fehlt: ${JSON.stringify(b?.wahl?.map(w => w.text))} ${b?.sagt || b?.text}`); T.welt.waehle(i); return T.welt.blatt; };
  T.sek(0.1); return T;
}
export const ohneSim = fn => { setSimulation(null); try { return fn(); } finally { setSimulation(); } };
export const textVon = b => (b ? JSON.stringify([b.sagt, b.text, b.titel]) : '');
