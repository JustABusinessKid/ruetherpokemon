// Park-Simulation, Modul sicherheit: Eintreffzeiten aus eintreff.gen.js lesen (Bereitschaft, Sanitäter, Defibrillator, Station, Notarztwagen).
import { EINTREFF as E } from './eintreff.gen.js';
import { netz, kartZeiten, FAHRT } from './gangnetz.js';
import { mitte, abstand, ortAn } from './geo.js';

export { E as EINTREFF };
let S = null;
/** Die Schichten als Bytefelder (für den Leitstand: breite × hoehe Zellen, 255 = nicht begehbar). */
export function schichten() {
  return S ??= Object.fromEntries(Object.entries(E.schichten).map(([k, v]) => [k, Uint8Array.from(atob(v), (c) => c.charCodeAt(0))]));
}
const kante = E.zelle * E.feld;

/**
 * Zeiten und Wege für einen Punkt in Metern. Liegt er in einem Bau, zählt die nächste begehbare Zelle plus die Luftlinie dorthin.
 * bereit: Sekunden je Bereitschaftsraum, streife: Sekunden je Zivilstreife (nur solange der Park offen ist), sani: Sekunden je Station, defi und station: Nummer und Weg in Metern, naw: Notarztwagen.
 */
export function eintreff(x, y) {
  const s = schichten(), cx = Math.max(0, Math.min(E.breite - 1, Math.floor(x / kante))), cy = Math.max(0, Math.min(E.hoehe - 1, Math.floor(y / kante)));
  let c = cy * E.breite + cx, luft = 0;
  for (let r = 1; s.b1[c] === 255 && r < 12; r++) {
    let best = null;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      const nx = cx + dx, ny = cy + dy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || nx < 0 || ny < 0 || nx >= E.breite || ny >= E.hoehe || s.b1[ny * E.breite + nx] === 255) continue;
      const d = Math.hypot((nx + 0.5) * kante - x, (ny + 0.5) * kante - y);
      if (!best || d < best.d) best = { d, c: ny * E.breite + nx };
    }
    if (best) { c = best.c; luft = best.d; }
  }
  const a = E.annahmen, ok = s.b1[c] < 255;   // auch falsch, wenn x oder y keine Zahl ist
  const rp = E.rettungspunkte.map((p, i) => ({ i, sek: p.ringSek + a.umweg * Math.hypot(p.at[0] - x, p.at[1] - y) / (a.schrittKmh / 3.6) })).sort((p, q) => p.sek - q.sek)[0];
  return {
    bereit: ['b1', 'b2', 'b3'].map((k) => (ok ? s[k][c] + Math.ceil(luft / a.fussBereit) : Infinity)),
    streife: ['z1', 'z2', 'z3'].map((k) => (ok ? s[k][c] + Math.ceil(luft / a.fussBereit) : Infinity)),
    sani: ['s1', 's2'].map((k) => (ok ? s[k][c] * 2 + Math.ceil(luft / a.fussSani) : Infinity)),
    defi: { nr: ok ? s.nah[c] & 31 : -1, wegM: ok ? s.defiWeg[c] * 2 + Math.round(luft) : Infinity },
    station: { nr: ok ? s.nah[c] >> 5 : -1, wegM: ok ? s.statWeg[c] * 4 + Math.round(luft) : Infinity },
    naw: { sek: Math.round(rp.sek), ueber: E.rettungspunkte[rp.i].name, zumLandeplatzSek: E.rettungspunkte[rp.i].landeSek },
  };
}

/** Ort aus einem Befehl: { x, y } in Metern auf der Karte und erreichbar, sonst null. Name und Sektor kommen aus der Karte. */
export function ortAus(PARK, p) {
  const auf = (v) => Number.isFinite(v) && v >= 0 && v < PARK.karte.meter;
  return auf(p?.x) && auf(p?.y) && Number.isFinite(eintreff(p.x, p.y).bereit[0]) ? ortAn(PARK, p.x, p.y, typeof p.name === 'string' && p.name ? p.name : undefined) : null;
}

/** Anfahrt eines Teams in Sekunden: zu Fuß (Luftlinie mal Umweg) oder mit dem Kart vom nächsten Zugang aus, was schneller ist. */
export function anfahrt(PARK, von, nach, gesperrt = []) {
  const a = E.annahmen, fuss = (p, q) => a.umweg * abstand(p, q) / a.fussSani, s = [von.x, von.y], z = [nach.x, nach.y];
  const start = E.zugaenge.reduce((b, zg, i) => (abstand(zg.tuer, s) < abstand(E.zugaenge[b].tuer, s) ? i : b), 0), g = netz(PARK, gesperrt);
  const kart = kartZeiten(g, g.knoten.find((k) => k.zugang === start).at).sek;
  return Math.round(Math.min(fuss(s, z), fuss(s, E.zugaenge[start].tuer) + 2 * a.hubSek + Math.min(...E.zugaenge.map((zg, i) => (kart[i] ?? Infinity) + fuss(zg.tuer, z)))));
}

const verzugMerk = new Map();
/**
 * Verzug der Bereitschaft je Raum in Sekunden, wenn Gangstücke gesperrt sind (Rohrbruch): größter Zuwachs der Fahrzeit zu einem Zugang,
 * dazu 30 Sekunden, wenn ein Zugang gar nicht mehr erreichbar ist. Obere Schätzung, nicht je Zelle neu gerechnet.
 */
export function gangVerzug(PARK, gesperrt) {
  if (!gesperrt.length) return [0, 0, 0];
  const key = gesperrt.join(',');
  if (!verzugMerk.has(key)) {
    const g = netz(PARK, gesperrt);
    verzugMerk.set(key, PARK.gaenge.raeume.filter((r) => r.name.startsWith('Bereitschaftsraum')).map((r, i) => {
      const neu = kartZeiten(g, mitte(r.umriss)).sek;
      let plus = 0;
      neu.forEach((t, k) => { plus = Math.max(plus, t === Infinity || t === undefined ? 30 : t - E.raeume[i].kartSek[k]); });
      return Math.ceil(plus);
    }));
  }
  return verzugMerk.get(key);
}

/** Kurzfassung für den Leitstand. */
export function eintreffLage() {
  const b = E.mess.bereit, d = E.mess.bereitTag, s = E.mess.sani;
  return {
    zelleM: kante, breite: E.breite, hoehe: E.hoehe, hubSek: FAHRT.hubSek,
    bereitZielSek: b.ziel, bereitAnteilPark: b.park.anteil, bereitMaxParkSek: b.park.max, bereitMaxOrt: b.park.maxOrt.name, bereitZellenUeber: b.ueber.park.length, bereitAnteilKarte: b.karte.anteil, bereitMaxKarteSek: b.karte.max,
    tagsAnteilPark: d.park.anteil, tagsMaxParkSek: d.park.max, tagsMaxOrt: d.park.maxOrt.name, tagsZellenUeber: d.ueberPark, streifen: E.streifen.map((p) => p.name),   // offen: mit den drei Zivilstreifen
    saniZielSek: s.ziel, saniAnteilPark: s.park.anteil, saniMaxParkSek: s.park.max, saniZellenUeber: s.ueber.park.length, saniAnteilKarte: s.karte.anteil,
  };
}
