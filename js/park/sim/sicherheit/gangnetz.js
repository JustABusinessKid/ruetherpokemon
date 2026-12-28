// Park-Simulation, Modul sicherheit: das Gangnetz als Graph und die Fahrzeit eines Karts darauf.
// Quelle der Regeln: Auftrag Kapitel 9 (Karts 45 km/h, Hubzeit 8 Sekunden), Detailbuch G4 (45 km/h auf Geraden, Schritttempo an Zugängen).
import { zurLinie } from './geo.js';

/** Fahrregeln. Die ersten beiden Zahlen stehen im Auftrag, der Rest ist Annahme (docs/park/sim-sicherheit.md). */
export const FAHRT = {
  kartKmh: 45,        // Auftrag 9, Detailbuch G4
  hubSek: 8,          // Auftrag 9: Hubzeit der Fahrzeuglifte; für die Treppe im Laufschritt gleich angesetzt
  schrittKmh: 6,      // Annahme: Schritttempo am Zugang
  knotenKmh: 20,      // Annahme: Knick über 15 Grad oder Kreuzung (Spiegel an Kreuzungen)
  beschl: 2.5,        // Annahme: m/s², Anfahren wie Bremsen
};
const ms = (kmh) => kmh / 3.6;
const schluessel = (p) => p[0] + '/' + p[1];

/**
 * Graph aus PARK.gaenge.stuecke. Knoten tragen das Tempo, mit dem ein Kart sie durchfährt.
 * gesperrt: Liste von Stück-Nummern, die fehlen (Rohrbruch).
 */
export function netz(PARK, gesperrt = []) {
  const knoten = [], nr = new Map(), kanten = [];
  const k = (p) => { const s = schluessel(p); if (!nr.has(s)) { nr.set(s, knoten.length); knoten.push({ at: p, nach: [], zugang: -1 }); } return nr.get(s); };
  PARK.gaenge.stuecke.forEach(([a, b], i) => {
    const u = k(a), v = k(b), l = Math.hypot(a[0] - b[0], a[1] - b[1]);
    kanten.push({ u, v, l, zu: gesperrt.includes(i) });
    if (!gesperrt.includes(i)) { knoten[u].nach.push({ k: v, l }); knoten[v].nach.push({ k: u, l }); }
  });
  // Zugänge: der Knoten, der dem Feld der Tür am nächsten liegt (die Felder der JSON sind die gerundeten Knoten).
  const feld = PARK.karte.feld;
  PARK.gaenge.tueren.forEach((t, i) => {
    const p = [(t.feld[0] + 0.5) * feld, (t.feld[1] + 0.5) * feld];
    let best = 0;
    knoten.forEach((n, j) => { if (Math.hypot(n.at[0] - p[0], n.at[1] - p[1]) < Math.hypot(knoten[best].at[0] - p[0], knoten[best].at[1] - p[1])) best = j; });
    knoten[best].zugang = i;
  });
  for (const n of knoten) n.v = knotenTempo(n, knoten);
  return { knoten, kanten };
}

function knotenTempo(n, knoten) {
  if (n.zugang >= 0) return ms(FAHRT.schrittKmh);
  if (n.nach.length !== 2) return n.nach.length === 1 ? 0 : ms(FAHRT.knotenKmh);
  const [a, b] = n.nach.map((e) => knoten[e.k].at);
  const w = Math.abs(Math.atan2(n.at[1] - a[1], n.at[0] - a[0]) - Math.atan2(b[1] - n.at[1], b[0] - n.at[0]));
  return Math.min(w, 2 * Math.PI - w) * 180 / Math.PI > 15 ? ms(FAHRT.knotenKmh) : ms(FAHRT.kartKmh);
}

/** Fahrzeit über l Meter: Einfahrt mit v0, Ausfahrt höchstens v1, dazwischen bis 45 km/h, gleichmäßig beschleunigt und gebremst. */
export function fahrzeit(l, v0, v1) {
  const a = FAHRT.beschl, vm = ms(FAHRT.kartKmh);
  if (l <= 0) return 0;
  const raus = Math.min(v1, Math.sqrt(v0 * v0 + 2 * a * l));              // mehr Tempo geht auf der Länge nicht
  const rein = Math.min(v0, Math.sqrt(raus * raus + 2 * a * l));          // und schneller darf man nicht ankommen, wenn man noch bremsen muss
  const spitze = Math.min(vm, Math.sqrt(a * l + (rein * rein + raus * raus) / 2));
  const dGleich = l - (2 * spitze * spitze - rein * rein - raus * raus) / (2 * a);
  return (2 * spitze - rein - raus) / a + Math.max(0, dGleich) / spitze;
}

/**
 * Fahrzeiten eines Karts von einem Punkt am Gang (Start aus dem Stand) bis zum Halt an jedem Zugang.
 * Rückgabe: { sek: Zeit je Zugang (Nummer wie PARK.gaenge.tueren, Infinity = nicht erreichbar), weg: Meter je Zugang, start: Punkt am Gang, hin: Meter vom Punkt bis zum Gang }.
 */
export function kartZeiten(g, von) {
  // Der Startpunkt liegt auf der nächsten offenen Kante.
  let best = null;
  for (const e of g.kanten) {
    if (e.zu) continue;
    const z = zurLinie([g.knoten[e.u].at, g.knoten[e.v].at], von[0], von[1]);
    if (!best || z.d < best.d) best = { d: z.d, p: z.p, e };
  }
  const n = g.knoten.length, zeit = new Float64Array(n).fill(Infinity), weg = new Float64Array(n).fill(Infinity), fertig = new Uint8Array(n);
  const halt = g.knoten.map(() => ({ sek: Infinity, weg: Infinity }));   // Zeit bis zum Stand an diesem Knoten
  const setzeHalt = (k, sek, m) => { if (sek < halt[k].sek) halt[k] = { sek, weg: m }; };
  for (const k of [best.e.u, best.e.v]) {
    const l = Math.hypot(g.knoten[k].at[0] - best.p[0], g.knoten[k].at[1] - best.p[1]);
    zeit[k] = fahrzeit(l, 0, g.knoten[k].v); weg[k] = l;
    setzeHalt(k, fahrzeit(l, 0, 0), l);
  }
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!fertig[i] && (u < 0 || zeit[i] < zeit[u])) u = i;
    if (u < 0 || zeit[u] === Infinity) break;
    fertig[u] = 1;
    for (const { k, l } of g.knoten[u].nach) {
      const vu = g.knoten[u].v;
      setzeHalt(k, zeit[u] + fahrzeit(l, vu, 0), weg[u] + l);
      const t = zeit[u] + fahrzeit(l, vu, g.knoten[k].v);
      if (t < zeit[k]) { zeit[k] = t; weg[k] = weg[u] + l; }
    }
  }
  const sek = [], meter = [];
  g.knoten.forEach((kn, i) => { if (kn.zugang >= 0) { sek[kn.zugang] = halt[i].sek; meter[kn.zugang] = halt[i].weg; } });
  return { sek, weg: meter, start: best.p, hin: best.d };
}
