// Park-Welt, Paket „jahreszeit“: woran man die Jahreszeit überall sofort erkennt. Blühende oder bunte Bäume, Sachen an den Hauswänden, Leinen quer über die Gassen und von Mast zu
// Mast, Blütenblätter und Laub auf dem Pflaster. Im Februar zeichnet hier nichts. Bogen: art/park/jahreszeit/schmuck.py · Laub der Karte: kronen.gen.js (tools/park/saison.py)
import { rnd, REG } from '../../ibiza/kern.js';
import { stelleVon } from '../../ibiza/figuren.js';
import { LATERNEN } from '../bild/karten.gen.js';
import { N, LAUB } from './kronen.gen.js';

const T = 32, BOGEN = 'art/park/jahreszeit/schmuck.png', REIHE = { fruehling: 0, sommer: 1, halloween: 2, winter: 3 }, DOM = typeof document !== 'undefined', GEHT = new Set([...'._,:=+P']);
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/', WEIT = 46; // von weiter oben ist das nur Rauschen
export const stelle = (X, Y) => [(X + 0.2 + 0.6 * rnd(X, Y, 71)) * 1.5, (Y + 0.2 + 0.6 * rnd(X, Y, 72)) * 1.5]; // Zelle → Feld; tools/park/saison.py fragt dieselbe Funktion
export const laub = (X, Y) => { const i = Y * N + X; return X < 0 || Y < 0 || X >= N || Y >= N ? 0 : (ABC.indexOf(LAUB[Math.floor(i / 3)]) >> (i % 3 * 2)) & 3; };

/** Einmal je Karte: { fuesse: [[x, y, was]], leinen: [{ a, b, art }] } in Feldern; meide = [[x, y]]: Türen und alles, was man antippen kann, bleibt frei */
export function plane({ rows, w, h }, meide = [], masten = []) {
  const ch = (x, y) => rows[y]?.[x] ?? '#', frei = (x, y) => GEHT.has(ch(x, y)), wand = (x, y) => '#T'.includes(ch(x, y)), fuesse = [], leinen = [], voll = new Set();
  const weit = (x, y) => { let n = 0; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) n += frei(x + i, y + j); return n >= 11; }; // in engen Gängen steht nichts im Weg
  const platz = (art, x, y, b, t) => { const k = [0, 1].flatMap(i => [0, 1].map(j => `${art}:${Math.round(x / b * 2) + i},${Math.round(y / t * 2) + j}`)); if (k.some(q => voll.has(q))) return false; for (const q of k) voll.add(q); return true; }; // zwei derselben Art stehen mindestens b mal t Felder auseinander
  for (const [x, y] of meide) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 2; j++) voll.add(`zu:${Math.floor(x) + i},${Math.floor(y) + j}`);
  for (let i = 0; i < masten.length; i++) for (let j = i + 1; j < masten.length; j++) { // von Mast zu Mast, wo darunter gelaufen wird
    const [a, b] = [masten[i], masten[j]], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d < 4 || d > 12) continue; let ok = 0; for (let k = 1; k < 8; k++) ok += frei(Math.floor(a[0] + (b[0] - a[0]) * k / 8), Math.floor(a[1] + (b[1] - a[1]) * k / 8 + 1.6));
    if (ok >= 5 && platz('l', (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 1.5, 5, 5)) leinen.push({ a, b });
  }
  for (let y = 2; y < h - 1; y++) for (let x = 1, x0 = -1; x < w; x++) {
    if (frei(x, y)) { if (x0 === -1) x0 = wand(x - 1, y) ? x : -2; } else { if (x0 > 0 && wand(x, y) && x - x0 >= 3 && x - x0 <= 13 && wand(x0 - 1, y - 1) && wand(x, y - 1) && platz('l', (x0 + x) / 2, y, 6, 6)) leinen.push({ a: [x0 - 0.3, y - 1.7], b: [x + 0.3, y - 1.7] }); x0 = -1; } // quer über die Gasse
    if (frei(x, y) && !voll.has(`zu:${x},${y}`) && (wand(x, y - 1) || wand(x, y + 1) || wand(x - 1, y) || wand(x + 1, y)) && weit(x, y) && rnd(x, y, 5) < 0.7 && platz('f', x, y, 5, 4)) fuesse.push([x + 0.5, y + (wand(x, y + 1) ? 0.75 : 0.35), Math.floor(rnd(x, y, 6) * 3)]);
  }
  return { fuesse, leinen };
}
let P = null, von = null;
function plan(c) {
  const G = c.W?.N?.G?.[c.karte]; if (!G) return null; if (von === G) return P;
  const masten = []; for (let i = 0; i < LATERNEN.length; i += 3) { const x = LATERNEN[i] / T, y = LATERNEN[i + 1] / T; if (!masten.some(q => Math.abs(q[0] - x) < 1.4 && Math.abs(q[1] - y) < 1)) masten.push([x, y]); }
  const meide = []; for (const p of REG.punkte.values()) { const at = p.karte === c.karte && p.at ? (Array.isArray(p.at[0]) ? p.at : [p.at]) : p.ort ? [stelleVon(p, c.ORTE)].filter(q => q?.karte === c.karte).map(q => [q.x, q.y]) : []; meide.push(...at); }
  G.rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r.charCodeAt(x) > 127) meide.push([x, y]); }); // Türen tragen ein eigenes Zeichen
  von = G; return (P = plane(G, meide, masten));
}
const blatt = c => { const im = c.v?.img?.(BOGEN); if (!im) c.v?.loadImg?.(BOGEN); return im; };
const nah = (V, x, y, r = 2) => x > V.x0 - r && x < V.x1 + r && y > V.y0 - r && y < V.y1 + r;
const male = (g, im, sx, sy, b, h, x, y) => g.drawImage(im, sx, sy, b, h, Math.round(x), Math.round(y), b, h);

// Bunte Bäume: im Frühling blüht gut die Hälfte in Gruppen, im Herbst ist fast nichts mehr grün. art 1: unter den Figuren, art 2: Kronen darüber
function kronen(g, im, c, id, art) {
  if (id !== 'fruehling' && id !== 'halloween') return; const V = c.view, r = REIHE[id] / 2 * 72;
  for (let Y = Math.floor(V.y0 / 1.5) - 1; Y <= V.y1 / 1.5 + 1; Y++) for (let X = Math.floor(V.x0 / 1.5) - 1; X <= V.x1 / 1.5 + 1; X++) {
    if (laub(X, Y) !== art) continue; const hain = rnd(X >> 2, Y >> 2, 9), z = rnd(X, Y, 8); if (z > (id === 'fruehling' ? 0.25 + hain * 0.6 : 0.9)) continue;
    const [x, y] = stelle(X, Y); male(g, im, Math.floor((hain * 4 + rnd(X, Y, 7) * 1.7) % 4) * 72, r, 72, 72, x * T - 36, y * T - 36);
  }
}
let dunkel = null; // der Bogen in den Farben der Nacht: Was über der Nacht liegt, dunkelt niemand mehr ab
function nachtBogen(im, c) {
  const h = c.hell; if (!DOM || !h || (h.schatten || [1, 1, 1]).every(v => v > 0.97)) return im; const f = [0, 1, 2].map(i => Math.round((h.sonne[i] + h.schatten[i]) / 2 * 12) / 12), key = f.join();
  if (dunkel?.key !== key) { const e = dunkel?.e || document.createElement('canvas'); e.width = im.width; e.height = 144; const q = e.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'multiply'; q.fillStyle = `rgb(${f.map(v => Math.round(v * 255)).join()})`; q.fillRect(0, 0, e.width, e.height); q.globalCompositeOperation = 'destination-in'; q.drawImage(im, 0, 0); dunkel = { key, e }; }
  return dunkel.e;
}
// Eine Leine hängt durch; alle gut zwei Drittel Felder hängt etwas daran. k: Stelle auf der Leine 0..1
const haengt = ({ a, b }, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * Math.min(0.9, 0.12 * Math.hypot(a[0] - b[0], a[1] - b[1]))];
const stueckzahl = l => Math.max(3, Math.round(Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) / 0.86));
const WAS = { fruehling: i => i % 5, sommer: i => (i * 2) % 5, halloween: i => [0, 1, 3, 2, 0, 4][i % 6], winter: i => [0, 1, 2, 0, 1, 3][i % 6] }, SEIL = { fruehling: '#E9DFC8', sommer: '#3A2E24', halloween: '#2A2430' };
function leine(g, im, l, id, t) {
  const n = stueckzahl(l), m = Math.ceil(Math.hypot(l.a[0] - l.b[0], l.a[1] - l.b[1]) * 5), r = 144 + REIHE[id] * 72;
  for (let i = 0; i <= m; i++) { const [x, y] = haengt(l, i / m), X = Math.round(x * T), Y = Math.round(y * T);
    if (id === 'winter') { g.fillStyle = i % 2 ? '#1E5436' : '#2C7048'; g.fillRect(X - 5, Y - 4 + (i * 7) % 3, 10, 8); g.fillStyle = '#4C9466'; g.fillRect(X - 3, Y - 5 + (i * 5) % 3, 4, 3); if (i % 3 === 0) { g.fillStyle = '#FFE9A8'; g.fillRect(X, Y, 3, 3); } } else { g.fillStyle = SEIL[id]; g.fillRect(X - 4, Y, 8, 2); } }
  for (let i = 0; i < n; i++) { const [x, y] = haengt(l, (i + 0.5) / n), weht = Math.round(Math.sin(t / 700 + i * 0.9 + l.a[0]) * 1.4); male(g, im, 192 + WAS[id](i + Math.floor(l.a[1])) * 25, r, 25, 32, x * T - 12 + weht, y * T - 1); }
}
export const zeigt = (c, id) => id in REIHE && c.karte === 'park' && !!c.view && c.view.x1 - c.view.x0 <= WEIT;
export function amBoden(g, c, id) {
  const im = zeigt(c, id) && blatt(c), p = im && plan(c); if (!p) return; const V = c.view, r = 144 + REIHE[id] * 72, G = von;
  kronen(g, im, c, id, 1);
  if (id === 'fruehling' || id === 'halloween') for (let Y = Math.floor(V.y0 / 3) - 1; Y <= V.y1 / 3; Y++) for (let X = Math.floor(V.x0 / 3) - 1; X <= V.x1 / 3; X++) { if (rnd(X, Y, 11) > 0.82) continue; const x = (X + rnd(X, Y, 12)) * 3, y = (Y + rnd(X, Y, 13)) * 3; if ([-0.8, 0, 0.8].every(d => G.frei(x + d, y)) && G.frei(x, y - 0.5)) male(g, im, 192 + (rnd(X, Y, 14) < 0.5 ? 0 : 64), r + 34, 64, 36, x * T - 32, y * T - 18); }
  for (const [x, y, i] of p.fuesse) if (nah(V, x, y)) male(g, im, i * 64, r, 64, 72, x * T - 32, y * T - 68);
}
export function ueberDenLeuten(g, c, id) { const im = zeigt(c, id) && blatt(c), p = im && plan(c); if (p) for (const l of p.leinen) if (nah(c.view, (l.a[0] + l.b[0]) / 2, l.a[1], 7)) leine(g, im, l, id, c.t); }
export function ueberDerNacht(g, c, id) { const im = zeigt(c, id) && blatt(c); if (im) kronen(g, nachtBogen(im, c), c, id, 2); }
const BUNT = [[1, 0.55, 0.4], [1, 0.84, 0.45], [0.55, 0.85, 1], [1, 0.62, 0.8], [0.7, 0.95, 0.6]], SCHEIN = { fruehling: [2.2, [1, 0.8, 0.86], 0.5], halloween: [2.3, [1, 0.6, 0.24], 0.8], winter: [2.5, [1, 0.86, 0.58], 0.8] };
export function lichter(c, id) { // was an der Leine hängt oder im Kürbis brennt, leuchtet, solange der Park offen ist oder Laternen brennen
  const p = zeigt(c, id) && plan(c), o = []; if (!p) return o; const V = c.view, L = c.hell?.lampen ?? 1; if (L < 0.05) return o;
  for (const l of p.leinen) if (nah(V, (l.a[0] + l.b[0]) / 2, l.a[1], 7)) { const n = stueckzahl(l); for (let i = id === 'sommer' ? 0 : 1; i < n; i += 2) { const [x, y] = haengt(l, (i + 0.5) / n), [r, f, k] = SCHEIN[id] || [2, BUNT[WAS.sommer(i + Math.floor(l.a[1]))], 0.95]; o.push([x, y + 0.4, r, f, k * L]); } }
  if (id !== 'fruehling') for (const [x, y, i] of p.fuesse) if (nah(V, x, y) && (id === 'halloween' ? i < 2 : i === 1)) o.push([x, y - 0.8, 2.6, id === 'halloween' ? [1, 0.58, 0.2] : [1, 0.82, 0.5], (0.8 + 0.12 * Math.sin(c.t / 160 + x * 3) * Math.sin(c.t / 97 + y)) * L]);
  return o;
}
// Das Licht der Jahreszeit: im Frühling klar und rosig, im Sommer golden, im Herbst wie Bernstein, im Winter kühl. Mal genommen, darum nie über 1
const FARBE = { fruehling: [1, 0.965, 0.975], sommer: [1, 0.955, 0.84], halloween: [1, 0.9, 0.78], winter: [0.93, 0.97, 1] };
export const stimmung = (l, id) => { const f = FARBE[id]; if (!f || l.drin || !l.sonne) return l; const m = q => q.map((v, i) => v * f[i]); return { ...l, sonne: m(l.sonne), schatten: m(l.schatten) }; };
