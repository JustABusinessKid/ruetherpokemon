// Park-Welt, Paket „phase2“: Wie viel Platz „Die Naturgewalt“ braucht und wie viel da ist. Nichts geschätzt, was man messen kann: Jedes Stück bekommt die
// Grundfläche dessen, was es im Park schon gibt; die Achterbahn den Umriss vom Sturz der Maschine, auf ihre Höhe vergrößert (Fläche wächst mit dem Quadrat).
import { PARK } from '../daten.gen.js';

export const F = 1.28; // Meter je Feld
export const zahl = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
const inhalt = l => Math.abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
export function huelle(linie) { // kleinste Fläche ohne Dellen um eine Strecke
  const p = linie.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), dreh = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const halb = l => { const r = []; for (const q of l) { while (r.length > 1 && dreh(r.at(-2), r.at(-1), q) <= 0) r.pop(); r.push(q); } r.pop(); return r; };
  return [...halb(p), ...halb([...p].reverse())];
}
const bahn = id => PARK.bahnen.find(b => b.id === id), STURZ = bahn('bahn-dive'), ort = id => PARK.orte[id].flaeche;
export const DA = PARK.phase2.flaeche, UMRISS = PARK.phase2.umriss.map(p => [p[0] / F, p[1] / F]), HOCH = 75, KURZ = 60, WEGE = 0.15;
export const achterbahn = h => huelle(STURZ.linie).map(p => [p[0] * h / STURZ.hoehe / F, p[1] * h / STURZ.hoehe / F]); // Grundriss in Feldern
// [Kennung, Name, m², Vorbild, kann in den Berg]
export const TEILE = [
  { id: 'bahn', name: 'Hypercoaster', m2: h => inhalt(achterbahn(h)) * F * F, vor: h => `Umriss vom Sturz der Maschine, von ${STURZ.hoehe} auf ${h} Meter vergrößert` },
  { id: 'fels', name: 'Felsenbahn', m2: () => inhalt(huelle(bahn('bahn-familie').linie)), vor: () => 'wie die Familienachterbahn' },
  { id: 'schlot', name: 'Launch Tower', m2: () => 900, vor: () => 'dreißig mal dreißig Meter, angenommen' },
  { id: 'boote', name: 'Höhlenfahrt', m2: () => ort('schmugglergrotte'), vor: () => 'wie die Schmugglergrotte', berg: true },
  { id: 'hotel', name: 'Hotel mit 80 Zimmern', m2: () => ort('polarhotel'), vor: () => 'wie das Polarhotel, das hat auch 80', berg: true },
  { id: 'essen', name: 'Drei Restaurants', m2: () => ort('kesselhaus') + ort('dschungelcamp') + ort('forschungsstation'), vor: () => 'wie Kesselhaus, Dschungelcamp und Forschungsstation', berg: true },
];
export const planVon = P => ({ hoehe: P?.hoehe === KURZ ? KURZ : HOCH, berg: TEILE.filter(t => t.berg && P?.berg?.includes?.(t.id)).map(t => t.id), geschenkt: Math.max(0, Math.min(99, Math.floor(P?.geschenkt) || 0)) });
let zuletzt = null; // gefragt wird in jedem Bild, geändert dreimal im Spiel
export function rechne(P) {
  const p = planVon(P), key = JSON.stringify(p); if (zuletzt?.key !== key) zuletzt = { key, R: rechneNeu(p) }; return zuletzt.R;
}
function rechneNeu(p) {
  const teile = TEILE.map(t => ({ id: t.id, name: t.name, vor: t.vor(p.hoehe), innen: p.berg.includes(t.id), m2: Math.round(t.m2(p.hoehe)) })), netto = teile.reduce((s, t) => s + (t.innen ? 0 : t.m2), 0), wege = Math.round(netto * WEGE), braucht = netto + wege, da = DA + p.geschenkt;
  return { ...p, teile, wege, braucht, da, fehlt: braucht - da };
}
export const kurz = R => (R.fehlt > 0 ? `Es fehlen ${zahl(R.fehlt)} Quadratmeter.` : `Es passt, ${zahl(-R.fehlt)} Quadratmeter bleiben übrig.`);
