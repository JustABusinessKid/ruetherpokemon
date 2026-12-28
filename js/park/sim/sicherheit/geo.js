// Park-Simulation, Modul sicherheit: Lage und Namen. Rechnet nur mit PARK (Meter, x nach Osten, y nach Süden).

export const WELTEN = ['maschinen', 'hafen', 'dschungel', 'polar'];
/** Die sechs Sektoren aus Auftrag Kapitel 11: Eingang, vier Welten, Servicebereich. */
export const SEKTOREN = { eingang: 'Eingang', maschinen: 'Reich der Maschinen', hafen: 'Hafenstadt', dschungel: 'Dschungelabenteuer', polar: 'Polarlichterwelt', service: 'Servicebereich' };

export const abstand = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const mitte = (umriss) => [umriss.reduce((s, p) => s + p[0], 0) / umriss.length, umriss.reduce((s, p) => s + p[1], 0) / umriss.length];

export function imUmriss(p, x, y) {
  let drin = false;
  for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
    const [xi, yi] = p[i], [xk, yk] = p[k];
    if ((yi > y) !== (yk > y) && x < (xk - xi) * (y - yi) / (yk - yi) + xi) drin = !drin;
  }
  return drin;
}

/** Abstand eines Punktes zu einem Linienzug, dazu der nächste Punkt darauf. */
export function zurLinie(linie, x, y) {
  let best = { d: Infinity, p: linie[0], i: 0 };
  for (let i = 0; i + 1 < linie.length; i++) {
    const [ax, ay] = linie[i], [bx, by] = linie[i + 1], l2 = (bx - ax) ** 2 + (by - ay) ** 2;
    const s = l2 ? Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / l2)) : 0;
    const p = [ax + s * (bx - ax), ay + s * (by - ay)], d = Math.hypot(x - p[0], y - p[1]);
    if (d < best.d) best = { d, p, i };
  }
  return best;
}

/** Sektor eines Punktes: eine der vier Welten, 'service' (Betriebshof), 'eingang' (Vorplatz bis 70 m ums Stahltor) oder 'umland'. */
export function sektorVon(PARK, x, y) {
  for (const w of WELTEN) if (imUmriss(PARK.orte[w].umriss, x, y)) return w;
  if (imUmriss(PARK.orte.betrieb.umriss, x, y)) return 'service';
  return abstand(PARK.sicherheit.sektortore[0].at, [x, y]) <= 70 ? 'eingang' : 'umland';
}

const FELD = (PARK) => PARK.karte.feld;
/** Mitte eines Feldes in Metern. */
export const feldMeter = (PARK, f) => [(f[0] + 0.5) * FELD(PARK), (f[1] + 0.5) * FELD(PARK)];

/** Name für einen Punkt: Bau oder Platz, in dessen Rechteck er liegt, sonst der Weg in 12 m Nähe, sonst der nächste Bau. */
export function ortName(PARK, x, y) {
  const f = FELD(PARK), fx = x / f, fy = y / f;
  let drin = null, nah = null;
  for (const o of Object.values(PARK.orte)) {
    if (o.art === 'zone') continue;
    const [x0, y0, x1, y1] = o.rect, gr = (x1 - x0) * (y1 - y0);
    if (fx >= x0 && fx <= x1 + 1 && fy >= y0 && fy <= y1 + 1 && (!drin || gr < drin.gr)) drin = { name: o.name, gr };
    const d = Math.hypot((x0 + x1 + 1) / 2 - fx, (y0 + y1 + 1) / 2 - fy) * f;
    if (!nah || d < nah.d) nah = { name: o.name, d };
  }
  if (drin) return drin.name;
  let weg = null;
  for (const w of PARK.wege) { const d = zurLinie(w.linie, x, y).d; if (d <= 12 && (!weg || d < weg.d)) weg = { name: w.name, d }; }
  if (weg) return weg.name;
  return nah && nah.d <= 60 ? 'bei ' + nah.name : 'Umland';
}

/** Ort als Wert für Zustand und Meldungen. */
export const ortAn = (PARK, x, y, name) => ({ name: name ?? ortName(PARK, x, y), x: Math.round(x), y: Math.round(y), sektor: sektorVon(PARK, x, y) });
