// Park-Welt, Bildschicht „shops“: Im Mechanikerladen laufen Welle, Riemen und Zahnräder, solange er offen hat; in der Schiffskammer drehen sich Globus und Steuerrad; die
// Polarlichtbilder schimmern; über jedem Fotostand hängt ein Bildschirm mit den Gesichtern der letzten Fahrt; in der Suite steht und hängt, was ihr hingestellt habt.
// Fahrtfotos entstehen erst hier, aus den Gesichtern in sprites/ und der Kulisse foto-<bahn>.png; gespeichert wird nur, wer drauf ist. prefers-reduced-motion: alles steht.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { lage } from '../kueche/bau.js';
import { stand } from '../shops/stand.js';
import { STAENDE, auf, aufDemBild, frisch } from '../shops/foto.js';
import { KARTE as SUITE, PLATZ, WAND } from '../shops/suite.js';
import { sanft } from './leben.js';

const H = hashStr('park-shops'), ART = 'art/park/shops/', ZEIGT = 6500;
const GROSS = { 'shops-mumie': 1.9, 'shops-dreimaster': 1.45, 'shops-dampfmaschine': 1.15, 'shops-eisbaer': 1.4 };
const lade = (c, src) => { const v = c.v; if (!v?.img) return null; const im = v.img(src); if (!im) v.loadImg?.(src); return im; };
const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };

// ---------- Ein Fahrtfoto, s Punkte breit, linke obere Ecke x, y ----------
const HAUT = ['#F0C8A0', '#C68C5E', '#8A5A3A', '#F6D8BC'], HAAR = ['#1E1A18', '#7A4A2E', '#C98A3C', '#C9C4BC', '#B03B2B'];
const fremde = n => Array.from({ length: 3 + Math.floor(rnd(n, H, 1) * 3) }, (_, i) => n * 10 + i); // Zahlen statt Kennungen: gezeichnete Gäste
function kopf(g, c, w, x, y, s) { // x, y = oben links, s = Kante
  if (typeof w === 'string') { const im = lade(c, c.v?.face?.(w) || `sprites/${w}.png`); if (im) { g.drawImage(im, x, y, s, s); return; } }
  const n = typeof w === 'string' ? hashStr(w) : w, p = s / 8; R(g, HAUT[Math.floor(rnd(n, 2) * 4)], x + p, y + p, 6 * p, 7 * p); R(g, HAAR[Math.floor(rnd(n, 3) * 5)], x + p * 0.5, y, 7 * p, 2.4 * p); if (rnd(n, 4) > 0.5) { R(g, HAAR[Math.floor(rnd(n, 3) * 5)], x + p * 0.5, y, 1.2 * p, 6 * p); R(g, HAAR[Math.floor(rnd(n, 3) * 5)], x + 6.3 * p, y, 1.2 * p, 6 * p); }
  R(g, '#223A2C', x + 2.2 * p, y + 3.4 * p, p, p); R(g, '#223A2C', x + 4.8 * p, y + 3.4 * p, p, p); R(g, '#7A2438', x + 3 * p, y + 5.2 * p, 2 * p, (rnd(n, 5) > 0.4 ? 2 : 1) * p);
}
export function foto(g, c, b, wer, x, y, s) {
  const p = s / 32, im = lade(c, `${ART}foto-${b}.png`); if (im) g.drawImage(im, x, y, s, s); else R(g, '#3A3440', x, y, s, s);
  const l = wer.slice(0, 6), vorn = l.slice(0, Math.min(3, Math.ceil(l.length / 2) + (l.length < 4 ? 3 : 0))), hinten = l.slice(vorn.length), reihe = (m, unten, k) => m.forEach((w, i) => kopf(g, c, w, x + (16 + (i - (m.length - 1) / 2) * k - k / 2) * p, y + (unten - k) * p, k * p));
  reihe(hinten, 14, 7.5); reihe(vorn, 21, 8.5); if (im) g.drawImage(im, im.naturalWidth * 0.18, im.naturalHeight * 0.61, im.naturalWidth * 0.63, im.naturalHeight * 0.18, x + 5.8 * p, y + 19.5 * p, 20.2 * p, 5.8 * p); // der Bügel vorn
}

// ---------- Zahnräder und Riemen ----------
const GRAU = '#6A6E78', KUPFER = '#C8683E', GOLD = '#D8A64A'; // [x, y, Halbmesser in Punkten, Drehsinn, Farbe]: genau über den gemalten
const RAEDER = [[5.45, 1.51, 7, 1, GRAU], [6.01, 2.13, 8, 1, GRAU], [6.54, 2.2, 10, -1, KUPFER], [7.2, 1.6, 8, 1, GOLD], [7.8, 1.98, 6, -1, GRAU], [8.3, 1.6, 9, 1, GOLD], [8.92, 2.2, 8, 1, GOLD], [9.45, 1.89, 11.5, -1, KUPFER], [10.08, 2.17, 8, 1, GRAU], [10.58, 2.05, 10.5, -1, GRAU]];
const WELLE = [3.5, 6.5, 7.5, 9.5], RIEMEN = [[3.36, 3.7, 5.1, 4.3], [6.36, 6.68, 5.3, 6.15], [7.36, 7.66, 5.3, 8.05]]; // [x links, x rechts, y Welle, y Rad]
function rad(g, x, y, r, w, f) { for (let i = 0; i < 8; i++) { const a = w + i * Math.PI / 4; R(g, '#223A2C', x + Math.cos(a) * r - 2, y + Math.sin(a) * r - 2, 5, 5); R(g, f, x + Math.cos(a) * r - 1, y + Math.sin(a) * r - 1, 3, 3); } R(g, f, x - r * 0.72, y - r, r * 1.44, r * 2); R(g, f, x - r, y - r * 0.72, r * 2, r * 1.44); for (let i = 0; i < 4; i++) { const a = w + i * Math.PI / 2; R(g, '#223A2C', x + Math.cos(a) * r * 0.55 - 1, y + Math.sin(a) * r * 0.55 - 1, 2, 2); } R(g, '#FFF3C4', x - 1, y - 1, 3, 3); }

let puffer = null; // was einmal je Sekunde reicht: { karte, ab, … }
function jetzt(c) {
  if (puffer?.karte === c.karte && c.t >= puffer.ab && c.t < puffer.ab + 1000) return puffer;
  const k = c.kx(), S = stand(k), wo = { 'park-mechanikerladen': 'mechanikerladen', 'park-schiffskammer': 'schiffskammer', 'park-arktisstation': 'arktisstation' }[c.karte];
  return (puffer = { karte: c.karte, ab: c.t, S, ms: k.l.ms, regal: k.s.einmal['shops-regal'] === k.l.tag, nacht: k.l.min < 420 || k.l.min > 1200, laden: !!wo && lage(k, { wo: c.karte, sim: wo, zeiten: [['09:00', '20:00']] }).offen, schirme: STAENDE.filter(s => s.karte === c.karte).map(s => ({ ...s, an: auf(k), wer: aufDemBild(k, s.b) })) });
}
const nah = (c, x, y, r = 2) => x > c.view.x0 - r && x < c.view.x1 + r && y > c.view.y0 - r && y < c.view.y1 + r;

const RAUM = {
  'park-mechanikerladen'(g, c, J, T, U, t) {
    if (!J.laden) return; const w = t / 900;
    for (const [x, y, r, d, f] of RAEDER) rad(g, x * T, y * T, r * U, w * d * 13 / r, f);
    for (const x of WELLE) { const p = Math.floor(t / 70 + x) % 4; R(g, '#FFE9A8', x * T - 4 * U, 5.2 * T + (p * 3 - 6) * U, 8 * U, U); }
    for (const [l, r, y0, y1] of RIEMEN) { const n = Math.ceil(Math.abs(y1 - y0) * 4), d = t / 260; for (let i = 0; i < n; i++) { const p = ((i + d) % n) / n; R(g, '#C99A5E', l * T - U, (y0 + (y1 - y0) * p) * T, 2 * U, 2 * U); R(g, '#C99A5E', r * T - U, (y1 + (y0 - y1) * p) * T, 2 * U, 2 * U); } } // die Nähte wandern
  },
  'park-schiffskammer'(g, c, J, T, U, t) {
    if (!J.laden) return; const p = (t / 3800) % 1; for (const q of [0, 0.5]) { const a = (p + q) % 1; R(g, '#8FD08A', 10.5 * T + (a * 14 - 7) * U, 6.1 * T - 3 * U, 4 * U * Math.sin(a * Math.PI), 5 * U); } // der Globus dreht sich
    for (let i = 0; i < 6; i++) { const a = Math.sin(t / 2600) * 0.9 + i * Math.PI / 3; R(g, '#E2A45E', 8.5 * T + Math.cos(a) * 11 * U - U, 5.1 * T + Math.sin(a) * 11 * U - U, 3 * U, 3 * U); } // das Steuerrad schwingt wie in der Dünung
  },
  'park-pyramide'(g, c, J, T, U, t) {
    if (J.regal && nah(c, 28.5, 13)) { R(g, '#120D0A', 28.08 * T, 12.12 * T, 0.7 * T, 1.72 * T); R(g, '#3A2716', 28.72 * T, 12.12 * T, 0.1 * T, 1.72 * T); for (let i = 0; i < 4; i++) { g.globalAlpha = 0.5 - i * 0.1; R(g, '#FFC86A', 28.14 * T, (13.72 - i * 0.14) * T, 0.56 * T, 0.12 * T); } g.globalAlpha = 1; } // das Regal steht offen
    if (!nah(c, 45.5, 10, 6)) return; const p = (t / 2600) % 1; if (p < 0.35) { const s = Math.sin(p / 0.35 * Math.PI) * 4 * U; R(g, '#FFF3C4', 45.6 * T - s, 9.7 * T, s * 2 + U, U); R(g, '#FFF3C4', 45.6 * T, 9.7 * T - s, U, s * 2 + U); } // aus dem Sand blinkt etwas
  },
  'park-arktisstation'(g, c, J, T, U, t) {
    if (!J.laden) return; const F = ['#50E2A0', '#6EF0B4', '#78AAF0', '#AA78E6'];
    for (const [x0, y0, b] of [[6.32, 1.2, 4], [6.82, 1.2, 4], [7.32, 1.2, 4], [8.5, 3.22, 7]]) for (let i = 0; i < b; i++) { g.globalAlpha = 0.4 + 0.35 * Math.sin(t / 620 + i * 1.3 + x0 * 5); R(g, F[(i + Math.floor(t / 2400 + x0)) % 4], x0 * T + (i - b / 2) * 2.4 * U, y0 * T, 2 * U, (7 + 4 * Math.sin(t / 900 + i + x0)) * U); } g.globalAlpha = 1; // die Fotos an der Wand leuchten
  },
};
function schirm(g, c, s, T, U, t) { // der Bildschirm über dem Fotostand: wechselt zwischen euch und anderen Wagen
  const [x, y] = s.schirm; if (!nah(c, x, y, 3)) return; const b = 1.9 * T, x0 = Math.round(x * T - b / 2), y0 = Math.round(y * T - b / 2);
  R(g, '#14181C', x0 - 4 * U, y0 - 4 * U, b + 8 * U, b + 10 * U); R(g, '#3C444C', x0 - 2 * U, y0 - 2 * U, b + 4 * U, b + 4 * U); if (!s.an) { R(g, '#0A0D10', x0, y0, b, b); return; }
  const q = Math.floor(t / 2600), wir = s.wer && q % 3 < 2; foto(g, c, s.b, wir ? s.wer : fremde(hashStr(s.b) % 97 + q % 40), x0, y0, b);
  R(g, wir && t % 1000 < 600 ? '#FFD95A' : '#8BE28B', x0, y0 + b + 2 * U, (t % 2600) / 2600 * b, 2 * U); if (t % 2600 < 90) { g.globalAlpha = 0.6; R(g, '#FFFFFF', x0, y0, b, b); g.globalAlpha = 1; } // Blitz beim Bildwechsel
}
function suite(g, c, J, T, U, t) {
  const S = J.S;
  S.regal.forEach((d, i) => { if (!d) return; const [, x, y] = PLATZ[i]; if (!nah(c, x, y)) return; const im = lade(c, `${ART}${d.slice(6)}.png`), s = (GROSS[d] || 0.85) * T, heiss = S.heiss[d] > J.ms, x0 = Math.round(x * T - s / 2), y0 = Math.round(y * T - s); if (im) g.drawImage(im, x0, y0, s, s);
    if (d === 'shops-mumie' && J.nacht && t % 5200 > 260) for (const q of [0.4, 0.56]) R(g, '#FFC83A', x0 + q * s, y0 + 0.19 * s, 3 * U, 2 * U);
    if (d === 'shops-dampfmaschine' && heiss) { rad(g, x0 + 0.73 * s, y0 + 0.6 * s, 6 * U, t / 160, '#D8412F'); for (let j = 0; j < 3; j++) { const p = (t / 1500 + j / 3) % 1; g.globalAlpha = 0.6 * (1 - p); R(g, '#FFFFFF', x0 + 0.18 * s + Math.sin(p * 6) * 3 * U, y0 - p * 20 * U, (3 + 4 * p) * U, (3 + 4 * p) * U); } g.globalAlpha = 1; }
    if (d === 'shops-schneekugel' && heiss) for (let j = 0; j < 9; j++) { const p = (t / 1300 + rnd(j, H)) % 1; R(g, '#FFFFFF', x0 + (0.2 + 0.6 * rnd(j, 8)) * s, y0 + (0.1 + 0.55 * p) * s, U, U); }
    if (d === 'shops-polarlicht') { g.globalAlpha = 0.35 + 0.25 * Math.sin(t / 900); R(g, ['#50E2A0', '#78AAF0', '#AA78E6'][Math.floor(t / 3000) % 3], x0 + 0.14 * s, y0 + 0.2 * s, 0.72 * s, 0.3 * s); g.globalAlpha = 1; } });
  S.wand.forEach((f, i) => { const [x, y] = WAND[i], s = 0.8 * T; if (nah(c, x, y)) foto(g, c, f.b, f.w, Math.round(x * T - s / 2), Math.round(y * T - s / 2), s); });
  const n = Math.min(4, S.pakete.filter(p => p.wo === 'hotel' && p.da).length), im = n && lade(c, `${ART}paket.png`); if (im) for (let i = 0; i < n; i++) g.drawImage(im, Math.round((8.1 + (i % 2) * 0.75) * T), Math.round((131.9 - Math.floor(i / 2) * 0.6) * T), 0.9 * T, 0.9 * T);
}
const U1 = c => Math.max(1, c.TILE / 32), zeit = c => (sanft() ? 1700 : c.t);
// Das eben gedruckte Bild kommt groß von unten ins Bild, bleibt sechs Sekunden und kippt leicht
export const gross = { id: 'shops-foto', kronen(g, c) {
    const f = frisch.foto; if (!f || !g.save) return; frisch.ab ??= c.t; const a = c.t - frisch.ab; if (a > ZEIGT || a < 0) { frisch.foto = null; return; }
    const T = c.TILE, V = c.view, b = Math.min(5.2, (V.x1 - V.x0) * 0.52) * T, ein = Math.min(1, a / 420), aus = Math.min(1, (ZEIGT - a) / 400), x = (V.x0 + V.x1 + 1) / 2 * T, y = (V.y0 + (V.y1 - V.y0) * 0.44) * T + (1 - ein * (2 - ein)) * 4 * T; // zwischen Meldung und Blatt
    g.save(); g.globalAlpha = Math.max(0, aus); g.translate(Math.round(x), Math.round(y)); g.rotate(sanft() ? 0 : -0.05 + Math.sin(a / 900) * 0.012); g.imageSmoothingEnabled = false; R(g, 'rgba(20,24,28,0.35)', -b / 2 + 5, -b / 2 + 7, b + 6, b * 1.12 + 6); R(g, '#FFFDF4', -b / 2 - 6, -b / 2 - 6, b + 12, b * 1.12 + 12); foto(g, c, f.b, f.w, -b / 2, -b / 2, b); g.restore();
  } };
export default { id: 'shops', karten: [...Object.keys(RAUM), ...new Set(STAENDE.map(s => s.karte).filter(k => !RAUM[k])), SUITE],
  boden(g, c) { const J = jetzt(c), T = c.TILE, U = U1(c), t = zeit(c); RAUM[c.karte]?.(g, c, J, T, U, t); for (const s of J.schirme) schirm(g, c, s, T, U, t); if (c.karte === SUITE) suite(g, c, J, T, U, t); },
  licht(c) {
    const J = jetzt(c), l = J.schirme.filter(s => s.an).map(s => [s.schirm[0], s.schirm[1] + 0.8, 2.6, [0.62, 0.8, 1], 0.4]); if (c.karte === SUITE) J.S.regal.forEach((d, i) => { const L = { 'shops-polarlicht': [0.4, 0.95, 0.7], 'shops-laterne': [1, 0.7, 0.32] }[d]; if (L) l.push([PLATZ[i][1], PLATZ[i][2] - 0.4, 3, L, 0.55]); }); if (c.karte === 'park-arktisstation' && J.laden) l.push([6.8, 1.6, 2.4, [0.4, 0.95, 0.7], 0.4]); return l;
  } };
