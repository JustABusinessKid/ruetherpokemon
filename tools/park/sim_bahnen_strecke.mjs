// Park-Simulation, Modul bahnen: vom Plan (sim_bahnen_plan.mjs) und den Punkten zur gefahrenen Strecke.
// Legt die Abschnitte auf die Kurve, setzt Antriebe, wo die Energie nicht reicht, und verschiebt Punkte, bis die Grenzwerte halten.
import { kurve } from '../../js/park/sim/bahnen/kurve.js';
import { profil, GRENZE, G } from '../../js/park/sim/bahnen/physik.js';

export const r2 = (x) => Math.round(x * 100) / 100;

// Bogenlänge zu einem Ort: [x, y, h] = nächster Kurvenpunkt; Zahl = Punktnummer der Quelle (mit Nachkommastellen).
// Die Zahl bleibt richtig, wenn Punkte verschoben werden und die Strecke mehrfach über dieselbe Stelle führt.
export function suche(K, ort) {
  if (typeof ort === 'number') { const i = Math.floor(ort) % K.n, s1 = i + 1 < K.n ? K.sPunkt[i + 1] : K.L; return K.sPunkt[i] + (s1 - K.sPunkt[i]) * (ort - Math.floor(ort)); }
  let best = 0, d = Infinity;
  for (let q = 0; q < K.m; q++) { const e = (K.x[q] - ort[0]) ** 2 + (K.y[q] - ort[1]) ** 2 + (K.z[q] - ort[2]) ** 2; if (e < d) { d = e; best = q; } }
  return best * K.ds;
}

// Umkehrung: Bogenlänge → Punktnummer mit Nachkommastellen
export function punktZahl(K, s) {
  s = ((s % K.L) + K.L) % K.L; let lo = 0, hi = K.n; while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (K.sPunkt[mid] <= s) lo = mid; else hi = mid; }
  const s1 = lo + 1 < K.n ? K.sPunkt[lo + 1] : K.L; return Math.round((lo + (s - K.sPunkt[lo]) / (s1 - K.sPunkt[lo])) * 1000) / 1000;
}

// Plan + Punkte → Definition für physik.profil. zusatz: vom Werkzeug gesetzte Antriebe { art, von, bis, werte }.
export function definiere(plan, punkte, zusatz = [], figuren = []) {
  const K = kurve(punkte, 0.5), start = r2(suche(K, plan.start));
  const ab = plan.teile.map(([art, von, bis, w]) => ({ art, von: r2(suche(K, von)), bis: r2(suche(K, bis)), ...w }));
  for (const z of zusatz) ab.push({ art: z.art, von: r2(suche(K, z.von)), bis: r2(suche(K, z.bis)), ...z.werte });
  const rel = (s) => (((s - start + 0.05) % K.L) + K.L) % K.L;
  ab.sort((a, b) => rel(a.von) - rel(b.von));
  ab[0].von = start; ab[ab.length - 1].bis = start;
  const def = { punkte, start, abschnitte: ab, reibung: plan.reibung, luft: plan.luft, glaettung: plan.glaettung, wagen: plan.wagen, wagenLaenge: plan.wagenLaenge,
    rollen: figuren.filter((f) => f.art === 'rolle').map((f) => ({ bei: r2(suche(K, f.bei)), laenge: f.laenge, grad: f.grad, name: f.name })),
    kopf: figuren.filter((f) => f.art === 'kopf').map((f) => ({ bei: r2(suche(K, f.bei)), laenge: f.laenge, name: f.name })) };
  return { def, K };
}

// Antriebe setzen, wo der Zug sonst stehen bliebe: vom Punkt, an dem er auf das Antriebstempo abgefallen ist, bis über die nächste Kuppe.
export function antriebe(plan, punkte, zusatz, figuren) {
  for (let lauf = 0; lauf < 30; lauf++) {
    const { def, K } = definiere(plan, punkte, zusatz, figuren), P = profil(def, K);
    if (P.steht < 0) return { def, K, P };
    const tempo = plan.antrieb || 3.5, { m, ds, q0 } = P;
    let a = P.steht; while (a > 0 && P.v[a] < tempo && P.ab[a - 1] < 0) a--;
    let e = P.steht; const lang = Math.ceil((plan.wagen * plan.wagenLaenge) / 2 / ds);
    while (e < m - 1 && (K.tz[(q0 + e) % m] > 0 || e < P.steht + 2) && P.ab[e] < 0) e++;
    e = Math.min(m - 1, e + lang); while (e > a + 2 && P.ab[e] >= 0) e--;
    const ort = (i) => punktZahl(K, (q0 + i) * ds);
    zusatz.push({ art: 'lift', von: ort(a), bis: ort(e), werte: { tempo, auto: true, name: 'Antrieb (Reibräder)' } });
  }
  throw new Error('Antriebe: nach 30 Läufen steht der Zug immer noch');
}

// Verstöße gegen die Grenzwerte als Liste von Schritten (mit Art), Reserve in g
export function verstoesse(P, reserve = 0) {
  const aus = [];
  for (let i = 0; i <= P.m; i++) {
    if (P.gvMax[i] > GRENZE.hoch - reserve) aus.push({ i, art: 'hoch', wert: P.gvMax[i] });
    else if (P.gvMin[i] < GRENZE.tief + reserve) aus.push({ i, art: 'tief', wert: P.gvMin[i] });
    else if (P.gqMax[i] > GRENZE.quer - reserve) aus.push({ i, art: 'quer', wert: P.gqMax[i] });
  }
  return aus;
}

export function kennzahlen(P) {
  const M = P.max, s = (i) => r2(((P.q0 + i) % P.m) * P.ds);
  return { laenge: r2(P.L), fahrzeit: r2(P.zeit), tempoKmh: r2(M.tempo * 3.6), tempoBei: s(M.tempoBei), gHoch: r2(M.hoch), gHochBei: s(M.hochBei), gTief: r2(M.tief), gTiefBei: s(M.tiefBei),
    gQuer: r2(M.quer), gQuerBei: s(M.querBei), gLaengs: r2(M.laengs), gBremse: r2(M.bremse), inversionen: P.inversionen, hoehe: r2(Math.max(...P.K.z)), tiefe: r2(Math.min(...P.K.z)) };
}
export { G };

// ── Rundung der Quelle ausgleichen ──────────────────────────────────────────────────────────────────────────────────────
// Die Verlaufspunkte der Karte sind auf 0,1 m gerundet. Ein Spline genau durch solche Punkte zittert in der Krümmung
// (bei 20 m/s rund 1 g Rauschen). Ausgleich: Punkte so wenig wie möglich verschieben, dass die Krümmung von Punkt zu Punkt
// ruhig läuft (Straffunktion auf die Änderung der Krümmung). Die Stärke wird so gewählt, dass die mittlere Verschiebung
// der Rundung entspricht (0,05 m): Mehr als die Rundung nimmt der Ausgleich nicht weg.
function loese(A, b) { // Gauß mit Spaltenpivot, A wird zerstört; b: Spalten als Array von Vektoren
  const n = A.length, k = b.length;
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    if (p !== i) { [A[i], A[p]] = [A[p], A[i]]; for (const v of b) [v[i], v[p]] = [v[p], v[i]]; }
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / A[i][i]; if (!f) continue; for (let c = i; c < n; c++) A[r][c] -= f * A[i][c]; for (const v of b) v[r] -= f * v[i]; }
  }
  for (const v of b) for (let i = n - 1; i >= 0; i--) { let s = v[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * v[c]; v[i] = s / A[i][i]; }
  return b;
}
export function rundungAusgleichen(punkte, ziel = 0.05) {
  const n = punkte.length, h = punkte.map((p, i) => { const q = punkte[(i + 1) % n]; return Math.max(0.3, Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])); });
  const C = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) { const a = h[(i - 1 + n) % n], b = h[i]; C[i][(i - 1 + n) % n] += 2 / (a * (a + b)); C[i][i] -= 2 / (a * b); C[i][(i + 1) % n] += 2 / (b * (a + b)); }
  const M = Array.from({ length: n }, (_, i) => { const r = new Float64Array(n), j = (i + 1) % n; for (let c = 0; c < n; c++) r[c] = (C[j][c] - C[i][c]) / h[i]; return r; });
  const MtM = Array.from({ length: n }, () => new Float64Array(n));
  for (let r = 0; r < n; r++) { const z = M[r]; for (let i = 0; i < n; i++) if (z[i]) for (let j = 0; j < n; j++) if (z[j]) MtM[i][j] += z[i] * z[j]; }
  const mit = (lam) => {
    const A = MtM.map((z, i) => { const r = Float64Array.from(z, (x) => x * lam); r[i] += 1; return r; });
    const sp = loese(A, [0, 1, 2].map((k) => Float64Array.from(punkte, (p) => p[k])));
    const neu = punkte.map((_, i) => [sp[0][i], sp[1][i], sp[2][i]]);
    return { neu, rms: Math.sqrt(neu.reduce((s, p, i) => s + (p[0] - punkte[i][0]) ** 2 + (p[1] - punkte[i][1]) ** 2 + (p[2] - punkte[i][2]) ** 2, 0) / n) };
  };
  let lo = -2, hi = 8, best = mit(1);
  for (let it = 0; it < 18; it++) { const mid = (lo + hi) / 2, e = mit(10 ** mid); if (e.rms > ziel) hi = mid; else { lo = mid; best = e; } }
  return best.neu;
}

// ── Punkte verschieben, bis die Grenzwerte halten ───────────────────────────────────────────────────────────────────────
// Zwei Stufen. Erst die Eingriffe des Plans (eingriffe: Bogen verschieben oder aufweiten, von Hand gesetzt und begründet).
// Dann selbsttätig: An jeder Stelle mit Verstoß rückt der Verlaufspunkt ein Stück zur Sehne seiner Nachbarn. Das nimmt
// Knicke weg und macht Bögen weiter, indem sie mehr von den angrenzenden Geraden verbrauchen. Feste Punkte bleiben stehen.
// Alle fünf Läufe wird die Krümmung wieder beruhigt. Bleibt etwas offen, bricht das Werkzeug ab.
const glockig = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// Sturztal: Bogen nach einem senkrechten Sturz, gerechnet auf gleichbleibende Last (soll g) aus der Fallhöhe.
// Ebene: y nach vorn, z nach oben. Rückgabe: dichter Linienzug vom Startpunkt auf der Senkrechten bis zum Zielpunkt am Anstieg.
function sturztal({ y0, zStart, zBoden, hoehe, soll, ziel, anlauf = 10 }) {
  const D = 0.05, kr = (z, th, weg, rest) => { const v2 = 2 * G * (hoehe - z) * 0.97, c = Math.cos(th), r = Math.min(1, weg / anlauf, rest / anlauf); return Math.max(0, (c + (soll - c) * glockig(r)) - c) * G / v2; };
  const ab = (zt) => { let y = y0, z = zt, th = -Math.PI / 2, weg = 0; const L = [[y, z]]; while (th < 0 && weg < 200) { th += kr(z, th, weg + 0.5, 99) * D; y += Math.cos(th) * D; z += Math.sin(th) * D; weg += D; L.push([y, z]); } return { L, weg }; };
  let lo = zBoden, hi = zStart; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2, e = ab(mid).L; if (e[e.length - 1][1] > zBoden) hi = mid; else lo = mid; }
  const A = ab((lo + hi) / 2), yb = A.L[A.L.length - 1][0];
  const auf = (beta) => { // vom Boden bis zur Steigung beta; im letzten Drittel läuft die Last aus
    let y = yb, z = zBoden, th = 0; const L = [];
    while (th < beta - 1e-4 && L.length < 6000) { const v2 = 2 * G * (hoehe - z) * 0.97, c = Math.cos(th), u = th / beta, w = u < 0.7 ? 1 : 0.2 + 0.8 * (1 - glockig((u - 0.7) / 0.3)); th = Math.min(beta, th + w * (soll - c) * G / v2 * D); y += Math.cos(th) * D; z += Math.sin(th) * D; L.push([y, z]); }
    return L;
  };
  let bl = 0.3, bh = 1.5, B;
  for (let i = 0; i < 40; i++) { const beta = (bl + bh) / 2; B = auf(beta); const e = B[B.length - 1], quer = (ziel[0] - e[0]) * Math.sin(beta) - (ziel[1] - e[1]) * Math.cos(beta); if (quer < 0) bl = beta; else bh = beta; }
  const e = B[B.length - 1], lang = Math.hypot(ziel[0] - e[0], ziel[1] - e[1]), L = [];
  for (let z = zStart; z > A.L[0][1]; z -= D) L.push([y0, z]);
  L.push(...A.L, ...B);
  for (let d = D; d < lang; d += D) L.push([e[0] + (ziel[0] - e[0]) * d / lang, e[1] + (ziel[1] - e[1]) * d / lang]);
  L.push(ziel);
  return { L, yBoden: yb, zSenkrecht: A.L[0][1], steigung: (bl + bh) / 2 * 180 / Math.PI, gerade: lang };
}
export function eingreifen(plan, punkte, K, grund, gebaut = new Set()) {
  for (const e of plan.eingriffe || []) {
    if (e.art === 'tal') {
      const von = naechsterPunkt(K, suche(K, e.von)), bis = naechsterPunkt(K, suche(K, e.bis)), n = punkte.length, lang = (bis - von + n) % n, a = punkte[von], z = punkte[bis];
      const T = sturztal({ y0: a[1], zStart: a[2], zBoden: e.boden, hoehe: e.hoehe, soll: e.soll, ziel: [z[1], z[2]] }), cum = [0];
      for (let i = 1; i < T.L.length; i++) cum.push(cum[i - 1] + Math.hypot(T.L[i][0] - T.L[i - 1][0], T.L[i][1] - T.L[i - 1][1]));
      let f = 0;
      for (let j = 1; j < lang; j++) { const s = cum[cum.length - 1] * j / lang; while (cum[f + 1] < s) f++; const t = (s - cum[f]) / (cum[f + 1] - cum[f]), i = (von + j) % n;
        punkte[i] = [a[0] + (z[0] - a[0]) * j / lang, T.L[f][0] + (T.L[f + 1][0] - T.L[f][0]) * t, T.L[f][1] + (T.L[f + 1][1] - T.L[f][1]) * t]; grund.set(i, e.grund); if (j < lang - 3) gebaut.add(i); }
      e.ergebnis = { yBoden: r2(T.yBoden), zSenkrecht: r2(T.zSenkrecht), steigung: r2(T.steigung), gerade: r2(T.gerade) };
      continue;
    }
    const von = naechsterPunkt(K, suche(K, e.von)), bis = naechsterPunkt(K, suche(K, e.bis)), n = punkte.length, lang = ((bis - von + n) % n), vor = e.vor ?? e.rand ?? 6, nach = e.nach ?? e.rand ?? 6;
    const mitte = e.um ? e.um : null;
    for (let j = -vor; j <= lang + nach; j++) {
      const i = (von + j + n) % n, w = j < 0 ? glockig((j + vor) / vor) : j > lang ? glockig((lang + nach - j) / nach) : 1; if (w <= 0) continue;
      const p = punkte[i];
      if (e.art === 'schieben') for (let d = 0; d < 3; d++) p[d] += w * e.um3[d];
      else if (e.art === 'weiten') { const f = 1 + (e.faktor - 1) * w; p[0] = mitte[0] + (p[0] - mitte[0]) * f; p[1] = mitte[1] + (p[1] - mitte[1]) * f; if (mitte.length > 2) p[2] = mitte[2] + (p[2] - mitte[2]) * (1 + ((e.faktorZ ?? e.faktor) - 1) * w); }
      else if (e.art === 'hoehe') p[2] = e.h + (p[2] - e.h) * (1 + (e.faktor - 1) * w);
      if (!grund.has(i)) grund.set(i, e.grund);
    }
  }
}
export function entschaerfen(plan, punkte, { reserve = 0.05, figuren = [], zusatz = [], raum = null, log = () => {} } = {}) {
  const n = punkte.length, grund = new Map(), fest = new Set(), glaettLaeufe = plan.glaetten ?? 30, RUHE = 0.05; let stand;
  { const K0 = kurve(punkte, 0.5); for (const o of plan.fest || []) fest.add(naechsterPunkt(K0, suche(K0, o))); eingreifen(plan, punkte, K0, grund, fest); }
  if (raum) {
    const K1 = kurve(punkte, 0.5), a = plan.teile[plan.teile.length - 1], von = punktZahl(K1, suche(K1, a[1])), bis = punktZahl(K1, suche(K1, plan.start)), station = new Set();
    for (let i = Math.ceil(von); i % n !== Math.ceil(bis) % n; i++) station.add(i % n);
    entflechten(punkte, { ...raum, boden: plan.boden ?? 1.5, station, grund, log });
  }
  // misst die Runde: Faktor je Verlaufspunkt für das Glätten
  const messen = () => {
    stand = antriebe(plan, punkte, zusatz, figuren);
    const { K, P } = stand, faktor = new Float64Array(n).fill(1), art = new Array(n).fill(''); let anzahl = 0;
    for (let i = 0; i < K.m; i++) {
      const q = (P.q0 + i) % K.m; let f = 1, a = '';
      if (P.ortHoch[q] > GRENZE.hoch - reserve) { f = (GRENZE.hoch - reserve - 1) / (P.ortHoch[q] - 1); a = 'vertikal über +4,5 g'; }
      if (P.ortTief[q] < GRENZE.tief + reserve) { const g = (1 + GRENZE.tief + reserve) / (1 + P.ortTief[q]); if (g < f || !a) { f = g > 0 ? g : 0.5; a = 'vertikal unter −1,2 g'; } }
      if (P.ortQuer[q] > GRENZE.quer - reserve) { const g = (GRENZE.quer - reserve) / P.ortQuer[q]; if (g < f) { f = g; a = 'seitlich über 1,2 g'; } }
      const qn = (q + 1) % K.m; if (K.tx[q] * K.tx[qn] + K.ty[q] * K.ty[qn] + K.tz[q] * K.tz[qn] < 0.966) { f = 0.5; a = 'Knick in der Strecke'; }
      if (f >= 1) continue;
      anzahl++;
      const c = naechsterPunkt(K, q * K.ds);
      for (const d of [-1, 0, 1]) { const j = (c + d + n) % n; if (f < faktor[j]) { faktor[j] = f; art[j] = a; } }
    }
    stand.offen = anzahl;
    return { faktor, art, anzahl };
  };
  // Knicke und zu enge Bögen glätten (begrenzte Zahl von Läufen, damit Hügel und Täler ihre Höhe behalten)
  let M = messen();
  for (let lauf = 0; lauf < glaettLaeufe && M.anzahl; lauf++) {
    if (!lauf) for (const a of stand.def.abschnitte) if (a.art === 'station') for (let i = 0; i < n; i++) { const d = (((stand.K.sPunkt[i] - a.von) % stand.K.L) + stand.K.L) % stand.K.L; if (d <= (((a.bis - a.von) % stand.K.L) + stand.K.L) % stand.K.L) fest.add(i); }
    const neu = punkte.map((p) => [...p]);
    for (let i = 0; i < n; i++) {
      if (M.faktor[i] >= 1 || fest.has(i)) continue;
      const pm = punkte[(i - 1 + n) % n], p = punkte[i], pp = punkte[(i + 1) % n], lam = Math.min(0.4, Math.max(0.05, 1.5 * (1 - M.faktor[i])));
      for (let d = 0; d < 3; d++) neu[i][d] = p[d] + lam * ((pm[d] + pp[d]) / 2 - p[d]); // Mitte der Nachbarn: hält die Punktabstände gleichmäßig
      if (!grund.has(i)) grund.set(i, M.art[i]);
    }
    for (let i = 0; i < n; i++) punkte[i] = neu[i];
    if (lauf % 5 === 4) { const ruhig = rundungAusgleichen(punkte, RUHE); for (let i = 0; i < n; i++) if (!fest.has(i)) punkte[i] = ruhig[i]; } // das Verschieben einzelner Punkte macht die Krümmung unruhig
    M = messen();
  }
  log(`    nach dem Glätten: ${M.anzahl} Stellen über der Grenze`);
  return { ...stand, grund, zusatz };
}
export function naechsterPunkt(K, s) {
  let lo = 0, hi = K.n - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (K.sPunkt[mid] <= s) lo = mid; else hi = mid; }
  const dl = s - K.sPunkt[lo], dh = (hi === lo ? K.L : K.sPunkt[hi]) - s;
  if (lo === K.n - 2 && s > K.sPunkt[K.n - 1]) return (K.L - s) < (s - K.sPunkt[K.n - 1]) ? 0 : K.n - 1;
  return dl <= dh ? lo : hi;
}

// ── Kreuzungen entflechten ──────────────────────────────────────────────────────────────────────────────────────────────
// Wo zwei Stücke derselben Bahn (oder eine andere Bahn) näher als 2 × 2,5 m aneinander vorbeilaufen, schneiden sich die
// Lichträume. Dazu kommen der Durchgang über begehbaren Feldern (mindest) und der Lichtraum unter dem Hallendach (decke).
// Gesucht ist die Höhenänderung dz je Verlaufspunkt mit der kleinsten zusätzlichen Krümmung, die alle Bedingungen hält:
// kleinste Quadrate über dz und seine zweite Ableitung, verletzte Bedingungen als steife Federn, die nur drücken und nie ziehen.
// Wer oben fährt, entscheidet je Begegnung die Höhe der Quelle.
export function entflechten(punkte, { hindernisse = [], boden = 1.5, decke = Infinity, mindest = () => [-Infinity, ''], station = new Set(), grund = new Map(), steife = 8000, log = () => {} } = {}) {
  const n = punkte.length, ABSTAND = 5, LUFT = 0.12, texte = { k: 'Kreuzung entflochten: Schienenmitten mindestens 5 m auseinander', w: 'Durchgang über begehbarem Feld: Unterkante des Lichtraums mindestens 5 m', g: 'Lichtraum über dem Dach eines fremden Gebäudes', d: 'Lichtraum unter dem Hallendach', b: 'Lichtraum über dem Boden' };
  const z0 = punkte.map((p) => p[2]), warum = new Array(n).fill(''), FEDER = 2e4; let erste = -1, offen = 0, seite = null;
  // Seite je Begegnung: zusammenhängende Paare (Nachbarn im Meterabstand) bilden eine Begegnung, die mittlere Höhe entscheidet
  const seiten = (paare, m, hoehe) => {
    const gr = paare.map((_, i) => i), wurzel = (i) => { while (gr[i] !== i) i = gr[i] = gr[gr[i]]; return i; }, wo = new Map(paare.map((p, i) => [p[0] * 1e6 + p[1], i]));
    paare.forEach(([x, y], i) => { for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const j = wo.get(((x + u + m) % m) * 1e6 + y + v); if (j != null) gr[wurzel(i)] = wurzel(j); } });
    const summe = new Map(); paare.forEach((p, i) => { const w = wurzel(i); summe.set(w, (summe.get(w) || 0) + hoehe(p) / (1 + p[2])); });
    return paare.map((p, i) => (summe.get(wurzel(i)) >= 0 ? 1 : -1));
  };
  for (let lauf = 0; lauf < 15; lauf++) {
    const K = kurve(punkte, 1), m = K.m, h = K.L / n, fu = [], C = []; offen = 0;
    for (let q = 0; q < m; q++) { const p = punktZahl(K, q * K.ds), i = Math.floor(p) % n, f = p - Math.floor(p); fu.push([[i, 1 - f], [(i + 1) % n, f]]); }
    const quelle = (q) => fu[q].reduce((s, [i, w]) => s + w * z0[i], 0);
    const fordere = (terme, soll, ist, art) => { if (ist < soll - LUFT + 0.02) offen++; C.push({ terme, soll: soll + Math.max(0, soll - ist) * (lauf ? 0.5 : 0), art }); }; // was der Spline zwischen den Punkten verliert, kommt oben drauf
    const paare = [], fremd = [];
    for (let x = 0; x < m; x++) for (let y = x + 1; y < m; y++) { if (Math.min(y - x, m - (y - x)) * K.ds < 20) continue; const dx = K.x[x] - K.x[y]; if (dx > ABSTAND || dx < -ABSTAND) continue; const dh = Math.hypot(dx, K.y[x] - K.y[y]); if (dh < ABSTAND) paare.push([x, y, dh]); }
    for (let x = 0; x < m; x++) hindernisse.forEach((o, j) => { const dx = K.x[x] - o[0]; if (dx > ABSTAND || dx < -ABSTAND) return; const dh = Math.hypot(dx, K.y[x] - o[1]); if (dh < ABSTAND) fremd.push([x, j, dh]); });
    seite = seiten(paare, m, ([x, y]) => quelle(x) - quelle(y));
    paare.forEach(([x, y, dh], i) => { const s = seite[i]; fordere([...fu[x].map(([p, w]) => [p, w * s]), ...fu[y].map(([p, w]) => [p, -w * s])], Math.sqrt(ABSTAND * ABSTAND - dh * dh) + LUFT, s * (K.z[x] - K.z[y]), 'k'); });
    seite = seiten(fremd, m, ([x, j]) => quelle(x) - hindernisse[j][2]);
    fremd.forEach(([x, j, dh], i) => { const s = seite[i]; fordere(fu[x].map(([p, w]) => [p, w * s]), Math.sqrt(ABSTAND * ABSTAND - dh * dh) + LUFT + s * hindernisse[j][2], s * K.z[x], 'k'); });
    for (let x = 0; x < m; x++) {
      const [mh, art] = mindest(K.x[x], K.y[x]); if (mh > -Infinity) fordere(fu[x], mh + LUFT, K.z[x], art);
      if (decke < Infinity) fordere(fu[x].map(([p, w]) => [p, -w]), -decke + LUFT, -K.z[x], 'd');
      if (quelle(x) > boden) fordere(fu[x], boden + LUFT, K.z[x], 'b');
    }
    if (!lauf) erste = offen;
    if (!offen) break;
    // innen: Menge der drückenden Federn nachführen, bis sie steht
    let dz = punkte.map((p, i) => p[2] - z0[i]), vorher = '';
    for (let innen = 0; innen < 40; innen++) {
      const A = Array.from({ length: n }, () => new Float64Array(n)), r = new Float64Array(n), g = steife / h ** 4, drueckt = [];
      for (let i = 0; i < n; i++) { A[i][i] += station.has(i) ? 400 : 1; const D = [[(i - 1 + n) % n, 1], [i, -2], [(i + 1) % n, 1]]; for (const [p, w] of D) for (const [q, v] of D) A[p][q] += g * w * v; }
      C.forEach((c, j) => { let ist = 0, s0 = 0; for (const [p, w] of c.terme) { s0 += w * z0[p]; ist += w * (z0[p] + dz[p]); } if (ist >= c.soll) return; drueckt.push(j); for (const [p, w] of c.terme) { r[p] += FEDER * w * (c.soll - s0); for (const [q, v] of c.terme) A[p][q] += FEDER * w * v; } });
      const schluessel = drueckt.join(); if (schluessel === vorher) { for (const j of drueckt) for (const [p] of C[j].terme) warum[p] = C[j].art; break; }
      vorher = schluessel; [dz] = loese(A, [r]);
    }
    for (let i = 0; i < n; i++) punkte[i][2] = z0[i] + dz[i];
  }
  for (let i = 0; i < n; i++) { if (Math.abs(punkte[i][2] - z0[i]) < 0.02 || grund.has(i)) continue; let w = ''; for (let d = 0; d < n / 2 && !w; d++) w = warum[(i + d) % n] || warum[(i - d + n) % n]; grund.set(i, texte[w] || texte.k); }
  log(`    Kreuzungen, Durchgang, Dach: ${erste} Stellen vorher, ${offen} danach`);
  return offen;
}

// Ganze Kette für eine Bahn: Rundung ausgleichen, Eingriffe, entschärfen. roh: Punkte aus PARK (bleiben unberührt).
export function baueBahn(plan, roh, opt = {}) {
  const punkte = rundungAusgleichen(roh.map((p) => [...p])), nachAusgleich = punkte.map((p) => [...p]);
  const erg = entschaerfen(plan, punkte, { figuren: plan.figuren || [], ...opt });
  return { ...erg, punkte, roh, nachAusgleich };
}
