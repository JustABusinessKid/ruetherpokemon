// Ibiza-Welt, Paket „gaeste“: Sport auf den Plätzen. Tennisliga, Playa-Cup (vier gegen vier), Korbball, Doppel, Volleyball und Minigolf.
// Jede Partie ist aus Tag und rnd() vorausgerechnet: eine Liste von Ballkontakten { t, w, a, b, h, … } auf dem Platz. Stand, Ball und Laufwege
// folgen allein aus der Uhr, darum sehen beide Spieler denselben Ballwechsel. Gemalt wird in ../bild/sport.js.
// Mitmachen: zuschauen, wetten (Barry), Ball zurückwerfen, einspringen, einen aus der Liga herausfordern, Tabelle über die Woche.
import { REG, WT, TAG0, MIN_MS, rnd, hashStr, minuten, gilt, wirke, chance, traegt, ziele } from '../kern.js';
import { ereignisZeiten, tagBeginn } from '../uhr.js';
import { windVon } from '../wind.js';
import { SONNE, einer, figur, wetter, am, WEG, heim } from './bau.js';

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
// ---------- Plätze: Mitte, Drehung, halbe Länge und Breite in Feldern, wie gemalt (tools/ibiza). a = längs, b = quer. fund = dahin fliegen Bälle über den Zaun ----------
export const PLATZ = {
  'tennis-sand': { x: 116.01, y: 154.98, w: 0.479, hu: 7.52, hv: 4, fund: [109.5, 147.5] },
  'tennis-nord': { x: 104.99, y: 24.58, w: -0.499, hu: 7.14, hv: 3.72, fund: [113.5, 28.5] },
  fussball: { x: 92.59, y: 14.28, w: -0.507, hu: 7.16, hv: 3.45, fund: [99.5, 17.5] },
  multisport: { x: 96.15, y: 20.56, w: -0.499, hu: 7.14, hv: 3.72, fund: [89.5, 25.5] },
  volleyball: { x: 88.8, y: 179.2, w: 0.05, hu: 3.6, hv: 1.8, fund: [92.5, 182.5] },
};
for (const P of Object.values(PLATZ)) { P.c = Math.cos(P.w); P.s = Math.sin(P.w); }
export const punkt = (P, a, b) => [P.x + a * P.c - b * P.s, P.y + a * P.s + b * P.c];
export const lokal = (P, x, y) => [(x - P.x) * P.c + (y - P.y) * P.s, (y - P.y) * P.c - (x - P.x) * P.s];
const NETZ = 4.754, TOR = 6.68, KORB = 6.22; // Grundlinie im Tennis, Torlinie im Fußball, Korb
const dir = s => (s ? 1 : -1); // Seite 0 steht bei a < 0

// ---------- Rechnen: K = Kontakte (w = Spieler, −1 niemand; p = Bogen, auf = Aufprall unterwegs, ende = letzter des Ballwechsels), R = Ballwechsel ----------
const zufall = seed => { let n = 0; return () => rnd(seed, ++n, 5); };
const PKT = ['0', '15', '30', '40'];
function tennis(D, { kurz = false } = {}) { // kurz: Je Ballwechsel ein Spiel (die eigene Partie dauert für den Zuschauer zwanzig Sekunden)
  const z = zufall(D.seed), n = D.n, K = [], R = [], idx = (s, j) => s * n + (j % n), pkt = [0, 0], sp = [0, 0], sz = [0, 0], X = lokal(PLATZ[D.ort], ...PLATZ[D.ort].fund);
  const spiel = s => { pkt[0] = pkt[1] = 0; if (++sp[s] === 4 && !kurz) { sz[s]++; sp[0] = sp[1] = 0; } };
  let t = 2600, auf = z() < 0.5 ? 0 : 1, nr = 0;
  const st = () => [0, 1].map(s => [...(kurz ? [sp[s]] : [sz[s], sp[s], pkt[0] >= 3 && pkt[1] >= 3 ? (pkt[s] > pkt[1 - s] ? 'A' : '40') : PKT[Math.min(3, pkt[s])]])]);
  while (kurz ? Math.max(...sp) < 3 : t + 9500 < D.dur) {
    const t0 = t, br = nr % 2 ? 0.9 : -0.9, wind = 0.02 * (D.wind || 0);
    let s = auf, j = nr % n, sieger = 0, wie = '', schlaege = 0;
    K.push({ t, w: idx(s, j), a: dir(s) * (NETZ + 0.15), b: dir(s) * br, h: 1, p: 0.12, auf: 0.74 });
    t += 680; s = 1 - s; j = nr;
    K.push({ t, w: idx(s, j), a: dir(s) * (4.3 + z() * 0.8), b: dir(s) * br * (0.7 + z() * 0.6), h: 0.42, p: 0.3, auf: 0.7 });
    for (;;) {
      const r = z(), g = 1 - s, fehler = (kurz ? 0.28 : 0.13) + wind - ((D.kraft?.[s] ?? 0.5) - 0.5) * 0.22, gut = 0.08 + (D.kraft?.[s] ?? 0.5) * 0.09 + (kurz ? 0.1 : 0), v = K[K.length - 1];
      schlaege++;
      if (r < fehler || schlaege > 13 || (!kurz && t + 6500 > D.dur)) { // zum Abpfiff ist der letzte Ball tot
        const q = z(); sieger = g;
        if (q < 0.06 && !kurz) { wie = 'zaun'; v.p = 2.4; v.auf = 0; t += 1500; K.push({ t, w: -1, a: X[0], b: X[1], h: 0 }); }
        else if (q < 0.45) { wie = 'netz'; v.p = 0.1; v.auf = 0; t += 480; K.push({ t, w: -1, a: dir(s) * 0.12, b: v.b * 0.5, h: 0.12 }); }
        else { wie = 'aus'; v.auf = 0; t += 950; K.push({ t, w: -1, a: dir(g) * (NETZ + 0.35 + z()), b: (z() * 2 - 1) * 2.1, h: 0 }); }
        break;
      }
      if (r < fehler + gut) { sieger = s; wie = 'punkt'; v.auf = 0.6; t += 760; K.push({ t, w: -1, a: dir(g) * (NETZ + 0.9), b: (z() < 0.5 ? -1 : 1) * (1.5 + z() * 0.4), h: 0.25 }); break; }
      const vorn = n > 1 && z() < 0.22, lob = !vorn && z() < 0.08; // im Doppel geht der am Netz dazwischen
      if (lob) v.p = 1.5; if (vorn) v.auf = 0;
      t += lob ? 1500 : vorn ? 520 : 820 + z() * 260; s = g; j = vorn ? j + 1 : n > 1 ? (z() < 0.6 ? j : j + 1) : 0;
      K.push(vorn ? { t, w: idx(s, j), a: dir(s) * 1.7, b: (z() * 2 - 1) * 1.6, h: 0.6, p: 0.15, auf: 0.66 } : { t, w: idx(s, j), a: dir(s) * (3.3 + z() * 1.9), b: (z() * 2 - 1) * (n > 1 ? 2 : 1.6), h: 0.4, p: 0.32, auf: 0.7 });
    }
    K[K.length - 1].ende = true; nr++;
    if (kurz) { spiel(sieger); auf = 1 - auf; } else if (++pkt[sieger] >= 4 && pkt[sieger] - pkt[1 - sieger] > 1) { spiel(sieger); auf = 1 - auf; nr = 0; wie = 'spiel'; }
    R.push({ t0, t1: t, sieger, wie, st: st() });
    t += kurz ? 1100 : wie === 'spiel' ? 4200 : 2500;
  }
  if (sz[0] === sz[1] && sp[0] === sp[1]) { const r = R[R.length - 1]; spiel(r.sieger); r.wie = 'spiel'; r.st = st(); } // Gleichstand, wenn die Zeit um ist: Der letzte Ballwechsel entscheidet, und man sieht es am Stand
  return { K, R, dur: t, sieger: (sz[0] - sz[1] || sp[0] - sp[1]) > 0 ? 0 : 1, kopf: kurz ? ['Spiele'] : ['Satz', 'Sp', 'Pkt'] };
}
function ballspiel(D) { // Fußball und Korbball: Ein Angriff ist eine Kette von Pässen, bis einer schießt oder der andere dazwischengeht
  const z = zufall(D.seed), korb = D.art === 'korbball', n = D.n, K = [], R = [], P = PLATZ[D.ort], G = korb ? KORB : TOR, X = lokal(P, ...P.fund), tor = [0, 0], st = () => tor.map(x => [x]);
  let t = 2600, s = z() < 0.5 ? 0 : 1, a = 0, b = 0, t0 = t;
  const h = korb ? 0.4 : 0.05, feld = () => (korb ? Math.floor(z() * n) : 1 + Math.floor(z() * (n - 1))), torw = q => q * n;
  let w = feld();
  const kontakt = x => { K.push({ t, w: s * n + w, a, b, h, p: korb ? 0.2 : 0.06, ...x }); };
  const ende = (wie, pause, sieger, x) => { K.push({ t, w: -1, h: 0, ende: true, ...x }); R.push({ t0, t1: t, sieger, wie, st: st() }); t += pause; t0 = t; };
  kontakt();
  while (t + 7000 < D.dur) {
    const vor = dir(1 - s), v = K[K.length - 1], weit = G - vor * a; // vor: dahin greift die Seite an
    if (weit < (korb ? 3.4 : 4.2) && z() < 0.55 || weit < 1.5) {
      const r = z(), kraft = ((D.kraft?.[s] ?? 0.5) - 0.5) * 0.3;
      if (korb) {
        const drei = weit > 2.7, rein = r < (drei ? 0.34 : 0.5) + kraft; v.p = 1.1; v.h = 0.8; t += 820;
        if (rein) { tor[s] += drei ? 3 : 2; ende(drei ? 'dreier' : 'korb', 1500, s, { a: vor * G, b: 0, h: 1.2 }); s = 1 - s; w = feld(); a = vor * (G + 0.1); b = 0.6; kontakt(); continue; }
        K.push({ t, w: -1, a: vor * G, b: 0, h: 1.25, p: 0.35 }); if (z() < 0.65) s = 1 - s; w = feld(); a = vor * (G - 0.9); b = z() * 1.8 - 0.9; t += 560; kontakt({ h: 0.6 }); continue;
      }
      v.p = r < 0.94 ? 0.25 : 2.2;
      if (r < 0.21 + kraft) { t += 460; tor[s]++; ende('tor', 4200, s, { a: vor * (TOR + 0.25), b: z() - 0.5, h: 0.05 }); s = 1 - s; w = feld(); a = b = 0; kontakt(); continue; }
      if (r < 0.6) { t += 460; s = 1 - s; w = 0; a = vor * (TOR - 0.3); b = (z() - 0.5) * 1.1; kontakt({ h: 0.3, gehalten: true }); t += 900; a -= vor * 0.4; kontakt({ p: 0.7 }); }
      else { t += r < 0.94 ? 620 : 1500; if (r < 0.94) ende('aus', 1900, 1 - s, { a: vor * (TOR + 0.5), b: (z() < 0.5 ? -1 : 1) * (0.85 + z() * 1.2) }); else ende('zaun', 2400, 1 - s, { a: X[0], b: X[1] }); s = 1 - s; w = 0; if (korb) w = feld(); a = vor * (TOR - 0.7); b = 0; kontakt({ p: 0.7 }); }
      continue;
    }
    if (z() < 0.35 && !(w === 0 && !korb)) { a = clamp(a + vor * (0.5 + z() * 0.6), -G + 1.2, G - 1.2); b = clamp(b + (z() - 0.5) * 0.9, 1 - P.hv, P.hv - 1); t += 520; if (korb) Object.assign(v, { p: 0.12, auf: 0.5 }); kontakt(); continue; } // am Ball bleiben
    const na = clamp(a + vor * (0.4 + z() * 2.6), -G + 1.2, G - 1.2), nb = (z() * 2 - 1) * (P.hv - 0.9), d = Math.hypot(na - a, nb - b), hoch = !korb && z() < 0.18;
    if (hoch) v.p = 0.9;
    t += Math.max(420, 260 + d * (hoch ? 260 : 190)); a = na; b = nb;
    if (z() < (korb ? 0.1 : 0.17)) { s = 1 - s; w = feld(); } else { let q = feld(); if (q === w) q = korb ? (w + 1) % n : 1 + (w % (n - 1)); w = q; }
    kontakt();
  }
  K[K.length - 1].ende = true;
  return { K, R, dur: t, sieger: tor[0] > tor[1] ? 0 : tor[1] > tor[0] ? 1 : D.finale ? (z() < 0.5 ? 0 : 1) : -1, kopf: [''] };
}
function volley(D) { // annehmen, stellen, schmettern; gezählt wird jeder Ballwechsel
  const z = zufall(D.seed), n = D.n, K = [], R = [], p = [0, 0];
  let t = 2600, s = z() < 0.5 ? 0 : 1;
  while (t + 13500 < D.dur) {
    const t0 = t; let sieger, wie, w = Math.floor(z() * n);
    K.push({ t, w: s * n + w, a: dir(s) * 3.4, b: z() - 0.5, h: 0.7, p: 1.2 }); t += 1250;
    let g = 1 - s;
    for (let k = 0; ; k++) {
      const q = Math.floor(z() * n); let a = dir(g) * (1.3 + z() * 1.5), b = (z() * 2 - 1) * 1.1;
      K.push({ t, w: g * n + q, a, b, h: 0.3, p: 1 }); t += 900;
      K.push({ t, w: g * n + ((q + 1) % n), a: dir(g) * 0.8, b: b * 0.4, h: 0.8, p: 0.9 }); t += 850;
      K.push({ t, w: g * n + ((q + 2) % n), a: dir(g) * 0.55, b: b * 0.4 + 0.5, h: 1.15, p: 0.05 }); t += 520;
      const r = z(), o = 1 - g;
      if (r < 0.42 || k > 3) { sieger = g; wie = 'punkt'; K.push({ t, w: -1, a: dir(o) * (1.4 + z() * 1.6), b: (z() * 2 - 1) * 1.3, h: 0 }); break; }
      if (r < 0.56) { sieger = o; wie = z() < 0.5 ? 'aus' : 'netz'; K.push({ t, w: -1, a: wie === 'aus' ? dir(o) * 3.9 : dir(g) * 0.15, b: z() - 0.5, h: 0 }); break; }
      g = o;
    }
    K[K.length - 1].ende = true; p[sieger]++; s = sieger; R.push({ t0, t1: t, sieger, wie, st: p.map(x => [x]) }); t += 2300;
  }
  return { K, R, dur: t, sieger: p[0] >= p[1] ? 0 : 1, kopf: [''] };
}
export const rechne = (D, x) => { const S = (D.art === 'tennis' ? tennis : D.art === 'volleyball' ? volley : ballspiel)(D, x); S.D = D; S.je = Array.from({ length: D.n * 2 }, (_, i) => S.K.filter(c => c.w === i)); return S; };

// ---------- Ablesen: Ball und Spieler zur Zeit t (ms seit Anpfiff) ----------
const vorher = (l, t, key = 't') => { let a = 0, b = l.length; while (a < b) { const m = (a + b) >> 1; if (l[m][key] <= t) a = m + 1; else b = m; } return a - 1; }; // letzter Eintrag bis t, −1 = keiner
export function ballBei(S, t) { // → { a, b, h, da, i } · da: Der Ball ist zu sehen (in der Pause holt ihn einer)
  const i = vorher(S.K, t), k = S.K[i], q = S.K[i + 1];
  if (!k) return { ...S.K[0], da: S.K[0].t - t < 1300, i };
  if (!q) return { a: k.a, b: k.b, h: k.h, da: t - k.t < 1200, i };
  if (k.ende) { const f = clamp((t - k.t - 700) / Math.max(1, q.t - k.t - 1500)), neu = q.t - t < 1100; return neu ? { a: q.a, b: q.b, h: Math.abs(Math.sin((q.t - t) / 170)) * 0.35, da: true, i } : { a: lerp(k.a, q.a, f), b: lerp(k.b, q.b, f), h: Math.max(0, k.h - (t - k.t) / 260), da: t - k.t < 900, i }; }
  const f = clamp((t - k.t) / (q.t - k.t)), bogen = (h0, h1, p, x) => lerp(h0, h1, x) + 4 * p * x * (1 - x);
  return { a: lerp(k.a, q.a, f), b: lerp(k.b, q.b, f), h: !k.auf ? bogen(k.h, q.h, k.p || 0, f) : f < k.auf ? bogen(k.h, 0, k.p || 0, f / k.auf) : bogen(0, q.h, 0.12, (f - k.auf) / (1 - k.auf)), da: true, i };
}
const GRUND = { // Aufstellung der linken Seite [a, b, wie weit sie dem Ball folgt längs, quer]
  tennis: [[[-4.8, 0, 0, 0.25]], [[-4.7, -1, 0, 0.2], [-1.9, 1.2, 0, 0.15]]],
  fussball: [[-6.35, 0, 0.02, 0.18], [-3.4, 0, 0.4, 0.35], [-1.2, -1.5, 0.45, 0.2], [0.2, 1.5, 0.45, 0.2]], korbball: [[-2.4, 0, 0.5, 0.3], [-1, -1.6, 0.5, 0.2], [-0.4, 1.6, 0.5, 0.2]],
  volleyball: [[-2.3, -0.9, 0, 0.25], [-2.3, 0.9, 0, 0.25], [-0.9, 0, 0, 0.3]],
};
const TEMPO = 3.3; // Felder je Sekunde
function mitte(S, t) { // wonach sich die Aufstellung richtet: der Ball, in der Pause weich zum nächsten Anstoß
  const i = vorher(S.K, t), k = S.K[Math.max(0, i)], q = S.K[i + 1] || k, f = clamp((t - k.t) / Math.max(1, q.t - k.t));
  return [clamp(lerp(k.a, q.a, f), -7, 7), clamp(lerp(k.b, q.b, f), -4, 4)];
}
function grund(S, i, B) {
  const { art, n } = S.D, s = i < n ? 0 : 1, G = (art === 'tennis' ? GRUND.tennis[n - 1] : GRUND[art])[i % n], d = s ? -1 : 1, hu = PLATZ[S.D.ort].hu, hv = PLATZ[S.D.ort].hv;
  let a = G[0] * d + B[0] * G[2], b = G[1] * d + B[1] * G[3];
  if (art === 'volleyball' || art === 'tennis') a = d < 0 ? Math.max(0.5, a) : Math.min(-0.5, a); // niemand steht im Netz
  return [clamp(a, -hu, hu), clamp(b, -hv, hv)];
}
function ortBei(S, i, t) {
  const l = S.je[i], j = vorher(l, t), p = l[j], n = l[j + 1], g = grund(S, i, mitte(S, t));
  let x = g[0], y = g[1];
  if (p) { const k = clamp((t - p.t) / Math.max(450, Math.hypot(g[0] - p.a, g[1] - p.b) / TEMPO * 1000)); x = lerp(p.a, x, k); y = lerp(p.b, y, k); }
  if (n) { const D = Math.max(450, Math.hypot(g[0] - n.a, g[1] - n.b) / TEMPO * 1000), k = clamp(1 - (n.t - t) / (p ? Math.min(D, n.t - p.t) : D)); x = lerp(x, n.a, k); y = lerp(y, n.b, k); }
  return [x, y];
}
// → { a, b, geht, da (Richtung längs), schlag: −1..1 um den nächsten eigenen Kontakt (sonst null) }
export function spielerBei(S, i, t) {
  const [a, b] = ortBei(S, i, t), [a0, b0] = ortBei(S, i, t - 80), l = S.je[i], j = vorher(l, t), nah = [l[j], l[j + 1]].filter(Boolean).sort((x, y) => Math.abs(x.t - t) - Math.abs(y.t - t))[0], d = nah ? (t - nah.t) / 240 : 9;
  return { a, b, va: a - a0, vb: b - b0, geht: Math.hypot(a - a0, b - b0) > 0.035, schlag: Math.abs(d) < 1 ? d : null };
}
export const wechselBei = (S, t) => S.R[vorher(S.R, t, 't1')] || null; // der letzte beendete Ballwechsel
const NULL = S => (S.kopf.length === 3 ? ['0', '0', '0'] : ['0']);
export const standBei = (S, t) => wechselBei(S, t)?.st || [NULL(S), NULL(S)];

// ---------- Der Spielplan ----------
const L4 = ['gaeste-herbert', 'gaeste-silke', 'gaeste-nigel', 'gaeste-uschi'], [H, SI, GA, U] = L4;
export const LIGA = { [H]: { name: 'Herbert', kraft: 0.5, basis: 0.48 }, [SI]: { name: 'Silke', kraft: 0.7, basis: 0.26 }, [GA]: { name: 'Nigel', kraft: 0.44, basis: 0.52 }, [U]: { name: 'Uschi', kraft: 0.36, basis: 0.58 } };
export const TEAM = { sport: { name: 'Sportler', fig: 'gaeste-sportler', farbe: '#3CA050', kraft: 0.6 }, england: { name: 'England', fig: 'gaeste-cup-england', farbe: '#FFFFFF', kraft: 0.5 }, kueche: { name: 'Küche', fig: 'gaeste-cup-kueche', farbe: '#3F8EF5', kraft: 0.55 }, buffet: { name: 'Buffet 04', fig: 'gaeste-cup-buffet', farbe: '#F2994A', kraft: 0.4 } };
const LIGAPLAN = [[[H, GA], [SI, U]], [[H, U], [SI, GA]], [[GA, U], [H, SI]], [[SI, U], [GA, H]], [[GA, SI], [U, H]], [[SI, H], [U, GA]]]; // je Tag: vormittags auf Sand, abends oben
const CUPPLAN = [['sport', 'england', 'kueche', 'buffet'], ['sport', 'kueche', 'england', 'buffet'], ['sport', 'buffet', 'england', 'kueche'], ['england', 'sport', 'buffet', 'kueche'], ['kueche', 'sport', 'buffet', 'england'], ['buffet', 'sport', 'kueche', 'england']];
const wtVon = tag => ((tag % 7) + 7) % 7, vier = (id, ab, n) => Array.from({ length: n }, (_, i) => `${id}#${ab + i}`);
const TAGE = new Map(), SIM = new Map();
// >>> ibiza:wetten  Warum: Wer einem Spieler vor der Partie Bier ausgibt, verschiebt sie wirklich. Jede Partie ist aber fest aus ihrem Seed gerechnet: eingriff(id, n) rechnet
// diese eine mit anderem Seed (n = 0: wie geplant), nur in dieser Welt. Ball, Laufwege, Stand und Tabelle folgen dann dem neuen Verlauf
const EINGRIFF = new Map();
export function eingriff(id, n) { n |= 0; if ((EINGRIFF.get(id) || 0) === n) return; if (n) EINGRIFF.set(id, n); else EINGRIFF.delete(id); TAGE.clear(); SIM.delete(id); }
// <<<
const wasch = m => { if (m.size > 60) m.clear(); };
export function partien(tag) { // alle Partien des Tages: { id, tag, ort, art, n, von, bis, namen, figs, farben, wer (Kennungen für die Tabelle), wettbewerb }
  if (TAGE.has(tag)) return TAGE.get(tag);
  const wt = wtVon(tag), out = [], P = (kurz, ort, art, von, bis, x) => { const id = `${tag}-${kurz}`; out.push({ id, tag, ort, art, von, bis, n: 1, seed: (hashStr(`sport-${id}`) + (EINGRIFF.get(id) || 0) * 7919) | 0, dur: (bis - von) * MIN_MS, wind: windVon(tag, von).st, farben: [], kraft: [0.5, 0.5], ...x }); };
  const liga = (kurz, ort, von, bis, wer, x) => P(kurz, ort, 'tennis', von, bis, { wer, figs: wer, namen: wer.map(w => LIGA[w].name), kraft: wer.map(w => LIGA[w].kraft), titel: 'Tennisliga', ...x });
  const cup = (kurz, von, bis, wer, x) => P(kurz, 'fussball', 'fussball', von, bis, { n: 4, wer, figs: wer.flatMap(w => vier(TEAM[w].fig, 0, 4)), namen: wer.map(w => TEAM[w].name), farben: wer.map(w => TEAM[w].farbe), kraft: wer.map(w => TEAM[w].kraft), titel: 'Playa-Cup', ...x });
  const so = wt === 6, tl = so && tabelle('liga', tag).map(z => z.id), tc = so && tabelle('cup', tag).map(z => z.id), l = so ? [[tl[2], tl[3]], [tl[0], tl[1]]] : LIGAPLAN[wt], c = so ? [tc[2], tc[3], tc[0], tc[1]] : CUPPLAN[wt];
  const finale = i => (so ? { finale: true, titel: i ? 'Finale' : 'Platz 3' } : {});
  liga('v', 'tennis-sand', 600, 670, l[0], { wettbewerb: 'liga', ...finale(0) }); liga('vu', 'tennis-sand', 672, 740, l[0], { uebt: true });
  if (wt === 2) P('k', 'tennis-nord', 'tennis', 615, 715, { figs: ['familie-joerg', 'familie-maita'], namen: ['Jörg', 'Maita'], kraft: [0.35, 0.6], titel: 'Privatspiel' });
  else P('s', 'tennis-nord', 'tennis', 680, 738, { n: 2, figs: vier('gaeste-sportler', 6, 4), namen: ['Team Grün', 'Team Gelb'], farben: ['#3CA050', '#F2C94C'], titel: 'Doppel' });
  P('b', 'multisport', 'korbball', 675, 732, { n: 3, figs: vier('gaeste-sportler', 0, 6), namen: ['Team Orange', 'Team Grün'], farben: ['#F2994A', '#3CA050'], titel: 'Korbball' });
  liga('n', 'tennis-nord', 1025, 1095, l[1], { wettbewerb: 'liga', ...finale(1) }); liga('nu', 'tennis-nord', 1097, 1135, l[1], { uebt: true });
  { const d = [[H, U, SI, GA], [H, SI, GA, U], [H, GA, SI, U]][((tag % 3) + 3) % 3]; P('d', 'tennis-nord', 'tennis', 1230, 1290, { n: 2, figs: d, namen: [0, 2].map(i => `${LIGA[d[i]].name[0]}. + ${LIGA[d[i + 1]].name}`), kraft: [0, 2].map(i => (LIGA[d[i]].kraft + LIGA[d[i + 1]].kraft) / 2), titel: 'Doppel' }); }
  cup('c', 1055, 1105, [c[0], c[1]], { wettbewerb: 'cup', ...finale(0) }); cup('f', 1250, 1300, [c[2], c[3]], { wettbewerb: 'cup', ...finale(1) });
  for (const [id, figs, namen] of [['strand-volleyball', [...vier('strand-volley-team', 0, 3), ...vier('strand-volley-gegner', 0, 3)], ['Animation', 'England']], ['gaeste-volleyball', [...vier(TEAM.sport.fig, 4, 3), ...vier('gaeste-junggesellen', 0, 3)], ['Sportler', 'Rosa']]])
    for (const q of REG.ereignisse.has(id) ? ereignisZeiten(REG.ereignisse.get(id), tag) : []) P(`${id}${q.von}`, 'volleyball', 'volleyball', q.von, q.bis, { n: 3, figs, namen, titel: 'Beachvolleyball' });
  wasch(TAGE); TAGE.set(tag, out);
  return out;
}
export const simVon = P => SIM.get(P.id) || (wasch(SIM), SIM.set(P.id, rechne(P)), SIM.get(P.id));
export const zeitIn = (P, l) => l.ms - tagBeginn(P.tag) - (P.von - TAG0) * MIN_MS;
const vorbei = (P, tag, min) => P.tag < tag || (P.tag === tag && min >= P.bis);
const text = (P, min = 1e9) => { const S = simVon(P), st = standBei(S, min === 1e9 ? 1e9 : (min - P.von) * MIN_MS); return P.art === 'tennis' ? [0, 1].reduce((n, i) => n || +st[0][i] || +st[1][i], 0) ? `${st[0][0]}:${st[1][0]} Sätze, ${st[0][1]}:${st[1][1]} Spiele` : '0:0' : `${st[0][0]}:${st[1][0]}${P.finale && min === 1e9 && st[0][0] === st[1][0] ? ` (Elfmeterschießen: ${P.namen[S.sieger]})` : ''}`; };
// Tabelle der Woche bis jetzt: cup zählt 3/1/0, liga die Siege
export function tabelle(was, tag, min = 0) {
  const mo = tag - wtVon(tag), Z = new Map((was === 'liga' ? L4 : Object.keys(TEAM)).map(id => [id, { id, name: (LIGA[id] || TEAM[id]).name, sp: 0, pkt: 0, diff: 0 }]));
  for (let d = mo; d <= tag && d < mo + 6; d++) for (const P of partien(d)) if (P.wettbewerb === was && vorbei(P, tag, min)) {
    const S = simVon(P), st = standBei(S, 1e9);
    P.wer.forEach((w, i) => { const q = Z.get(w); q.sp++; q.pkt += was === 'liga' ? (S.sieger === i ? 1 : 0) : S.sieger === i ? 3 : S.sieger < 0 ? 1 : 0; q.diff += was === 'liga' ? (st[i][0] - st[1 - i][0]) * 10 + (st[i][1] - st[1 - i][1]) : st[i][0] - st[1 - i][0]; });
  }
  return [...Z.values()].sort((a, b) => b.pkt - a.pkt || b.diff - a.diff || (a.id < b.id ? -1 : 1));
}
// Die Partie, um die es auf diesem Platz gerade geht: ab 25 Minuten vorher
export const partieAn = (ort, l) => (l.wetter?.schoen ? partien(l.tag).find(P => P.ort === ort && l.min >= P.von - 25 && l.min < P.bis) || null : null);
export const laeuft = (ort, l) => { const P = partieAn(ort, l); return P && !P.uebt && l.min >= P.von ? P : null; };
// Ein Ball ist über den Zaun: Er liegt zwölf Minuten am Fundort. → { key, S, i } | null
export function verloren(ort, l) {
  const P = laeuft(ort, l), S = P && simVon(P), t = P && zeitIn(P, l);
  if (!P) return null;
  for (let i = vorher(S.R, t, 't1'); i >= 0 && t - S.R[i].t1 < 12 * MIN_MS; i--) if (S.R[i].wie === 'zaun') return { key: `gaeste-ball:${P.id}:${i}`, P, i };
  return null;
}
// Einem geht die Puste aus: Vom ersten Fünftel bis zur Hälfte humpelt er, dann hat er sich gefangen. → { P, i } | null
export function humpelt(ort, l) {
  const P = laeuft(ort, l), k = P && (l.min - P.von) / (P.bis - P.von);
  return P && (P.art === 'fussball' || P.art === 'korbball') && k > 0.15 && k < 0.5 ? /* wer einspringt, spielt bis zum Schluss */ { P, i: P.n - 1 + (rnd(P.seed, 31) < 0.5 ? 0 : P.n) } : null;
}
// Wer spielt gerade selbst mit? (nur auf diesem Gerät) { ab: Welt-ms, bis, … } mit S + f (eigenes Tennismatch) oder P + i (eingesprungen)
export let eigen = null;
export const eigenAus = () => { eigen = null; };

// ---------- Folgen fürs eigene Spiel ----------
const FORM = { betrunken: -0.2, voll: -0.4, verkatert: -0.12, pappsatt: -0.12, urlaubsreif: -0.1, sonnenbrand: -0.05, erholt: 0.1, gutdrauf: 0.05, 'gaeste-beschwingt': 0.08, 'gaeste-zerrung': -0.3, 'zimmer-muskelkater': -0.12, 'entdecken-gestreckt': 0.06, 'zimmer-massiert': 0.06, 'strand-eingespielt': 0.04 };
const KLEIDUNG = { 'familie-stirnband': 0.07, sonnenschutz: 0.03, 'lange-hose': -0.06, 'zimmer-schuhe': -0.05, 'zimmer-flipflops': -0.08, 'zimmer-bademantel': -0.1, 'missionen-gummistiefel': -0.12 };
// Was gerade am meisten ausmacht, in einem Satz
const woran = k => (k.s.werte.pegel > 40 ? 'Der Cocktail spielt mit. Für mich.' : gilt({ zustand: 'zimmer-muskelkater' }, k) ? 'Dein Muskelkater steht schon am Netz.' : gilt({ zustand: 'pappsatt' }, k) ? 'Das Buffet hängt dir noch an der Vorhand.' : traegt(k.s, 'zimmer-flipflops') ? 'In Flip-Flops? Mutig.' : traegt(k.s, { tag: 'lange-hose' }) ? 'In langer Hose spielt hier keiner.' : (k.l.wind?.st || 0) > 1 ? 'Und der Wind ist gegen dich. Der ist immer gegen dich.' : uebung(k) > 0.1 ? 'Man sieht, dass du übst.' : traegt(k.s, 'familie-stirnband') ? 'Das Stirnband hilft. Beiden.' : 'Übung hilft. Morgen mehr als heute.');
const uebung = k => Math.min(0.24, (k.s.zaehler['gaeste-sport-satz'] || 0) * 0.03); // wer oft spielt, wird besser: bis zu acht Partien zählen
export const siegchance = (id, k) => { const m = k.s.merk[id] || {}, R = LIGA[id]; return clamp(chance({ basis: R.basis, wert: { pegel: -0.002 }, zustand: FORM, traegt: KLEIDUNG }, k) + uebung(k) - (k.l.wind?.st || 0) * 0.03 - Math.min(0.2, (m.sieg || 0) * 0.05) + Math.min(0.12, (m.serie || 0) * 0.04), 0.04, 0.92); };
const woche = k => k.l.tag - k.l.wt, geschlagen = k => L4.filter(id => k.s.merk[id]?.wo === woche(k) && k.s.merk[id].ws > 0);
const satz = wer => ({ zaehle: ['gaeste-sport-satz', `gaeste-satz-${wer}`], satt: -12, erholung: -8 }); // Übung zählt für alle, müde Beine hat nur, wer gelaufen ist
function spielEnde(id, k0) {
  const k = { ...k0, fuer: [k0.f.merke.wer] };
  eigenAus();
  const { gewinnt, stand } = k.f.merke, m = (k.s.merk[id] ||= {}), R = LIGA[id];
  if (m.wo !== woche(k)) Object.assign(m, { wo: woche(k), ws: 0, wn: 0 });
  Object.assign(m, gewinnt ? { sieg: (m.sieg || 0) + 1, ws: m.ws + 1, serie: 0, letzt: 1 } : { nieder: (m.nieder || 0) + 1, wn: m.wn + 1, serie: (m.serie || 0) + 1, letzt: -1 });
  m.spiel = k.l.tag; wirke(satz(k.fuer[0]), k);
  if (gewinnt) wirke({ laune: 12, zaehle: 'gaeste-tennis-sieg', zustand: { 'gaeste-beschwingt': 90 }, effekt: { art: 'jubelt', gruppe: true, r: 7 }, tagebuch: `${R.name} im Tennis geschlagen, ${stand}. Es gibt Zeugen.`, sagt: `Spiel, Satz und Sieg: ${stand}! ${({ [H]: 'Herbert sucht den Fehler am Schläger.', [SI]: 'Silke nickt einmal. Das ist ein Ritterschlag.', [GA]: 'Nigel gibt dir die Hand und fast ein Bier.', [U]: 'Uschi will sofort noch einmal.' })[id]}` }, k);
  else wirke([{ wirkung: { laune: -3, tagebuch: `Gegen ${R.name} verloren, ${stand}. Der Schläger war schuld.`, sagt: `${stand} verloren. ${({ [H]: '„Früher hätte ich dir einen Satz geschenkt.“', [SI]: 'Sie hat nicht geschwitzt. Du für beide.', [GA]: '„Unlucky.“ Er sagt es fünfmal.', [U]: '„Morgen wieder?“, fragt sie. Sie ist nicht müde.' })[id]}` } }, { wirkung: q => { if (q.rng() < 0.18) wirke({ zustand: { 'gaeste-zerrung': 150 }, sagt: 'Und die Wade hat auch verloren.' }, q); } }], k);
  if (geschlagen(k).length === 4 && k.s.flags['gaeste-liga'] !== woche(k)) { k.s.flags['gaeste-liga'] = woche(k); wirke({ gib: { 'gaeste-pokal': 1 }, trage: 'gaeste-pokal', sats: 1000, laune: 15, ruf: { englaender: 3, personal: 2 }, tagebuch: 'Alle vier aus der Tennisliga in einer Woche geschlagen. Der Pokal ist aus Plastik. Die Namen sind echt.', sagt: 'Alle vier geschlagen, in einer Woche! Der Aushang bekommt eine neue Zeile. Und du 1.000 Sats.' }, k); }
}
const DAUER = 30, SEK = 20; // zwanzig Sekunden sind für jede Aktivität das Höchste (dauer.test.mjs)
const duell = id => ({ form: 'dauer', name: `Kurzsatz gegen ${LIGA[id].name}`, text: 'Bis drei Spiele. Die anderen setzen sich an den Rand.', min: DAUER, sek: SEK, haltung: 'steht', einer: true, solange: SPIEL, umzug: 'Spielabbruch. Alle laufen los, der Satz zählt nicht.', wirkt: { sonne: 6 }, fertig: '',
  wenn: k => !eigen && gilt([SPIEL, { ohne: ['voll', 'gaeste-zerrung'] }], k), sperre: 'So nicht. Erst wieder gerade stehen und beide Waden dabeihaben.',
  merke: k => {
    const p = siegchance(id, k), gewinnt = k.rng() < p, ort = k.bei && PLATZ[k.bei] ? k.bei : k.orte.has('tennis-sand') || k.l.min < 900 ? 'tennis-sand' : 'tennis-nord', saat = Math.floor(k.rng() * 1e6);
    let S; for (let i = 0; i < 80; i++) { S = rechne({ ort, art: 'tennis', n: 1, seed: saat + i, kraft: [p, 1 - p], titel: 'Herausforderung', namen: ['DU', LIGA[id].name], farben: [] }, { kurz: true }); if ((S.sieger === 0) === gewinnt) break; }
    const [a, b] = standBei(S, 1e9), wer = k.s.wer; eigen = { S, id, ort, wer, ab: k.l.ms, bis: k.l.ms + (DAUER + 4) * MIN_MS, f: S.dur / (DAUER * MIN_MS) };
    return { wer, gewinnt: S.sieger === 0, stand: `${a[0]}:${b[0]}` };
  }, ende: k => spielEnde(id, k), abbruch: k => { eigenAus(); if (gilt(SPIEL, k)) wirke({ laune: -4, merkeBei: { [id]: { letzt: -2 } }, sagt: `Mitten im Satz gegangen. ${LIGA[id].name} schreibt sich den Punkt auf.` }, k); } });

const einspringen = (ort, name, min) => ({ form: 'dauer', name, text: 'Der mit dem Seitenstechen sitzt am Rand und gibt dir Tipps.', min, sek: SEK, haltung: 'steht', einer: true, solange: SPIEL, umzug: ABBRUCH, wirkt: { sonne: 6 }, fertig: '',
  wenn: k => !eigen && gilt({ ohne: ['voll', 'gaeste-zerrung'] }, k), sperre: 'So nimmt dich keine Mannschaft. Nicht einmal die.',
  merke: k => { const q = humpelt(ort, k.l); if (!q) return null; eigen = { ...q, ort, wer: k.s.wer, ab: k.l.ms, bis: k.l.ms + (min + 4) * MIN_MS }; return { wer: k.s.wer, P: q.P.id, s: q.i < q.P.n ? 0 : 1, von: k.l.min }; },
  ende: k0 => {
    eigenAus();
    const m = k0.f.merke, k = { ...k0, fuer: m && [m.wer] }; if (!m) return void wirke({ sagt: 'Der mit dem Seitenstechen war schneller zurück als du drin. Du hast gut gestanden.' }, k);
    const P = partien(k.l.tag).find(q => q.id === m.P), n = P?.namen[m.s] || 'deine Mannschaft', gut = k.rng() < clamp(chance({ basis: 0.48, wert: { pegel: -0.003 }, zustand: FORM, traegt: KLEIDUNG }, k) + uebung(k) - (k.l.wind?.st || 0) * 0.02, 0.05, 0.95);
    wirke({ ...satz(m.wer), einmal: `gaeste-ein-${ort}`, merkeBei: { 'gaeste-sportler': { spiel: '+1' } } }, k);
    if (gut) wirke({ laune: 13, ruf: { englaender: n === 'England' ? 4 : 1, personal: n === 'Küche' ? 4 : 0 }, gib: { dosenbier: 1 }, zaehle: 'gaeste-sport-sieg', zustand: { 'gaeste-beschwingt': 90 }, effekt: { art: 'jubelt', gruppe: true, r: 7 }, tagebuch: `Für ${n} eingesprungen und nicht aufgefallen. Das ist beim ${P?.titel || 'Sport'} ein Kompliment.`, sagt: `Abklatschen, ${P?.n === 3 ? 'sechs' : 'acht'} Hände, ein Dosenbier. ${n} hätte dich gern morgen wieder. Auf dem Spielbogen stehst du als „Neu“.` }, k);
    else wirke([{ wirkung: { laune: -2, tagebuch: `Für ${n} eingesprungen. Den Ball zweimal berührt, einmal davon mit Absicht.`, sagt: `${n} bedankt sich für „die frischen Beine“. Vom Rest redet keiner.` } }, { wirkung: q => { if (q.rng() < 0.22) wirke({ zustand: { 'gaeste-zerrung': 150 }, sagt: 'Die Wade meldet sich ab. Kühlen, sagt der mit dem Seitenstechen.' }, q); } }], k);
  }, abbruch: () => eigenAus() });

const schau = (ort, name) => ({ form: 'dauer', name: `${name}: Zuschauen`, text: 'Am Rand ist es am schönsten. Man weiß alles besser und muss nichts beweisen.', min: 20, sek: SEK, haltung: 'steht', solange: SPIEL, umzug: ABBRUCH, wirkt: { laune: 18, erholung: 15, sonne: 8 }, fertig: '', wenn: k => !!laeuft(ort, k.l), sperre: 'Gerade spielt hier niemand.',
  merke: k => { const P = laeuft(ort, k.l); return { id: P.id, n: vorher(simVon(P).R, zeitIn(P, k.l), 't1') }; },
  ende: k => {
    const P = partien(k.l.tag).find(q => q.id === k.f.merke.id), S = simVon(P), R = S.R.slice(k.f.merke.n + 1, vorher(S.R, zeitIn(P, k.l), 't1') + 1), g = [0, 1].map(s => R.filter(r => r.sieger === s && (P.art === 'fussball' ? r.wie === 'tor' : true)).length), aus = R.filter(r => r.wie === 'zaun').length, schluss = k.l.min >= P.bis;
    wirke({ zaehle: 'gaeste-sport-schau', ...(rnd(P.seed, 41) < 0.4 && { ruf: { englaender: 1 } }), sagt: `${schluss ? 'Bis zum Schluss geblieben:' : 'Zwanzig Minuten'} ${P.titel}, ${P.namen[0]} gegen ${P.namen[1]}. ${P.art === 'fussball' ? (g[0] + g[1] ? `${g[0] + g[1] === 1 ? 'Ein Tor gesehen, sogar mit Absicht.' : `${g[0] + g[1]} Tore gesehen, eins davon mit Absicht.`}` : 'Kein Tor. Dafür drei Diskussionen.') : R.length ? `${R.length} ${P.art === 'korbball' ? (R.length === 1 ? 'Korb' : 'Körbe') : 'Ballwechsel'}, ${g[0]} zu ${g[1]}.` : ''}${aus ? ' Ein Ball wohnt jetzt im Gebüsch.' : ''} ${schluss ? `Endstand ${text(P)}` : `Es steht ${text(P, k.l.min)}`}.` }, k);
  } });

// ---------- Barry: kleine Wetten. Merker gaeste-wette = tag|Partie|Seite|Einsatz|Quote ----------
const BARRY = 'gaeste-barry', wette = k => { const w = String(k.s.flags['gaeste-wette'] || '').split('|'); return w.length === 5 ? { tag: +w[0], id: w[1], s: +w[2], sats: +w[3], quote: +w[4] } : null; };
const barryPartie = k => (k.l.wetter.schoen && partien(k.l.tag).find(P => P.ort === k.bei && P.wettbewerb && k.l.min >= P.von - 60 && k.l.min < P.von + 12)) || null; // er steht eine Stunde vorher da
export const quote = (P, s, k) => Math.max(1.2, Math.round((0.92 / clamp(0.5 + (P.kraft[s] - P.kraft[1 - s]) * 0.7, 0.2, 0.8) - Math.min(0.3, (k?.s.merk[BARRY]?.gewonnen || 0) * 0.05)) * 10) / 10);
const setze = (s, sats) => ({ text: k => { const P = barryPartie(k); return P ? `${sats} Sats auf ${P.namen[s]} (mal ${String(quote(P, s, k)).replace('.', ',')})` : ''; }, wenn: k => !!barryPartie(k) && !wette(k), kostet: { sats }, pleite: `${sats} Sats hast du nicht. Barry notiert auch das.`,
  wirkung: k => { const P = barryPartie(k); k.s.flags['gaeste-wette'] = [P.tag, P.id, s, sats, quote(P, s, k)].join('|'); wirke({ zaehle: 'gaeste-wette', merke: { n2: '+1' } }, k); }, sagt: k => `Barry schreibt mit Bleistift. „${P0(k)}. Abgerechnet wird beim Abpfiff, wo immer du dann liegst.“` });
const P0 = k => { const w = wette(k), P = w && partien(w.tag).find(q => q.id === w.id); return P ? P.namen[w.s] : 'Notiert'; };
export function abrechnen(k) {
  const w = wette(k), P = w && partien(w.tag).find(q => q.id === w.id);
  const aus = P && vorbei(P, k.l.tag, k.l.min);
  if (!w || (P && !aus && k.l.wetter.schoen)) return;
  delete k.s.flags['gaeste-wette'];
  const S = P && simVon(P);
  if (!aus || S.sieger < 0) return void wirke({ sats: w.sats, sagt: aus ? `${P.namen.join(' gegen ')} ${text(P)}. Unentschieden: Barry gibt den Einsatz zurück. Ungern.` : 'Regen. Zu Ende gespielt wird an der Bar, mit Bierdeckeln. Barry gibt den Einsatz zurück. Er zählt zweimal nach.' }, k);
  const stand = `${P.namen.join(' gegen ')}: ${text(P)}`;
  if (S.sieger === w.s) { const n = Math.round(w.sats * w.quote); wirke({ sats: n, laune: 8, merkeBei: { [BARRY]: { gewonnen: '+1' } }, zaehle: 'gaeste-wette-gut', ton: 'coin', sagt: `${stand}. Barry zahlt ${n} Sats aus. Es tut ihm sichtbar weh.` }, k); }
  else wirke({ laune: -3, merkeBei: { [BARRY]: { verloren: '+1' } }, sagt: `${stand}. Barry steckt deine ${w.sats} Sats ein und lobt deinen Mut.` }, k);
}
export const minute = abrechnen;

// ---------- Figuren ----------
// Spielt jemand, bummelt er nicht davon (figuren.js: Ereignis in der Bedingung), und beim Feueralarm ist Schluss
const SPIEL = { ...SONNE, nicht: { ereignis: 'weltlauf-feueralarm' } }, ABBRUCH = 'Spielabbruch. Zu Ende gespielt wird an der Bar, mit Bierdeckeln.';
const drin = { ort: 'xtra-time', tut: 'wartet in der Sportsbar, dass der Platz trocknet' };
const imSpiel = (id, l) => partien(l.tag).find(P => !P.uebt && P.figs.includes(id) && l.min >= P.von && l.min < P.bis && l.wetter.schoen) || null;
const frei = (id, k) => { const l = k.l, o = k.bei; return !eigen && (o === 'tennis-sand' || o === 'tennis-nord') && l.wetter.schoen && !partien(l.tag).some(P => P.ort === o && !P.uebt && l.min >= P.von - DAUER && l.min < P.bis) && l.min >= 670; };
const rivale = (id, look, T) => {
  const m = k => k.s.merk[id] || {}, los = [{ text: 'Herausfordern (30 Minuten)', wenn: k => m(k).spiel !== k.l.tag, zeige: 'immer', sperre: 'Eine Partie am Tag. Revanche ist morgen.', tun: { aktivitaet: `gaeste-duell-${id.slice(7)}` } }, { text: 'Wie stehen meine Chancen?', weiter: 'chance' }, { text: 'Nur mal gucken.' }];
  return figur({ id, name: LIGA[id].name, zeigName: true, look, tags: ['sportlich'], sonst: T.sonst, nah: [{ wenn: { merk: { [`${id}.letzt`]: { ist: -2 } } }, r: 3, sagt: 'Du schuldest mir noch einen halben Satz.', einmal: 'tag' }, { wenn: { merk: { [`${id}.letzt`]: 1 } }, r: 3, sagt: T.nahSieg, einmal: 'tag' }, { wenn: { merk: { [`${id}.letzt`]: { ist: -1 } } }, r: 3, sagt: T.nahNieder, einmal: 'tag' }, { r: 2.5, sagt: T.nah, einmal: 'tag' }],
    plausch: T.plausch,
    vor: [
      { wenn: k => !!imSpiel(id, k.l), sagt: k => `${T.imSpiel} (${text(imSpiel(id, k.l), k.l.min)})`, wahl: [{ text: 'Anfeuern', wenn: { einmal: `gaeste-anfeuern-${id.slice(7)}` }, dauert: 5, wirkung: { einmal: `gaeste-anfeuern-${id.slice(7)}`, laune: 3, merke: { fan: '+1' } }, sagt: T.angefeuert }, { text: 'Ich störe nicht.' }] },
      { wenn: k => frei(id, k) && m(k).spiel === k.l.tag, sagt: k => (m(k).letzt === 1 ? T.nachSieg : T.nachNieder), wahl: los },
      { wenn: k => frei(id, k) && (m(k).sieg || 0) + (m(k).nieder || 0) > 0, sagt: k => `${m(k).letzt === 1 ? T.revanche : T.wieder} Bisher ${m(k).sieg || 0} zu ${m(k).nieder || 0} für dich.`, wahl: los },
      { wenn: k => frei(id, k), sagt: T.neu, wahl: los },
      { id: 'chance', nur: true, sagt: k => { const p = siegchance(id, k); return `${p > 0.6 ? T.chance[0] : p > 0.36 ? T.chance[1] : T.chance[2]} ${woran(k)}`; }, wahl: [los[0], los[2]] }],
    wahl: [{ text: 'Wie steht die Liga?', sagt: k => ligaText(k) }],
    plan: [WEG('05:30'), heim('08:50', 'wing-5000', 'trägt den Schläger durch den Flur', T.flur),
      ...wetter('09:20', { ort: 'tennis-sand', wenn: SPIEL, tut: 'ist zum Ligaspiel auf dem Sandplatz', sag: T.sand }, { ...drin, sag: T.regen }),
      ...wetter('12:40', { ort: 'garten-palace', tut: 'isst im Schatten eine Banane', sag: T.banane, unter: 0 }, { ...drin, sag: T.regen }),
      ...wetter('16:25', { ort: 'tennis-nord', wenn: SPIEL, tut: 'ist zum Ligaspiel auf dem oberen Platz', sag: T.nord }, { ...drin, sag: T.regen }),
      { von: '19:00', ort: 'la-sal', tut: 'holt sich Nudeln, zweimal', sag: T.nudeln },
      ...wetter('19:50', { ort: 'tennis-nord', wenn: SPIEL, tut: 'spielt Doppel unter Flutlicht', sag: T.doppel }, { ...drin, sag: T.regen }),
      heim('22:00', 'wing-5000', 'geht mit Eisbeutel aufs Zimmer', T.heim), WEG('22:20')] });
};
const RIVALEN = [
  rivale(H, { hemd: '#FFFFFF', haar: '#D9D4CC', hose: '#FFFFFF', hut: null, brille: false }, { sonst: 'Einundsiebzig. Und immer noch Vorhand.', nah: 'Aufschlag ist Kopfsache. Und Knie.', nahSieg: 'Das war Glück. Ich habe es aufgeschrieben.', nahNieder: 'Na? Muskelkater?',
    plausch: [['Mein Aufschlag war drin.', 'Dein Aufschlag war im Pool.'], ['Früher gab es Holzschläger.', 'Früher gab es auch Knie.']],
    imSpiel: 'Gleich. Ich zähle gerade. Laut.', angefeuert: '„Leiser! … Nein, lauter!“', neu: 'Herbert, einundsiebzig, Stirnband. Einen Kurzsatz? Ich lasse Sie auch einmal aufschlagen.', revanche: 'Sie schon wieder. Ich habe seitdem trainiert. Gegen die Wand. Sie hat aufgegeben.', wieder: 'Zurück für mehr? Das gefällt mir.', nachSieg: 'Heute nicht mehr. Ich muss das erst verarbeiten.', nachNieder: 'Einer am Tag reicht. Sie sind ja ganz rot.',
    chance: ['Ungern sage ich das: gut. Ich habe schlecht geschlafen.', 'Offen. Wie meine Schnürsenkel.', 'Ich würde Verlängerung buchen. Sie brauchen mehr Urlaub.'],
    flur: 'Zimmer 5104. Von hier bis zum Platz sind es 640 Schritte. Aufwärmen inklusive.', sand: ['Auf Sand gewinnt, wer rutschen kann, ohne zu stürzen. Also ich, meistens.', 'Die Linie habe ich heute früh selbst gefegt.'], nord: 'Oben ist Hartplatz. Das Knie sagt nein. Ich sage: Abendspiel.', regen: 'Auf nassem Platz spielt nur, wer Versicherungen verkauft.', banane: 'Eine Banane, zwei Hälften. Halbzeit für alle beide.', nudeln: 'Nudeln am Abend, Aufschlag am Morgen. So einfach ist das.', doppel: 'Flutlicht. Da sieht man endlich, wer die Doppelfehler macht.', heim: 'Eis aufs Knie, Licht aus. In der Reihenfolge.' }),
  rivale(SI, { hemd: '#8E5BD0', haar: '#8A5D36', hose: '#FFFFFF', hut: 'kappe', brille: false }, { sonst: 'Vereinsmeisterin 1998. Ich erwähne das nie.', nah: 'Ich spiele nur zum Spaß. Dem eigenen.', nahSieg: 'Ein Satz. Von wie vielen?', nahNieder: 'Die Rückhand. Üben.',
    plausch: [['Silke, du schlägst zu hart.', 'Du stehst zu weich.'], ['Vierzig null.', 'Du musst nicht jedes Mal lächeln.']],
    imSpiel: 'Psst.', angefeuert: 'Sie dreht sich nicht um. Aber das nächste Ass gehört dir.', neu: 'Silke. Vereinsmeisterin 1998. Wenn du magst, spiele ich mit links an.', revanche: 'Du hast gewonnen. Das passiert mir alle vier Jahre. Bitte sehr, noch einmal.', wieder: 'Du kommst wieder. Respekt. Oder Vergesslichkeit.', nachSieg: 'Morgen. Heute muss ich telefonieren. Mit meinem Trainer.', nachNieder: 'Ein Satz am Tag. Ich will dich nicht kaputt machen.',
    chance: ['Du hast geübt. Das sehe ich an den Schuhen.', 'Möglich. So wie Schnee im August.', 'Bring jemanden mit, der dich trägt.'],
    flur: 'Drei Schläger. Einer für jeden Fehler, den die anderen machen.', sand: ['Der Sand ist langsam. Ich nicht.', 'Wer hier zuletzt abzieht, hat verloren. Ich ziehe nie ab.'], nord: 'Hartplatz. Endlich hört man, wenn ich treffe.', regen: 'Regen. Ich mache Trockenübungen. Der Barkeeper hat sich geduckt.', banane: 'Die Banane ist für den zweiten Satz. Es gab keinen zweiten Satz.', nudeln: 'Kohlenhydrate. Herbert nimmt Wein. Deshalb.', doppel: 'Doppel ist Einzel mit jemandem im Weg.', heim: 'Um zehn liege ich im Bett. So gewinnt man Dinge.' }),
  rivale(GA, { hemd: '#D8342C', haar: '#E0A860', hose: '#28282F', hut: null, brille: true, rot: 0.6 }, { sonst: 'Nigel. Not that Nigel.', nah: 'Fancy a set, mate?', nahSieg: 'Rematch! It was the sun!', nahNieder: 'Unlucky yesterday, mate.',
    plausch: [['Nigel, der war aus.', 'Out? In Leeds that’s in.'], ['Wer zählt?', 'Not me. I had a beer.']],
    imSpiel: 'Two minutes, mate. Or an hour.', angefeuert: '„That’s my lucky fan!“ Er schlägt ins Netz.', neu: 'Nigel, from Leeds. A quick set? Loser buys nothing, it’s all inclusive.', revanche: 'You! Rematch. I’ve switched to light beer.', wieder: 'Back again? Good lad.', nachSieg: 'Tomorrow, mate. My pride’s got sunburn.', nachNieder: 'One a day, mate. Doctor said so. Your doctor.',
    chance: ['Good. I had a big breakfast. Two of them.', 'Fifty-fifty. Bit like the weather at home.', 'Mate. I’d bet on me. Barry did.'],
    flur: 'Racket, sun cream, spare beer. Ready.', sand: ['It’s like the beach with rules.', 'I slide. Not on purpose.'], nord: 'Hard court. Hard life. Lovely evening.', regen: 'Rain stopped play. Feels like home.', banane: 'A banana. The physio says it’s that or salad.', nudeln: 'Pasta. And chips. For balance.', doppel: 'Doubles. Twice the players, half the running.', heim: 'Night, all. Ice for the knee. And one for the glass.' }),
  rivale(U, { hemd: '#F2C94C', haar: '#D9D4CC', hose: '#E0634C', hut: 'stroh', brille: true }, { sonst: 'Ich spiele seit Dienstag. Seit Dienstag 1974.', nah: 'Junger Mann! Haben Sie einen Moment? Und Beine?', nahSieg: 'Sie haben gewonnen! Das erzähle ich überall!', nahNieder: 'Nicht traurig sein. Noch eine Runde?',
    plausch: [['Uschi, das zählt nicht.', 'Bei mir zählt alles.'], ['Machst du nie Pause?', 'Wovon denn?']],
    imSpiel: 'Moment, Herzchen, ich gewinne gerade.', angefeuert: 'Uschi winkt. Mit dem Schläger. Der Ball ist auch noch drin.', neu: 'Uschi! Du hast doch bestimmt Zeit für einen Satz. Ich sehe das an der Haltung.', revanche: 'Da ist er ja! Revanche! Ich habe extra weniger gefrühstückt.', wieder: 'Komm, noch einmal. Diesmal treffe ich dich nicht am Kopf.', nachSieg: 'Schluss für heute. Ich muss es den anderen erzählen. Etwas anders.', nachNieder: 'Morgen wieder! Ich bringe Traubenzucker mit.',
    chance: ['Du gewinnst. Ich freue mich jetzt schon für dich.', 'Mal so, mal so. Wie beim Bingo.', 'Ach, Herzchen. Hauptsache Bewegung.'],
    flur: 'Ich gehe die Treppe. Der Aufzug ist für Leute mit Zeit.', sand: ['Sand! Da fällt man weich. Ich weiß es von den anderen.', 'Ich spiele kurz hinters Netz. Das ist gemein. Ich weiß.'], nord: 'Um fünf geht die Sonne aus dem Gesicht. Dann geht es los.', regen: 'Es regnet? Dann Tischtennis. Es gibt keine Platte? Dann den Tresen.', banane: 'Banane, Schatten, fünf Minuten. Vier reichen.', nudeln: 'Einmal Nudeln, einmal Pudding. Der Pudding ist fürs Doppel.', doppel: 'Im Doppel stehe ich am Netz. Da kommt keiner vorbei. Auch nicht der eigene.', heim: 'Schon zehn? Na gut. Aber morgen spielen wir länger.' }),
];
const N = { england: ['mo', 'do', 'so'], kueche: ['di', 'fr', 'so'], buffet: ['mi', 'sa', 'so'] }, A = { england: ['di', 'mi', 'fr', 'sa', 'so'], kueche: ['mo', 'mi', 'do', 'sa', 'so'], buffet: ['mo', 'di', 'do', 'fr', 'so'] };
const mannschaft = (t, look, flurOrt, T) => figur({ id: TEAM[t].fig, name: T.name, n: 4, zusammen: true, tags: ['sportlich'], look: { hemd: TEAM[t].farbe, ...look }, sonst: T.sonst, nah: [{ r: 2.5, sagt: T.nah, einmal: 'tag' }], plausch: T.plausch,
  vor: [{ wenn: k => !!imSpiel(`${TEAM[t].fig}#0`, k.l), sagt: k => `${T.imSpiel} Es steht ${text(imSpiel(`${TEAM[t].fig}#0`, k.l), k.l.min)}.`, wahl: [{ text: 'Weiter so!', wirkung: { laune: 1 }, sagt: T.danke }] }],
  wahl: [{ text: 'Wie steht der Cup?', sagt: k => cupText(k) }],
  plan: [WEG('05:30'),
    am('16:15', N[t], { ort: flurOrt, tut: 'zieht sich das Trikot an', sag: T.um }), am('16:35', N[t], { ort: 'fussball', wenn: SPIEL, tut: 'spielt im Playa-Cup', sag: T.cup }), am('16:35', N[t], { ...drin, sag: T.regen }), am('18:35', N[t], { ort: 'xtra-time', tut: 'bespricht das Spiel an der Bar', sag: T.bar }),
    am('19:35', A[t], { ort: flurOrt, tut: 'zieht sich das Trikot an', sag: T.um }), am('20:00', A[t], { ort: 'fussball', wenn: SPIEL, tut: 'spielt im Playa-Cup', sag: T.cup }), am('20:00', A[t], { ...drin, sag: T.regen }), am('21:55', A[t], { ort: 'xtra-time', tut: 'bespricht das Spiel an der Bar', sag: T.bar }), WEG('23:15')] });
const TEAMS = [
  mannschaft('england', { hose: '#D8342C', rot: 0.6 }, 'wing-5000.flur', { name: 'England-Elf', sonst: 'Four lions. On a shirt from the gift shop.', nah: 'It’s coming home. To the buffet.', imSpiel: 'Can’t talk. Man on!', danke: '„Cheers! … Who’s marking the big one?“', um: 'Shin pads are menus. Laminated ones.', cup: ['We don’t lose. We run out of time.', 'Nigel’s in goal. Different Nigel.'], regen: 'Rain. Perfect football weather. They won’t let us.', bar: 'Moral victory. Fourth one this week.', plausch: [['Offside!', 'There’s no offside.', 'There should be.'], ['Who’s in goal?', 'Nigel.', 'Oh no.']] }),
  mannschaft('kueche', { hose: '#FFFFFF', hut: null }, 'personal.personalraum', { name: 'Küchenmannschaft', sonst: 'Wir haben Pause. Sagen wir es so.', nah: 'Sagen Sie dem Koch, Sie haben uns nicht gesehen.', imSpiel: 'Keine Zeit, das Nudelwasser läuft.', danke: '„Morgen extra Speck. Für Sie.“', um: 'Unter der Schürze ist immer Trikot.', cup: ['Wir spielen wie wir kochen: für vierhundert.', 'Der Libero macht sonst den Obstsalat.'], regen: 'Regen. Dann schälen wir eben Kartoffeln.', bar: 'Zwanzig Minuten Pause. Seit einer Stunde.', plausch: [['Wer rührt gerade?', 'Keiner.', 'Lauf.'], ['Flanke!', 'Das war ein Pfannenwender.']] }),
  mannschaft('buffet', { hose: '#28282F', brille: false }, 'wing-5000.flur', { name: 'Buffet 04', sonst: 'Buffet 04. Gegründet am zweiten Tag, nach dem Nachtisch.', nah: 'Wir suchen einen, der läuft.', imSpiel: 'Luft! Ich brauche … Luft.', danke: '„Weiter? Wir haben noch gar nicht angefangen!“', um: 'Größe XL war aus. Wir haben L genommen. Alle.', cup: ['Unsere Taktik heißt Stellungsspiel. Wir stehen.', 'Hinten sicher, vorne Hunger.'], regen: 'Schade. Wir waren kurz davor, uns zu bewegen.', bar: 'Dritte Halbzeit. Da sind wir ungeschlagen.', plausch: [['Lauf doch!', 'Ich laufe. Innerlich.'], ['Wann ist Halbzeit?', 'Wann ist Abendessen?']] }),
];
const FANS = figur({ id: 'gaeste-sportfans', name: 'Zuschauer', n: 8, versatz: 8, tags: ['gast'], sonst: 'Von hier sieht man jeden Fehler.', nah: [{ r: 2.5, sagt: ['Setz dich. Also, stell dich dazu.', 'Psst. Aufschlag.'], einmal: 'tag' }], plausch: [['Der war drin.', 'Du hast gar nicht hingesehen.'], ['Früher war mehr Einsatz.', 'Früher war Dienstag.']], wahl: [{ text: 'Wie steht die Liga?', sagt: k => ligaText(k) }, { text: 'Wie steht der Cup?', sagt: k => cupText(k) }],
  plan: [WEG('05:30'), heim('09:10', 'wing-4000', 'sucht im Flur die Sonnencreme', 'Zum Zuschauen braucht man Faktor fünfzig. Zum Spielen nur Ehrgeiz.'),
    ...wetter('09:35', { ort: 'tennis-sand', wenn: SPIEL, tut: 'schaut beim Tennis auf Sand zu', sag: ['Links, rechts, links. Mein Nacken macht mehr als die beiden.', 'Die in Lila hat noch keinen Ball verloren. Keinen.'] }, { ...drin, sag: ['Kein Sport bei Regen. Dann schauen wir eben Regen.', 'Drinnen läuft Fußball. Da wird man nicht nass, nur enttäuscht.'] }),
    { von: '11:40', teil: 0.5, ort: 'multisport', wenn: SPIEL, tut: 'schaut beim Korbball zu', sag: 'Zwei Körbe, ein Ball, sechs Meinungen.' }, { von: '11:40', ort: 'tennis-nord', wenn: SPIEL, tut: 'schaut beim Doppel zu', sag: 'Im Doppel ist immer der andere schuld. Das macht es so schön.' }, { von: '11:40', ...drin, sag: ['Kein Sport bei Regen. Dann schauen wir eben Regen.', 'Drinnen läuft Fußball. Da wird man nicht nass, nur enttäuscht.'] },
    WEG('12:50'), heim('16:40', 'wing-4000', 'sucht im Flur die Sonnencreme', 'Zum Zuschauen braucht man Faktor fünfzig. Zum Spielen nur Ehrgeiz.'),
    { von: '16:55', teil: 0.6, ort: 'fussball', wenn: SPIEL, tut: 'steht beim Playa-Cup an der Linie', sag: ['Vier gegen vier, und keiner deckt.', 'Der Torwart ist gut. Er steht halt woanders.'] }, { von: '16:55', ort: 'tennis-nord', wenn: SPIEL, tut: 'schaut beim Ligaspiel oben zu', sag: 'Oben ist mehr Wind und weniger Ausrede.' }, { von: '16:55', ...drin, sag: ['Kein Sport bei Regen. Dann schauen wir eben Regen.', 'Drinnen läuft Fußball. Da wird man nicht nass, nur enttäuscht.'] },
    { von: '18:45', ort: 'la-sal', tut: 'spielt am Buffet das Spiel nach', sag: 'Das ist der Salzstreuer. Das ist die Abwehr. Sehen Sie das Problem?' },
    { von: '20:15', teil: 0.6, ort: 'fussball', wenn: SPIEL, tut: 'steht beim Playa-Cup an der Linie', sag: ['Vier gegen vier, und keiner deckt.', 'Der Torwart ist gut. Er steht halt woanders.'] }, { von: '20:15', ort: 'tennis-nord', wenn: SPIEL, tut: 'schaut dem Flutlicht-Doppel zu', sag: 'Mit Flutlicht sieht alles nach Finale aus. Sogar der Doppelfehler.' }, { von: '20:15', ...drin, sag: ['Kein Sport bei Regen. Dann schauen wir eben Regen.', 'Drinnen läuft Fußball. Da wird man nicht nass, nur enttäuscht.'] },
    heim('21:55', 'wing-4000', 'streitet im Flur über den letzten Punkt', 'Der war aus. Ich sage das jetzt noch einmal, und dann gehe ich schlafen.'), WEG('22:15')] });
const MANN = figur({ id: BARRY, name: 'Barry', zeigName: true, tags: ['buchmacher'], look: { hemd: '#1F7A4D', hose: '#6B4A2A', haar: '#D9D4CC', hut: 'kappe', brille: true, kurz: false, hand: 'klemmbrett' }, sonst: 'Barry. Statistik und Gefühle. Vor allem Statistik.',
  nah: [{ wenn: { merk: { [`${BARRY}.gewonnen`]: 3 } }, r: 3, sagt: 'Sie schon wieder. Meine Quoten haben Angst.', einmal: 'tag' }, { r: 2.5, sagt: 'Kleine Einsätze, große Gefühle!', einmal: 'tag' }], plausch: [['Barry, wer gewinnt?', 'Ich.'], ['Ist das erlaubt?', 'Es ist Bleistift.']],
  vor: [{ wenn: k => !!wette(k), sagt: k => { const w = wette(k); return `Du hast ${w.sats} Sats auf ${P0(k)}, mal ${String(w.quote).replace('.', ',')}. Mehr als eine Wette vergisst mein Bleistift.`; }, wahl: [{ text: 'Ich warte.' }] },
    { wenn: k => !!barryPartie(k), sagt: k => { const P = barryPartie(k); return `${P.titel}: ${P.namen.join(' gegen ')}. Angenommen wird bis zehn Minuten nach Beginn. ${(k.s.merk[BARRY]?.gewonnen || 0) > 2 ? 'Bei dir runde ich ab.' : 'Der Kleinere zahlt mehr. Wie im Leben.'}`; }, wahl: [setze(0, 100), setze(1, 100), setze(0, 300), setze(1, 300), { text: 'Lieber nicht.', sagt: '„Klug“, sagt Barry. Er klingt traurig.' }] }],
  wahl: [{ text: 'Wann ist das nächste Spiel?', sagt: k => { const P = partien(k.l.tag).find(q => q.wettbewerb && q.von > k.l.min); return P ? `Um ${zeit(P.von)}: ${P.namen.join(' gegen ')}, ${ORTNAME[P.ort]}. Ich bin dann da.` : 'Heute nichts mehr. Morgen um zehn auf dem Sandplatz.'; } }],
  plan: [WEG('05:30'), heim('09:15', 'wing-5000', 'spitzt im Flur Bleistifte', 'Zwölf Bleistifte. Ein Radiergummi. Den Radiergummi benutze ich nie.'),
    ...wetter('09:30', { ort: 'tennis-sand', wenn: SPIEL, tut: 'nimmt am Sandplatz Wetten an', sag: 'Annahmeschluss war gerade. Morgen früher aufstehen.' }, { ...drin, sag: 'Bei Regen wette ich nur, wann er aufhört. Ich verliere.' }),
    { von: '11:30', ort: 'lobby-palace', tut: 'zählt in der Lobby Kleingeld', sag: 'Das ist kein Gewinn. Das ist Wechselgeld mit Aussicht.' },
    ...wetter('16:40', { ort: 'fussball', wenn: SPIEL, tut: 'nimmt am Fußballplatz Wetten an', sag: 'Annahmeschluss. Der Stift ruht. Die Beine auch bald.' }, { ...drin, sag: 'Bei Regen wette ich nur, wann er aufhört. Ich verliere.' }),
    { von: '18:30', ort: 'la-sal', tut: 'wettet mit sich selbst auf den Nachtisch', sag: 'Pudding, mal eins Komma zwei. Ein sicherer Tipp.' },
    ...wetter('20:05', { ort: 'fussball', wenn: SPIEL, tut: 'nimmt am Fußballplatz Wetten an', sag: 'Annahmeschluss. Der Stift ruht. Die Beine auch bald.' }, { ...drin, sag: 'Bei Regen wette ich nur, wann er aufhört. Ich verliere.' }),
    heim('21:50', 'wing-5000', 'trägt die Kasse aufs Zimmer', 'Wenn jemand fragt: Das ist eine Brotdose.'), WEG('22:10')] });
// Minigolf: Hannelore und Norbert ziehen alle zwölf Minuten eine Bahn weiter, er immer eine hinter ihr
const golf = (id, name, look, v, T) => { const bahn = (ab, k) => ({ von: `${String(Math.floor((ab + k * 12) / 60)).padStart(2, '0')}:${String((ab + k * 12) % 60).padStart(2, '0')}`, ort: 'minigolf', platz: 'bahn', was: 1 + (k + v + 6) % 6, voll: { ort: 'minigolf' }, wenn: ab < 720 ? { ...SONNE, tag: WT.slice(0, 6) } : SONNE, tut: 'spielt Minigolf und führt Buch', sag: T.bahn });
  const runde = ab => Array.from({ length: 6 }, (_, k) => bahn(ab, k)), ausruhen = von => ({ von, ort: 'garten-white-island', wenn: SONNE, tut: 'rechnet im Garten die Schläge zusammen', sag: T.rechnet }), nass = von => ({ von, ort: 'lobby-palace.salinas', tut: 'wartet in der Halle, bis die Bahnen trocken sind', sag: T.regen });
  return figur({ id, name, zeigName: true, tags: ['sportlich'], look, sonst: T.sonst, nah: [{ r: 2.5, sagt: T.nah, einmal: 'tag' }], plausch: T.plausch, wahl: [{ text: 'Wer führt?', sagt: k => { const war = k.l.min < 672, g = [0, 1].map(i => golfSumme(k.l.tag - war, GOLFER[i])); return g[0] === g[1] ? 'Gleichstand. Das glaubt keiner von beiden.' : `${war ? 'Gestern' : 'Heute'} ${g[0] < g[1] ? 'sie' : 'er'}, ${Math.min(...g)} zu ${Math.max(...g)} Schläge. Weniger ist besser. Sagt, wer weniger hat.`; } }],
    plan: [WEG('05:30'), heim('09:20', 'wing-9000', 'sucht im Flur den Glücksball', T.flur), nass('09:40'), ...[ausruhen('09:40')], { von: '10:00', ort: 'minigolf', wenn: { ...SONNE, tag: 'so' }, tut: 'schaut beim Turnier genau hin', sag: T.turnier }, ...runde(600), nass('10:00'), ausruhen('11:12'), nass('11:12'), { von: '12:40', ort: 'sa-prunera', tut: 'isst zu Mittag und streitet über Bahn drei', sag: T.mittag }, WEG('14:30'), heim('16:40', 'wing-9000', 'sucht im Flur den Glücksball', T.flur), ...runde(1020), nass('17:00'), ausruhen('18:12'), nass('18:12'), WEG('19:30')].sort((a, b) => minuten(a.von) - minuten(b.von) || !a.wenn - !b.wenn) }); };
export const GOLFER = ['gaeste-hannelore', 'gaeste-norbert'];
const GOLF = [
  golf(GOLFER[0], 'Hannelore', { hemd: '#E0634C', haar: '#D9D4CC', hose: '#FFFFFF', hut: 'stroh', brille: true }, 0, { sonst: 'Norbert zählt falsch. Zu seinen Gunsten.', nah: 'Nicht reden. Er puttet.', plausch: [['Vier.', 'Drei!', 'Ich war dabei, Norbert.'], ['Der Ball ist doch gerollt.', 'Er ist geflohen.']], bahn: ['Jeden Tag zwölf Bahnen. Seit 1987. Ich führe.', 'Bahn vier hat einen Trick. Ich sage ihn Norbert nicht.'], rechnet: 'Ich addiere. Norbert schaut dabei auf meine Hände.', turnier: 'Sonntags spielen Amateure. Wir sitzen daneben und leiden.', regen: 'Im Regen rollt der Ball langsamer. Norbert auch.', flur: 'Der rote Ball. Nicht der andere rote.', mittag: 'Bahn drei war eine Drei. Er sagt Zwei. Wir essen schweigend.' }),
  golf(GOLFER[1], 'Norbert', { hemd: '#9FD0EA', haar: '#D9D4CC', hose: '#D6BE96', hut: 'kappe', brille: false }, -1, { sonst: 'Hannelore zählt richtig. Das ist ja das Schlimme.', nah: 'Der erste zählt nicht. Das war ein Übungsschlag.', plausch: [['Das war ein Übungsschlag.', 'Das war dein vierter Übungsschlag.'], ['Wind!', 'Es ist windstill, Norbert.']], bahn: ['Ich liege hinten. Aber nur in der Gesamtwertung.', 'Der Schläger ist krumm. Der andere auch.'], rechnet: 'Sie rechnet. Ich hoffe.', turnier: 'Beim Turnier darf ich nicht mitmachen. Es gab einen Vorfall. Mit dem Teich.', regen: 'Unentschieden wegen Regen. Mein Lieblingsergebnis.', flur: 'Den Glücksball habe ich gestern versenkt. Leider im Teich.', mittag: 'Bahn drei war eine Zwei. Ich bleibe dabei. Auch beim Nachtisch.' }),
];
// Bahnen wie gemalt: Mitte, Drehung, Länge. Je Durchgang ein bis fünf Schläge, dann ist der Ball im Loch
export const BAHN = [[199.2, 131.6, 0.2, 3.6], [203.6, 133.6, 1.3, 3.2], [199.6, 136, -0.3, 4], [204, 138.8, 0.9, 3.2], [200, 140.8, 0.1, 3.6], [204.8, 142.8, 1.5, 2.4]].map(([x, y, w, l]) => ({ x, y, c: Math.cos(w), s: Math.sin(w), w, l }));
const schlaege = (tag, id, nr, lauf) => 1 + Math.floor(rnd(hashStr(id) + tag, nr, lauf) ** 1.2 * 5), SCHLAG = 3000;
export const golfSumme = (tag, id) => [0, 1, 2, 3, 4, 5].reduce((n, i) => n + schlaege(tag, id, i, 0), 0);
export function golfBei(tag, id, nr, ms) { // ms seit Ankunft an der Bahn → { a, b (Ball), sa (dort steht der Spieler), rollt, n (Schläge), drin, k: Schwung −1..1 | null }
  let t = Math.max(0, ms), lauf = 0, n = schlaege(tag, id, nr, 0);
  while (t > n * SCHLAG + 3500) { t -= n * SCHLAG + 3500; n = schlaege(tag, id, nr, ++lauf); }
  const l = BAHN[nr].l / 2, start = 0.19 - l, loch = l - 0.25, ziel = i => (i <= 0 ? [start, 0] : i >= n ? [loch, 0] : [lerp(start, loch, clamp(i / n + (rnd(tag, nr, lauf * 9 + i) - 0.5) * 0.5 / n + 0.12 * (i > 1))), (rnd(tag, nr + 7, lauf * 9 + i) - 0.5) * 0.5]);
  const i = Math.min(n, Math.floor(t / SCHLAG)), q = t - i * SCHLAG, A0 = ziel(i), B0 = ziel(i + 1), f = i >= n ? 0 : clamp((q - 1300) / 1200), z = 1 - (1 - f) ** 2, vor = clamp((q - 100) / 800);
  const s0 = i ? ziel(i - 1) : A0; // er geht dem Ball nach
  return { a: lerp(A0[0], B0[0], z), b: lerp(A0[1], B0[1], z), sa: i >= n ? loch - 0.3 : lerp(s0[0], A0[0], vor), geht: i > 0 && i < n && vor > 0 && vor < 1, n: i + (f > 0 ? 1 : 0), drin: i >= n, k: Math.abs(q - 1300) < 260 && i < n ? (q - 1300) / 260 : null };
}

// ---------- Aushang, Zuschauen, verlorener Ball, einspringen ----------
export const ORTNAME = { 'tennis-sand': 'Sandplatz', 'tennis-nord': 'oberer Tennisplatz', fussball: 'Fußballplatz', multisport: 'Multisport', volleyball: 'Strand' };
const zeit = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')} Uhr`;
const finale = (was, k) => { const F = k.l.wt === 6 && partien(k.l.tag).find(P => P.wettbewerb === was && P.titel === 'Finale'); return !F ? 'Sonntag ist Finale.' : vorbei(F, k.l.tag, k.l.min) ? `Das Finale ist gespielt: ${F.namen.join(' gegen ')} ${text(F)}.` : 'Heute ist Finale.'; };
const ligaText = k => { const T = tabelle('liga', k.l.tag, k.l.min), d = L4.map(id => k.s.merk[id]).filter(m => m?.wo === woche(k)), s = d.reduce((n, m) => n + m.ws, 0), v = d.reduce((n, m) => n + m.wn, 0); return `Tennisliga, Stand heute: ${T.map((z, i) => `${i + 1}. ${z.name} (${z.pkt} ${z.pkt === 1 ? 'Sieg' : 'Siege'})`).join(', ')}. ${finale('liga', k)}${s + v ? ` Mit Kuli darunter: Du, ${s} zu ${v}, außer Konkurrenz.` : ' Darunter ist mit Kuli eine Zeile frei. Für dich.'}`; };
const cupText = k => `Playa-Cup: ${tabelle('cup', k.l.tag, k.l.min).map((z, i) => `${i + 1}. ${z.name} (${z.pkt} ${z.pkt === 1 ? 'Punkt' : 'Punkte'}, ${z.diff > 0 ? '+' : ''}${z.diff})`).join(', ')}. ${finale('cup', k)}`;
const heuteText = k => { const l = partien(k.l.tag).filter(P => !P.uebt && !/^strand|^gaeste/.test(P.id.split('-').slice(1).join('-'))).sort((a, b) => a.von - b.von), n = l.filter(P => P.bis > k.l.min).slice(0, 4); return n.length ? `Heute noch: ${n.map(P => `${k.l.min >= P.von ? 'jetzt' : zeit(P.von)} ${P.titel} (${P.namen.join(' gegen ')}, ${ORTNAME[P.ort]})`).join('; ')}. Bei Regen wird an der Bar zu Ende gespielt, mit Bierdeckeln. Es zählt.` : 'Für heute ist alles gespielt. Morgen um zehn geht es auf dem Sandplatz weiter.'; };
const gestern = k => { const l = partien(k.l.tag - 1).filter(P => P.wettbewerb); return `Gestern: ${l.map(P => `${P.finale ? `${P.titel}: ` : ''}${P.namen.join(' gegen ')} ${text(P)}`).join('; ')}.`; };
const aushang = ort => ({ sagt: 'Der Aushang: vier Blätter, eine Reißzwecke. Jemand hat „Regeln gelten auch für Nigel“ dazugeschrieben.', wahl: [{ text: 'Was wird heute gespielt?', sagt: heuteText, wirkung: { kennt: Object.keys(PLATZ) } }, { text: 'Tennisliga', sagt: ligaText }, { text: 'Playa-Cup', sagt: cupText }, { text: 'Ergebnisse von gestern', sagt: gestern }] });
const stelle = (ort, a, b) => punkt(PLATZ[ort], a, b).map(v => Math.floor(v) + 0.5);
const zurueck = ort => {
  const weg = k => verloren(ort, k.l), nimm = k => { const v = weg(k); if (v) k.s.einmal[v.key] = k.l.tag; };
  return { id: `gaeste-ball-${ort}`, karte: 'out', at: PLATZ[ort].fund, name: 'Ball im Gebüsch', zeichen: 'ball', klein: true, wenn: k => { const v = weg(k); return !!v && k.s.einmal[v.key] == null; }, rede: [
    { sagt: k => { const P = weg(k)?.P; return `Der Ball liegt dir vor den Füßen. Hinter dem Zaun stehen ${P ? P.n * 2 : 'ein paar'} Leute und schauen. Nicht auf den Ball.`; }, wahl: [
      { text: 'Lässig zurückwerfen', dauert: 2, chance: { basis: 0.72, wert: { pegel: -0.004 }, zustand: FORM }, wirkung: nimm, gut: { sagt: 'In hohem Bogen, genau in eine Hand. Jemand klatscht. Du tust, als wäre das immer so.', wirkung: { laune: 5, zaehle: 'gaeste-ball-gut', merkeBei: { 'gaeste-sportler': { ball: '+1' } }, effekt: { art: 'fliegt', was: 'ball', farbe: '#D7E04A', n: 1, r: 3, pfuetze: false } } }, schlecht: { sagt: 'Er fliegt nach hinten. Physikalisch ist das interessant.', wirkung: einer({ laune: -2, zustand: { 'gaeste-blamiert': 30 }, effekt: { art: 'fliegt', was: 'ball', farbe: '#D7E04A', n: 1, r: 3, pfuetze: false } }) } },
      { text: 'Volley zurückschießen', dauert: 2, chance: { basis: 0.38, wert: { pegel: -0.003 }, zustand: FORM, traegt: KLEIDUNG }, wirkung: nimm, gut: { sagt: 'Über den Zaun, einmal aufgetippt, liegt. Das Spiel steht kurz still. Einer verneigt sich.', wirkung: einer({ laune: 10, ruf: { englaender: 1 }, zaehle: 'gaeste-ball-gut', zustand: { 'gaeste-beschwingt': 45 }, effekt: [{ art: 'fliegt', was: 'ball', farbe: '#D7E04A', n: 1, r: 4, pfuetze: false }, { art: 'jubelt', gruppe: true, r: 6 }] }) }, schlecht: { sagt: 'Der Ball bleibt, der Schuh fliegt. Einer kommt und holt den Ball. Den Schuh bringt er mit, mit zwei Fingern.', wirkung: einer({ laune: -4, zustand: { 'gaeste-blamiert': 60 }, tagebuch: 'Einen Ball zurückgeschossen. Angekommen ist der Schuh.' }) } },
      { text: 'Pfeifend weitergehen', wirkung: k => { nimm(k); wirke({ laune: -1 }, k); }, sagt: 'Hinter dir ruft jemand „Danke!“. Es ist nicht nett gemeint.' }] }] };
};
const rufer = ort => ({ id: `gaeste-einspringen-${ort}`, ort, karte: 'out', at: stelle(ort, 0, PLATZ[ort].hv + 0.9), name: 'Einer hat Seitenstechen', zeichen: 'hand', wenn: k => !eigen && k.s.einmal[`gaeste-ein-${ort}`] !== k.l.tag && !!humpelt(ort, k.l), rede: [
  { sagt: k => { const q = humpelt(ort, k.l); return q ? `Bei „${q.P.namen[q.i < q.P.n ? 0 : 1]}“ hält sich einer die Seite. Es steht ${text(q.P, k.l.min)}. „Kann jemand kurz? Nur bis ich wieder Luft kriege.“` : 'Er hat wieder Luft. Fürs Erste.'; }, wahl: [
    { text: 'Einspringen (25 Minuten)', wenn: k => !!humpelt(ort, k.l), tun: { aktivitaet: `gaeste-einspringen-${ort}` } }, { text: 'Tipps geben', dauert: 5, wirkung: { laune: 2, einmal: `gaeste-ein-${ort}` }, sagt: '„Tief atmen.“ Er atmet tief. Dann spielt er weiter und schaut dich nicht mehr an.' }, { text: 'Weggucken' }] }] });
export const punkte = [
  { id: 'gaeste-aushang-nord', karte: 'out', at: stelle('tennis-nord', -PLATZ['tennis-nord'].hu - 0.9, 1.5), name: 'Aushang der Sportplätze', zeichen: 'karte', zeichne: { form: 'schild', farbe: '#F0D48A', gross: 1.6 }, rede: [aushang()] },
  { id: 'gaeste-aushang-sand', karte: 'out', at: stelle('tennis-sand', -PLATZ['tennis-sand'].hu - 0.9, 1.5), name: 'Aushang der Sportplätze', zeichen: 'karte', zeichne: { form: 'schild', farbe: '#F0D48A', gross: 1.6 }, rede: [aushang()] },
  ...[['tennis-sand', 2.6], ['tennis-nord', 2.6], ['fussball', 3.4], ['multisport', 3.4]].map(([ort, a]) => ({ id: `gaeste-schau-${ort}`, karte: 'out', at: stelle(ort, a, PLATZ[ort].hv + 0.9), name: 'Platz am Rand', zeichen: 'auge', klein: true, wenn: k => !!laeuft(ort, k.l), tun: { aktivitaet: `gaeste-schau-${ort}` } })),
  ...['tennis-sand', 'tennis-nord', 'fussball'].map(zurueck), ...['fussball', 'multisport'].map(rufer),
];
export const aktivitaeten = {
  ...Object.fromEntries(L4.map(id => [`gaeste-duell-${id.slice(7)}`, duell(id)])),
  'gaeste-einspringen-fussball': einspringen('fussball', 'Einspringen beim Playa-Cup', 25), 'gaeste-einspringen-multisport': einspringen('multisport', 'Einspringen beim Korbball', 25),
  'gaeste-schau-tennis-sand': schau('tennis-sand', 'Tennis auf Sand'), 'gaeste-schau-tennis-nord': schau('tennis-nord', 'Tennis'), 'gaeste-schau-fussball': schau('fussball', 'Playa-Cup'), 'gaeste-schau-multisport': schau('multisport', 'Korbball'),
};
// Zwei Partien an einem Tag gehen in die Beine (der Zustand gehört dem Paket zimmer: Massage und Dehnen helfen)
export const nacht = [{ wenn: { heute: { 'gaeste-sport-satz': 2 } }, wirkung: k => { const wen = ziele(k).filter(p => k.s.heute.n[`gaeste-satz-${p}`] >= 2); if (wen.length && k.s.flags['zimmer-muskelkater'] !== k.l.tag) k.s.flags['zimmer-muskelkater'] = `${k.l.tag}:${wen}`; } }];
export const figuren = [...RIVALEN, ...TEAMS, FANS, MANN, ...GOLF];
