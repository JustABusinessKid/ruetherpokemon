// Betriebshof im Bild: Drohnen auf dem Verwaltungsdach, Hubschrauber über dem Landeplatz, Lieferwagen und Poller am Serviceeingang Ost, Rampe mit offenem Tor, Löschübung, Blaulicht,
// die Animatronikfigur auf dem Prüfstand, Schweißfunken, laufende Generatoren, die Zahlenwand im Besprechungsraum. Was geschieht, steht in ../betriebshof/stand.js; hier wird nur gemalt.
import { rnd, REG } from '../../ibiza/kern.js';
import { lies, zahlText as z } from '../gaenge/stand.js';
import { fach, jetzt, landung, flug, wagen, STEHT, FARBEN, posten } from '../betriebshof/stand.js';
import { F, takt as drohnenTakt } from '../betriebshof/drohne.js';
import { kiste, an, schatten, hell, raeder } from './gaenge.js';
import { sanft as ruhig } from './leben.js';

const T = 32, INK = '#1F2A33', src = n => `art/park/betriebshof/${n}.png`, klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const kreis = (g, f, x, y, r, rand = 0) => { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); if (rand) { g.strokeStyle = INK; g.lineWidth = rand; g.stroke(); } };
const bild = (c, n) => { const im = c.v?.img?.(src(n)); if (!im) c.v?.loadImg?.(src(n)); return im || null; };
const blinkt = (t, v = 0) => ruhig() || Math.floor(t / 340 + v) % 2 === 0;
const sicht = (c, x, y, r) => x > c.view.x0 - r && x < c.view.x1 + r && y > c.view.y0 - r && y < c.view.y1 + r;

// Über den Kronen liegt das Nachtlicht nicht mehr (welt.js): Was dort gemalt wird, dunkelt hier selbst ab, auf einer Zwischenfläche in Weltpixeln
let buehne = null;
function imDunkeln(g, c, x0, y0, w, h, tief, male) { // tief 0..1: wie viel vom Dunkel ankommt (unter Lampen weniger)
  const s = c.hell?.sonne, a = s ? klemm(1 - (s[0] + s[1] + s[2]) / 3) * tief : 0, nebel = klemm(c.L.wetter?.nebel || 0) * (1.4 - tief) * 0.6; if (a + nebel < 0.03 || typeof document === 'undefined') return male(g);
  buehne ||= document.createElement('canvas'); buehne.width = w; buehne.height = h; const o = buehne.getContext('2d'); x0 = Math.round(x0); y0 = Math.round(y0); o.translate(-x0, -y0); male(o); o.setTransform(1, 0, 0, 1, 0, 0); o.globalCompositeOperation = 'source-atop'; o.fillStyle = `rgba(30,36,96,${a.toFixed(3)})`; o.fillRect(0, 0, w, h); o.fillStyle = `rgba(168,174,206,${nebel.toFixed(3)})`; o.fillRect(0, 0, w, h);
  g.save(); g.imageSmoothingEnabled = false; g.drawImage(buehne, x0, y0); g.restore();
}

// ---------- Drohnen ----------
export const HEBT = 1600; // echte Millisekunden für Start und Landung
const PLATTE = [[14, 3], [17, 3]].map(([x, y]) => [x * T, y * T]), stand = [0, 0].map(() => ({ h: 0, w: 0 }));
function drohne(g, x, y, h, w, t, nr) {
  const o = h * 90, s = 1 + h * 0.35; g.save(); g.fillStyle = `rgba(16,20,30,${(0.35 - 0.2 * h).toFixed(2)})`; g.beginPath(); g.ellipse(x + 8 + o * 0.35, y + 6 + o * 0.35, 22 * s, 13 * s, 0, 0, 7); g.fill();
  g.translate(x, y - o); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 5; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(a * 14, b * 9); g.stroke(); }
  for (const [i, [a, b]] of [[-1, -1], [1, -1], [-1, 1], [1, 1]].entries()) { kreis(g, w ? 'rgba(214,224,234,0.55)' : '#C8D2DC', a * 14, b * 9, 8, 1); if (w && !ruhig()) { const q = t / 28 + i; g.strokeStyle = 'rgba(30,40,50,0.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(a * 14 - Math.cos(q) * 8, b * 9 - Math.sin(q) * 5); g.lineTo(a * 14 + Math.cos(q) * 8, b * 9 + Math.sin(q) * 5); g.stroke(); } kreis(g, INK, a * 14, b * 9, 2); }
  R(g, INK, -8, -7, 16, 15); R(g, '#F4F4F0', -6, -5, 12, 11); kreis(g, '#22303A', 0, 7, 3.5); R(g, blinkt(t, nr) ? '#FF5A4A' : '#8A2A22', -5, -3, 3, 3); R(g, blinkt(t, nr + 1) ? '#6CE08A' : '#23663A', 2, -3, 3, 3); g.restore();
}
function platte(g, x, y, nr) { kreis(g, '#3C3F49', x, y, 30, 2); g.strokeStyle = '#E8B92E'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 24, 0, 7); g.stroke(); g.fillStyle = '#E8B92E'; g.font = '700 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(nr), x, y + 1); }
const unterwegs = (c, nr) => (F.an && F.nr === nr ? 1 : (lies(c.kx(), 'sicherheit')?.technik?.drohnen?.find(d => d.nr === nr)?.status ?? 'Station') === 'Station' ? 0 : 1);

// ---------- Hubschrauber ----------
function heli(g, x, y, q, t) {
  const s = 1.05 + q.h * 0.4, o = q.h * 170, wind = !ruhig() && q.dreht > 0.5 && q.h < 0.55;
  g.save(); g.translate(x - o * 0.5, y + o * 0.9); g.rotate(q.w); g.fillStyle = `rgba(16,20,30,${(0.36 - 0.2 * q.h).toFixed(2)})`; g.beginPath(); g.ellipse(10, 0, 74, 25, 0, 0, 7); g.fill(); g.fillRect(-120, -5, 90, 10); g.restore();
  if (wind) for (let i = 0; i < 26; i++) { const p = (t / 800 + i / 26) % 1, w = i * 2.4; g.fillStyle = `rgba(240,244,250,${(0.6 * (1 - p) * (1 - q.h * 1.6)).toFixed(2)})`; g.beginPath(); g.arc(x + Math.cos(w) * (70 + 170 * p), y + Math.sin(w) * (46 + 115 * p), 5 + 11 * p, 0, 7); g.fill(); }
  g.save(); g.translate(x, y - o * 0.35); g.scale(s, s); g.rotate(q.w); g.lineJoin = 'round';
  const teil = (f, pfad, b = 3) => { g.beginPath(); pfad(); g.closePath(); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = b; g.stroke(); };
  for (const b of [-24, 24]) { g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.moveTo(-34, b); g.lineTo(46, b); g.stroke(); g.strokeStyle = '#9AA6B0'; g.lineWidth = 3; g.stroke(); }
  teil('#D8352B', () => { g.moveTo(-30, -9); g.lineTo(-112, -4); g.lineTo(-112, 4); g.lineTo(-30, 9); }); teil('#F2C230', () => { g.moveTo(-104, -20); g.lineTo(-92, -20); g.lineTo(-94, 20); g.lineTo(-106, 20); });
  teil('#D8352B', () => { g.moveTo(-42, -15); g.quadraticCurveTo(-20, -27, 20, -26); g.quadraticCurveTo(62, -24, 70, 0); g.quadraticCurveTo(62, 24, 20, 26); g.quadraticCurveTo(-20, 27, -42, 15); });
  teil('#F4F4F0', () => { g.moveTo(-34, -7); g.lineTo(12, -8); g.lineTo(12, 8); g.lineTo(-34, 7); }, 2); teil('#7FB4D6', () => { g.moveTo(34, -20); g.quadraticCurveTo(60, -17, 64, 0); g.quadraticCurveTo(60, 17, 34, 20); g.quadraticCurveTo(42, 0, 34, -20); }, 2); R(g, 'rgba(255,255,255,0.6)', 48, -11, 3, 9);
  R(g, '#2E9E5B', -16, -5, 14, 10); R(g, '#FFFFFF', -11, -4, 4, 8); R(g, '#FFFFFF', -13, -2, 8, 4); kreis(g, blinkt(t) ? '#FF6A55' : '#7A1F1A', -108, 0, 4);
  const w = ruhig() ? 0.5 : t / (q.dreht > 0.9 ? 46 : 46 + 260 * (1 - q.dreht)); if (q.dreht > 0.6) { g.fillStyle = 'rgba(224,232,240,0.20)'; g.beginPath(); g.arc(2, 0, 104, 0, 7); g.fill(); } g.strokeStyle = 'rgba(30,38,46,0.75)'; g.lineWidth = 6; for (let i = 0; i < 2; i++) { const a = w + i * Math.PI / 2; g.beginPath(); g.moveTo(2 - Math.cos(a) * 104, -Math.sin(a) * 104); g.lineTo(2 + Math.cos(a) * 104, Math.sin(a) * 104); g.stroke(); } kreis(g, '#4A545C', 2, 0, 8, 2);
  g.restore();
}
export const PLATZ = [430.5, 376.4];
const zeigeHeli = (c, L) => L && (!L.echt || !(REG.pakete.get('sicherheit')?.schichten || []).length); // den Rettungsflug malt das Paket sicherheit; fehlt es, malt ihn diese Schicht

// ---------- Lieferwagen ----------
export const WEG = [[462.9, 366.1], [446, 366], [424, 365.6], [417, 370.4], [362, 370.6], [354.6, 372.5], [354.6, 386], [357, 388.7], [361, 388.7]], ZURUECK = [[462.9, 366.1], [466, 362], [465, 356], [461, 346]], FAHRT = 8, PARKT = [368.5, 388.7], POLLER = [459, [365, 366, 367, 368]];
const lang = w => w.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - w[i][0], p[1] - w[i][1]), 0);
/** Stelle auf einem Weg nach dem Anteil u → { x, y, w } */
export function aufWeg(w, u) { let r = klemm(u) * lang(w); for (let i = 1; i < w.length; i++) { const d = Math.hypot(w[i][0] - w[i - 1][0], w[i][1] - w[i - 1][1]); if (r <= d || i === w.length - 1) { const f = d ? Math.min(1, r / d) : 1; return { x: w[i - 1][0] + (w[i][0] - w[i - 1][0]) * f, y: w[i - 1][1] + (w[i][1] - w[i - 1][1]) * f, w: Math.atan2(w[i][1] - w[i - 1][1], w[i][0] - w[i - 1][0]) }; } r -= d; } return { x: w[0][0], y: w[0][1], w: 0 }; }
/** Wo der zweite Wagen gerade ist: { x, y, w, tor 0..1 (Poller unten, Schranke auf), faehrt } oder null */
export function zweiter(W, j) {
  if (!W) return null; if (!W.wahl) return { x: 462.9, y: 366.1, w: Math.PI, tor: 0, faehrt: false };
  const m = j - W.um; if (W.wahl === 'weg') { if (m > 2) return null; const p = aufWeg(ZURUECK, m / 2); return { ...p, tor: 0, faehrt: true }; }
  const u = klemm((m - 0.4) / FAHRT), p = aufWeg(WEG, u); return { ...p, w: u > 0 ? p.w : Math.PI, tor: klemm(m / 0.35) * klemm((1.6 - m) / 0.35), faehrt: u > 0 && u < 1 };
}
function lkw(g, x, y, w, f, t, faehrt) {
  const px = x * T, py = y * T - (faehrt && !ruhig() ? Math.abs(Math.sin(t / 90)) : 0), l = 6 * T, b = 2.1 * T, K = (p, q, ll, bb, z0, z1, o, s) => { const e = an(px, py, w, p, q); kiste(g, e[0], e[1], w, ll, bb, z0, z1, o, s); };
  schatten(g, px, py, w, l, b); raeder(g, px, py, w, l * 0.95, b);
  const teile = [[-l * 0.13, () => { K(-l * 0.13, 0, l * 0.72, b, 8, 62, '#F2F2EC', q => (q % 2 ? '#D6D8D2' : '#E4E5DF')); const e = an(px, py, w, -l * 0.13, 0); g.save(); g.translate(e[0], e[1] - 62); g.rotate(Math.cos(w) < -0.1 ? w + Math.PI : w); R(g, f, -46, -9, 92, 18); g.fillStyle = '#FFFFFF'; g.font = '700 12px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('FRISCHWARE', 0, 1); g.restore(); }], [l * 0.37, () => { K(l * 0.37, 0, l * 0.24, b * 0.94, 8, 44, f, hell(f, -45)); K(l * 0.455, 0, l * 0.07, b * 0.84, 24, 41, '#5E8CA6', '#8FC4DE'); for (const q of [-1, 1]) K(l * 0.49, q * b * 0.34, 4, 9, 12, 18, '#FFF3B8', '#FFE27A'); }]];
  teile.sort((a, c) => an(0, 0, w, a[0], 0)[1] - an(0, 0, w, c[0], 0)[1]).forEach(q => q[1]());
  if (faehrt) for (const q of [-1, 1]) { const e = an(px, py, w, l * 0.5 - 6, q * b * 0.42); kreis(g, blinkt(t) ? '#FFB02E' : '#8A5A14', e[0], e[1] - 46, 4, 1); }
}
function torOst(g, c, tor) { // Pflaster ohne Poller, darauf die Poller in ihrer Höhe
  const im = bild(c, 'ost-leer'); if (!im) return; g.drawImage(im, 440 * T + 528, 356 * T + 224);
  for (const y of POLLER[1]) { const x = POLLER[0] * T, b = y * T, h = 30 * (1 - tor); kreis(g, '#3A3F47', x, b, 10, 1); if (h > 2) { R(g, INK, x - 8, b - h - 1, 16, h + 1); R(g, '#A9AEB8', x - 7, b - h, 14, h); R(g, '#D8352B', x - 7, b - h * 0.75, 14, h * 0.28); R(g, '#FFFFFF', x - 7, b - h * 0.65, 14, h * 0.08); } g.fillStyle = '#D8DADF'; g.beginPath(); g.ellipse(x, b - h, 7, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#E8752E'; g.lineWidth = 2; g.stroke(); }
}
function schrankeWeg(g, c) { const im = bild(c, 'ost-leer'); if (im) for (const [y, h] of [[37, 46], [104, 54]]) g.drawImage(im, 11, y, 12, h, 440 * T + 539, 356 * T + 224 + y, 12, h); } // die Bäume sind in die obere Kartenebene gebacken: Pflaster darüber
function schranke(g, i, tor) { // Baum 0 hinten, 1 vorn: schwingen in Fahrtrichtung zur Seite, so sieht man von oben, dass offen ist
  const [y, r] = [[356 * T + 262, 1], [356 * T + 380, -1]][i], x = 457.02 * T, a = tor * Math.PI / 2, dx = -54 * Math.sin(a), dy = r * 54 * Math.cos(a); g.lineCap = 'butt';
  for (const [f, b, o] of [['rgba(16,20,30,0.3)', 7, 0], [INK, 10, -10]]) { g.strokeStyle = f; g.lineWidth = b; g.beginPath(); g.moveTo(x, y + o); g.lineTo(x + dx, y + o + dy); g.stroke(); }
  for (let q = 0; q < 5; q++) { g.strokeStyle = q % 2 ? '#FFFFFF' : '#D8352B'; g.lineWidth = 7; g.beginPath(); g.moveTo(x + dx * q / 5, y - 10 + dy * q / 5); g.lineTo(x + dx * (q + 1) / 5, y - 10 + dy * (q + 1) / 5); g.stroke(); }
}
const vorn = (c, W) => !!W && W.x > 447 && sicht(c, 458, 366, 8); // am Tor steht hinter dem Wagen nur Grün: Er liegt über den Baumkronen, danach darunter

// ---------- Löschübung ----------
export const TONNE = [443.6, 370.6], LOESCHER = [438.6, 370.6], UEBT = 12;
const uebung = c => { const u = fach(c.s).ueben, m = jetzt(c.L) - u; return u && m >= 0 && m < UEBT + 6 ? m : fach(c.s).tonne > jetzt(c.L) ? -1 : null; }; // -1: brennt, wartet auf den Schlauch
function brand(g, c, m) {
  const x = TONNE[0] * T, y = TONNE[1] * T, f = klemm(1 - (m - 2) / (UEBT - 3)), t = c.t; g.fillStyle = 'rgba(16,20,30,0.3)'; g.beginPath(); g.ellipse(x + 6, y + 6, 26, 10, 0, 0, 7); g.fill();
  R(g, INK, x - 21, y - 34, 42, 40); R(g, '#4A5058', x - 19, y - 32, 38, 36); R(g, '#6A727C', x - 19, y - 20, 38, 3); g.fillStyle = '#1A1412'; g.beginPath(); g.ellipse(x, y - 33, 19, 7, 0, 0, 7); g.fill();
  if (f > 0) for (let i = 0; i < 16; i++) { const p = ((ruhig() ? 0.4 : t / 620) + i / 16) % 1, q = rnd(i, 3) - 0.5; kreis(g, ['#FFE27A', '#FFB02E', '#FF7A1A', '#D8352B'][Math.min(3, Math.floor(p * 4))], x + q * 26 * (1 - p * 0.6), y - 36 - p * 58 * f, (10 - 7 * p) * (0.35 + 0.65 * f)); }
  const dampf = m > 1 ? 0.5 : 0.25; for (let i = 0; i < 9; i++) { const p = ((ruhig() ? 0.5 : t / 2600) + i / 9) % 1; g.fillStyle = f > 0.05 ? `rgba(60,58,62,${(dampf * (1 - p)).toFixed(2)})` : `rgba(238,242,246,${(0.5 * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(x + 14 * Math.sin(i * 2 + p * 4) + p * 22, y - 46 - p * 90, 7 + 15 * p, 0, 7); g.fill(); }
  if (m >= 0 && m < UEBT) { const a = [LOESCHER[0] * T + 12, LOESCHER[1] * T - 22]; R(g, '#C8452F', 442 * T + 4, 366.6 * T, 3, 3); g.strokeStyle = '#D8C48A'; g.lineWidth = 5; g.beginPath(); g.moveTo(442 * T, 366.9 * T); g.quadraticCurveTo(437 * T, 368 * T, a[0] - 8, a[1] + 14); g.stroke(); R(g, INK, a[0] - 8, a[1] - 4, 20, 8); R(g, '#C8452F', a[0] - 6, a[1] - 2, 14, 4);
    for (let i = 0; i < 44; i++) { const p = ((ruhig() ? 0 : t / 700) + i / 44) % 1, q = (rnd(i, 5) - 0.5) * 12 * p; R(g, i % 4 ? 'rgba(190,226,246,0.9)' : '#FFFFFF', a[0] + 10 + (x - a[0] - 10) * p, a[1] + (y - 34 - a[1]) * p - Math.sin(p * Math.PI) * 44 + q, 5, 3); } }
}

// ---------- Räume ----------
export const PULT = { x: 464, y: 296, hals: [480, 341], schulter: [490, 344] };
function puppe(g, c) { // Animatronik: Kopf und Arm einzeln, Boden dahinter aus dem Bild
  const P = fach(c.s).puppe, j = jetzt(c.L); if (!P.was || j >= P.bis) return; const [leer, kopf, arm] = ['puppe-leer', 'puppe-kopf', 'puppe-arm'].map(n => bild(c, n)); if (!leer || !kopf || !arm) return;
  const t = ruhig() ? 0 : c.t, dreh = (im, [x, y], w, dy = 0) => { g.save(); g.translate(x, y + dy); g.rotate(w); g.drawImage(im, PULT.x - x, PULT.y - y); g.restore(); }; g.drawImage(leer, PULT.x, PULT.y);
  const w = { winkt: [Math.sin(t / 420) * 0.12, Math.sin(t / 170) * 0.42], lacht: [Math.sin(t / 90) * 0.16 - 0.15, 0.6 + Math.sin(t / 90) * 0.1], spinnt: [t / 210, -t / 160] }[P.was]; dreh(arm, PULT.schulter, w[1]); dreh(kopf, PULT.hals, w[0], P.was === 'lacht' ? -Math.abs(Math.sin(t / 90)) * 4 : 0);
  if (P.was === 'spinnt') for (let i = 0; i < 8; i++) { const p = (t / 420 + i / 8) % 1, a = i * 2.4; R(g, p < 0.4 ? '#FFFFFF' : '#FFD24A', 480 + Math.cos(a) * 30 * p, 341 + Math.sin(a) * 18 * p + 26 * p * p, 3, 3); }
}
const WAND = { hafen: 291, maschinen: 355 }; // Oberkante der weißen, noch nicht gestrichenen Hälfte (Weltpixel)
function farbe(g, c) { for (const [w, f] of Object.entries(fach(c.s).farbe)) { g.save(); g.globalCompositeOperation = 'multiply'; R(g, FARBEN[f], 86, WAND[w], 40, 49); g.restore(); } }
const generatoren = c => (lies(c.kx(), 'netze')?.notstrom?.generatoren || []).filter(q => q.status === 'läuft' || q.status === 'Anlauf').map(q => q.nr);
function schicht(id, karten, x) { return { id: `betriebshof-${id}`, karten, ...x }; }
let sonde = { ab: 0, gen: [], dash: null }; // Zahlen der Simulation dreimal je Sekunde lesen, nicht je Bild
function lese(c) { if (c.echt >= sonde.ab) { const L = c.karte === 'park-zentrale-og1' && lies(c.kx(), 'leitung'); sonde = { ab: c.echt + 330, gen: c.karte === 'park-energie' ? generatoren(c) : [], frei: c.karte === 'park-zentrale-og2' ? [unterwegs(c, 1), unterwegs(c, 2)] : [0, 0], dash: L ? [`${z(L.zufriedenheit.jetzt)}`, `${z((L.auslastung || 0) * 100)} %`, z(L.gaeste.imPark), z(L.qualitaet.beschwerden.heute)] : null, heli: c.karte === 'park' ? landung(c.kx()) : null, wagen: /^park(-lager)?$/.test(c.karte) ? wagen(c.kx()) : null }; } return sonde; }

// ---------- Photovoltaik auf dem Polarhotel ----------
// Vier der zwölf Dächer haben Platz neben Schüssel und Dachluke: [Feld x, y, Module nebeneinander, Reihen]. Die Dächer am Hafen bleiben Ziegel, dort liegt sie laut Rechenkern auf der Rückseite
export const SOLAR = [[428.4, 221.2, 2, 5], [412.4, 234.8, 3, 3], [416.7, 241.9, 3, 3], [445, 241.9, 3, 4]];
function solar(g, X, Y, nx, ny) { for (let r = 0; r < ny; r++) for (let i = 0; i < nx; i++) { const x = X * T + i * 41, y = Y * T + r * 39;
  R(g, 'rgba(70,80,96,.55)', x + 5, y + 29, 41, 7); R(g, '#122048', x, y, 41, 31); R(g, (i * 5 + r * 3) % 7 ? '#223C7C' : '#2E4E92', x + 1, y + 1, 39, 29); for (let q = 8; q < 40; q += 8) R(g, '#3A5A9E', x + q, y + 1, 1, 29); for (const q of [10, 20]) R(g, '#3A5A9E', x + 1, y + q, 39, 1); R(g, '#96B4E2', x + 1, y + 1, 39, 1); R(g, '#CED4D8', x, y + 30, 41, 2);
  if ((i + r) % 4 === 0) { g.strokeStyle = '#8CB0E6'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 6, y + 25); g.lineTo(x + 22, y + 5); g.stroke(); } } }

export default [
  { id: 'betriebshof-solar', karten: ['park'], kronen(g, c) { for (const [x, y, nx, ny] of SOLAR) if (sicht(c, x + 2, y + 3, 4)) imDunkeln(g, c, x * T, y * T, nx * 41 + 6, ny * 39 + 2, 0.8, o => solar(o, x, y, nx, ny)); } },
  schicht('dach', ['park-zentrale-og2'], {
    takt(c, dt) { drohnenTakt(c, dt); const S = lese(c); for (const i of [0, 1]) { const q = stand[i]; q.h = klemm(q.h + (S.frei[i] || F.an && F.nr === i + 1 ? 1 : -1) * dt / HEBT); q.w = q.h > 0 || F.an && F.nr === i + 1 ? 1 : 0; } },
    boden(g, c) { for (const i of [0, 1]) if (stand[i].w) { const [x, y] = PLATTE[i]; platte(g, x, y, i + 1); } },
    kronen(g, c) { for (const i of [0, 1]) if (stand[i].w && stand[i].h < 0.98) { const [x, y] = PLATTE[i], h = stand[i].h * stand[i].h * (3 - 2 * stand[i].h); drohne(g, x, y, h, 1, c.t, i); } },
  }),
  schicht('hof', ['park'], {
    boden(g, c) {
      if (!c.s) return; const S = lese(c), L = zeigeHeli(c, S.heli), m = uebung(c), W = zweiter(S.wagen, jetzt(c.L)); if (W && W.x > 440 && sicht(c, 458, 366, 8)) torOst(g, c, W.tor); if (m != null && sicht(c, ...TONNE, 8)) brand(g, c, m);
      if (S.wagen && sicht(c, ...PARKT, 8)) lkw(g, ...PARKT, Math.PI, '#2F6FB4', c.t, false); if (W && !vorn(c, W) && sicht(c, W.x, W.y, 8)) lkw(g, W.x, W.y, W.w, '#3E8E4E', c.t, W.faehrt);
      if (L) { const t = jetzt(c.L) - S.heli.um; if (t > -4 && t < STEHT + 3 && sicht(c, ...PLATZ, 12)) for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; kreis(g, blinkt(c.t, i) ? '#7CFF9A' : '#1E6B36', PLATZ[0] * T + Math.cos(a) * 274, PLATZ[1] * T + Math.sin(a) * 274, 5, 1); } }
    },
    kronen(g, c) { if (!c.s) return; const S = lese(c), W = zweiter(S.wagen, jetzt(c.L)); if (vorn(c, W) || W?.tor > 0) { if (W.tor > 0) imDunkeln(g, c, 456 * T, 363 * T, 64, 192, 0.5, o => schrankeWeg(o, c)); imDunkeln(g, c, 443 * T, 358 * T, 24 * T, 12 * T, 0.8, o => { if (W.tor > 0) schranke(o, 0, W.tor); if (vorn(c, W)) lkw(o, W.x, W.y, W.w, '#3E8E4E', c.t, W.faehrt); if (W.tor > 0) schranke(o, 1, W.tor); }); } if (!zeigeHeli(c, S.heli)) return; const q = flug(jetzt(c.L) - S.heli.um); if (q) { const x = PLATZ[0] + q.x, y = PLATZ[1] + q.y; if (sicht(c, x, y, 10)) imDunkeln(g, c, x * T - 330, y * T - 330, 660, 660, 0.6, o => heli(o, x * T, y * T, q, c.t)); } },
    licht(c) { const S = lese(c), l = []; const m = uebung(c); if (m != null && m < UEBT - 1) l.push([TONNE[0] * T, TONNE[1] * T - 40, 190, [255, 150, 60], 0.9]); const W = zweiter(S.wagen, jetzt(c.L)); if (W) { const e = an(W.x * T, W.y * T, W.w, 150, 0); l.push([e[0], e[1], 150, [255, 240, 190], 0.8]); } if (zeigeHeli(c, S.heli)) { const q = flug(jetzt(c.L) - S.heli.um); l.push([PLATZ[0] * T, PLATZ[1] * T, 320, [150, 255, 180], 0.6]); if (q) l.push([(PLATZ[0] + q.x) * T, (PLATZ[1] + q.y) * T + 40, 230, [255, 250, 230], 1]); } return l; },
  }),
  schicht('rampe', ['park-lager'], {
    boden(g, c) { // solange geliefert wird, steht das linke Tor offen: Blick in den Laderaum
      const W = lese(c).wagen; if (!W) return; const x = 98, y = 5, w = 93, h = 57; R(g, '#20262C', x + 2, y + 6, w - 4, h); R(g, '#F2F2EC', x + 8, y + 10, w - 16, h - 10); R(g, '#D9DBD6', x + 14, y + 14, w - 28, h - 22); R(g, '#8A8F94', x + 8, y + h - 8, w - 16, 8); R(g, '#FFF6D0', x + 26, y + 12, w - 52, 3); R(g, '#9AA6B0', x + 2, y + 2, w - 4, 6);
      const da = 3 - W.ware; for (let i = 0; i < da; i++) { R(g, INK, x + 17 + i * 21, y + 26, 18, 22); R(g, ['#C9DCEB', '#E9EEF2', '#C69A5E'][i], x + 18 + i * 21, y + 27, 16, 20); R(g, 'rgba(0,0,0,0.18)', x + 18 + i * 21, y + 36, 16, 2); }
      if (W.ware < 3) { const P = posten(c.L.tag, W.ware), px = 112, py = 182; R(g, INK, px - 1, py - 27, 34, 30); R(g, '#C69A5E', px, py - 26, 32, 28); R(g, ['#C9DCEB', '#E9EEF2', '#F7F3E4'][W.ware], px, py - 26, 32, 12); R(g, INK, px + 8, py - 40, 16, 11); g.fillStyle = blinkt(c.t) ? '#7CFF9A' : '#4CBF6A'; g.font = '700 8px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(P.einheit === 'Grad' ? z(P.wert, 0) : `${P.wert}T`, px + 16, py - 34); }
    },
    licht(c) { return lese(c).wagen ? [[143, 60, 110, [255, 246, 208], 0.8]] : []; },
  }),
  schicht('werkstatt', ['park-werkstatt'], {
    boden(g, c) { farbe(g, c); puppe(g, c); },
    kronen(g, c) { const p = (c.t / 1000) % 7; if (p < 4.2 && !ruhig() && c.L.min >= 420 && c.L.min < 1080) { const x = 19 * T, y = 4.3 * T; kreis(g, 'rgba(190,226,255,0.35)', x, y, 20 + 6 * Math.sin(c.t / 40)); kreis(g, '#FFFFFF', x, y, 5 + 2 * Math.sin(c.t / 30)); for (let i = 0; i < 18; i++) { const q = (c.t / 480 + i / 18) % 1, a = -0.4 - rnd(i, 1) * 2.4; R(g, q < 0.4 ? '#FFF6C8' : '#FFB02E', x + Math.cos(a) * 46 * q, y + Math.sin(a) * 34 * q + 60 * q * q, 3, 3); } } },
    licht(c) { const p = (c.t / 1000) % 7; return p < 4.2 && c.L.min >= 420 && c.L.min < 1080 ? [[19 * T, 4.3 * T, 120, [170, 215, 255], 0.7]] : []; },
  }),
  schicht('energie', ['park-energie'], {
    boden(g, c) { for (const nr of lese(c).gen) { const x = nr === 1 ? 2.1 * T : 6.1 * T, w = ruhig() ? 0 : Math.round(Math.sin(c.t / 24)); R(g, 'rgba(255,255,255,0.12)', x + w, 8.95 * T, 44, 60); const rx = nr === 1 ? 3.47 * T : 7.47 * T, ry = 9.9 * T; for (let i = 0; i < 4; i++) { const a = c.t / 60 + i * 1.57; g.strokeStyle = 'rgba(230,240,248,0.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(rx, ry); g.lineTo(rx + Math.cos(a) * 8, ry + Math.sin(a) * 22); g.stroke(); } } },
    kronen(g, c) { for (const nr of lese(c).gen) { const x = (nr === 1 ? 2.27 : 6.27) * T; kreis(g, blinkt(c.t) ? '#FFB02E' : '#8A5A14', x + 14, 8.2 * T, 5, 1); if (!ruhig()) for (let i = 0; i < 6; i++) { const p = (c.t / 1500 + i / 6) % 1; g.fillStyle = `rgba(90,94,100,${(0.35 * (1 - p)).toFixed(2)})`; g.beginPath(); g.arc(x + Math.sin(i + p * 5) * 5, 8.2 * T - p * 40, 4 + 7 * p, 0, 7); g.fill(); } } },
  }),
  schicht('sanitaet', ['park-sanitaet'], {
    kronen(g, c) { if (jetzt(c.L) < fach(c.s).blau) for (const [x, y] of [[12, 7.2], [16, 6.9]]) for (const s of [-1, 1]) { const a = blinkt(c.t, s > 0 ? 1 : 0); if (a) kreis(g, 'rgba(90,150,255,0.25)', (x + s * 0.6) * T, y * T, 34); kreis(g, a ? '#BFDcFF' : '#1E49A8', (x + s * 0.6) * T, y * T, 6, 1); } },
    licht(c) { return jetzt(c.L) < fach(c.s).blau && blinkt(c.t) ? [[12 * T, 7.4 * T, 230, [80, 140, 255], 0.9], [16 * T, 7 * T, 230, [80, 140, 255], 0.9]] : []; },
  }),
  schicht('zahlen', ['park-zentrale-og1'], { // die Wand im Besprechungsraum zeigt, was die Simulation gerade weiß
    boden(g, c) { const D = lese(c).dash; if (!D) return; R(g, '#17213A', 35, 7, 186, 38); for (const [i, n] of ['Zufrieden', 'Auslastung', 'Gäste', 'Beschwerden'].entries()) { const x = 38 + i * 46; R(g, '#24335A', x, 10, 42, 32); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#9FB4D8'; g.font = '600 7px sans-serif'; g.fillText(n, x + 21, 16); g.fillStyle = i === 3 && D[3] !== '0' ? '#FF8A72' : '#7CFFB0'; g.font = '700 14px sans-serif'; g.fillText(D[i], x + 21, 30); } },
    licht(c) { return lese(c).dash ? [[128, 40, 130, [120, 200, 255], 0.35]] : []; },
  }),
];
