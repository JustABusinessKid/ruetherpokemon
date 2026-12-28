// Servicegänge als Netz: Knoten sind die Enden der Teilstücke aus PARK.gaenge.stuecke (Meter), Kanten die Teilstücke.
// Verkehr unten nach Detailbuch G4: 45 km/h auf Geraden, Schritttempo an Kreuzungen und Zugängen, Umleitung um gesperrte Stücke.
import { PARK } from '../../daten.gen.js';

export const TEMPO = 750;     // Meter je Minute = 45 km/h (Auftrag Kapitel 9, Detailbuch G4)
export const HALT = 0.1;      // Minuten je Kreuzung: Spiegel, Schritttempo (eigene Annahme)
export const ZUGANG_MIN = 0.5;// Minuten für Treppe oder Lastenaufzug am Zugang (eigene Annahme)
export const LIFT_MIN = 8 / 60;// Fahrzeuglift: Hubzeit 8 Sekunden (Auftrag Kapitel 9; steht nicht in PARK.gaenge)
export const FUSS = 78;       // Meter je Minute zu Fuß oben (eigene Annahme, 1,3 m/s)

const F = PARK.karte.feld, name = p => p[0] + '/' + p[1], nr = new Map();
export const KNOTEN = [];     // [x, y] in Metern
export const KANTEN = PARK.gaenge.stuecke.map(st => {
  const [a, b] = st.map(p => { if (!nr.has(name(p))) { nr.set(name(p), KNOTEN.length); KNOTEN.push(p); } return nr.get(name(p)); });
  return { a, b, m: Math.hypot(st[0][0] - st[1][0], st[0][1] - st[1][1]) };
});
const NACHBARN = KNOTEN.map(() => []);
KANTEN.forEach((k, i) => { NACHBARN[k.a].push([k.b, i]); NACHBARN[k.b].push([k.a, i]); });

export function knotenBei(p) {
  let best = 0, d = Infinity;
  KNOTEN.forEach((k, i) => { const e = Math.hypot(k[0] - p[0], k[1] - p[1]); if (e < d) { d = e; best = i; } });
  return best;
}

// Die 27 Zugänge (23 Treppen mit Lastenaufzug, 4 Fahrzeuglifte) mit ihrem Knoten im Netz und den Minuten von unten nach oben.
export const ZUGAENGE = PARK.gaenge.tueren.map(t => {
  const at = [(t.feld[0] + 0.5) * F, (t.feld[1] + 0.5) * F];
  return { name: t.name, art: t.art, at, knoten: knotenBei(at), min: t.art === 'lift' ? LIFT_MIN : ZUGANG_MIN, wegAbZentrale: t.wegAbZentrale };
});

const merk = new Map();
// Schnellster Weg von Knoten zu Knoten ohne die gesperrten Teilstücke. { knoten, m, min } oder null, wenn es unten keinen Weg gibt.
export function route(von, nach, gesperrt = []) {
  const schluessel = von + '>' + nach + '|' + gesperrt.join(',');
  if (merk.has(schluessel)) return merk.get(schluessel);
  const n = KNOTEN.length, zeit = new Array(n).fill(Infinity), vor = new Array(n).fill(-1), fertig = new Array(n).fill(false);
  zeit[von] = 0;
  for (;;) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!fertig[i] && zeit[i] < Infinity && (u < 0 || zeit[i] < zeit[u])) u = i;
    if (u < 0 || u === nach) break;
    fertig[u] = true;
    for (const [v, k] of NACHBARN[u]) {
      if (gesperrt.includes(k)) continue;
      const t = zeit[u] + KANTEN[k].m / TEMPO + HALT;
      if (t < zeit[v]) { zeit[v] = t; vor[v] = u; }
    }
  }
  let erg = null;
  if (zeit[nach] < Infinity) {
    const knoten = [];
    for (let u = nach; u >= 0; u = vor[u]) knoten.unshift(u);
    let m = 0;
    for (let i = 1; i < knoten.length; i++) m += Math.hypot(KNOTEN[knoten[i]][0] - KNOTEN[knoten[i - 1]][0], KNOTEN[knoten[i]][1] - KNOTEN[knoten[i - 1]][1]);
    erg = { knoten, m, min: zeit[nach] };
  }
  merk.set(schluessel, erg);
  return erg;
}

// Länge eines Linienzugs und Punkt bei Anteil a (0 bis 1) der Länge.
export const laenge = l => { let m = 0; for (let i = 1; i < l.length; i++) m += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); return m; };
export function punktAuf(l, a) {
  if (l.length < 2) return l[0];
  let rest = Math.max(0, Math.min(1, a)) * laenge(l);
  for (let i = 1; i < l.length; i++) {
    const d = Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
    if (rest <= d || i === l.length - 1) { const f = d ? Math.min(1, rest / d) : 0; return [l[i - 1][0] + (l[i][0] - l[i - 1][0]) * f, l[i - 1][1] + (l[i][1] - l[i - 1][1]) * f, i]; }
    rest -= d;
  }
}
