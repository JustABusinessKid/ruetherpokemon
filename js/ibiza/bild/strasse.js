// Ibiza-Welt, Bildschicht. Straße: Verkehr nach Uhrzeit (Lieferwagen, Taxis, Mietwagen, Roller), Parkplätze, die sich füllen und leeren. Schnittstelle: ./index.js
// Der Fahrplan eines Tages steht fest (rnd aus der Tagesnummer) und ist so gelegt, dass sich nirgends zwei Fahrzeuge in die Quere kommen. Nur wenn jemand im Weg
// steht oder das Wasser kommt, hängt eine Fahrt hinterher (lag); das holt sie wieder auf. Spielregeln dazu: ../weltlauf/strasse.js
import { REG, WT, MIN_MS, rnd, hashStr, wirke } from '../kern.js';
import { ereignisZeiten } from '../uhr.js';
import { wagen, fern } from '../../quest/ibiza-life.js';

const H = hashStr('strasse'), V = 15, DT = 0.1; // Felder je Urlaubsminute (3 je Sekunde), Raster der Fahrplanprüfung in Minuten
const wochentag = tag => WT[((tag % 7) + 7) % 7];

// ---------- Wege (Felder, ausgemessen an der gebackenen Karte; Rechtsverkehr) ----------
// Linie um d nach rechts versetzen (Fahrtrichtung)
const neben = (p, d) => p.map(([x, y], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [x - (b[1] - a[1]) / l * d, y + (b[0] - a[0]) / l * d]; });
const RING = [86.69, 55.5], ring = (von, bis, r = 4.4) => { const n = Math.ceil(Math.abs(bis - von) / 15); return Array.from({ length: n + 1 }, (_, i) => { const w = (von + (bis - von) * i / n) * Math.PI / 180; return [RING[0] + r * Math.cos(w), RING[1] + r * Math.sin(w)]; }); };
const HAUPT = [[92.36, 59.52], [95.44, 62.06], [101.66, 67.04], [107.94, 71.94], [114.2, 76.87], [120.45, 81.82], [126.71, 86.75], [129.87, 89.17]];                       // Vorfahrt → Kreisel, Straßenmitte
const SUED = [[125.5, 107.6], [122.45, 112.9], [118.08, 120.37], [113.73, 127.86], [109.39, 135.35], [106.4, 140.6], [105.2, 143]];                                          // Kreisel → Strandparkplatz, Straßenmitte
const WEST = [[227, 109.54], [178, 106.55], [175.5, 106.6], [173.4, 107.2], [169.2, 107.15], [166.8, 106.4], [161.5, 106.2], [149.5, 106.1], [147.5, 105.3], [145, 103.7], [142, 102.65], [140.2, 101.6], [139.75, 100.2], [139.5, 98.6], [138.75, 97.2], [137.5, 96.2], [136.2, 95], [134.5, 94.1]];
const OST = [[130.6, 102.2], [132.5, 103.4], [134.3, 104], [136.5, 103.9], [139, 103.2], [142, 103.8], [145, 104.6], [147.5, 105.6], [149.5, 106.3], [161.5, 106.3], [164, 106.9], [170, 107.4], [174, 107.5], [178, 107.8], [227, 110.8]];
const REIN = [...WEST, [133.3, 92.6], [132.9, 91.2], [131.9, 89.9], ...neben([...HAUPT].reverse(), 0.5)], RAUS = [...neben(HAUPT, 0.5), [131, 89.6], [132.2, 90.1], [132.85, 91.1], [133, 92.4], [132.4, 94.2], [131, 95.6], [129.8, 97.4], [129.4, 99.4], [129.7, 101], ...OST];
const HOF = [[87.47, 50.1], [87.19, 48.25], [86.47, 46.4], [85.5, 45.1], [84, 44.75], [80.85, 44.9], [79.5, 44.1], [76.9, 41.7], [74.6, 39.55]];
const NORD = [[90.7, 53.6], [91.9, 52.1], [93.6, 50.3], [94.7, 48.8], [94.8, 47.2]]; // Ausfahrt → Parkplatz Nord
const GASSE = { a: [[93.9, 44.6], [90.06, 37.4]], b: [[95.2, 46], [100.6, 43.3], [100.4, 42.3], [96.6, 35.5]], c: [[93.9, 44.6], [90.06, 37.4], [90.6, 33.6], [88.4, 31.7], [87.4, 31.7], [79.9, 35.8]], d: [[93.9, 44.6], [90.06, 37.4], [89.9, 31.5], [87, 25.6], [85.4, 25.1], [77.8, 29.3], [74.6, 31]] };
const STRANDIN = [...WEST, [132.6, 94.4], [130.9, 95.5], [129.6, 97.3], [129.2, 99.5], [129, 101.6], [128.2, 103.4], [126.9, 105.2], [126.1, 106.7], [126.2, 108], [126.9, 109]], TOR = [[108.9, 146.3], [107.6, 146.7], [106.4, 146], [105.6, 144.8]];
// Punkt neben der Südstraße: t Felder südwärts, d nach links (auf den Platz zu)
const platz = (t, d) => [126.77 - 0.5 * t + 0.866 * d, 105.4 + 0.866 * t + 0.5 * d], BAHN = [platz(8, 5.9), platz(41, 5.9)];

// Freie Buchten: im Norden die leeren der gebackenen Karte (Reihenfolge, in der sie voll werden), am Strand eine Reihe entlang der Straße (unter der Brücke bleibt frei)
const mische = l => l.map((x, i) => [rnd(i, H, l.length), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
export const BUCHTEN = {
  nord: mische([['a', 92.56, 46.9], ['a', 92.68, 37.43], ['b', 101.67, 40.06], ['b', 97.91, 42.65], ['b', 95.48, 38.21], ['c', 82.74, 36.9], ['c', 85.96, 29.72], ['c', 85.08, 30.21], ['d', 85.83, 27.41], ['d', 84.06, 28.4], ['d', 85.95, 22.13], ['d', 85.06, 22.62], ['d', 84.17, 23.11], ['d', 82.4, 24.08], ['d', 79.75, 25.54], ['d', 77.09, 27], ['d', 75.32, 27.98], ['d', 74.43, 28.46]]),
  strand: mische([11, 12.3, 13.6, 14.9, 21.5, 22.8, 24.1, 25.4, 26.7, 28, 29.3, 30.6, 31.9, 33.2, 34.5, 35.8].map(t => ['s', ...platz(t, 2.9)])),
};
// Gasse bis neben die Bucht, dann hinein: [Weg bis zur Bucht, Richtung der Gasse dort]
function zurBucht([gasse, x, y]) {
  const G = gasse === 's' ? BAHN : GASSE[gasse], a = G[G.length - 2], b = G[G.length - 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), rx = (b[0] - a[0]) / l, ry = (b[1] - a[1]) / l, k = (x - a[0]) * rx + (y - a[1]) * ry;
  const f = [a[0] + rx * k, a[1] + ry * k], q = Math.hypot(x - f[0], y - f[1]), qx = (x - f[0]) / q, qy = (y - f[1]) / q;
  return { bis: [...G.slice(0, -1), [f[0] - rx * 1.2, f[1] - ry * 1.2], [f[0] - rx * 0.2 + qx * 0.5, f[1] - ry * 0.2 + qy * 0.5], [f[0] + qx * 1.4, f[1] + qy * 1.4], [x, y]], quer: [[x, y], [f[0] + qx * 1.2, f[1] + qy * 1.2], [f[0] + qx * 0.3 + rx * 0.4, f[1] + qy * 0.3 + ry * 0.4], [f[0] + rx * 1.8, f[1] + ry * 1.8]], stand: [f[0] + rx * 1.8, f[1] + ry * 1.8] };
}

// ---------- Eine Fahrt: Abschnitte nacheinander { p Linie, v Tempo, an/ab: aus dem Stand, bis zum Stand, warte: Minuten davor, r: rückwärts } ----------
const ANLAUF = 2.5; // Felder zum Anfahren und Bremsen
function abschnitt(p, o = {}) {
  p = p.filter((q, i) => !i || Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) > 0.05);
  const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const l = cum[cum.length - 1], v = o.v || V, a = Math.min(ANLAUF, l / 2.01);
  return { p, cum, l, v, a, an: !!o.an, ab: !!o.ab, warte: o.warte || 0, r: !!o.r, zeit: l / v + (o.an ? a / v : 0) + (o.ab ? a / v : 0) };
}
const strecke = (A, u) => { // Felder nach u Minuten
  const { v, a, l } = A, ab = A.zeit - u;
  if (A.an && u < 2 * a / v) return v * v * u * u / (4 * a);
  if (A.ab && ab < 2 * a / v) return l - v * v * ab * ab / (4 * a);
  return v * u - (A.an ? a : 0);
};
function auf({ p, cum, l }, s) { // Punkt auf der Linie, an den Enden geradeaus weiter
  let i = 1; while (i < cum.length - 1 && cum[i] < s) i++;
  const k = (s - cum[i - 1]) / (cum[i] - cum[i - 1]);
  return [p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k];
}
// Wo die Fahrt u Minuten nach dem Start ist: { x, y, dx, dy (Bug), steht, r, teil } | null
export function wo(f, u) {
  if (u < 0 || u > f.dauer) return null;
  let i = 0; for (; i < f.teile.length - 1 && u > f.teile[i].warte + f.teile[i].zeit; i++) u -= f.teile[i].warte + f.teile[i].zeit;
  const A = f.teile[i], w = u - A.warte, s = w <= 0 ? 0 : Math.max(0, Math.min(A.l, strecke(A, w))), h = f.art === 'liefer' ? 0.85 : f.art === 'roller' ? 0.3 : 0.6, q = auf(A, s - h), z = auf(A, s + h), l = Math.hypot(z[0] - q[0], z[1] - q[1]) || 1, r = A.r ? -1 : 1;
  return { x: (q[0] + z[0]) / 2, y: (q[1] + z[1]) / 2, dx: (z[0] - q[0]) / l * r, dy: (z[1] - q[1]) / l * r, steht: w <= 0, r: A.r, teil: i };
}
const fahrt = (art, teile, mehr) => ({ art, teile, dauer: teile.reduce((s, A) => s + A.warte + A.zeit, 0), ...mehr });

// ---------- Fahrplan eines Tages ----------
// Wie viele Taxis je Stunde (Stunde 5 bis 24): morgens wenige, abends viele, nachts vereinzelt
const TAXIS = [0, 1, 1, 2, 1, 1, 1, 1, 0, 1, 1, 1, 2, 3, 3, 3, 3, 2, 3, 1], MIET = [0, 0, 1, 2, 3, 3, 3, 2, 2, 2, 3, 3, 3, 3, 2, 1, 1, 1, 0, 1], ROLLER = [0, 1, 1, 2, 3, 3, 3, 2, 2, 2, 3, 3, 3, 3, 3, 2, 1, 1, 1, 0];
// Parkplatz Nord: Hotelgäste. Belegte Buchten am Morgen je Wochentag; an den Bustagen kommen auch die Mietwagen, am Tag darauf und samstags wird abgereist
const MORGENS = { mo: 15, di: 13, mi: 9, do: 3, fr: 15, sa: 12, so: 3 }, TAGE = Object.keys(MORGENS);
export const morgens = tag => MORGENS[wochentag(tag)]; // so viele Mietwagen stehen um halb sechs da: Danach richtet sich der Andrang
const SPERREN = [['weltlauf-reisebus', 86, 52], ['weltlauf-shuttle', 132, 103], ['weltlauf-feueralarm', 88, 60]]; // wo ein Bus oder der Löschzug steht, fährt keiner durch
const teile = {
  taxi: warte => [abschnitt([...REIN, ...ring(20, -150), ...ring(-168, -184, 4.75)], { ab: 1 }), abschnitt([...ring(-184, -196, 4.75), ...ring(-214, -302), ...RAUS], { an: 1, warte })],
  vorbei: () => [abschnitt([...REIN, ...ring(20, -120), ...ring(-140, -230, 3.9), ...ring(-250, -302), ...RAUS])],
  liefer: warte => [abschnitt([...REIN, ...ring(20, -62), ...HOF], { ab: 1 }), abschnitt([...[...HOF].reverse(), [87.4, 51.6], ...ring(-68, -40)], { v: 9, an: 1, ab: 1, warte, r: 1 }), abschnitt([...ring(-40, -120), ...ring(-140, -230, 3.9), ...ring(-250, -302), ...RAUS], { an: 1, warte: 0.3 })],
  nordAn: b => [abschnitt([...REIN, ...ring(20, -10), ...NORD, ...zurBucht(b).bis], { ab: 1, v: 14 })],
  nordAb: b => { const z = zurBucht(b), G = GASSE[b[0]]; return [abschnitt(z.quer, { an: 1, ab: 1, v: 7, r: 1 }), abschnitt([z.stand, ...G.slice(0, -1).reverse(), ...[...NORD].reverse(), ...ring(-35, -120), ...ring(-140, -230, 3.9), ...ring(-250, -302), ...RAUS], { an: 1, warte: 0.2 })]; },
  strandAn: b => [abschnitt([...STRANDIN, ...zurBucht(b).bis], { ab: 1, v: 14 })],
  strandAb: b => { const z = zurBucht(b); return [abschnitt(z.quer, { an: 1, ab: 1, v: 7, r: 1 }), abschnitt([z.stand, BAHN[1], ...TOR, ...neben([...SUED].reverse(), 0.5), [127.6, 104.4], [129, 103], ...OST], { an: 1, warte: 0.2 })]; },
};
let tage = [];
export function fahrplan(tag) { // → { fahrten: [{ id, art, t0, dauer, teile, seed, … }] nach Startzeit, parkt: [{ x, y, dx, dy, seed, an, ab, wo }] }
  const alt = tage.find(p => p.tag === tag && p.stand === REG.stand);
  if (alt) return alt;
  const P = { tag, stand: REG.stand, fahrten: [], parkt: [] }, raster = new Map(), wt = wochentag(tag), woche = Math.floor(tag / 7), z = (n, i = 0) => rnd(tag, H, n * 100 + i);
  const eintrag = (i, e) => { const l = raster.get(i); if (l) l.push(e); else raster.set(i, [e]); };
  for (const [id, x, y] of SPERREN) { const E = REG.ereignisse.get(id); for (const t of E ? ereignisZeiten(E, tag) : []) for (let i = Math.round((t.von - 1) / DT); i < (t.bis + 1) / DT; i++) eintrag(i, [x, y, 0, 0, 2.6]); }
  const eng = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], d = Math.hypot(x, y); return d < 1 || (d < 3.4 && (a[4] ? d < a[4] : Math.abs(x * a[2] + y * a[3]) < 2.5 && Math.abs(y * a[2] - x * a[3]) < 0.82)); };
  // Fahrt zum gewünschten Zeitpunkt oder kurz danach einplanen: das erste Mal, dass sie niemandem begegnet, wo nur einer durchpasst
  function plane(f, t0, frist = 40) {
    const n = Math.floor(f.dauer / DT), spur = Array.from({ length: n + 1 }, (_, i) => { const p = wo(f, i * DT); return [p.x, p.y, p.dx, p.dy]; });
    for (let i0 = Math.round(t0 / DT), k = 0; k < frist; k++, i0 += 7) {
      if (spur.some((q, i) => raster.get(i0 + i)?.some(e => eng(e, q)))) continue;
      spur.forEach((q, i) => eintrag(i0 + i, q));
      f.t0 = i0 * DT; P.fahrten.push(f); return f;
    }
    return null; // heute nicht: Auf der Straße ist kein Platz
  }
  // Lieferwagen: morgens das Brot, dann Fisch und Wäsche; der nächste kommt, wenn der letzte weg ist. Um drei die Getränke (gaeste/personal.js: die zweite Fuhre)
  const liefere = (was, i, ab) => { const f = plane(fahrt('liefer', teile.liefer(24 + z(2, i) * 12), { was, seed: i }), ab); return f ? f.t0 + f.dauer - 8 : ab + 50; };
  ['brot', ...(z(1) < 0.5 ? ['fisch', 'waesche'] : ['waesche', 'fisch'])].reduce((ab, was, i) => liefere(was, i, ab + z(3, i) * 6), 336);
  liefere('getraenke', 3, 886);
  const stuendlich = (tab, n, baue) => tab.forEach((m, h) => { for (let i = 0; i < m; i++) { const t = (h + 5 + (i + z(n, h * 4 + i)) / m) * 60 - 11; if (t > 335) plane(baue(h * 4 + i), t); } });
  stuendlich(TAXIS, 4, i => fahrt('taxi', teile.taxi(4 + z(5, i) * 5), { seed: i }));
  // Parkplätze: Es kommt immer die nächste Bucht der Reihe dran, und wer zuletzt kam, fährt zuerst. So passt der Abend zum nächsten Morgen
  const parke = (ort, n, folge) => {
    const B = BUCHTEN[ort], voll = [], seed = i => hashStr(`${ort}${i}${woche}`) % 9973; let ab = 0;
    const hin = i => { const b = B[i], A = teile[`${ort}An`](b)[0], p = wo({ art: 'car', teile: [A], dauer: A.zeit }, A.zeit); return { ort, x: p.x, y: p.y, dx: p.dx, dy: p.dy, seed: seed(i), an: null, ab: null }; };
    for (let i = 0; i < n; i++) P.parkt.push(voll[i] = hin(i));
    for (const [t, was] of folge.sort((a, b) => a[0] - b[0])) {
      if (was > 0 && voll.length < B.length) {
        const i = voll.length, f = fahrt('car', teile[`${ort}An`](B[i]), { seed: seed(i), an: ort });
        if (plane(f, Math.max(ab, t) - f.dauer)) { ab = f.t0 + f.dauer + 1; P.parkt.push(voll[i] = { ...hin(i), an: f }); }
      } else if (was < 0 && voll.length) {
        const i = voll.length - 1, f = plane(fahrt('car', teile[`${ort}Ab`](B[i]), { seed: seed(i), ab: ort }), Math.max(ab, t));
        if (f) { ab = f.t0 + 1; voll.pop().ab = f; }
      }
    }
  };
  const mal = (n, a, b, was, k) => Array.from({ length: n }, (_, i) => [(a + (b - a) * (i + z(k, i)) / n) * 60, was]);
  const heute = MORGENS[wt], morgen = MORGENS[TAGE[(TAGE.indexOf(wt) + 1) % 7]], bus = morgen > heute;
  parke('nord', heute, [...mal(2, 8.2, 9.8, -1, 6), ...mal(2, 17.2, 19, 1, 7), ...(bus ? mal(morgen - heute, 11.2, 16.8, 1, 8) : mal(heute - morgen, 9.8, 13, -1, 8))]);
  // Strandparkplatz: Tagesgäste. Vormittags voll, abends leer; am Wochenende und an den Bustagen mehr
  const gaeste = 7 + (bus ? 4 : 0) + (wt === 'sa' || wt === 'so' ? 3 : 0) + Math.floor(z(9) * 2);
  parke('strand', 0, [...mal(gaeste, 9, 12.5, 1, 10), ...mal(gaeste, 16.5, 20.5, -1, 11)]);
  stuendlich(ROLLER, 12, i => fahrt('roller', teile.vorbei(), { seed: i + tag % 50 }));
  stuendlich(MIET, 13, i => fahrt('car', teile.vorbei(), { seed: i + tag % 50 }));
  P.fahrten.sort((a, b) => a.t0 - b.t0).forEach((f, i) => { f.id = i; });
  tage = [P, ...tage].slice(0, 2);
  return P;
}

// ---------- Was gerade fährt ----------
let S = { tag: null, min: 0, lag: new Map(), k: new Map(), wut: new Map(), flut: false };
const lagVon = f => S.lag.get(f.id) || 0;
const uhr = L => { if (S.tag !== L.tag || L.min < S.min - 1 || L.min > S.min + 4) S = { tag: L.tag, min: L.min, lag: new Map(), k: new Map(), wut: new Map(), flut: !!L.wetter?.flut }; }; // neuer Tag oder Zeitsprung: alles wieder nach Plan. Punkte fragen mit der Lage vom letzten Schritt, die ist ein paar Hundertstel älter: Das ist kein Sprung
export function unterwegs(L) { // → [{ f, …wo() }]
  uhr(L);
  const out = [];
  for (const f of fahrplan(L.tag).fahrten) { if (f.t0 > L.min) break; const p = wo(f, L.min - f.t0 - lagVon(f)); if (p) out.push({ f, ...p }); }
  return out;
}
const weg = f => !f || S.min - f.t0 - lagVon(f) > f.dauer;
export const parkend = L => (uhr(L), fahrplan(L.tag).parkt.filter(q => (!q.an || L.min - q.an.t0 - lagVon(q.an) > q.an.dauer) && (!q.ab || q.ab.t0 > L.min)));
// Fährt gleich vor (in den nächsten m Minuten) oder hält gerade: { f, x, y, steht … } | null. Taxi: vor der Lobby; Lieferwagen: im Hof, f.was = Ladung
export const naht = (L, art, m = 3) => (L.wetter?.flut ? null : unterwegs(L).find(q => q.f.art === art && (q.teil ? q.teil === 1 && q.steht : q.f.t0 + q.f.teile[0].zeit + lagVon(q.f) - L.min < m)) || null);
export const haelt = (L, art) => naht(L, art, 0);
export const endet = (L, f) => f.t0 + f.teile[0].zeit + f.teile[1].warte + lagVon(f) - L.min; // so viele Minuten steht er noch
export const naechste = (L, art) => { const q = L.wetter?.flut ? null /* wann es wieder fährt, weiß keiner */ : fahrplan(L.tag).fahrten.find(f => f.art === art && f.t0 + f.teile[0].zeit + lagVon(f) > L.min); return q ? { um: q.t0 + q.teile[0].zeit + lagVon(q), was: q.was } : null; }; // wann das nächste vorfährt

const SAGT = { taxi: ['Señor! Ich arbeite hier!', 'Einsteigen oder aussteigen. Nicht stehen.'], liefer: ['Der Fisch wartet nicht!', 'Dann gibt es eben kein Brot.'], car: ['Hallo? Vollkasko, aber trotzdem!', 'Das Navi sagt: geradeaus. Durch dich.'], roller: ['Mimimip!', 'Ich bin im Urlaub, ich hab’s eilig!'] };
const HUPE = { taxi: 392, liefer: 175, car: 330, roller: 620 };
export default { id: 'strasse', karten: ['out'],
  takt(c, dt) { // hier hängt eine Fahrt hinterher, solange jemand im Weg steht oder Wasser auf der Straße ist
    const L = c.L; uhr(L);
    const dm = L.min - S.min, flut = !!L.wetter?.flut, sicht = (p, m) => p.x > c.view.x0 - m && p.x < c.view.x1 + m && p.y > c.view.y0 - m && p.y < c.view.y1 + m;
    S.min = L.min;
    if (dm <= 0) return;
    const alle = unterwegs(L), leute = (c.v?.st?.units || []).map(q => c.v.upos(q));
    for (const q of alle) {
      const { f } = q, nah = sicht(q, 5), r = q.r ? -1 : 1, lang = f.art === 'liefer' ? 1.3 : f.art === 'roller' ? 0.5 : 0.95;
      let lag = lagVon(f), k = S.k.get(f.id) ?? 1, wer = null;
      if (nah && !q.steht) { // drei Felder voraus: jemand von uns, oder ein Fahrzeug, das eher losgefahren ist und selbst hinterherhängt
        const vor = (p, l, b) => { const x = p.x - q.x, y = p.y - q.y, s = (x * q.dx + y * q.dy) * r, t = Math.abs(y * q.dx - x * q.dy); return s > 0 && s < lang + l && t < b; };
        wer = leute.find(p => vor(p, 1.7, 0.75)) ? 'wir' : alle.some(p => p.f.id < f.id && (S.lag.get(p.f.id) || lag) && p.dx * q.dx + p.dy * q.dy > 0.3 && vor(p, 2.2, 0.7)) ? 'auto' : null;
      }
      k = Math.max(0, Math.min(1, k + (flut || wer ? -dm * MIN_MS / 260 : dm * MIN_MS / 700))); S.k.set(f.id, k); // Bremsweg und Anfahren, nach der Uhr: dt ist bei wenigen Bildern je Sekunde gekappt, dann bremste er zu spät und fuhr durch die Gruppe
      if (k < 1) lag += dm * (1 - k);
      else if (lag > 0) { const jetzt = wo(f, L.min - f.t0); lag = !nah && (!jetzt || !sicht(jetzt, 4)) ? 0 : Math.max(0, lag - dm * 0.5); } // außer Sicht ist die Verspätung vergessen, sonst fährt er etwas schneller
      S.lag.set(f.id, lag);
      if (wer !== 'wir') { if (S.wut.get(f.id) && k >= 1) S.wut.set(f.id, 0); continue; }
      const w = S.wut.get(f.id) || 0, neu = w + dt; S.wut.set(f.id, neu);
      for (const [i, ab] of [1500, 7000].entries()) if (w < ab && neu >= ab) {
        c.blase?.({ x: q.x, y: q.y }, SAGT[f.art][i]);
        const k = wirke({ ton: [{ f: HUPE[f.art], type: 'square', t: 0.12, g: 0.1 }, { f: HUPE[f.art], type: 'square', t: 0.3, g: 0.1 }], laune: i ? -2 : 1, ...(i && (f.art === 'liefer' || f.art === 'taxi') && { ruf: { personal: -1 } }) }, c.kx());
        c.fertig?.(k);
      }
    }
  },
  boden(g, c) {
    const { view: v, TILE: T, L } = c, hier = (p, m = 2) => p.x > v.x0 - m && p.x < v.x1 + m && p.y > v.y0 - m && p.y < v.y1 + m;
    if (v.x1 > 141 && v.x0 < 149 && v.y1 > 103 && v.y0 < 106) maleFlicken(g, T);
    const an = (c.hell?.dunkel || 0) > 0.12 || !!L.wetter?.regen;
    if (v.x1 > 106 && v.x0 < 126 && v.y1 > 112 && v.y0 < 140) for (const b of BUCHTEN.strand) if (hier({ x: b[1], y: b[2] })) for (const d of [-0.65, 0.65]) { const x = b[1] - 0.5 * d, y = b[2] + 0.866 * d; g.save(); g.translate(x * T, y * T); g.rotate(Math.PI / 6); g.fillStyle = 'rgba(240,238,228,.55)'; g.fillRect(-32, -1, 64, 2); g.restore(); } // Linien
    for (const q of parkend(L)) if (hier(q)) wagen(g, q.x * T, q.y * T, q.dx, q.dy, 'car', q.seed);
    for (const q of unterwegs(L)) if (hier(q, 5)) {
      const x = q.x * T, y = q.y * T, bruecke = q.x > 107 && q.x < 126 && q.y > 109 && q.y < 131; // die Holzbrücke liegt auf der gebackenen Karte: Darunter ist das Auto weg
      if (bruecke) { g.save(); g.beginPath(); g.rect(x - 90, y - 90, 180, 180); BRUECKE.forEach(([a, b], i) => (i ? g.lineTo(a * T, b * T) : g.moveTo(a * T, b * T))); g.closePath(); g.clip('evenodd'); }
      if (an) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,240,190,${(0.2 - i * 0.035) * Math.max(0.5, c.hell?.dunkel || 0)})`; g.save(); g.translate(x, y); g.rotate(Math.atan2(q.dy, q.dx)); g.fillRect((q.f.art === 'liefer' ? 40 : q.f.art === 'roller' ? 14 : 29) + i * 16, -9 - i * 5, 16, 18 + i * 10); g.restore(); } // Lichtkegel
      wagen(g, x, y, q.dx, q.dy, q.f.art, q.f.seed, an, q.steht || (S.k.get(q.f.id) ?? 1) < 0.95);
      if (bruecke) g.restore();
    }
  },
  licht: c => unterwegs(c.L).filter(q => q.x > c.view.x0 - 6 && q.x < c.view.x1 + 6 && q.y > c.view.y0 - 6 && q.y < c.view.y1 + 6).flatMap(({ x, y, dx, dy, f, steht: s }) => [
    [x + dx * 2.6, y + dy * 2.6, 2.4, [1, 0.94, 0.78], 0.75], ...(f.art === 'roller' ? [] : [[x + dx * 4.6, y + dy * 4.6, 2.8, [1, 0.94, 0.78], 0.45]]), [x - dx * 1.3, y - dy * 1.3, 1.1, [1, 0.25, 0.18], s ? 0.6 : 0.35], ...(f.art === 'taxi' ? [[x, y, 0.9, [1, 0.8, 0.3], 0.5]] : [])]),
};
const BRUECKE = [[109.7, 111.8], [110.6, 112.3], [124.4, 126.9], [123.1, 128.1], [109.1, 113.2]];
// Am Kreisel stehen sechs gebackene Autos quer auf der Fahrbahn: Asphalt und Pflaster darüber, sonst käme hier niemand durch
const oben = x => Math.max(103.6, 103.22 + (x - 146.6) * 0.27), unten = x => 104.34 + (x - 140.9) * 0.289; // Kanten der Fahrbahn, ausgemessen
const KRUEMEL = Array.from({ length: 70 }, (_, i) => { const x = (i % 2 ? 141.1 : 145.5) + rnd(i, H, 1) * 3.4; return [x, oben(x) + 0.05 + rnd(i, H, 2) * (Math.min(105.7, unten(x)) - oben(x) - 0.1), i % 5 ? '#50555C' : '#6E737A']; });
function maleFlicken(g, T) {
  const F = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(Math.round(x * T), Math.round(y * T)) : g.moveTo(Math.round(x * T), Math.round(y * T)))); g.closePath(); g.fill(); }, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x * T), Math.round(y * T), w, h); };
  F('#E9DDC0', [141.05, 104.3], [144.6, 105.3], [144.6, 105.72], [143, 105.8], [141.05, 105.62]);
  const nah = !fern(g); // Fugen und Krümel sind von weitem kleiner als ein Bildpunkt
  if (nah) for (let i = 0; i < 9; i++) { const x = 141.35 + i * 0.42; R('#D9C7A2', x, unten(x) + 0.12, 1, Math.round((105.62 - unten(x) - 0.12) * T)); }
  if (nah) R('#D9C7A2', 141.05, 104.95, 40, 1), R('#D9C7A2', 141.05, 105.3, 88, 1);
  F('#5B6067', [141.05, 103.6], [144.6, 103.6], [144.6, unten(144.6)], [141.05, unten(141.05)]); F('#5B6067', [145.42, 103.6], [147.9, 103.6], [148.95, 103.85], [148.95, 105.8], [145.42, 105.68]);
  if (nah) for (let x = 141.05; x < 144.6; x += 0.125) R('#3C4046', x, unten(x), 4, 1);
  if (nah) for (const [x, y, c] of KRUEMEL) R(c, x, y, 2, 1);
  for (const x of [143.4, 145.2, 147]) for (let i = 0; i < 6; i++) R('#ECEADF', x + i * 0.14, 103.72 + (x - 143.4 + i * 0.14) * 0.29, 5, 2);
}
