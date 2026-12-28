// Park-Simulation, Modul bahnen: geschlossene glatte Raumkurve durch die Verlaufspunkte.
// Kubischer Spline mit stetiger Krümmung (C2), Parameter Sehnenlänge, abgetastet nach Bogenlänge.
// Ausrichtung: mitgeführter Rahmen (Doppelspiegelung), der Schlussfehler wird gleichmäßig über die Runde verteilt.
// Kein Frenet-Rahmen: Der Rahmen hängt nicht an der Krümmungsrichtung und springt deshalb an Wendepunkten nicht.

// Zyklisches Dreibandsystem (Sherman-Morrison): a[i]*x[i-1] + b[i]*x[i] + c[i]*x[i+1] = d[i], Indizes im Kreis.
function loeseZyklisch(a, b, c, d) {
  const n = d.length, g = -b[0], bb = Float64Array.from(b), u = new Float64Array(n);
  bb[0] -= g; bb[n - 1] -= a[0] * c[n - 1] / g; u[0] = g; u[n - 1] = c[n - 1];
  const thomas = (r) => {
    const cp = new Float64Array(n), x = Float64Array.from(r); cp[0] = c[0] / bb[0]; x[0] /= bb[0];
    for (let i = 1; i < n; i++) { const m = bb[i] - a[i] * cp[i - 1]; cp[i] = c[i] / m; x[i] = (x[i] - a[i] * x[i - 1]) / m; }
    for (let i = n - 2; i >= 0; i--) x[i] -= cp[i] * x[i + 1];
    return x;
  };
  const y = thomas(d), q = thomas(u), f = (y[0] + a[0] * y[n - 1] / g) / (1 + q[0] + a[0] * q[n - 1] / g);
  for (let i = 0; i < n; i++) y[i] -= f * q[i];
  return y;
}

// punkte: [[x, y, h], …] geschlossen (der letzte schließt an den ersten an). schritt: Abtastweite in Metern.
// Rückgabe: Felder je Abtastpunkt (Länge m, Punkt m schließt an Punkt 0 an) und L, ds, sPunkt (Bogenlänge je Verlaufspunkt).
export function kurve(punkte, schritt = 0.5) {
  const n = punkte.length, u = new Float64Array(n + 1);
  for (let i = 0; i < n; i++) { const p = punkte[i], q = punkte[(i + 1) % n]; u[i + 1] = u[i] + Math.max(1e-6, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); }
  const h = (i) => u[((i % n) + n) % n + 1] - u[((i % n) + n) % n];
  const M = [0, 1, 2].map((k) => {
    const a = new Float64Array(n), b = new Float64Array(n), c = new Float64Array(n), d = new Float64Array(n);
    for (let i = 0; i < n; i++) {
      const hm = h(i - 1), hi = h(i), ym = punkte[(i - 1 + n) % n][k], y0 = punkte[i][k], yp = punkte[(i + 1) % n][k];
      a[i] = hm; b[i] = 2 * (hm + hi); c[i] = hi; d[i] = 6 * ((yp - y0) / hi - (y0 - ym) / hm);
    }
    return loeseZyklisch(a, b, c, d);
  });
  const aus = (i, t) => { // Segment i, lokaler Parameter t: Ort, erste und zweite Ableitung
    const hi = h(i), j = (i + 1) % n, r = [], r1 = [], r2 = [];
    for (let k = 0; k < 3; k++) {
      const y0 = punkte[i][k], y1 = punkte[j][k], m0 = M[k][i], m1 = M[k][j], A = y0 / hi - m0 * hi / 6, B = y1 / hi - m1 * hi / 6, w = hi - t;
      r.push(m0 * w * w * w / (6 * hi) + m1 * t * t * t / (6 * hi) + A * w + B * t);
      r1.push(-m0 * w * w / (2 * hi) + m1 * t * t / (2 * hi) - A + B);
      r2.push(m0 * w / hi + m1 * t / hi);
    }
    return [r, r1, r2];
  };
  // Bogenlänge: feine Tabelle (Simpson je Teilstück)
  const TEIL = 12, fs = new Float64Array(n * TEIL + 1);
  const tempo = (i, t) => { const r1 = aus(i, t)[1]; return Math.hypot(r1[0], r1[1], r1[2]); };
  for (let i = 0; i < n; i++) {
    const hi = h(i);
    for (let j = 0; j < TEIL; j++) { const t0 = hi * j / TEIL, t1 = hi * (j + 1) / TEIL; fs[i * TEIL + j + 1] = fs[i * TEIL + j] + (t1 - t0) / 6 * (tempo(i, t0) + 4 * tempo(i, (t0 + t1) / 2) + tempo(i, t1)); }
  }
  const L = fs[n * TEIL], m = Math.max(8, Math.round(L / schritt)), ds = L / m;
  const K = { n, m, L, ds, x: new Float64Array(m), y: new Float64Array(m), z: new Float64Array(m), tx: new Float64Array(m), ty: new Float64Array(m), tz: new Float64Array(m),
    kx: new Float64Array(m), ky: new Float64Array(m), kz: new Float64Array(m), ux: new Float64Array(m), uy: new Float64Array(m), uz: new Float64Array(m), sPunkt: new Float64Array(n), verdrehung: 0 };
  for (let i = 0; i < n; i++) K.sPunkt[i] = fs[i * TEIL];
  let f = 0;
  for (let q = 0; q < m; q++) {
    const s = q * ds;
    while (f < n * TEIL - 1 && fs[f + 1] < s) f++;
    const i = Math.floor(f / TEIL), hi = h(i), ant = (s - fs[f]) / Math.max(1e-12, fs[f + 1] - fs[f]), t = hi * ((f % TEIL) + ant) / TEIL;
    const [r, r1, r2] = aus(i, t), v = Math.hypot(r1[0], r1[1], r1[2]), T = [r1[0] / v, r1[1] / v, r1[2] / v], rt = r2[0] * T[0] + r2[1] * T[1] + r2[2] * T[2];
    K.x[q] = r[0]; K.y[q] = r[1]; K.z[q] = r[2]; K.tx[q] = T[0]; K.ty[q] = T[1]; K.tz[q] = T[2];
    K.kx[q] = (r2[0] - rt * T[0]) / (v * v); K.ky[q] = (r2[1] - rt * T[1]) / (v * v); K.kz[q] = (r2[2] - rt * T[2]) / (v * v);
  }
  // Mitgeführter Rahmen: Start mit „oben“ senkrecht zur Fahrtrichtung, dann Doppelspiegelung von Punkt zu Punkt.
  let U = senkrecht([0, 0, 1], [K.tx[0], K.ty[0], K.tz[0]]);
  const roh = [U];
  for (let q = 0; q < m; q++) {
    const p = (q + 1) % m, v1 = [K.x[p] - K.x[q], K.y[p] - K.y[q], K.z[p] - K.z[q]], c1 = v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2];
    const T0 = [K.tx[q], K.ty[q], K.tz[q]], T1 = [K.tx[p], K.ty[p], K.tz[p]];
    const a = 2 / c1 * (v1[0] * U[0] + v1[1] * U[1] + v1[2] * U[2]), b = 2 / c1 * (v1[0] * T0[0] + v1[1] * T0[1] + v1[2] * T0[2]);
    const rL = [U[0] - a * v1[0], U[1] - a * v1[1], U[2] - a * v1[2]], tL = [T0[0] - b * v1[0], T0[1] - b * v1[1], T0[2] - b * v1[2]];
    const v2 = [T1[0] - tL[0], T1[1] - tL[1], T1[2] - tL[2]], c2 = v2[0] * v2[0] + v2[1] * v2[1] + v2[2] * v2[2];
    const e = c2 > 1e-18 ? 2 / c2 * (v2[0] * rL[0] + v2[1] * rL[1] + v2[2] * rL[2]) : 0;
    U = senkrecht([rL[0] - e * v2[0], rL[1] - e * v2[1], rL[2] - e * v2[2]], T1);
    roh.push(U);
  }
  // Schlussfehler: Winkel zwischen dem Rahmen nach einer Runde und dem Startrahmen, gleichmäßig zurückgedreht.
  const T0 = [K.tx[0], K.ty[0], K.tz[0]], U0 = roh[0], Um = roh[m], kr = kreuz(U0, Um);
  K.verdrehung = Math.atan2(kr[0] * T0[0] + kr[1] * T0[1] + kr[2] * T0[2], U0[0] * Um[0] + U0[1] * Um[1] + U0[2] * Um[2]);
  for (let q = 0; q < m; q++) { const w = drehe(roh[q], [K.tx[q], K.ty[q], K.tz[q]], -K.verdrehung * q / m); K.ux[q] = w[0]; K.uy[q] = w[1]; K.uz[q] = w[2]; }
  return K;
}

export function kreuz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
// Anteil von v senkrecht zur Einheitsrichtung t, normiert
export function senkrecht(v, t) {
  const d = v[0] * t[0] + v[1] * t[1] + v[2] * t[2]; let w = [v[0] - d * t[0], v[1] - d * t[1], v[2] - d * t[2]]; let l = Math.hypot(w[0], w[1], w[2]);
  if (l < 1e-9) { w = kreuz(t, Math.abs(t[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0]); l = Math.hypot(w[0], w[1], w[2]); }
  return [w[0] / l, w[1] / l, w[2] / l];
}
// v um die Einheitsachse t drehen (Rodrigues), Winkel in Bogenmaß
export function drehe(v, t, w) {
  const c = Math.cos(w), s = Math.sin(w), k = kreuz(t, v), d = (t[0] * v[0] + t[1] * v[1] + t[2] * v[2]) * (1 - c);
  return [v[0] * c + k[0] * s + t[0] * d, v[1] * c + k[1] * s + t[1] * d, v[2] * c + k[2] * s + t[2] * d];
}
