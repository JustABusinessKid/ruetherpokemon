// Ibiza-Welt, Bildschicht. Sonnenschirme mit Tagesgang: morgens läuft eine Welle um jedes Becken, abends gehen sie zu, bei Regen und Sturm auch (wo jemand darunter steht,
// bleibt der Schirm auf). Gebacken wird ohne sie (tools/ibiza/schirme.py), die offenen sehen aus wie früher im Bild. Schnittstelle: ./index.js
// Gezeichnet wird von der Ansicht (js/quest/view.js: male), auch auf der Karte ohne Welt: Schatten unter den Figuren, Dächer über ihnen und unter den Baumkronen.
// Kosten: nah jeder Schirm für sich als kleines fertiges Bildchen; von weitem (Hunderte im Bild) wie die Statisten in Stücken zu 256 Bildpunkten, neu gemalt wird ein
// Stück nur, wenn sich darin etwas ändert, höchstens zwei je Bild; fehlt eins (Schwenk, Zoom), entsteht es sofort.
// Eigene Abweichungen (Paket liegen, ../liegen/schirm.js) stehen im Spielstand: s.pakete.liegen.sr = { 's<Nr>' | '<Liege>': [was, bis, Liege] }, Liege = '<ort>:<platz>:<nr>'
//   was = auf | zu | dreh (der Schatten fällt auf die genannte Liege) | fort (weggeflogen) | neu (vom Poolboy gebracht); steht '<Liege>' statt 's<Nr>', ist es der des Poolboys
import { rnd, hashStr } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { SCHIRME, ARTEN } from './schirme.gen.js';
import { leuteVon } from '../leute.js';
import { besetztBei } from '../figuren.js';
import { ROT } from '../../quest/ibiza-leute.js';

const T = 32, H = hashStr('schirme'), AUF = 435, ZU = 1095, SPAET = 1290; // 07:15, 18:15; auf den Terrassen isst man noch: 21:30
const nahe = new Map(), feld = (x, y) => Math.floor(x) * 1000 + Math.floor(y);
export const ALLE = SCHIRME.map(([px, py, R, dreh, art], i) => ({ i, id: `s${i}`, px, py, x: px / T, y: py / T, R, dreh, art, v: 0, ort: null, nr: -1, spaet: false }));
for (const q of ALLE) (nahe.get(feld(q.x, q.y)) || nahe.set(feld(q.x, q.y), []).get(feld(q.x, q.y))).push(q);
// Der nächste Schirm um die Stelle (Felder) oder null; zusätzliche des Poolboys zuerst
let extra = [];
const alle = () => (extra.length ? [...ALLE, ...extra] : ALLE);
export function schirmBei(x, y, r = 0.8) {
  let best = null;
  const pruef = q => { const d = Math.hypot(q.x - x, q.y - y); if (d < r) { r = d; best = q; } };
  extra.forEach(pruef); if (best) return best;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) (nahe.get(feld(x + a, y + b)) || []).forEach(pruef);
  return best;
}
// Welle: am Becken im Kreis herum, sonst Reihe für Reihe; jeder Ort fängt ein paar Minuten versetzt an
for (const [ort, O] of Object.entries(ORTE)) {
  if (O.map !== 'out' || !O.spots?.schirm) continue;
  const [x0, y0, x1, y1] = O.rect, pool = O.kind === 'pool', l = O.spots.schirm.map(([x, y], nr) => Object.assign(schirmBei(x, y, 0.1), { ort, nr, x, y, spaet: ['terrasse', 'bar', 'poolbar'].includes(O.kind) }));
  const lage = q => (pool ? Math.atan2(q.y - (y0 + y1) / 2, q.x - (x0 + x1) / 2) : Math.round(q.y / 1.5) * 1000 + q.x);
  l.sort((a, b) => lage(a) - lage(b)).forEach((q, n) => { q.v = Math.floor(rnd(hashStr(ort), H) * 7 + n / l.length * 33); });
}

// ---------- Auf oder zu ----------
const platz = key => { const [ort, art, nr] = String(key).split(':'); return ORTE[ort]?.spots?.[art]?.[+nr]; };
let eigen = new Map(), trotzdem = new Set(); // eigene Abweichungen · wo im Regen jemand darunter steht (Nr. des Schirms)
const mies = L => !!(L.wetter?.regen || L.wetter?.flut) || (L.wind?.st ?? 0) >= 3;
export const nachPlan = (L, q) => L.min >= AUF + q.v && L.min < (q.spaet ? SPAET : ZU) + q.v && (!mies(L) || (trotzdem.has(q.i) && !L.wetter?.flut));
export const wasMit = (L, q) => { const e = eigen.get(q.id); return e && e[1] > (L.ms ?? 0) ? e[0] : null; };
export const offen = (L, q) => { const was = wasMit(L, q); return was ? was !== 'zu' && was !== 'fort' : nachPlan(L, q); };
// Ist der Schirm an dieser Stelle (Felder) gerade offen? Für beide Spieler gleich, bis auf das, was man selbst verstellt hat. Ohne Schirm in der Nähe: nein
export const schirmOffen = (L, x = 0, y = 0) => { const q = schirmBei(x, y); return !!q && offen(L, q); };
// Hält ein Schirm an dieser Stelle (Felder) die Sonne ab? Auch der vom Poolboy; ein gedrehter nur an der Liege, zu der er zeigt
export function schirmUeber(L, x, y) {
  for (const e of eigen.values()) if (e[0] === 'dreh' && e[1] > (L.ms ?? 0)) { const p = platz(e[2]); if (p && Math.hypot(p[0] - x, p[1] - y) < 0.2) return true; } // zwei Liegen unter einem Schirm stehen ein halbes Feld auseinander
  const q = schirmBei(x, y);
  return !!q && wasMit(L, q) !== 'dreh' && offen(L, q);
}
// Eigene Abweichungen aus dem Spielstand übernehmen (jede Sekunde und sofort, wenn das Paket liegen etwas ändert)
export function uebernimm(s, jetzt = 0) {
  const sr = s?.pakete?.liegen?.sr || {};
  eigen = new Map(Object.entries(sr).filter(([, e]) => e[1] > jetzt));
  extra = [...eigen].flatMap(([id]) => { const p = platz(id), ort = id.split(':')[0]; if (!p) return []; const px = Math.round(p[0] * T) + 9, py = Math.round(p[1] * T) - 4; return [{ i: 1000 + (hashStr(id) % 100000), id, px, py, x: px / T, y: py / T, R: 16, dreh: 1, art: 4, v: 0, ort, nr: -1, spaet: false }]; });
}

// ---------- Aussehen: Punkt für Punkt wie tools/ibiza/sprites.parasol ----------
const FARBE = { white: [0xFFFFFF, 0xF7F1E2, 0xE2D9C6, 0xB0A692], straw: [0xF0D48A, 0xD9B866, 0xB8944A, 0x8A6C34], grey: [0xCED0D4, 0xB0B2B8, 0x92949C, 0x686A72] };
[0xE0634C, 0x3FC1B0, 0xF2C94C, 0x3F8EF5, 0xF2994A].forEach((c, n) => { const f = (k, d = 0) => [16, 8, 0].reduce((s, b) => s | Math.min(255, Math.floor((c >> b & 255) * k + d)) << b, 0); FARBE[`color${n}`] = [f(1, 40), c, f(0.8), f(0.55)]; });
const RAND = 0x60584A, STAB = 0x9A7448, WEIT = [0, 0.42, 0.62, 0.82, 1], KNICK = [0, 0.5, 0.34, 0.16, 0], GANZ = 4; // Stufen: 0 zu, 1 bis 3 dazwischen, 4 offen
const STOFF = [0, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 2, 3, 3, 3, 3, 2, 2]; // halbe Breite des zugebundenen Stoffs von der Spitze an, die 2 darin ist das Band
export function schirmBild(art, R, dreh, stufe) { // → { x0, y0 (zum Fuß), w, h, d }
  const F = FARBE[ARTEN[art]] || FARBE.white, stroh = ARTEN[art] === 'straw', y0 = -Math.max(30, R + 14), x0 = -R - 3, w = 2 * R + 7, h = R + 4 - y0, d = new Uint8ClampedArray(w * h * 4);
  const px = (x, y, c) => { x -= x0; y -= y0; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c >> 16 & 255; d[i + 1] = c >> 8 & 255; d[i + 2] = c & 255; d[i + 3] = 255; };
  if (stufe < GANZ) { for (let x = -3; x <= 3; x++) for (let y = -1; y <= 1; y++) if (x * x / 12 + y * y / 2 <= 1) px(x, y, y < 1 ? 0xA8A59C : 0x7C7970); for (let y = -8 - Math.round(14 * (1 - WEIT[stufe])); y <= 0; y++) { px(0, y, STAB); px(1, y, 0x6B4A2A); } }
  if (!stufe) {
    const n = STOFF.length, H0 = 7 + Math.round(R * 1.05);
    for (let j = 0; j < H0; j++) { const k = Math.floor(j * n / H0), b = STOFF[k], band = k === 11; for (let x = -b; x <= b + 1; x++) px(x, j - H0 - 5, band ? F[3] : x < -b / 3 ? F[0] : x <= b / 2 ? F[1] : F[2]); if (!band && k > 2) px(k % 2 ? 0 : 1, j - H0 - 5, F[3]); }
    px(0, -H0 - 6, STAB); px(1, -H0 - 6, STAB);
  } else {
    const r = R * WEIT[stufe], cy = -8 - Math.round(14 * (1 - WEIT[stufe])), rot = Math.PI / 8 + dreh * 0.13, S = Math.PI / 4;
    for (let y = -R - 1; y <= R + 1; y++) for (let x = -R - 1; x <= R + 1; x++) {
      const e = Math.hypot(x, y), a = Math.atan2(y, x) - rot, i = Math.floor(a / S), u = a / S - i, am = rot + (i + 0.5) * S;
      if (e * Math.cos((u - 0.5) * S) > (r + 0.35) * Math.cos(S / 2) * (1 - KNICK[stufe] * (1 - Math.abs(2 * u - 1)))) continue;
      const l = -(Math.cos(am) + Math.sin(am)) * 0.7071, rippe = Math.min(u, 1 - u) * S * e < 0.5;
      px(x, y + cy, e <= 2.3 || rippe ? F[3] : stroh && Math.floor(e) % 4 === 0 ? F[2] : stroh && rnd(x, y, dreh) < 0.08 ? F[3] : F[l > 0.45 ? 0 : l > -0.25 ? 1 : 2]);
    }
    px(-1, cy - 1, F[0]);
  }
  const voll = d.slice(), a = (x, y) => x >= 0 && y >= 0 && x < w && y < h && voll[(y * w + x) * 4 + 3];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) px(x + x0, y + y0, stroh ? 0x8A6C34 : RAND);
  return { x0, y0, w, h, d };
}
// Wohin der Schatten fällt (Bildpunkte vom Fuß): Norden liegt rechts, Westen oben. Morgens steht die Sonne über dem Meer (unten), mittags links, abends oben
export const sonnenstand = min => Math.max(-1, Math.min(1, Math.round((min - 780) / 30) / 13)); // halbe Stunden, −1 = 06:30, 0 = 13:00, 1 = 19:30
export function schattenWeg(min) { const h = sonnenstand(min), w = h * Math.PI / 2, l = 9 + 15 * Math.abs(h) ** 1.3; return [Math.cos(w) * l, Math.sin(w) * l]; }
function schattenBild(R, stufe, dx, dy) {
  const f = WEIT[stufe] || 0, rx = f ? R * 0.86 * f : 3, ry = f ? R * 0.62 * f : 2, x0 = Math.floor(Math.min(-4, dx - rx)), y0 = Math.floor(Math.min(-2, dy - ry)), w = Math.ceil(Math.max(4, dx + rx)) - x0 + 1, h = Math.ceil(Math.max(5, dy + ry + 4)) - y0 + 1, d = new Uint8ClampedArray(w * h * 4), n = Math.ceil(Math.hypot(dx, dy) / 2);
  const oval = (cx, cy, a, b) => { for (let y = Math.floor(cy - b); y <= cy + b; y++) for (let x = Math.floor(cx - a); x <= cx + a; x++) if (((x - cx) / a) ** 2 + ((y - cy) / b) ** 2 <= 1) { const i = ((y - y0) * w + x - x0) * 4; d[i] = 24; d[i + 1] = 38; d[i + 2] = 46; d[i + 3] = 255; } };
  for (let i = 0; i <= n; i++) oval(dx * i / n, 2 + dy * i / n, f ? 1.6 : 1.5 + 1.5 * Math.min(1, i / n * 2), f ? 1.2 : 1.6); // der Stab, zugeklappt der ganze Schirm
  if (f) oval(dx, 2 + dy, rx, ry);
  return { x0, y0, w, h, d };
}

// ---------- Zeichnen ----------
const S0 = 256, SCHATTEN = 0.34; // wie tools/ibiza/render.shade
const bilder = new Map(), stufen = new Map(), M = new Map(); // fertige Bildchen · Stücke je Zoomstufe · Stand je Schirm { soll, ist, ab }
let L = null, um = -1e9, gerechnet = -1e9, extraN = '', hier = {};
// Verkleinert auf die Zoomstufe k (Mittel über 2^k Punkte): von weitem flimmert nichts, und ins Stück wird nie skaliert
function bild(key, k, mach) {
  let b = bilder.get(`${key}|${k}`);
  if (b) return b;
  const F = mach(), n = 1 << k, x = F.x0 >> k, y = F.y0 >> k, w = ((F.x0 + F.w - 1) >> k) - x + 1, h = ((F.y0 + F.h - 1) >> k) - y + 1, sum = new Float32Array(w * h * 4), cv = document.createElement('canvas');
  for (let v = 0; v < F.h; v++) for (let u = 0; u < F.w; u++) { const a = (v * F.w + u) * 4, A = F.d[a + 3]; if (!A) continue; const o = ((((F.y0 + v) >> k) - y) * w + ((F.x0 + u) >> k) - x) * 4; for (let c = 0; c < 3; c++) sum[o + c] += F.d[a + c]; sum[o + 3]++; }
  const I = new ImageData(w, h);
  for (let o = 0; o < sum.length; o += 4) if (sum[o + 3]) { for (let c = 0; c < 3; c++) I.data[o + c] = sum[o + c] / sum[o + 3]; I.data[o + 3] = 255 * sum[o + 3] / (n * n); }
  cv.width = w; cv.height = h; cv.getContext('2d', { willReadFrequently: true }).putImageData(I, 0, 0);
  if (bilder.size > 1500) bilder.clear();
  bilder.set(`${key}|${k}`, b = { cv, x, y });
  return b;
}
function stueckeVon(k) {
  let Z = stufen.get(k);
  if (Z) return Z;
  const S = S0 << k; stufen.set(k, Z = { S, l: new Map() });
  for (const q of alle()) for (let y = Math.floor((q.py - 60) / S); y <= Math.floor((q.py + 60) / S); y++) for (let x = Math.floor((q.px - 60) / S); x <= Math.floor((q.px + 60) / S); x++) { const n = y * 1000 + x; (Z.l.get(n) || Z.l.set(n, { q: [], cv: null, sig: null, gesehen: 0 }).get(n)).q.push(q); }
  for (const c of Z.l.values()) c.q.sort((a, b) => a.py - b.py);
  return Z;
}
// Stand jedes Schirms nachziehen: Er geht in Stufen auf und zu, jeder einen Augenblick später als der andere; nach Zeitsprung und Pause steht er gleich richtig
function rechne(l, t) {
  const jetzt = extra.map(q => q.id).join(), anders = jetzt !== extraN;
  if (anders) { extraN = jetzt; stufen.clear(); }
  if (L && !anders && t - gerechnet < 90 && t >= gerechnet) return;
  const sprung = !L || t - gerechnet > 3000 || t < gerechnet || Math.abs(l.min - L.min) > 5 || l.tag !== L.tag;
  L = l; gerechnet = t;
  for (const q of alle()) {
    let m = M.get(q.i);
    if (!m) M.set(q.i, m = { ist: 0, soll: null, ab: 0, was: null });
    const soll = offen(l, q) ? GANZ : 0, was = wasMit(l, q);
    if (sprung || m.soll == null) { m.ist = m.soll = soll; m.was = was; }
    if (m.soll !== soll) { m.soll = soll; m.ab = t + (was !== m.was ? 0 : rnd(q.i, H, 3) * 5000); }
    m.was = was;
    if (m.ist !== m.soll && t >= m.ab) { m.ist += Math.sign(m.soll - m.ist); m.ab = t + 130; }
  }
}
const neigung = q => { // gedreht: Dach und Schatten rücken zu dieser Liege
  const e = eigen.get(q.id);
  if (e?.[0] !== 'dreh' || e[1] <= (L.ms ?? 0)) return null;
  const p = platz(e[2]), dx = p ? p[0] - q.x : 0, dy = p ? p[1] - q.y : 0, d = Math.hypot(dx, dy) || 1;
  return [dx / d, dy / d];
};
function teil(q, ebene, k) { // das Bildchen dieses Schirms und seine Lage in Weltpunkten, null = nichts zu sehen
  const m = M.get(q.i), was = m.was;
  if (was === 'fort') return null;
  const stufe = k > 1 ? (m.ist > 1 ? GANZ : 0) : m.ist, e = neigung(q);
  if (ebene === 'dach') return { b: bild(`${q.art}|${q.R}|${q.dreh}|${stufe}`, k, () => schirmBild(q.art, q.R, q.dreh, stufe)), x: q.px + (e ? Math.round(e[0] * 5) : 0), y: q.py + (e ? Math.round(e[1] * 4) : 0) };
  const [dx, dy] = e ? [Math.round(e[0] * 24), Math.round(e[1] * 24)] : schattenWeg(L.min).map(Math.round);
  return { b: bild(`s|${q.R}|${stufe}|${dx}|${dy}`, k, () => schattenBild(q.R, stufe, dx, dy)), x: q.px, y: q.py };
}
const lege = (g, z, k, X, Y) => g.drawImage(z.b.cv, (z.x >> k) + z.b.x - X, (z.y >> k) + z.b.y - Y);
const legeAlle = (g, l, ebene, k, X, Y) => { // Schatten halb durchsichtig, in der Dämmerung schwächer, ohne Sonne keiner
  if (ebene === 'schatten') { if (mies(L) || L.min < 370 || L.min > 1235) return; g.globalAlpha = SCHATTEN * Math.min(1, (L.min - 370) / 60, (1235 - L.min) / 60); }
  for (const q of l) { const z = teil(q, ebene, k); if (z) lege(g, z, k, X, Y); }
  g.globalAlpha = 1;
};
// g steht auf Weltpunkten, view in Feldern, scale = Gerätepunkte je Weltpunkt; ebene 'schatten' | 'dach'; ohne Welt ist lage ein ruhiger Mittag. → Zahl der gezeichneten Teile
export function male(g, view, scale, t, ebene, lage = null) {
  rechne(lage || lageJetzt || L || { min: 780, tag: 0, ms: 0, wetter: {} }, t);
  const k = Math.max(0, Math.min(3, Math.floor(Math.log2(1 / Math.max(0.01, scale)) + 0.25)));
  if (k < 2 && (hier.view !== view || hier.extra !== extra)) hier = { view, extra, l: alle().filter(q => q.x > view.x0 - 1.5 && q.x < view.x1 + 1.5 && q.y > view.y0 - 1.5 && q.y < view.y1 + 1.5) }; // für Schatten und Dächer desselben Bilds
  const nah = k < 2 && hier.l;
  if (typeof document === 'undefined') return nah ? nah.length : ebene === 'dach' ? 1 : 0;
  if (!nah && ebene === 'schatten') return 0; // von weitem liegt er im selben Stück wie die Dächer
  g.save(); g.imageSmoothingEnabled = scale < 1 || Math.abs(scale - Math.round(scale)) > 0.02; // wie die Karte darunter
  if (t - um > 2000 || t < um) { um = t; for (const Y of stufen.values()) for (const c of Y.l.values()) if (c.cv && t - c.gesehen > 6000) { c.cv.width = 0; c.cv = null; c.sig = null; } } // Speicher: was sechs Sekunden nicht im Bild war
  if (nah) { g.scale(1 << k, 1 << k); legeAlle(g, nah, ebene, k, 0, 0); g.restore(); return nah.length; }
  const Z = stueckeVon(k), sonne = Math.round(L.min / 30);
  let frei = 2, n = 0;
  for (let cy = Math.floor(view.y0 * T / Z.S); cy * Z.S < view.y1 * T; cy++) for (let cx = Math.floor(view.x0 * T / Z.S); cx * Z.S < view.x1 * T; cx++) {
    const c = Z.l.get(cy * 1000 + cx);
    if (!c) continue;
    if (c.um !== gerechnet) { // zwischen zwei rechne() ändert sich nichts
      let sig = mies(L) ? 1 : 2 + sonne;
      for (const q of c.q) { const m = M.get(q.i), e = m.was && neigung(q); sig = (Math.imul(sig, 31) + (m.ist > 1 ? GANZ : 0) + (m.was === 'fort' ? 7 : 0) + (e ? Math.round(e[0] * 50 + e[1] * 900) : 0)) | 0; }
      c.soll = sig; c.um = gerechnet;
    }
    if (c.sig !== c.soll && (frei > 0 || !c.cv)) {
      frei--; c.sig = c.soll;
      if (!c.cv) { c.cv = document.createElement('canvas'); c.cv.width = c.cv.height = S0; }
      const G = c.cv.getContext('2d', { willReadFrequently: true }); G.clearRect(0, 0, S0, S0);
      legeAlle(G, c.q, 'schatten', k, cx * S0, cy * S0); legeAlle(G, c.q, 'dach', k, cx * S0, cy * S0);
    }
    c.gesehen = t; n++;
    g.drawImage(c.cv, cx * Z.S, cy * Z.S, Z.S, Z.S);
  }
  g.restore();
  return n;
}
// Hängt über dieser Stelle (Felder) gerade ein offener Schirm? Wer darunter steht oder liegt, ist von oben nicht zu sehen
export const unterSchirm = (x, y) => { const q = schirmBei(x, y - 0.1, 0.75); return !!q && (M.get(q.i)?.ist ?? 0) > 2 && Math.hypot((x - q.x) * T, (y - 0.3 - q.y) * T + 8) < q.R; };
export function vergiss() { for (const Y of stufen.values()) for (const c of Y.l.values()) if (c.cv) c.cv.width = 0; stufen.clear(); bilder.clear(); M.clear(); L = null; eigen = new Map(); extra = []; trotzdem = new Set(); lageJetzt = null; ab = -1e9; vorrat = 0; }

// Je Bild ein Bildchen der verkleinerten Stufen auf Vorrat: Beim ersten Herauszoomen fehlten sonst alle auf einmal
let vorrat = 0;
function waerme() { for (const n = bilder.size; L && vorrat < ALLE.length * 3 && bilder.size === n; vorrat++) for (const e of ['dach', 'schatten']) teil(ALLE[vorrat % ALLE.length], e, 1 + Math.floor(vorrat / ALLE.length)); }

// ---------- Schicht der Welt: Lage und Eigenes jede Sekunde ----------
let ab = -1e9, lageJetzt = null, sture = null; // sture = Liegende neben einem Schirm: Wer im Regen liegen bleibt, hat ihn auf
const besetzte = c => { // im Regen bleibt auf, wo eine Figur darunter steht oder ein Sturer liegt
  sture ||= leuteVon('out').filter(q => q.schirm && q.ort && q.platz).map(q => ({ q, s: schirmBei(q.px, q.py, 1.1) })).filter(z => z.s);
  const k = c.kx();
  return new Set([...ALLE.filter(q => c.W && besetztBei(c.W, c.L, 'out', ORTE[q.ort].spots.schirm[q.nr])), ...sture.filter(z => k.gast?.(z.q.ort, [z.q.px, z.q.py])).map(z => z.s)].map(q => q.i));
};
export default { id: 'schirme', karten: ['out'],
  takt(c) {
    lageJetzt = c.L; if (typeof document !== 'undefined') waerme();
    if (c.echt - ab < 1000 && c.echt >= ab) return;
    ab = c.echt; uebernimm(c.s, c.L.ms);
    const n = c.s?.pakete?.liegen?.sn, p = n?.[2] === 'genommen' && n[3] === 1 && platz(n[0]); // der Nachbar, dem man den Schatten genommen hat
    ROT.clear(); if (p) ROT.add(`${p[0]},${p[1]}`);
    trotzdem = c.L.wetter?.regen && !c.L.wetter.flut ? besetzte(c) : new Set();
  },
};
