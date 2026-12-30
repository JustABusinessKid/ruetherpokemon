// Park-Welt, Bildschicht „hafenstadt“: Boote fahren auf dem Kanal und im Becken, Möwen sitzen auf den Pollern und fliegen auf, wenn einer kommt, Wellen laufen an den Kai, nachts stehen die
// Laternen und Fenster im Wasser. Dazu der Kinderwagenparkplatz an der Information und die Tische unter den vier Schirmen am Ostkai. Alles aus Uhr und Stelle; gezeichnet wird nur, was im Ausschnitt liegt.
// Die Bilder liegen als ein Bogen in art/park/hafenstadt/bogen.png. prefers-reduced-motion: Möwen bleiben sitzen, Wellen und Spiegelbilder stehen.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { fern } from '../../quest/ibiza-life.js';
import { sanft } from './leben.js';
import { LATERNEN } from './karten.gen.js';
import BOGEN from '../hafenstadt/bogen.gen.js';
import { KANAL, RING } from '../hafenstadt/fahrrinne.gen.js';
import { BAHNEN, wagenLage } from '../bahnen/plan.js';
import * as Lauf from '../bahnen/lauf.js';
import { BECKEN, INSEL, POLLER, STAENDE, WAGENPLATZ, ROLLPLATZ, FUTTER, MARKT, an, imBecken } from '../hafenstadt/hilfe.js';

const T = 32, S = hashStr('hafenstadt'), DOM = typeof document !== 'undefined', PFAD = 'art/park/hafenstadt/bogen.png', klemm = v => Math.max(0, Math.min(1, v));
const GEGEND = [118, 86, 220, 226]; // hier spielt alles
export const inSicht = (v, x, y, r = 2) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;
const hier = v => v.x1 > GEGEND[0] && v.x0 < GEGEND[2] && v.y1 > GEGEND[1] && v.y0 < GEGEND[3];
export function bogen(c) { if (!c.v?.loadImg) return null; c.v.loadImg(PFAD); return c.v.img(PFAD); }
// Ein Stück aus dem Bogen, Mitte (oder mit fuss: Unterkante) auf x, y in Feldern
export function stueck(g, im, name, x, y, { fuss, gross = 1, flip, dreh } = {}) {
  const [a, b, w, h] = BOGEN[name], W = w * gross, Q = h * gross, X = x * T, Y = y * T - (fuss ? Q / 2 : 0);
  if (!flip && !dreh) { g.drawImage(im, a, b, w, h, Math.round(X - W / 2), Math.round(Y - Q / 2), W, Q); return; }
  g.save(); g.translate(Math.round(X), Math.round(Y)); if (dreh) g.rotate(dreh); if (flip) g.scale(-1, 1); g.drawImage(im, a, b, w, h, -W / 2, -Q / 2, W, Q); g.restore();
}

// ---------- Boote ----------
export const TEMPO = 1.1; // Felder je Sekunde
const BRUECKEN = [[[172, 171.1], [176.8, 171.1], [179.9, 178.7], [172.9, 178.7]], [[175.5, 141.3], [181.9, 143.8], [184, 144], [184, 147.4], [183.2, 148.7], [180.2, 148.8], [178.5, 147.6], [177, 146]], [[192.7, 122.5], [199.2, 121.9], [200.2, 124], [200.4, 127.2], [194.2, 128.6], [193, 125]]];
const TAGS = ['kahn', 'ruder', 'barkasse', 'kahn', 'fischer'], FRUEH = ['fischer', 'ruder', 'kahn'], SPAET = ['lichtboot', 'barkasse'];
// Welches Boot zur Minute m unter der Beckenbrücke losfährt: im Kanal bis 22:50 Uhr, im Becken nicht während der Abendshow (es wäre um 19:24 noch draußen)
const imKanal = (m, n) => (m < 420 || m > 1370 ? null : m < 600 ? FRUEH[n % 3] : m < 1080 ? TAGS[n % 5] : SPAET[n % 2]);
const imRing = (m, n) => (m < 450 || (m > 1140 && m < 1190) || m > 1365 ? null : m < 600 ? 'fischer' : m < 1080 ? ['kahn', 'ruder', 'fischer'][n % 3] : SPAET[n % 2]);
// Die Abstände sind gesucht: Wo sich zwei Boote begegnen, ist der Kanal breit genug (test/park/hafenstadt-wasser.test.mjs)
const FAHRTEN = [[KANAL, [0, 0.27, 0.65], imKanal], [RING, [0, 0.2], imRing]];
export const punkt = (P, s) => { const n = P.length / 2, i = Math.floor(s) % n, q = s - Math.floor(s), z = j => ((i + j) % n + n) % n * 2, a = z(-1), b = z(2), p = z(0), r = z(1); return [P[p] + (P[r] - P[p]) * q, P[p + 1] + (P[r + 1] - P[p + 1]) * q, Math.atan2(P[b + 1] - P[a + 1], P[b] - P[a])]; };
// Vorfahrt: Die Barkassen der Hafenrundfahrt (Paket „bahnen“) kreuzen die Runde im Becken dreimal. Wer dort einer zu nahe käme, bleibt unter der Brücke liegen. Entschieden wird einmal je Runde
const RF = BAHNEN.rundfahrt, ABSTAND = 5, frei = new Map();
function hatVorfahrt(P, q, wer) {
  if (P !== RING || !Lauf.uhr(RF)) return true; if (frei.has(wer)) return frei.get(wer); let ja = true;
  for (let d = 0, n = P.length / 2; ja && q + d * TEMPO < n; d += 1.5) { const [x, y] = punkt(P, q + d * TEMPO); ja = !Lauf.einheiten(RF, d).some(z => { if (!z.faehrt) return false; const w = wagenLage(RF, z)[0]; return Math.hypot(w.x - x, w.y - y) < ABSTAND; }); }
  if (frei.size > 20) frei.clear(); frei.set(wer, ja); return ja;
}
export function boote(L, t) {
  const o = [];
  for (const [P, phasen, wann] of FAHRTEN) for (const ph of phasen) {
    const n = P.length / 2, s = t / 1000 * TEMPO + ph * n, runde = Math.floor(s / n), q = s - runde * n, art = wann(L.min - q / TEMPO / 5, runde + Math.round(ph * 10));
    if (art && hatVorfahrt(P, q, `${ph}|${runde}`)) { const [x, y, a] = punkt(P, q); o.push({ art, x, y, a, P, q }); }
  }
  return o;
}
export const unter = (g, V) => { g.beginPath(); g.rect(V.x0 * T, V.y0 * T, (V.x1 - V.x0) * T, (V.y1 - V.y0) * T); for (const b of BRUECKEN) { b.forEach(([x, y], i) => (i ? g.lineTo(x * T, y * T) : g.moveTo(x * T, y * T))); g.closePath(); } g.clip('evenodd'); };

// ---------- Möwen ----------
const M = POLLER.map((p, i) => ({ p, i, ab: 0, dauer: 0, n: 0, pause: 4000 + 16000 * rnd(i, 1, S) })), schwarm = { ab: -1e9, x: 0, y: 0 };
let schrei = 0;
const MITTE = [181, 200];
export function moewenflug(m, t) { // null: sitzt; sonst Feld am Boden, Höhe in Feldern und ob nach links
  const p = m.ab ? (t - m.ab) / m.dauer : 1; if (p >= 1 || p < 0) return null;
  const [x, y] = m.p, l = Math.hypot(MITTE[0] - x, MITTE[1] - y), ux = (MITTE[0] - x) / l, uy = (MITTE[1] - y) / l, R = 7 + 9 * rnd(m.i, m.n, S), q = (rnd(m.i, m.n, S + 1) < 0.5 ? -1 : 1) * R * 0.55, a = p * Math.PI * 2, e = (1 - Math.cos(a)) / 2 * R, f = Math.sin(a) * q;
  return { x: x + ux * e - uy * f, y: y + uy * e + ux * f, h: Math.sin(Math.PI * p) ** 0.6 * 2.6, links: (ux * Math.sin(a) * R / 2 - uy * Math.cos(a) * q) < 0 };
}
const wach = L => L.min > 340 && L.min < 1225 && !L.wetter?.gewitter;
function moewen(c) {
  const { echt: t, L } = c, still = sanft(), leute = c.v?.st?.units || [];
  if (FUTTER.neu) { FUTTER.neu = 0; FUTTER.bis = t + 9000; schwarm.ab = t; schwarm.x = FUTTER.x; schwarm.y = FUTTER.y; schrei = 0; }
  if (still || !wach(L)) return;
  for (const m of M) {
    if (m.ab && t - m.ab < m.dauer) continue;
    if (m.ab) { m.ab = 0; m.pause = t + 7000 + 26000 * rnd(m.i, m.n, S + 2); }
    const scheu = leute.some(u => Math.hypot(u.x - m.p[0], u.y - m.p[1]) < 2.6);
    if (m.pause < 1e6) m.pause += t;
    if (scheu || t > m.pause) { m.ab = t; m.n++; m.dauer = 7000 + 5000 * rnd(m.i, m.n, S + 3); if (scheu) schrei = Math.min(schrei, t + 200); }
  }
}
function ruft(c) { // drei fallende Rufe, alle zwölf bis dreißig Sekunden
  if (!wach(c.L) || c.echt < schrei || !c.view || !inSicht(c.view, MITTE[0], MITTE[1], 16)) return;
  schrei = c.echt + 12000 + 18000 * rnd(Math.floor(c.echt / 1000) % 9973, 7, S); const ton = c.kx?.().env?.ton; if (!ton) return;
  ton([0, 1, 2].flatMap(i => [{ f: 1500 - i * 90, f2: 880, type: 'triangle', t: 0.16 + i * 0.05, g: 0.028 }, { f: 0, t: 0.04 }]));
}

// ---------- Wasser ----------
let U = null, W = null, vorrat = null;
const ufer = () => (U ||= (() => { // Punkte am Kai und rund um die Insel mit der Richtung ins Wasser
  const o = [], n = BECKEN.length; let l = BECKEN; for (let k = 0; k < 2; k++) l = l.flatMap((p, i) => { const q = l[(i + 1) % l.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; });
  for (let i = 0; i < l.length; i++) { const [a, b] = l[i], [c, d] = l[(i + 1) % l.length], q = Math.hypot(c - a, d - b); for (let s = 0; s < q; s += 0.9) { const x = a + (c - a) * s / q, y = b + (d - b) * s / q, r = Math.hypot(181 - x, 200 - y); o.push([x, y, (181 - x) / r, (200 - y) / r]); } }
  for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; if (!(Math.sin(a) > 0.85) && !(Math.sin(a) < -0.9)) o.push([INSEL[0] + Math.cos(a) * 6.9, INSEL[1] + Math.sin(a) * 6.7, Math.cos(a), Math.sin(a)]); }
  return n && o;
})());
const OFFEN = [[161, 193, 170, 213], [171, 192, 177, 196], [193.5, 203, 199, 212], [168, 213, 178, 217], [172, 180, 180, 185], [195, 183, 199.5, 186], [184.5, 215, 189, 220]]; // Wasser ohne gemaltes Boot
const KAEMME = Array.from({ length: 34 }, (_, i) => { const [a, b, c, d] = OFFEN[i % 7]; return [a + (c - a) * rnd(i, 3, S), b + (d - b) * rnd(i, 4, S), rnd(i, 5, S)]; });
export const lampen = () => (W ||= (() => { // Laternen und Fenster, die im Becken stehen: [x, y im Wasser, Lampe?, Zufall]
  const o = [];
  for (let i = 0; i < LATERNEN.length; i += 3) { const x = LATERNEN[i] / T, y = LATERNEN[i + 1] / T; if (x < 152 || x > 210 || y < 172 || y > 222) continue; let q = 0; while (q < 9 && !imBecken(x, y + q)) q += 0.5; if (q < 9 && imBecken(x, y + q + 1.5) && !o.some(p => p[2] && Math.hypot(p[0] - x, p[1] - y - q) < 1.6)) o.push([x, y + q, 1, rnd(i, 6, S)]); }
  for (let x = 157.5; x < 204; x += 1.15) { let y = 176; while (y < 200 && !imBecken(x, y)) y += 0.25; const z = rnd(Math.round(x * 9), 8, S); if (z < 0.72 && !o.some(p => p[2] && Math.abs(p[0] - x) < 0.8 && Math.abs(p[1] - y) < 2)) o.push([x, y + 0.3, 0, z]); }
  return o;
})());
const spiegel = () => (vorrat ||= [[255, 214, 138], [255, 190, 112], [255, 236, 190]].map((f, n) => { const c = Object.assign(document.createElement('canvas'), { width: 16, height: 80 }), g = c.getContext('2d'); for (let y = 0; y < 80; y += 2) { const k = (1 - y / 80) ** 1.1, b = 1.5 + 5 * rnd(y, n, S); g.fillStyle = `rgba(${f},${(0.8 * k * (0.35 + 0.65 * rnd(y, n + 3, S))).toFixed(2)})`; g.fillRect(Math.round(8 - b + 3 * (rnd(y, n + 6, S) - 0.5)), y, Math.max(2, Math.round(b * 1.8)), rnd(y, n + 9, S) < 0.5 ? 1 : 2); } return c; }));

const wagen = L => { const m = L.min; return m < 540 || m > 1290 ? [2] : [0, 1, 2, 3, 4, 5].filter(i => rnd(i, Math.floor(m / 45), S + 5) < (m < 1200 ? 0.75 : 0.35)); }; // einer bleibt über Nacht stehen
export const FAHREN = { n: 0 }; // so viele Boote fahren gerade, die Barkassen der Rundfahrt eingerechnet (der Hafenmeister fragt danach): in jedem Bild frisch gezählt, auch wenn sie nicht im Ausschnitt sind; bei Gewitter liegen alle fest
let frag = -1e9, da = 1; // Boote ziehen sich bei Gewitter zurück (0..1)

// Zwei Rollstuhlplätze am Westkai: blaue Felder mit weißem Rand und Zeichen, das Zeichen steht zum Wasser hin
const ROLLI = ['...##...', '...##...', '...#....', '...####.', '.#.#....', '#..####.', '#.....#.', '#....#.#', '.####...'];
function rollplatz(g, v) {
  const [a, b, c, d] = ROLLPLATZ, h = (d - b) / 2; if (!inSicht(v, (a + c) / 2, (b + d) / 2, 3)) return;
  for (let i = 0; i < 2; i++) { const X = Math.round(a * T), Y = Math.round((b + i * h) * T), W = Math.round((c - a) * T), Q = Math.round(h * T); g.globalAlpha = 0.62; g.fillStyle = '#1F5FA0'; g.fillRect(X, Y, W, Q); g.globalAlpha = 0.9; g.fillStyle = '#F4F2EA'; g.fillRect(X, Y, W, 2); g.fillRect(X, Y + Q - 2, W, 2); g.fillRect(X, Y, 2, Q); g.fillRect(X + W - 2, Y, 2, Q);
    ROLLI.forEach((z, r) => [...z].forEach((p, q) => { if (p === '#') g.fillRect(X + 7 + q * 3, Y + 14 + r * 3, 3, 3); })); }
  g.globalAlpha = 1;
}

export default {
  id: 'hafenstadt', karten: ['park'],
  takt(c, dt = 16) { da = klemm(da + (c.L.wetter?.gewitter ? -1 : 1) * dt / 3500); if (Math.abs(c.echt - frag) > 1000) { frag = c.echt; const k = c.kx?.(); if (k) Lauf.bis(RF, c.L.ms, k); } else Lauf.bis(RF, c.L.ms);
    FAHREN.n = (da > 0 ? boote(c.L, c.echt).length : 0) + Lauf.einheiten(RF).filter(z => z.faehrt).length; moewen(c); if (DOM) ruft(c); },
  boden(g, c) {
    const v = c.view; if (!v || !hier(v)) return;
    const im = bogen(c), { echt: t, L } = c, a0 = g.globalAlpha, weit = fern(g, 0.45), tw = sanft() ? 0 : t;
    if (!weit) {
      g.fillStyle = c.hell?.dunkel > 0.6 ? '#7FA8C8' : '#DDF4FA';
      for (let i = 0, l = ufer(); i < l.length; i++) { const [x, y, nx, ny] = l[i]; if (!inSicht(v, x, y, 1)) continue; const p = Math.sin(tw / 1500 + i * 0.55 + Math.sin(i * 1.7)), q = 0.42 + 0.26 * p; g.globalAlpha = 0.2 + 0.24 * (p + 1) / 2; g.fillRect(Math.round((x + nx * q) * T) - 9, Math.round((y + ny * q) * T), 12 + (i % 3) * 5, 2); if (p > 0.3) { g.globalAlpha = 0.3 * p; g.fillRect(Math.round((x + nx * (q + 0.35)) * T) - 5, Math.round((y + ny * (q + 0.35)) * T) + 1, 8, 2); } }
      const s = 0.7 + (L.wind?.kraft || 0.2);
      for (const [x, y, z] of KAEMME) { if (!inSicht(v, x, y, 2)) continue; const p = (tw / (5200 - 1800 * z) * s + z * 7) % 1, X = Math.round((x + (p - 0.5) * 1.6) * T), Y = Math.round((y + Math.sin(p * 3 + z * 9) * 0.12) * T), b = Math.round(14 + 16 * Math.sin(Math.PI * p)); g.globalAlpha = 0.34 * Math.sin(Math.PI * p); g.fillRect(X - b, Y, b * 2, 2); g.fillRect(X - b - 5, Y + 2, 7, 2); g.fillRect(X + b - 2, Y + 2, 7, 2); }
    }
    if (da > 0) { // Boote mit Kielwasser, unter den Brücken verschwinden sie
      const l = boote(L, t).filter(b => inSicht(v, b.x, b.y, 4));
      if (l.length) {
        g.save(); unter(g, v); g.fillStyle = '#E4F6FB';
        for (const b of l) {
          if (!weit) for (let i = 1; i < 9; i++) { if (b.q < i * 0.8 + 1.6) break; const [x, y, a] = punkt(b.P, b.q - i * 0.8 - 1.2), k = 0.16 + i * 0.11; g.globalAlpha = 0.42 * (1 - i / 9) * da; for (const q of [-k, k]) g.fillRect(Math.round((x - Math.sin(a) * q) * T) - 3, Math.round((y + Math.cos(a) * q) * T) - 1, 7, 2); }
          if (!im) continue;
          const wipp = tw ? Math.sin(t / 900 + b.q) * 0.03 : 0;
          g.globalAlpha = 0.28 * da; g.save(); g.translate(b.x * T + 5, b.y * T + 7); g.rotate(b.a); const [, , w, h] = BOGEN[b.art]; g.fillStyle = '#0A2A40'; g.fillRect(-w / 2 + 4, -h / 2 + 2, w - 14, h - 4); g.restore(); g.fillStyle = '#E4F6FB';
          g.globalAlpha = da; g.imageSmoothingEnabled = true; stueck(g, im, b.art, b.x, b.y, { dreh: b.a + wipp, flip: false }); g.imageSmoothingEnabled = false;
        }
        g.restore();
      }
    }
    g.globalAlpha = 1; if (im && an(L, MARKT)) for (const s of STAENDE) if (inSicht(v, ...s.at)) stueck(g, im, `stand${s.id}`, s.at[0], s.at[1] + 1.75, { fuss: true }); // unter den Figuren: Wer kauft, steht davor, wer verkauft, einen Schritt dahinter
    rollplatz(g, v);
    const [x0, y0, x1, y1] = WAGENPLATZ;
    if (v.x1 > x0 - 2 && v.x0 < x1 + 2 && v.y1 > y0 - 2 && v.y0 < y1 + 2) { // Kinderwagenparkplatz: Feld mit Buchten, Schild, Wagen
      g.globalAlpha = 0.16; g.fillStyle = '#1F5FA0'; g.fillRect(x0 * T, y0 * T, (x1 - x0) * T, (y1 - y0) * T); g.globalAlpha = 0.85; g.fillStyle = '#F4F2EA';
      for (const [a, b, w, h] of [[x0, y0, x1 - x0, 0], [x0, y1, x1 - x0, 0], [x0, y0, 0, y1 - y0], [x1, y0, 0, y1 - y0], [x0 + 1.13, y0, 0, y1 - y0], [x0 + 2.27, y0, 0, y1 - y0], [x0, (y0 + y1) / 2, x1 - x0, 0]]) g.fillRect(Math.round(a * T), Math.round(b * T), Math.round(w * T) || 2, Math.round(h * T) || 2);
      g.globalAlpha = 1; if (im) { for (const i of wagen(L)) stueck(g, im, `wagen${i % 4}`, x0 + 0.58 + (i % 3) * 1.13, y0 + 1.02 + Math.floor(i / 3) * 1.2, { fuss: true, flip: i % 2 === 1 }); stueck(g, im, 'schildwagen', x0 - 0.5, y0 + 0.7, { fuss: true }); }
    }
    g.globalAlpha = a0;
  },
  figuren(g, c) {
    const v = c.view; if (!v || !hier(v)) return;
    const im = bogen(c), { echt: t, L } = c; if (!im) return;
    if (fern(g, 0.45)) return;
    const a0 = g.globalAlpha, takt = i => ['moewe0', 'moewe1', 'moewe0', 'moewe2'][Math.floor(t / 130 + i * 1.3) % 4], gleitet = i => (t / 2600 + i * 0.37) % 1 < 0.45;
    const fliegt = (x, y, h, i, links) => { if (!inSicht(v, x, y - h, 2)) return; g.globalAlpha = 0.2; g.fillStyle = '#10202C'; g.fillRect(Math.round(x * T) - 6, Math.round(y * T) - 2, 12, 4); g.globalAlpha = 1; stueck(g, im, gleitet(i) ? 'moewe0' : takt(i), x, y - h, { dreh: links ? -0.35 : 0.35 }); };
    for (const m of M) { const f = moewenflug(m, t); if (f) fliegt(f.x, f.y, f.h, m.i, f.links); else if (rnd(m.i, L.tag, S + 4) < 0.85 && inSicht(v, ...m.p)) stueck(g, im, (t / 700 + m.i * 0.7) % 6 < 1 && !sanft() ? 'moewesitzt1' : 'moewesitzt0', m.p[0], m.p[1] - 0.18, { fuss: true, flip: m.i % 2 === 1 }); }
    if (t - schwarm.ab < 9000) for (let i = 0; i < 9; i++) { const p = (t - schwarm.ab) / 9000, r = p < 0.2 ? 9 * (1 - p / 0.2) + 1.2 : p > 0.75 ? 1.2 + 14 * (p - 0.75) / 0.25 : 1.2 + 0.5 * Math.sin(t / 300 + i), a = t / 620 + i * 0.7; fliegt(schwarm.x + Math.cos(a) * r, schwarm.y + Math.sin(a) * r * 0.7, 1 + 0.6 * Math.sin(t / 260 + i * 2), i, Math.sin(a) > 0); }
    g.globalAlpha = a0;
  },
  kronen(g, c) { // über der Nacht: Lichter im schwarzen Wasser
    const v = c.view; if (!DOM || !v || !hier(v) || !(c.hell?.dunkel > 0.25) || fern(g, 0.45)) return;
    const la = c.hell.lampen || 0, fe = c.hell.fenster || 0, a0 = g.globalAlpha, tw = sanft() ? 0 : c.echt, B = spiegel(), hart = klemm(1 - (c.L.wind?.kraft || 0) * 0.5);
    g.globalCompositeOperation = 'lighter';
    for (const [x, y, lampe, z] of lampen()) { const k = (lampe ? la : fe * 0.6) * hart; if (k < 0.03 || !inSicht(v, x, y + 1, 2)) continue; g.globalAlpha = k * (0.82 + 0.18 * Math.sin(tw / 500 + z * 40)); const h = lampe ? 100 : 62; g.drawImage(B[lampe ? 0 : z < 0.4 ? 1 : 2], Math.round(x * T - 11 + Math.sin(tw / 760 + z * 20) * 1.6), Math.round(y * T), lampe ? 26 : 16, h); }
    g.globalAlpha = a0; g.globalCompositeOperation = 'source-over';
  },
  licht(c) { // Bootslaternen
    if (!(c.hell?.dunkel > 0.1) || !c.view || !hier(c.view) || !da) return [];
    return boote(c.L, c.echt).filter(b => inSicht(c.view, b.x, b.y, 5)).map(b => [b.x, b.y, b.art === 'lichtboot' ? 4.6 : 3, [1, 0.8, 0.45], (b.art === 'lichtboot' ? 0.85 : 0.5) * da]);
  },
};
