// Park-Simulation, Modul bahnen: Fahrphysik einer Schienenbahn auf einer geschlossenen Kurve (kurve.js).
// Tempo aus der Energiebilanz mit Rollreibung und Luftwiderstand; Lift, Launch, Halt, Bremse und Station als eigene Abschnitte.
// Querneigung: Der Sitz folgt der Richtung der gefühlten Kraft (kein Seitendruck), geglättet im mitgeführten Rahmen;
// Rollen (Inversionen) kommen als eigener Winkel dazu. g-Werte je Wagen, weil jeder Wagen an seiner eigenen Stelle der Kurve steht.
import { kurve } from './kurve.js';

export const G = 9.81;
export const GRENZE = { hoch: 4.5, tief: -1.2, quer: 1.2 };
const GEFUEHRT = { strom: { tempo: 1, auf: 0.25, ab: 0.4 }, station: { tempo: 2.5, auf: 1.2, ab: 1.5 }, schleich: { tempo: 3, auf: 1.2, ab: 2 }, lift: { tempo: 3.5, auf: 1.5, ab: 3 }, bremse: { tempo: 3, auf: 1, ab: 5 }, halt: { tempo: 3, auf: 1.5, ab: 2.5 } };
const glatt = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (6 * x - 15) + 10));

// def: { punkte, abschnitte: [{ art, von, bis, … }], start (Meter: Haltepunkt in der Station), reibung, luft, glaettung (Rollzeit in Sekunden), wagen, wagenLaenge, rollen }
// Abschnitte in Fahrtrichtung ab dem Start; was kein Abschnitt abdeckt, ist freie Fahrt.
export function profil(def, K = kurve(def.punkte, def.schritt || 0.5)) {
  const { m, ds, L } = K, q0 = Math.round((def.start || 0) / ds) % m, mu = def.reibung ?? 0.01, cw = def.luft ?? 2e-4;
  const nW = def.wagen || 1, wl = def.wagenLaenge || 0, off = [];
  for (let j = 0; j < nW; j++) off.push(Math.round((j - (nW - 1) / 2) * wl / ds));
  const P = { K, m, ds, L, q0, off, v: new Float64Array(m + 1), tAn: new Float64Array(m + 1), tAb: new Float64Array(m + 1), ab: new Int16Array(m + 1).fill(-1),
    gv: new Float64Array(m + 1), gq: new Float64Array(m + 1), gl: new Float64Array(m + 1), gvMax: new Float64Array(m + 1), gvMin: new Float64Array(m + 1), gqMax: new Float64Array(m + 1),
    ox: new Float64Array(m), oy: new Float64Array(m), oz: new Float64Array(m), neigung: new Float64Array(m), steht: -1, halte: [] };
  const schritt = (s) => (((Math.round(s / ds) - q0) % m) + m) % m;
  // Abschnitte auf Schritte legen
  const A = (def.abschnitte || []).map((a) => { const i0 = schritt(a.von); let i1 = schritt(a.bis); if (i1 <= i0) i1 = m; return { ...a, i0, i1 }; });
  A.forEach((a, k) => { for (let i = a.i0; i < a.i1; i++) P.ab[i] = k; });
  P.ab[m] = P.ab[m - 1];
  // Mittel über die Wagen: Steigung und Betrag der Querbeschleunigung (für die Reibung)
  const steig = (q) => { let s = 0; for (const o of off) s += K.tz[(((q + o) % m) + m) % m]; return s / nW; };
  const druck = (q, v2) => {
    let s = 0;
    for (const o of off) { const p = (((q + o) % m) + m) % m, c = K.tz[p], ax = v2 * K.kx[p] - G * c * K.tx[p], ay = v2 * K.ky[p] - G * c * K.ty[p], az = v2 * K.kz[p] + G * (1 - c * c); s += Math.hypot(ax, ay, az); }
    return s / nW;
  };
  // 1. Tempo entlang der Runde
  let v = def.seil || 0; P.v[0] = v;
  for (let i = 0; i < m; i++) {
    const q = (q0 + i) % m, a = A[P.ab[i]]; let vn;
    if (def.seil) vn = def.seil; // Umlaufseil: festes Tempo
    else if (!a || a.art === 'frei') {
      const v2 = v * v + 2 * ds * (-G * steig(q) - mu * druck(q, v * v) - cw * v * v);
      if (v2 < 1) { if (P.steht < 0) P.steht = i; vn = 1; } else vn = Math.sqrt(v2);
    } else if (a.art === 'launch') {
      const ziel = a.ziel, v0 = a.v0 ?? (a.v0 = v), ant = (i + 1 - a.i0) / (a.i1 - a.i0);
      vn = v0 >= ziel ? Math.sqrt(Math.max(1, v * v + 2 * ds * (-G * steig(q) - mu * druck(q, v * v) - cw * v * v))) : Math.sqrt(v0 * v0 + (ziel * ziel - v0 * v0) * ant);
    } else {
      const g = GEFUEHRT[a.art] || GEFUEHRT.schleich, vt = a.tempo ?? g.tempo, auf = a.auf ?? g.auf, abw = a.ab ?? g.ab, stopp = a.art === 'station' || a.art === 'halt' || a.stopp;
      const grenze = stopp ? Math.min(vt, Math.sqrt(2 * abw * (a.i1 - i - 1) * ds)) : vt;
      vn = v <= grenze ? Math.min(grenze, Math.sqrt(v * v + 2 * auf * ds)) : Math.max(grenze, Math.sqrt(Math.max(0, v * v - 2 * abw * ds)));
      if (stopp && i + 1 === a.i1) vn = 0;
    }
    P.v[i + 1] = vn;
    const dt = 2 * ds / Math.max(1e-6, v + vn);
    P.tAn[i + 1] = P.tAb[i] + dt;
    const warten = a && (a.art === 'halt' || a.stopp) && i + 1 === a.i1 ? (a.dauer || 0) : 0;
    P.tAb[i + 1] = P.tAn[i + 1] + warten;
    if (warten) P.halte.push({ i: i + 1, dauer: warten });
    P.gl[i] = ((vn * vn - v * v) / (2 * ds) + G * K.tz[q]) / G;
    v = vn;
  }
  P.gl[m] = P.gl[m - 1];
  P.zeit = P.tAn[m];
  // 2. Querneigung: gefühlte Kraft im mitgeführten Rahmen, geglättet über eine Rollzeit. Auf Kuppen bleibt der Sitz aufrecht (Boden 0,35 g).
  const vS = new Float64Array(m); for (let i = 0; i < m; i++) vS[(q0 + i) % m] = P.v[i];
  // Auf sehr steilen Stücken (Sturz) trägt die Schwerkraft quer zur Fahrt nichts mehr: Dort zeigt „oben“ in die geglättete
  // Fahrtrichtung über Grund (beim Sturz nach vorn, beim Steilanstieg nach hinten), sonst würde der Sitz um die Schiene kreiseln.
  const hx = new Float64Array(m), hy = new Float64Array(m), R0 = Math.round(12 / ds);
  for (let q = 0; q < m; q++) { let a = 0, b = 0; for (let r = -R0; r <= R0; r++) { const p = (((q + r) % m) + m) % m, w = 1 - Math.abs(r) / (R0 + 1); a += w * K.tx[p]; b += w * K.ty[p]; } const l = Math.hypot(a, b) || 1; hx[q] = a / l; hy[q] = b / l; }
  const fa = new Float64Array(m), fb = new Float64Array(m), boden = (def.boden ?? 0.35) * G;
  // Überkopf-Figuren (Immelmann): Dort gilt der Boden nicht, der Sitz folgt der Kraft bis über Kopf.
  const frei = new Float64Array(m);
  for (const k of def.kopf || []) for (let q = 0; q < m; q++) { let d = Math.abs(q * ds - k.bei); d = Math.min(d, L - d); frei[q] = Math.max(frei[q], glatt((k.laenge / 2 + 8 - d) / 8)); }
  for (let q = 0; q < m; q++) {
    const v2 = vS[q] * vS[q], c = K.tz[q], c2 = 1 - c * c, cs = Math.sqrt(Math.max(0, c2)), steil = 1 - glatt((cs - 0.15) / 0.25);
    const zp = [-c * K.tx[q], -c * K.ty[q], c2], fz = v2 * K.kz[q] + G * c2, dazu = G + (1 - steil) * (1 - frei[q]) * Math.max(0, boden * cs - fz) / Math.max(c2, 1e-3);
    const ht = hx[q] * K.tx[q] + hy[q] * K.ty[q], st = -c * 0.6 * G * steil;
    const F = [v2 * K.kx[q] + dazu * zp[0] + st * (hx[q] - ht * K.tx[q]), v2 * K.ky[q] + dazu * zp[1] + st * (hy[q] - ht * K.ty[q]), v2 * K.kz[q] + dazu * zp[2] + st * (-ht * K.tz[q])];
    const V = [K.ty[q] * K.uz[q] - K.tz[q] * K.uy[q], K.tz[q] * K.ux[q] - K.tx[q] * K.uz[q], K.tx[q] * K.uy[q] - K.ty[q] * K.ux[q]];
    fa[q] = F[0] * K.ux[q] + F[1] * K.uy[q] + F[2] * K.uz[q]; fb[q] = F[0] * V[0] + F[1] * V[1] + F[2] * V[2];
  }
  const rollzeit = def.glaettung ?? 0.3;
  let vor = 0, um = 0;
  for (let q = 0; q < m; q++) {
    const sig = Math.max(2, vS[q] * rollzeit) / ds, R = Math.ceil(2.5 * sig); let a = 0, b = 0;
    for (let r = -R; r <= R; r++) { const p = (((q + r) % m) + m) % m, w = Math.exp(-r * r / (2 * sig * sig)); a += w * fa[p]; b += w * fb[p]; }
    const w = Math.atan2(b, a);
    if (q) { while (w + um - vor > Math.PI) um -= 2 * Math.PI; while (w + um - vor < -Math.PI) um += 2 * Math.PI; }
    vor = w + um; P.neigung[q] = vor;
  }
  // Wechselt die Kraft die Seite, während sie fast null ist, kippt ihr Winkel schlagartig. Der Sitz folgt mit begrenzter Rollrate:
  // Der Winkel selbst wird noch einmal über eine kurze Zeit geglättet (die volle Drehung am Schluss der Runde bleibt erhalten).
  { const roh = Float64Array.from(P.neigung), voll = Math.round((roh[m - 1] - roh[0]) / (2 * Math.PI)) * 2 * Math.PI;
    for (let q = 0; q < m; q++) { const sig = Math.max(1, vS[q] * 0.08) / ds, R = Math.ceil(2.5 * sig); let a = 0, g = 0; for (let r = -R; r <= R; r++) { const p = q + r, w = Math.exp(-r * r / (2 * sig * sig)); a += w * (p < 0 ? roh[p + m] - voll : p >= m ? roh[p - m] + voll : roh[p]); g += w; } P.neigung[q] = a / g; } }
  for (const r of def.rollen || []) {
    const w = (r.grad ?? 360) * Math.PI / 180;
    for (let q = 0; q < m; q++) { let d = q * ds - (r.bei - r.laenge / 2); d = ((d % L) + L) % L; if (d < r.laenge) P.neigung[q] += w * glatt(d / r.laenge); }
  }
  for (let q = 0; q < m; q++) {
    const c = Math.cos(P.neigung[q]), s = Math.sin(P.neigung[q]);
    const V = [K.ty[q] * K.uz[q] - K.tz[q] * K.uy[q], K.tz[q] * K.ux[q] - K.tx[q] * K.uz[q], K.tx[q] * K.uy[q] - K.ty[q] * K.ux[q]];
    P.ox[q] = c * K.ux[q] + s * V[0]; P.oy[q] = c * K.uy[q] + s * V[1]; P.oz[q] = c * K.uz[q] + s * V[2];
  }
  // 3. g-Werte: senkrecht zum Sitz, quer, längs; je Wagen an seiner Stelle, mit dem Tempo des Zugs.
  // ortHoch/ortTief/ortQuer: schlimmster Wert je Stelle der Strecke (über alle Wagen, die dort vorbeikommen).
  P.max = { hoch: -9, tief: 9, quer: 0, laengs: 0, bremse: 0, tempo: 0, hochBei: 0, tiefBei: 0, querBei: 0, tempoBei: 0, rollrate: 0 };
  P.ortHoch = new Float64Array(m).fill(-9); P.ortTief = new Float64Array(m).fill(9); P.ortQuer = new Float64Array(m);
  const last = (p, v2) => {
    const c = K.tz[p], ax = v2 * K.kx[p] - G * c * K.tx[p], ay = v2 * K.ky[p] - G * c * K.ty[p], az = v2 * K.kz[p] + G * (1 - c * c);
    const sx = K.ty[p] * P.oz[p] - K.tz[p] * P.oy[p], sy = K.tz[p] * P.ox[p] - K.tx[p] * P.oz[p], sz = K.tx[p] * P.oy[p] - K.ty[p] * P.ox[p];
    return [(ax * P.ox[p] + ay * P.oy[p] + az * P.oz[p]) / G, (ax * sx + ay * sy + az * sz) / G];
  };
  for (let i = 0; i <= m; i++) {
    const v2 = P.v[i] * P.v[i]; let hi = -9, lo = 9, qm = 0;
    for (let j = 0; j < nW; j++) {
      const p = (((q0 + i + off[j]) % m) + m) % m, [gv, gq] = last(p, v2);
      hi = Math.max(hi, gv); lo = Math.min(lo, gv); qm = Math.max(qm, Math.abs(gq));
      if (gv > P.ortHoch[p]) P.ortHoch[p] = gv; if (gv < P.ortTief[p]) P.ortTief[p] = gv; if (Math.abs(gq) > P.ortQuer[p]) P.ortQuer[p] = Math.abs(gq);
    }
    const mitte = last((q0 + i) % m, v2); P.gv[i] = mitte[0]; P.gq[i] = mitte[1];
    P.gvMax[i] = hi; P.gvMin[i] = lo; P.gqMax[i] = qm;
    const M = P.max;
    if (hi > M.hoch) { M.hoch = hi; M.hochBei = i; } if (lo < M.tief) { M.tief = lo; M.tiefBei = i; } if (qm > M.quer) { M.quer = qm; M.querBei = i; }
    if (P.v[i] > M.tempo) { M.tempo = P.v[i]; M.tempoBei = i; }
    M.laengs = Math.max(M.laengs, P.gl[i]); M.bremse = Math.min(M.bremse, P.gl[i]);
    if (i < m) { const q = (q0 + i) % m, d = P.neigung[(q + 1) % m] - P.neigung[q]; if (q + 1 < m) M.rollrate = Math.max(M.rollrate, Math.abs(d) / ds * P.v[i] * 180 / Math.PI); }
  }
  // Inversionen: Abschnitte, in denen der Sitz nach unten zeigt
  let kopf = false; P.inversionen = 0;
  for (let i = 0; i < m; i++) { const z = P.oz[(q0 + i) % m]; if (!kopf && z < -0.5) { kopf = true; P.inversionen++; } else if (kopf && z > 0.3) kopf = false; }
  return P;
}

// Wo ist der Zug zur Zeit tau (Sekunden seit der Abfahrt)? Rückgabe: Schritt als Kommazahl (0 … m).
export function schrittZurZeit(P, tau) {
  if (tau <= 0) return 0; if (tau >= P.zeit) return P.m;
  let lo = 0, hi = P.m;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (P.tAb[mid] <= tau) lo = mid; else hi = mid; }
  if (tau >= P.tAn[lo + 1]) return lo + 1; // steht am Haltepunkt lo + 1
  const f = (tau - P.tAb[lo]) / (P.tAn[lo + 1] - P.tAb[lo]), v0 = P.v[lo], v1 = P.v[lo + 1];
  return lo + (v0 + v1 > 1e-9 ? (v0 * f + (v1 - v0) * f * f / 2) / ((v0 + v1) / 2) : f);
}

// Zustand an einem Schritt (Kommazahl): Ort, Richtung, oben, Tempo, g-Werte. versatz: Meter hinter (−) oder vor (+) der Zugmitte.
export function zustand(P, schritt, versatz = 0) {
  const { K, m, ds } = P, i = Math.min(m - 1e-9, Math.max(0, schritt)), i0 = Math.floor(i), f = i - i0, lin = (a, b) => a + (b - a) * f;
  const pos = ((P.q0 + i + versatz / ds) % m + m) % m, p0 = Math.floor(pos), p1 = (p0 + 1) % m, g = pos - p0, mix = (F) => F[p0] + (F[p1] - F[p0]) * g;
  const T = [mix(K.tx), mix(K.ty), mix(K.tz)], O = [mix(P.ox), mix(P.oy), mix(P.oz)], lt = Math.hypot(...T), lo = Math.hypot(...O) || 1;
  return { ort: [mix(K.x), mix(K.y), mix(K.z)], richtung: T.map((x) => x / lt), oben: O.map((x) => x / lo), tempo: lin(P.v[i0], P.v[i0 + 1]),
    g: { vertikal: lin(P.gv[i0], P.gv[i0 + 1]), quer: lin(P.gq[i0], P.gq[i0 + 1]), laengs: P.gl[i0] }, abschnitt: P.ab[i0], meter: i * ds };
}
