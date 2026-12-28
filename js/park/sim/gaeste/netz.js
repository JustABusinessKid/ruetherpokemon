// Park-Simulation, Modul gaeste: das Wegenetz als Graph. Abschnitte und Kanten kommen aus netz.gen.js (tools/park/sim_gaeste.mjs).
import { NETZ } from './netz.gen.js';

export { NETZ };
export const A = NETZ.abschnitte, K = NETZ.kanten, F = NETZ.feld, NA = A.length, NK = K.length;
export const WELTEN = NETZ.welten;                                   // eingang, maschinen, hafen, dschungel, polar
export const WELT = A.map(a => WELTEN.indexOf(a.welt));
export const VORP = A.findIndex(a => a.art === 'vorplatz');
export const NACH = A.map(() => []);                                 // je Abschnitt: [Nachbar, Kante]
K.forEach((k, i) => { NACH[k[0]].push([k[1], i]); NACH[k[1]].push([k[0], i]); });
const meter = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) * F;
export const KM = K.map(k => [meter(A[k[0]].m, [k[3], k[4]]), meter(A[k[1]].m, [k[3], k[4]])]);   // Grenze bis Mitte des Abschnitts, je Seite
export const bisMitte = (kante, ab) => KM[kante][K[kante][0] === ab ? 0 : 1];
export const quer = (k1, k2) => Math.max(2, meter([K[k1][3], K[k1][4]], [K[k2][3], K[k2][4]]));   // von Grenze zu Grenze durch einen Abschnitt

// Gehtempo nach Weidmann: 1,34 m/s frei, Stillstand bei 5,4 Personen pro m². Im Stau schiebt die Menge mit 0,25 m/s nach (Annahme G6).
export const V0 = 1.34, DICHT = 5.4, VSTAU = 0.25, FLUSS = 1.22;     // FLUSS: Personen je Meter Breite und Sekunde an einer Engstelle
export const tempo = d => d < 0.05 ? V0 : Math.max(VSTAU, V0 * (1 - Math.exp(-1.913 * (1 / d - 1 / DICHT))));
export const VT = Array.from({ length: 81 }, (_, i) => tempo(i / 10));   // Tempo je Zehntel Dichte
export const IFL = A.map(a => 10 / a.fl);                            // Personen -> Index in VT
export const KAP = A.map(a => a.fl * DICHT);                         // mehr Personen fasst ein Abschnitt nicht
export const AMPEL = [2, 4];                                         // ab 2 Personen pro m² gelb, ab 4 rot (Auftrag Kapitel 16)

// Wegtabelle zu einer Zielmenge: nh nächster Abschnitt, kn Kante dorthin, d Meter bis zum Ziel, z = 1 am Ziel.
// gewicht(kante, von, nach) liefert einen Faktor auf die Länge der Kante oder Infinity (gesperrt).
export function tabelle(ziele, gewicht, start) {
  const d = new Float64Array(NA).fill(Infinity), nh = new Int16Array(NA).fill(-1), kn = new Int16Array(NA).fill(-1), z = new Uint8Array(NA), fertig = new Uint8Array(NA);
  ziele.forEach((a, i) => { d[a] = start ? start[i] : 0; z[a] = 1; });
  for (;;) {
    let b = -1; for (let i = 0; i < NA; i++) if (!fertig[i] && d[i] < Infinity && (b < 0 || d[i] < d[b])) b = i;
    if (b < 0) break; fertig[b] = 1;
    for (const [n, k] of NACH[b]) {
      if (fertig[n] || z[n]) continue;
      const w = gewicht ? gewicht(k, n, b) : 1; if (!(w < Infinity)) continue;
      const nd = d[b] + (KM[k][0] + KM[k][1]) * w; if (nd < d[n]) { d[n] = nd; nh[n] = b; kn[n] = k; }
    }
  }
  return { d, nh, kn, z };
}
export const BASIS = A.map((_, a) => tabelle([a]));                  // Wegtabelle zu jedem Abschnitt, solange nichts gesperrt ist
export const DIST = BASIS.map(t => t.d);                             // Fußweg in Metern zwischen allen Abschnitten, ohne Sperren

// Welche Abschnitte erreichen einen Ausgang? torOffen(kante) sagt, ob eine Kante an einem Sektortor begehbar ist.
export function erreichtAusgang(torOffen) {
  const ok = new Uint8Array(NA), st = NETZ.ausgaenge.map(a => a.ab); for (const a of st) ok[a] = 1;
  while (st.length) { const a = st.pop(); for (const [n, k] of NACH[a]) if (!ok[n] && (K[k][5] < 0 || torOffen(k))) { ok[n] = 1; st.push(n); } }
  return ok;
}

// Laufwege für die Ansicht: Streckenzug durch einen Abschnitt in Feldern, von und nach als Kante oder -1 (Mitte, in einer Notgasse der Ausgang)
const PFAD = new Map(NETZ.pfade.map(([ab, von, nach, ...p]) => [`${ab},${von},${nach}`, Array.from({ length: p.length / 2 }, (_, i) => [p[2 * i] + .5, p[2 * i + 1] + .5])]));
export function pfad(ab, von, nach) {
  const p = PFAD.get(`${ab},${von},${nach}`), r = PFAD.get(`${ab},${nach},${von}`); if (p) return p; if (r) return [...r].reverse();
  const m = PFAD.get(`${ab},${von >= 0 ? von : NACH[ab][0][1]},-1`); return [von >= 0 ? m[0] : m[m.length - 1]];      // gleiche Stelle: kehrt um oder steht in der Mitte
}
