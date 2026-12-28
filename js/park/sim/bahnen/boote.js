// Park-Simulation, Modul bahnen: Fahrt der Boote, Themenwagen und der Turmgondel auf ihren Linien (linien.gen.js).
// Boote folgen Strömung und Gefälle (Tempo je Abschnitt aus dem Gefälle, im Sturz aus der Energiebilanz), der Bootslift hebt senkrecht.
// g-Werte kommen aus der Bewegung selbst: zweite Ableitung des Orts nach der Zeit, zerlegt in oben, quer und längs.
import { G } from './physik.js';

const ANFAHREN = 0.4, BREMSEN = 0.6;
const norm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };

// Eine Runde: Tempo, Zeit und Abschnitt je Schritt. L: { punkte, laenge, abschnitte: [{ art, bis, tempo, halt, reibung, luft, ab }] }
export function linienfahrt(L, ds0 = 0.25) {
  const Q = L.punkte, n = Q.length, cum = [0];
  for (let i = 1; i <= n; i++) { const a = Q[i - 1], b = Q[i % n]; cum.push(cum[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])); }
  const lang = cum[n], m = Math.round(lang / ds0), ds = lang / m;
  const P = { L, m, ds, lang, x: new Float64Array(m + 1), y: new Float64Array(m + 1), z: new Float64Array(m + 1), v: new Float64Array(m + 1), tAn: new Float64Array(m + 1), tAb: new Float64Array(m + 1), ab: new Int16Array(m + 1) };
  for (let i = 0, f = 0; i <= m; i++) {
    const s = Math.min(lang, i * ds); while (f < n - 1 && cum[f + 1] < s) f++;
    const a = Q[f], b = Q[(f + 1) % n], t = (s - cum[f]) / Math.max(1e-9, cum[f + 1] - cum[f]);
    P.x[i] = a[0] + (b[0] - a[0]) * t; P.y[i] = a[1] + (b[1] - a[1]) * t; P.z[i] = a[2] + (b[2] - a[2]) * t;
  }
  const A = L.abschnitte; let k = 0, v = A[0].tempo;
  P.v[0] = v;
  for (let i = 0; i < m; i++) {
    while (k < A.length - 1 && i * ds >= A[k].bis - ds / 2) k++;
    const a = A[k], ende = Math.min(m, Math.round(a.bis / ds)); P.ab[i] = k; let vn;
    if (a.art === 'sturz') { const h = P.z[i] - P.z[i + 1], c = Math.sqrt(Math.max(0, ds * ds - h * h)); vn = Math.sqrt(Math.max(1, v * v + 2 * (G * h - a.reibung * G * c - a.luft * v * v * ds))); }
    else { const auf = ANFAHREN, ab = a.ab ?? BREMSEN, halt = a.halt ? Math.sqrt(2 * ab * Math.max(0, ende - i - 1) * ds) : Infinity, soll = Math.max(0.05, Math.min(a.tempo, halt)); vn = v <= soll ? Math.min(soll, Math.sqrt(v * v + 2 * auf * ds)) : Math.max(soll, Math.sqrt(Math.max(0, v * v - 2 * ab * ds))); }
    P.v[i + 1] = vn; P.tAn[i + 1] = P.tAb[i] + 2 * ds / (v + vn); P.tAb[i + 1] = P.tAn[i + 1] + (a.halt && i + 1 === ende ? a.halt : 0); v = vn;
  }
  P.ab[m] = P.ab[m - 1]; P.zeit = P.tAn[m];
  return P;
}

// Schritt (Kommazahl) zur Sekunde t der Runde
function schritt(P, t) {
  if (t <= 0) return 0; if (t >= P.zeit) return P.m;
  let lo = 0, hi = P.m; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (P.tAb[mid] <= t) lo = mid; else hi = mid; }
  if (t >= P.tAn[lo + 1]) return lo + 1;
  return lo + (t - P.tAb[lo]) / (P.tAn[lo + 1] - P.tAb[lo]);
}
// Umkehrung: Meter der Runde → Sekunde, zu der die Einheit dort vorbeikommt
export const zeitBei = (P, meter) => { const i = Math.max(0, Math.min(P.m, meter / P.ds)), a = Math.min(P.m - 1, Math.floor(i)); return P.tAb[a] + (P.tAn[a + 1] - P.tAb[a]) * (i - a); };
// Halt: Alle bleiben, wo sie sind. Nur wer schon stürzt, fährt noch bis zum Ende des Auslaufs. t: Sekunde der Runde beim Halt, dauer: Sekunden seitdem
export function rollt(P, t, dauer) {
  const A = P.L.abschnitte; let k = P.ab[Math.min(P.m - 1, Math.floor(schritt(P, t)))]; if (!['sturz', 'auslauf'].includes(A[k].art)) return t;
  while (A[k].art !== 'auslauf') k++;
  return Math.max(t, Math.min(t + dauer, zeitBei(P, A[k].bis)));
}
const ortBei = (P, i) => { const a = Math.min(P.m, Math.floor(i)), b = Math.min(P.m, a + 1), f = i - a; return [P.x[a] + (P.x[b] - P.x[a]) * f, P.y[a] + (P.y[b] - P.y[a]) * f, P.z[a] + (P.z[b] - P.z[a]) * f]; };

// Zustand zur Sekunde t: Ort, Richtung, oben, Tempo (m/s), g, Abschnitt, Meter
export function bootszustand(P, t) {
  const T = Math.min(P.zeit, Math.max(0, t)), i = schritt(P, T), ort = ortBei(P, i), i0 = Math.min(P.m - 1, Math.floor(i)), k = P.ab[i0], a = P.L.abschnitte[k];
  // Blick: Richtung über Grund (2 m voraus und zurück); im senkrechten Lift behält das Boot die Richtung der Einfahrt
  const w = Math.round(2 / P.ds), vor = [0, 0]; let r = 0;
  for (let u = i0; u >= 0 && r < 0.3; u -= w) { const p = ortBei(P, Math.min(P.m, u + w)), q = ortBei(P, Math.max(0, u - w)); vor[0] = p[0] - q[0]; vor[1] = p[1] - q[1]; r = Math.hypot(vor[0], vor[1]); }
  const steil = a.art === 'hub' ? 0 : (ortBei(P, Math.min(P.m, i0 + 2))[2] - ortBei(P, Math.max(0, i0 - 1))[2]) / ((Math.min(P.m, i0 + 2) - Math.max(0, i0 - 1)) * P.ds), c = Math.sqrt(Math.max(0, 1 - steil * steil));
  const fx = r ? vor[0] / r : 1, fy = r ? vor[1] / r : 0, richtung = [fx * c, fy * c, steil], oben = [-fx * steil, -fy * steil, c], quer = [-fy, fx, 0];
  const h = 0.3, p1 = ortBei(P, schritt(P, Math.min(P.zeit, T + h))), p0 = ortBei(P, schritt(P, Math.max(0, T - h))), rand = T < h || T > P.zeit - h, b = rand ? [0, 0, G] : [(p1[0] - 2 * ort[0] + p0[0]) / (h * h), (p1[1] - 2 * ort[1] + p0[1]) / (h * h), (p1[2] - 2 * ort[2] + p0[2]) / (h * h) + G];
  const auf = (e) => (b[0] * e[0] + b[1] * e[1] + b[2] * e[2]) / G;
  return { ort, richtung: norm(richtung), oben, tempo: P.v[i0] + (P.v[i0 + 1] - P.v[i0]) * (i - i0), g: { vertikal: auf(oben), quer: auf(quer), laengs: auf(richtung) }, abschnitt: k, meter: i * P.ds };
}

// Messwerte der Runde, Zehntelsekunden
export function bootsmessung(P) {
  const M = { gHoch: -9, gTief: 9, gQuer: 0, tempo: 0 };
  for (let t = 0; t <= P.zeit; t += 0.1) { const z = bootszustand(P, t); M.gHoch = Math.max(M.gHoch, z.g.vertikal); M.gTief = Math.min(M.gTief, z.g.vertikal); M.gQuer = Math.max(M.gQuer, Math.abs(z.g.quer)); M.tempo = Math.max(M.tempo, z.tempo); }
  return M;
}

// Turmgondel: Ablauf einer Fahrt aus linien.gen.js. Die Gondel dreht sich beim Aufstieg, Gäste sitzen außen und schauen hinaus.
export function turmzustand(L, t) {
  let rest = Math.max(0, t), k = 0, grad = 0; const A = L.ablauf;
  while (k < A.length - 1 && rest >= A[k].dauer) { rest -= A[k].dauer; grad += A[k].drehung || 0; k++; }
  const a = A[k], x = Math.min(1, rest / a.dauer), glatt = x * x * (3 - 2 * x), hub = L.oben - L.unten;
  const h = a.art === 'auf' ? glatt : a.art === 'ab' ? 1 - glatt : a.art === 'oben' ? 1 : 0, vz = a.art === 'auf' ? 1 : a.art === 'ab' ? -1 : 0;
  const v = vz * hub * 6 * x * (1 - x) / a.dauer, b = vz * hub * (6 - 12 * x) / (a.dauer * a.dauer), w = (grad + (a.drehung || 0) * glatt) * Math.PI / 180, om = (a.drehung || 0) * Math.PI / 180 * 6 * x * (1 - x) / a.dauer;
  return { ort: [L.mitte[0] + L.radius * Math.cos(w), L.mitte[1] + L.radius * Math.sin(w), L.unten + hub * h], richtung: [Math.cos(w), Math.sin(w), 0], oben: [0, 0, 1], tempo: Math.hypot(v, om * L.radius), g: { vertikal: 1 + b / G, quer: 0, laengs: om * om * L.radius / G }, abschnitt: k, meter: hub * h, drehung: w * 180 / Math.PI };
}

// Lauf mit gleichem Takt: Die Einheiten fahren reihum. Eine Einheit fährt los, wenn der Takt es erlaubt und sie wieder am Einstieg
// bereitsteht (Umlauf = Fahrzeit + Halt). Misst Abfahrten und, mit P, den kleinsten Abstand zweier Einheiten hintereinander.
export function bootslauf(S, { dauer = 3600, takt = S.takt, einheiten = S.einheiten, P = null } = {}) {
  const bereit = new Array(einheiten).fill(0), ab = [];
  for (let t = 0, nr = 0; ; nr++) { const u = nr % einheiten, los = Math.max(t, bereit[u]); if (los > dauer) break; ab.push(los); bereit[u] = los + S.umlauf; t = los + takt; }
  const mess = { abfahrten: ab.length - 1, gaeste: (ab.length - 1) * S.plaetze, abstandMittel: ab.length > 1 ? (ab[ab.length - 1] - ab[0]) / (ab.length - 1) : Infinity };
  if (P) { mess.abstand = Infinity; for (let s = 0; s < P.zeit - mess.abstandMittel; s++) { const p = ortBei(P, schritt(P, s)), q = ortBei(P, schritt(P, s + mess.abstandMittel)); mess.abstand = Math.min(mess.abstand, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); } }
  return mess;
}
