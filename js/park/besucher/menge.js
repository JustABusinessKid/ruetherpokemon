// Park-Welt, Paket „besucher“: wer zu sehen ist und wohin er geht. Ohne DOM, gezeichnet wird in ./bild.js.
// Die Simulation rechnet Kohorten zu je 28 Leuten, die in einer Parkminute (5 s) sechzig Felder weit kommen. Zeigen lässt sich das nicht: So liefe jeder wie ein Hund.
// Darum gehen hier eigene Grüppchen in Gehgeschwindigkeit, auf den Laufwegen desselben Wegenetzes. Aus der Simulation kommt, wie viele es wo sind (Dichte je Abschnitt),
// wohin sie wollen (Ziele der Kohorten), was gesperrt oder umgeleitet ist und wie voll Schlangen und Häuser sind.
// Kopf = { fig, x, y, tx, ty, seit, hinten, klein, p }, Gruppe = { nr, art, koepfe, z: 'geht' | 'steht' | 'schlange' | 'sitzt', … }. Felder wie auf der Karte.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { findPath } from '../../quest/path.js';
import { A, NETZ, NACH, BASIS, VORP, tabelle, pfad } from '../sim/gaeste/netz.js';
import { ORTE as STELLEN } from '../sim/gaeste/index.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';

export const HOECHST = 160, RAND = 8;      // gezeichnete Köpfe höchstens · so viele Felder um das Bild herum gehen sie schon, damit niemand am Rand aus dem Nichts kommt
const H = hashStr('besucher'), T8 = 8, FELD = 1.28, TEMPO = 1.75;
export const TORPLATZ = NACH[VORP][0][0]; // der Platz hinter dem Stahltor
const SHOW = NETZ.nah.hafenbecken;         // die Abendshow läuft am Hafenbecken
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------- Kleidung: Februar. Begrenzt viele Sorten, sonst läuft der Bildervorrat (figuren.js VORRAT) über ----------
const HAUT = ['#F6C9A8', '#EDB48E', '#D99A6C', '#8A5A3C'], HAAR = ['#3A2A1E', '#6B4A2A', '#C9A24A', '#B9B4AC', '#1E1E22', '#B5532E'], JACKE = ['#B03B2B', '#2F6FB0', '#3C6E47', '#D9A22E', '#5B4A78', '#28282F', '#C7BBA4', '#2C8C86', '#C2607E', '#7A4A2A'], HOSE = ['#2B3A55', '#3B3B40', '#5A4632', '#46505A'];
const sorte = i => { const r = n => rnd(i, n, H); return { haut: HAUT[Math.floor(r(1) * HAUT.length)], haar: HAAR[Math.floor(r(2) * HAAR.length)], hemd: JACKE[i % JACKE.length], hose: HOSE[Math.floor(r(3) * HOSE.length)], hut: r(4) < 0.45 ? 'kappe' : false /* null würfelte einen Strohhut */, brille: r(5) < 0.15, kurz: false, rot: 0, hand: [null, null, null, 'handy', 'tuete', 'glas'][Math.floor(r(6) * 6)] }; };
export const GROSS = Array.from({ length: 36 }, (_, i) => sorte(i)), KIND = Array.from({ length: 14 }, (_, i) => ({ ...sorte(i + 70), hand: [null, null, 'eis', null][i % 4], brille: false }));
export const PONCHO = ['#9FC4DE', '#E8D24A', '#D98AA8'].map((farbe, i) => ({ ...sorte(i + 90), hemd: farbe, haar: farbe, hut: false, hand: null }));

// ---------- Geometrie: einmal gerechnet ----------
// Vor dem Tor endet das Netz. Hinaus geht es durch die beiden Lücken neben der mittleren Achse, von innen nach außen
export const DRAUSSEN = {
  parkplatz: [[279.5, 385], [276.5, 391], [275, 394], [275, 403], [277.5, 412], [280.5, 429], [280.5, 444]],
  premium: [[280.5, 385], [283.5, 391], [285, 394], [285, 403], [282.5, 412], [280.5, 429], [280.5, 444]],
  bus: [[281, 385], [283.5, 391], [285, 394], [285, 403.5], [301, 404.6], [306, 410], [336, 410], [349, 410]],
  hotel: [[278.5, 385], [276.5, 391], [275, 394], [275, 403.5], [257, 404.6], [250, 418], [248, 429], [280.5, 432], [280.5, 444]],
};
// Herein geht es durch die drei Einlassachsen, wie die Karte sie malt (tools/park/v_rand_vorplatz.py ACHSEN): Tageskarten links, Jahreskarten und Hotelgäste in der Mitte, Premium rechts.
// teil: Anteil am Einlass (sim/gaeste P.achsen) · reihe: Mitte der Schlange vom Drehkreuz weg, links und rechts durch die Wartehalle zwischen den Kupferrohren · durch: vom Drehkreuz unter das Tor
export const ACHSEN = {
  'einlass-1': { teil: 8 / 12, reihe: [[269, 402.6], [268, 405], [268, 413.4], [265, 413.4], [265, 404.8], [262, 404.8], [262, 413.4]], durch: [[269, 401], [269, 396.6], [272, 396.3], [277.6, 392.6], [279.3, 390], [279.5, 385]] },
  'einlass-2': { teil: 3 / 12, reihe: [[278, 402.6], [278, 413.4]], durch: [[278, 401], [278, 393], [279.3, 390], [279.5, 385]] },
  'einlass-3': { teil: 1 / 12, reihe: [[291, 402.6], [292, 405], [292, 413.4]], durch: [[291, 401], [291, 396.6], [288, 396.3], [282.4, 392.6], [280.8, 390], [280.5, 385]] },
};
const ANFAHRT = { // woher man kommt, bis vor die Wartehallen: [Achse, Weg, letztes Stück zum Drehkreuz, wenn keiner ansteht]
  parkplatz: ['einlass-1', [[280.5, 444], [280.5, 429], [279, 416], [275.4, 413.6]], [[275.3, 404], [269, 403.6]]],
  bus: ['einlass-1', [[349, 410], [306, 410], [301, 404.6], [276, 404.2]], [[269, 403.6]]],
  hotel: ['einlass-2', [[280.5, 444], [280.5, 432], [278.5, 416]], [[278, 403.6]]],
  premium: ['einlass-3', [[280.5, 444], [280.5, 429], [282, 416], [284.6, 413.6]], [[284.7, 404], [291, 403.6]]],
};
let GEO = null;
const kachelVon = (x, y) => (Math.floor(x / T8) << 8) | Math.floor(y / T8);
export function geo() {
  if (GEO) return GEO;
  const kacheln = new Map(), n = new Float32Array(A.length), tueren = [];
  for (const [ab, , nach, ...p] of NETZ.pfade) {
    if (A[ab].art === 'notgasse' || ab === VORP || (nach < 0 && NACH[ab].length > 1)) continue;
    for (let i = 2; i < p.length; i += 2) {
      const l = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      for (let s = 1; s < l; s += 2) { const x = p[i - 2] + 0.5 + (p[i] - p[i - 2]) * s / l, y = p[i - 1] + 0.5 + (p[i + 1] - p[i - 1]) * s / l, q = kachelVon(x, y); if (!kacheln.has(q)) kacheln.set(q, []); kacheln.get(q).push({ ab, x, y }); n[ab]++; }
    }
  }
  const halb = A.map(a => klemm(a.b / FELD / 2 - 0.8, 0.4, 9)), felder = A.map((a, i) => (n[i] ? a.fl / FELD ** 2 / n[i] : 0)); // halbe Breite des Wegs · Felder Pflaster je Messpunkt
  const je = new Map(); for (const o of STELLEN) if (o.key && o.typ !== 'halle') { if (!je.has(o.key)) je.set(o.key, []); je.get(o.key).push(o); }
  for (const [key, l] of je) { const O = ORTE[`park.${key}`], t = O?.spots.tuer?.[0], v = O?.spots.schlange?.[0]; if (t && v) tueren.push({ key, ab: l[0].ab, x: v[0], y: v[1], tx: t[0], ty: t[1], stellen: l }); }
  return (GEO = { kacheln, halb, felder, tueren, tuer: new Map(tueren.map(t => [t.key, t])) });
}

// Köpfe je Feld Pflaster bei d Personen je m². Bei echter Dichte stünden an einem gewöhnlichen Tag zwei Leute im Bild (0,05 je m²): Unten zeigt das Bild mehr, oben gleicht es sich an
export const koepfeJeFeld = d => (d > 0 ? 0.42 * (1 - Math.exp(-9 * d)) + 0.45 * Math.min(1, d / 4) : 0);

// ---------- Zustand ----------
export const neueMenge = () => ({ gruppen: [], nr: 0, wurf: 0, alt: null, rest: 0, ab: 0, soll: null, dicht: new Float32Array(A.length), wege: new Map(), sperr: '', ziele: [], arten: [0.5, 0.3, 0.2], strom: [0, 0], tag: 0, takt: 0, kurz: 0, kam: new Map(), nass: false, eilig: 1, raus: false, voll: new Map() }); // voll: Abschnitt → { ampel, dichte, sperre … }, nur wo es voll oder gesperrt ist (./bild.js gedraenge)
export const wurf = M => rnd(M.wurf++, M.tag, H);
const aus = (M, l) => l[Math.floor(wurf(M) * l.length)];

export function kopf(M, look, klein, seit = 0, hinten = 0) {
  const nr = ++M.nr; return { nr, fig: { id: 'besucher-gast', def: { look }, seed: nr % 97, look: null }, klein, seit, hinten, x: NaN, y: NaN, tx: NaN, ty: NaN, p: { haltung: 'steht', geht: false, dx: rnd(nr, 3, H) < 0.5 ? -1 : 1, dy: 0, pi: -1, e: null } };
}
const FORM = { familie: [[-0.45, 0], [0.45, 0], [0.05, -0.75, 1], [0.95, 0.45, 1], [-0.95, 0.5, 1]], paar: [[-0.38, 0], [0.38, 0]], gruppe: [[-0.45, 0], [0.45, 0.1], [-0.55, 0.95], [0.5, 1.05], [0, 1.9]] };
export function neueGruppe(M, art = null) {
  if (!art) { const w = wurf(M); art = w < M.arten[0] ? 'familie' : w < M.arten[0] + M.arten[1] ? 'paar' : 'gruppe'; }
  const n = art === 'familie' ? 3 + Math.floor(wurf(M) * 3) : art === 'paar' ? 2 : 3 + Math.floor(wurf(M) * 3), g = { nr: ++M.nr, art, koepfe: [], z: 'geht', ab: -1, pts: [], s: 0, laenge: 0, i: 0, quer: 0, hb: 0, hbZiel: 0 /* ohne Ziel wird hb NaN, und die Köpfe sind weg */, v: TEMPO * (0.82 + 0.36 * wurf(M)) * (art === 'familie' ? 0.9 : 1), ziel: null, bis: 0, halt: 0, x: 0, y: 0 };
  const einzeln = art === 'familie' && wurf(M) < 0.25;     // ein Erwachsener allein mit Kindern
  FORM[art].slice(0, n).forEach(([seit, hinten, klein], i) => { if (!(einzeln && i === 1)) g.koepfe.push(kopf(M, M.nass && wurf(M) < (M.ponchos ? 0.75 : 0.3) ? aus(M, PONCHO) : aus(M, klein ? KIND : GROSS), !!klein, seit, hinten)); });
  return g;
}

// ---------- Wege ----------
const weg = (ab, von, nach) => { try { const p = pfad(ab, von, nach); return p?.[0] && p.length > 1 ? p : null; } catch { return null; } }; // manche Paare von Kanten kennt das Netz nicht
export function wegtabelle(M, ab) { // mit Sperren und Umleitungen der Zentrale; ohne sie die fertige
  if (!M.sperr) return BASIS[ab];
  let t = M.wege.get(ab); if (!t) M.wege.set(ab, (t = tabelle([ab], (k, n) => (M.sperr[n] === '2' ? 40 : M.sperr[n] === '1' ? 6 : 1)))); // gesperrt: Wer drin ist, kommt noch heraus
  return t;
}
function setzeWeg(g, pts, s = 0) { g.pts = pts; g.l = [0]; for (let i = 1; i < pts.length; i++) g.l.push(g.l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); g.laenge = g.l.at(-1); g.s = s; }
const haenge = (g, p) => { const i = Math.max(0, g.pts.length - 4); g.s -= g.l[i]; setzeWeg(g, [...g.pts.slice(i), ...p], g.s); }; // vom alten Weg bleibt so viel, dass die Hinteren noch darauf gehen
const P = { x: 0, y: 0, nx: 0, ny: 0 };
function auf(g, s) { // Punkt auf dem Weg nach s Feldern, dazu die Richtung nach rechts
  const { pts, l } = g; let i = 1; while (i < l.length - 1 && l[i] < s) i++;
  const a = pts[i - 1], b = pts[i] || a, d = (l[i] - l[i - 1]) || 1, t = klemm((s - l[i - 1]) / d); P.x = a[0] + (b[0] - a[0]) * t; P.y = a[1] + (b[1] - a[1]) * t; P.nx = -(b[1] - a[1]) / d; P.ny = (b[0] - a[0]) / d; return P;
}
function spur(g, s, r) { // dasselbe für jemanden, der weit neben der Mitte geht: Er nimmt die Kurve im Bogen, statt am Knick über den Platz zu springen
  if (r > 0.8) { const a = auf(g, Math.max(0, s - r)), ax = a.x, ay = a.y, b = auf(g, s + r), dx = b.x - ax, dy = b.y - ay, d = Math.hypot(dx, dy); auf(g, s); if (d > 0.5) { P.nx = -dy / d; P.ny = dx / d; } return P; }
  return auf(g, s);
}
/** Kurzer Weg über freies Feld (Tür, Schlange, Bank), gerechnet in einem Fenster statt auf der ganzen Karte */
export function querfeldein(frei, x0, y0, x1, y1) {
  for (const r of [7, 26]) { // erst eng, dann um ein ganzes Haus herum
    const ax = Math.floor(Math.min(x0, x1)) - r, ay = Math.floor(Math.min(y0, y1)) - r, w = Math.floor(Math.abs(x1 - x0)) + 2 * r + 2, h = Math.floor(Math.abs(y1 - y0)) + 2 * r + 2; if (w * h > 9000) return null;
    const l = findPath(w, h, (x, y) => frei(x + ax, y + ay), Math.floor(x0) - ax, Math.floor(y0) - ay, Math.floor(x1) - ax, Math.floor(y1) - ay, 1);
    if (l) return [[x0, y0], ...l.map(q => [q.x + ax + 0.5, q.y + ay + 0.5]), [x1, y1]];
  }
  return null;
}
function weiter(M, g) { // am Ende eines Abschnitts: der nächste auf dem Weg zum Ziel. false: angekommen
  if (g.draussen) return false;
  const t = wegtabelle(M, g.ziel.ab), k = t.kn[g.ab], n = t.nh[g.ab]; if (g.ab === g.ziel.ab || k < 0) return false;
  if (n === VORP) { const l = DRAUSSEN[aus(M, ['parkplatz', 'parkplatz', 'premium', 'bus', 'hotel'])]; g.ab = VORP; g.draussen = true; g.hbZiel = 0.5; haenge(g, l); return true; }
  const p = n === g.ziel.ab ? weg(n, k, -1) : weg(n, k, t.kn[n]); if (!p) return false;
  g.ab = n; g.hbZiel = geo().halb[n]; haenge(g, p); if (n === g.ziel.ab && g.ziel.typ === 'platz' && pulk(M, n)) g.laenge -= (g.laenge - g.s) * 0.85 * wurf(M); return true; // im Pulk kommt man nicht bis zur Mitte
}

// ---------- Ziele ----------
const SIM = new Map(STELLEN.map(o => [o.name, o])), ABSCHNITT = new Map(A.map((a, i) => [a.n, i]));
/** Name aus der Simulation → { name, ab, key?, typ, aus? } */
export function zielVon(name) {
  if (name === 'Ausgang') return { name, ab: VORP, typ: 'aus', aus: true };
  if (name === 'Abendshow') return { name, ab: SHOW, typ: 'show' };
  const o = SIM.get(name); if (o) return { name, ab: o.ab, key: o.key, typ: o.typ };
  const i = ABSCHNITT.get(name); return i == null ? null : { name, ab: i, typ: 'platz' };
}
export function zielNeu(M, ab) { // nie gleich wieder hinaus
  let z = null; for (let i = 0; i < 5 && (!z || z.aus && !M.raus); i++) z = neuesZiel(M, ab); return z;
}
const voll = (M, z) => { const S = M.schlangen?.get(z.key); return !!S && S.leute.length > Math.min(S.plaetze.length - 5, S.soll + 5); }; // wo hinten keiner mehr hinpasst, stellt sich keiner an
function neuesZiel(M, ab) {
  if (M.raus) return zielVon('Ausgang');
  const nahe = M.nahe.filter(z => !voll(M, z)); if (nahe.length && wurf(M) < (M.sturm ? 0.95 : 0.35)) return aus(M, nahe); // Türen im Bild: Sonst sähe man nur Leute, die vorbeigehen
  for (let i = 0; i < 4 && M.ziele.length; i++) { const z = aus(M, M.ziele); if (z.ab !== ab) return z; }
  let i; do i = Math.floor(wurf(M) * A.length); while (i === ab || i === VORP || A[i].art === 'notgasse'); return { name: A[i].n, ab: i, typ: 'platz' };
}

// Der Laufweg durch einen Abschnitt zur Kante hin (-1: zur Mitte), ab der Stelle, die (x, y) am nächsten liegt
function einstieg(ab, hin, x, y) {
  const l = NACH[ab].filter(q => q[1] !== hin).map(q => weg(ab, q[1], hin)); if (hin >= 0) l.push((q => q && [...q].reverse())(weg(ab, hin, -1)));
  let best = null, bd = 1e9;
  for (const p of l) if (p) for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, t = klemm(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)), px = ax + dx * t, py = ay + dy * t, d = (px - x) ** 2 + (py - y) ** 2;
    if (d < bd) { bd = d; best = [[px, py], ...p.slice(i)]; }
  }
  return best;
}
// Eine Gruppe steht plötzlich da (nur dort, wo gerade keiner hinsieht, oder in einem Teil der Karte, der eben erst ins Bild kommt)
export function setzeAuf(M, frei, ab, x, y, ziel = null, art = null) {
  const g = neueGruppe(M, art); g.ab = ab; g.ziel = ziel || neuesZiel(M, ab); g.hb = g.hbZiel = geo().halb[ab];
  g.quer = A[ab].art === 'platz' ? wurf(M) * 1.8 - 0.9 : 0.12 + 0.75 * wurf(M); // in Gassen geht man rechts, auf Plätzen kreuz und quer
  const p = einstieg(ab, g.ab === g.ziel.ab ? -1 : wegtabelle(M, g.ziel.ab).kn[ab], x, y); if (!p) return null; setzeWeg(g, p);
  if (wurf(M) < 0.34 && !M.raus) steh(M, g, M.takt + 4000 + 26_000 * wurf(M), frei); // ein Teil steht herum: schauen, essen, streiten
  richte(M, g, frei, null, 0, true); M.gruppen.push(g); return g;
}
function steh(M, g, bis, frei) { // im Kreis, Gesicht zueinander
  const q = spur(g, g.s, Math.abs(g.quer * g.hb) * 1.4), f = [1, 0.5, 0].find(f => frei(q.x + q.nx * g.quer * g.hb * f, q.y + q.ny * g.quer * g.hb * f)) ?? 0; g.z = 'steht'; g.bis = bis; g.mx = q.x + q.nx * g.quer * g.hb * f; g.my = q.y + q.ny * g.quer * g.hb * f;
}
export function schicke(M, g, ziel, frei, eilt = false) { // „Da lang“: Die Gruppe geht sofort los
  g.ziel = ziel; g.halt = 0; g.eilt = eilt; g.fest = null; g.dann = null;
  if (!g.pts.length) { if (!losVon(M, g, frei, g.x, g.y, ziel)) return false; g.z = 'geht'; return true; } // ohne Weg bleibt sie stehen
  g.z = 'geht'; g.hbZiel = geo().halb[g.ab] || 1;
  if (g.ab === ziel.ab) return ankunft(M, g, frei);
  const e = einstieg(g.ab, wegtabelle(M, ziel.ab).kn[g.ab], g.x, g.y); if (!e) return false;
  const l = querfeldein(frei, g.x, g.y, ...e[0]); if (!l) return false; setzeWeg(g, [...l, ...e.slice(1)]); return true;
}
/** Von irgendwo (Tür, Schlange, Bank) auf den nächsten Laufweg und dort weiter zum Ziel */
export function losVon(M, g, frei, x, y, ziel = null) {
  const e = naechsterWeg(x, y), l = e && querfeldein(frei, x, y, e.x, e.y); if (!l) return false;
  g.ab = e.ab; g.ziel = ziel || zielNeu(M, e.ab); g.hb = 0; g.hbZiel = geo().halb[e.ab];
  const p = g.ab === g.ziel.ab ? null : einstieg(g.ab, wegtabelle(M, g.ziel.ab).kn[g.ab], e.x, e.y); setzeWeg(g, [...l, ...(p || []).slice(1)]); return true;
}
export const naechsterWeg = (x, y) => { let best = null, bd = 1e9; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) for (const q of geo().kacheln.get(kachelVon(x + dx * T8, y + dy * T8)) || []) { const d = (q.x - x) ** 2 + (q.y - y) ** 2; if (d < bd) { bd = d; best = q; } } return best; };

// Angekommen. Ein Haus: zur Tür und hinein, an einer Bahn hinten an die Schlange. Sonst stehen, schauen, weiter
function ankunft(M, g, frei) {
  if (g.kommt) { g.kommt = false; g.z = 'sitzt'; return false; } // an seinem Tisch: ./terrasse.js
  const z = g.ziel, T = z.key && geo().tuer.get(z.key);
  if (z.aus || g.draussen) { g.fort = true; return false; }
  const S = M.schlangen?.get(z.key);
  if ((T || S) && !g.dann) { // ein Stand hat keine Tür, nur eine Schlange
    const an = S && (S.leute.length || !T), e = an ? S.plaetze[Math.min(S.plaetze.length - 1, S.leute.length)] : [T.x, T.y], l = querfeldein(frei, g.x, g.y, e[0], e[1]);
    if (l) { g.z = 'geht'; g.hbZiel = 0; g.dann = an ? 'schlange' : 'rein'; setzeWeg(g, g.dann === 'rein' ? [...l, [T.tx, T.ty]] : l); return true; }
  }
  if (g.dann === 'schlange') { if (S && S.leute.length + g.koepfe.length <= S.plaetze.length) { S.leute.push(...g.koepfe); g.koepfe = []; g.fort = true; } else if (z.typ === 'einlass') steh(M, g, M.takt + 9000, frei); /* vor dem Tor wartet man, bis hinten wieder Platz ist */ else if (!schicke(M, g, neuesZiel(M, g.ab), frei)) { g.dann = null; steh(M, g, M.takt + 9000, frei); } return false; }
  if (g.dann === 'rein') { g.fort = true; g.drin = true; return false; }
  g.hbZiel ||= 1; steh(M, g, M.takt + (z.typ === 'show' ? 60_000 : 6000 + 20_000 * wurf(M)), frei); return false;
}

// ---------- Bewegung ----------
/** Wo der i-te steht, wenn die Gruppe um (mx, my) herumsteht */
export function kreis(g, i, mx, my, frei = null) {
  const n = g.koepfe.length; if (frei) { let R = g.ring; if (!R || R.mx !== mx || R.my !== my || R.n !== n) g.ring = R = { mx, my, n, l: ring(g, mx, my, frei) }; return R.l[i]; }
  const a = i / n * 6.283 + g.nr, r = n < 2 ? 0 : n < 3 ? 0.42 : 0.55 + n * 0.07; return [mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.72];
}
function ring(g, mx, my, frei) { // Steht wo eine Wand, ein Beet oder ein Tisch im Weg, rückt der an die nächste freie Stelle im Kreis, und keiner steht im anderen
  const l = g.koepfe.map((k, i) => { const p = kreis(g, i, mx, my); return frei(...p) ? p : null; }); for (let i = 0; i < l.length; i++) if (!l[i]) {
    let best = null; for (let r = 0.5; r < 2.6 && !best; r += 0.4) for (let j = 0; j < 12 && !best; j++) { const a = g.nr + i + j * 0.524, x = mx + Math.cos(a) * r, y = my + Math.sin(a) * r * 0.8; if (frei(x, y) && l.every(q => !q || Math.hypot(q[0] - x, q[1] - y) >= 0.55)) best = [x, y]; }
    l[i] = best || [mx, my];
  }
  return l;
}
function richte(M, g, frei, einheiten, dt, sofort = false) {
  const n = g.koepfe.length;
  if (g.z === 'steht') g.koepfe.forEach((k, i) => { [k.tx, k.ty] = kreis(g, i, g.mx, g.my, frei); k.schaut = g.mx - k.tx; });
  else if (g.z === 'sitzt') for (const k of g.koepfe) { k.tx = k.sitz[0]; k.ty = k.sitz[1]; k.schaut = g.mx - k.tx; k.sitzt = Math.abs(k.x - k.tx) + Math.abs(k.y - k.ty) < 0.2; }
  else if (g.z === 'geht') for (const k of g.koepfe) {
    const w = g.quer * g.hb + k.seit, q = spur(g, Math.max(0, g.s - k.hinten), Math.abs(w) * 1.4); let f = 1; while (f > 0 && !frei(q.x + q.nx * w * f, q.y + q.ny * w * f)) f -= 0.25;
    k.tx = q.x + q.nx * w * f; k.ty = q.y + q.ny * w * f; k.schaut = 0; frei.um?.(k);
  }
  if (sofort) for (const k of g.koepfe) { k.x = k.tx; k.y = k.ty; }
  if (n) { const a = g.koepfe[0]; g.x = Number.isFinite(a.x) ? a.x : a.tx; g.y = Number.isFinite(a.y) ? a.y : a.ty; }
}
/** Kopf ein Stück auf seine Stelle zu; wer der Gruppe des Spielers im Weg steht, macht einen Schritt zur Seite */
export function ruecke(k, v, dt, einheiten, frei) {
  let tx = k.tx, ty = k.ty;
  if (einheiten) for (const u of einheiten) { const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy); if (d < 0.8) { tx += (d > 0.01 ? dx / d : 1) * (0.8 - d); ty += (d > 0.01 ? dy / d : 0) * (0.8 - d); } }
  if (!(Math.abs(k.x - tx) < 14 && Math.abs(k.y - ty) < 14)) { k.x = tx; k.y = ty; k.p.geht = false; k.p.haltung = 'steht'; return; }
  const dx = tx - k.x, dy = ty - k.y, d = Math.hypot(dx, dy), s = Math.min(d, v * 1.7 * dt / 1000); 
  if (d > 0.01) {
    let x = k.x + dx / d * s, y = k.y + dy / d * s; k.hakt = d > 3 ? (k.hakt || 0) + dt : 0; // an Bank und Beet entlang; wer zu weit zurückbleibt, steigt drüber
    if (frei && k.hakt < 2500 && !frei(x, y) && frei(k.x, k.y)) { if (frei(k.x + Math.sign(dx) * s, k.y) && Math.abs(dx) > 0.05) { x = k.x + Math.sign(dx) * s; y = k.y; } else if (frei(k.x, k.y + Math.sign(dy) * s) && Math.abs(dy) > 0.05) { x = k.x; y = k.y + Math.sign(dy) * s; } else if (d > 0.9) { x = k.x; y = k.y; } }
    k.x = x; k.y = y;
  }
  k.p.geht = d > 0.12 || (d > 0.02 && k.p.geht && s > v * 0.5 * dt / 1000); k.p.haltung = k.p.geht ? 'geht' : k.sitzt ? 'sitzt' : 'steht'; if (k.p.geht) { if (Math.abs(dx) > 0.03) k.p.dx = dx; } else if (k.schaut) k.p.dx = k.schaut;
}

const RECHT = (v, r) => ({ x0: v.x0 - r, y0: v.y0 - r, x1: v.x1 + r, y1: v.y1 + r }), in_ = (R, x, y, r = 0) => !!R && x >= R.x0 - r && x <= R.x1 + r && y >= R.y0 - r && y <= R.y1 + r;
const pulk = (M, ab) => (M.voll.get(ab)?.ampel ?? 'gruen') !== 'gruen';
/** Wie viele Köpfe gehören in diesen Ausschnitt (nur: in dieses Stück davon)? Summe über die Messpunkte, dazu der Faktor, der ein weit herausgezogenes Bild unter der Höchstzahl hält */
export function erwartet(M, R, nur = null) {
  const G = geo(); let n = 0; for (let ky = Math.floor(R.y0 / T8); ky <= Math.floor(R.y1 / T8); ky++) for (let kx = Math.floor(R.x0 / T8); kx <= Math.floor(R.x1 / T8); kx++) for (const q of (kx >= 0 && ky >= 0 && G.kacheln.get((kx << 8) | ky)) || []) if (in_(R, q.x, q.y) && (nur == null || q.ab === nur)) n += koepfeJeFeld(M.dicht[q.ab]) * G.felder[q.ab];
  return n;
}
// So viele sollen es sein, einmal je Minute und je neuem Ausschnitt
function masse(M, e, R) { if (M.soll != null) return; M.faktor = Math.min(1, (HOECHST - 10 - Math.min(70, e.schlange || 0)) / Math.max(1, erwartet(M, e.view))); M.soll = erwartet(M, R) * M.faktor; M.pulk = [...M.voll.keys()].filter(ab => pulk(M, ab)).map(ab => [ab, erwartet(M, R, ab) * M.faktor]).filter(p => p[1] > 5); }
/** Ein Schritt. e = { view, frei, einheiten, t (ms), schlange: Köpfe, die schon in Schlangen stehen } */
export function schritt(M, dt, e) {
  M.takt += dt; const R = RECHT(e.view, RAND), alt = M.alt, G = geo(); M.kurz = 0;
  if (!alt || alt.x0 !== R.x0 || alt.y0 !== R.y0 || alt.x1 !== R.x1 || alt.y1 !== R.y1) { // neu im Bild: gleich so voll, wie es dort ist
    M.soll = null; masse(M, e, R); M.alt = R; M.nahe = G.tueren.filter(t => in_(R, t.x, t.y)).flatMap(t => t.stellen.filter(o => !M.zu?.has(o.name)).map(o => zielVon(o.name)));
    for (let ky = Math.floor(R.y0 / T8); ky <= Math.floor(R.y1 / T8); ky++) for (let kx = Math.floor(R.x0 / T8); kx <= Math.floor(R.x1 / T8); kx++) for (const q of (kx >= 0 && ky >= 0 && G.kacheln.get((kx << 8) | ky)) || []) {
      if (!in_(R, q.x, q.y) || in_(alt, q.x, q.y)) continue;
      M.rest += koepfeJeFeld(M.dicht[q.ab]) * G.felder[q.ab] * M.faktor; for (let i = 0; M.rest >= 1.5 && i < 8; i++) { const g = setzeAuf(M, e.frei, q.ab, q.x + (i ? wurf(M) * 3 - 1.5 : 0), q.y + (i ? wurf(M) * 3 - 1.5 : 0)); M.rest -= g ? g.koepfe.length : 1; } // im Gedränge gehören mehrere Grüppchen an dieselbe Stelle
    }
    if (!alt || !in_(alt, 280, 405)) for (const rein of [true, false]) for (let n = M.strom[+!rein] * anteil(R); n > 0; n -= vorplatz(M, e.frei, rein, wurf(M))?.koepfe.length || 3); // die Strecke vor dem Tor
  }
  masse(M, e, R); const sicht = RECHT(e.view, 0.5), nahe = RECHT(e.view, 3), ganz = dt;
  for (const g of M.gruppen) {
    dt = ganz; if (!g.folgt && !g.sonder && !in_(nahe, g.x, g.y)) { g.rest = (g.rest || 0) + ganz; if (g.rest < 60) continue; dt = g.rest; } g.rest = 0; // wen keiner sieht, der geht in größeren Schritten
    const tempo = g.folgt ? 3.4 : g.v * M.eilig * (g.eilt ? 1.8 : 1) * (g.ab >= 0 && M.dicht[g.ab] > 1 ? klemm(1.6 / M.dicht[g.ab], 0.3, 1) : 1), hier = in_(sicht, g.x, g.y);
    if (g.spricht > M.takt && e.einheiten?.some(u => Math.hypot(u.x - g.x, u.y - g.y) < 2.8)) g.halt = Math.max(g.halt, M.takt + 1200);
    if (g.folgt) { /* läuft der Gruppe nach: ./leben.js */ }
    else if (g.halt > M.takt) { /* spricht gerade */ }
    else if (g.z === 'steht') { if (g.dann === 'schlange' && !M.raus) { if (M.takt > g.bis) ankunft(M, g, e.frei); } else if (!g.fest && (M.takt > g.bis || M.raus)) { g.dann = null; g.ziel = neuesZiel(M, g.ab); if (!schicke(M, g, g.ziel, e.frei)) g.fort = !hier; if (!g.fort) g.bis = M.takt + 8000; } }
    else if (g.z === 'geht') { g.s += tempo * dt / 1000; if (g.hb !== g.hbZiel) g.hb += klemm(g.hbZiel - g.hb, -dt / 500, dt / 500); if (g.s >= g.laenge && !weiter(M, g)) ankunft(M, g, e.frei); }
    if (g.halt <= M.takt || g.z === 'steht') richte(M, g, e.frei);
    for (const k of g.koepfe) ruecke(k, tempo, dt, hier ? e.einheiten : null, hier && g.dann !== 'rein' && e.frei);
    if ((!g.fest || g.sonder && !g.folgt) && !in_(R, g.x, g.y) && !in_(alt || R, g.x, g.y)) g.fort = true;
  }
  M.gruppen = M.gruppen.filter(g => { if (g.fort && g.drin && M.kam) M.kam.set(g.ziel.key, M.takt); return !g.fort; });
  if (M.takt >= M.ab) { M.ab = M.takt + 400; ausgleich(M, e, R, sicht); }
}
const anteil = R => DRAUSSEN.parkplatz.filter(p => in_(R, ...p)).length / DRAUSSEN.parkplatz.length; // wie viel vom Weg vor dem Tor im Ausschnitt liegt: Wer ihn ganz sieht, sieht alle einer Minute
function vorplatz(M, frei, rein, wo = 0, sicht = null, R = null) { // vor dem Tor: vom Auto oder Bus herein, am Abend hinaus
  const was = aus(M, ['parkplatz', 'parkplatz', 'premium', 'bus', 'bus', 'hotel']), [achse, her, letzte] = ANFAHRT[was], g = neueGruppe(M), S = rein && M.schlangen?.get(achse); g.quer = 0.6 * wurf(M) - 0.3; g.hb = g.hbZiel = 1; g.ab = VORP;
  const ende = S && (S.leute.length > 3 || S.zu || S.soll > S.leute.length + 3) && S.plaetze[Math.min(S.leute.length, S.plaetze.length - 1)]; // steht eine Schlange oder ist das Tor zu, stellt man sich an
  if (ende) { setzeWeg(g, [...her, ...(querfeldein(frei, ...her.at(-1), ...ende) || [ende]).slice(1)]); g.ziel = { name: 'Einlass', ab: VORP, typ: 'einlass', key: achse }; g.dann = 'schlange'; }
  else if (rein) { setzeWeg(g, [...her, ...letzte, ...ACHSEN[achse].durch]); g.ziel = zielNeu(M, VORP); } else { setzeWeg(g, DRAUSSEN[was]); g.ziel = zielVon('Ausgang'); g.draussen = true; }
  if (g.pts.length < 2) return null;
  if (sicht) { let s = -1; for (let i = 0; i < 12 && s < 0; i++) { const t = wurf(M) * g.laenge, q = auf(g, t); if (in_(R, q.x, q.y) && !in_(sicht, q.x, q.y)) s = t; } if (s < 0 && !(rein && in_(R, ...g.pts[0]))) return null; g.s = Math.max(0, s); } else g.s = wo * g.laenge; // ganz im Bild: Man steigt aus dem Bus oder kommt zwischen den Autos hervor
  richte(M, g, frei, null, 0, true); M.gruppen.push(g); return g;
}
// Zu wenige oder zu viele: Wer dazukommt, kommt aus einer Tür oder von außerhalb des Bilds, wer geht, ist schon hinaus
function ausgleich(M, e, R, sicht) {
  let n = 0; for (const g of M.gruppen) if (!g.draussen && !g.tisch && g.ab !== VORP) n += g.koepfe.length;
  if (n > M.soll * 1.12) { const g = M.gruppen.find(g => !g.fest && !in_(sicht, g.x, g.y) && !g.draussen && g.ab !== VORP); if (g) M.gruppen.splice(M.gruppen.indexOf(g), 1); }
  const T = M.nahe.length ? geo().tuer.get(aus(M, M.nahe).key) : null; // aus der Tür: so oft, wie dort Leute drin sind
  if (T && n < M.soll * 1.2 && wurf(M) < 0.3 * klemm((M.drin?.get(T.key) || 0) / 60, 0, 1)) { const g = neueGruppe(M); g.quer = 0.3; if (losVon(M, g, e.frei, T.tx, T.ty + 0.01)) { richte(M, g, e.frei, null, 0, true); M.gruppen.push(g); n += g.koepfe.length; } }
  // Überfüllter Abschnitt (gelb oder rot): Solange dort Leute fehlen, will jeder dahin, der gerade nicht im Bild ist
  const p = M.pulk.find(([ab, soll]) => M.gruppen.reduce((s, g) => s + (g.ab === ab ? g.koepfe.length : 0), 0) < soll * 0.9), dahin = p && zielVon(A[p[0]].n);
  if (p) { const g = M.gruppen.find(g => g.z === 'geht' && !g.dann && !g.fest && !g.sonder && !g.wartet && !g.draussen && g.ab >= 0 && g.ab !== VORP && g.ab !== p[0] && g.ziel?.ab !== p[0] && !in_(sicht, g.x, g.y)); if (g) schicke(M, g, dahin, e.frei); }
  if (n < M.soll * (p ? 1.1 : 0.94)) for (let i = 0; i < 24; i++) {
    const kx = Math.floor((R.x0 + wurf(M) * (R.x1 - R.x0)) / T8), ky = Math.floor((R.y0 + wurf(M) * (R.y1 - R.y0)) / T8), l = kx >= 0 && ky >= 0 && geo().kacheln.get((kx << 8) | ky), q = l && aus(M, l);
    if (q && in_(R, q.x, q.y) && !in_(RECHT(sicht, 1.5), q.x, q.y) && wurf(M) < 0.25 + koepfeJeFeld(M.dicht[q.ab]) * 2) { const z = aus(M, M.nahe.length ? M.nahe : [null]); const g = setzeAuf(M, e.frei, q.ab, q.x, q.y, dahin || (wurf(M) < 0.5 ? z : null)); if (g?.koepfe.some(k => in_(sicht, k.x, k.y))) M.gruppen.pop(); break; }
  }
  const teil = anteil(R); if (teil) for (const rein of [true, false]) {
    let da = 0; for (const g of M.gruppen) if (g.ab === VORP && !g.draussen === rein) da += g.koepfe.length;
    if (da < M.strom[+!rein] * teil && !vorplatz(M, e.frei, rein, 0, sicht, R) && !rein) { const g = setzeAuf(M, e.frei, TORPLATZ, 270 + 20 * wurf(M), 360 + 20 * wurf(M), zielVon('Ausgang')); if (g?.koepfe.some(k => in_(sicht, k.x, k.y))) M.gruppen.pop(); }
  }
}
export const ZEICHEN = { breit: 11, unten: 26, hoch: 22 }; // das Zeichen über dem ersten Kopf einer Gruppe, in Bildpunkten zu 32 je Feld; gezeichnet in ./leben.js
export const aufZeichen = (g, x, y) => { const k = g.koepfe[0], dy = (k.y - y) * 32; return Math.abs(k.x - x) * 32 < ZEICHEN.breit + 6 && dy > ZEICHEN.unten - 1 && dy < ZEICHEN.unten + ZEICHEN.hoch + 6; };
/** Der Kopf unter dem Finger: der Körper steht einen Drittel Feld unter seiner Stelle auf dem Boden und reicht zwei Drittel darüber */
export function treffer(gruppen, x, y) {
  let best = null; for (const g of gruppen) for (const k of g.koepfe) { const dx = Math.abs(k.x - x), dy = y - k.y; if (dx < 0.42 && dy > -0.85 && dy < 0.45 && (!best || dx < best.d)) best = { g, k, d: dx }; }
  return best;
}
export { setzeWeg, richte, in_, VORP };
