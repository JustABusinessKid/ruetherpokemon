// Ibiza-Welt, Bildschicht „stadt“ (Karte stadt): Nachtlicht der Stadt und Leben auf dem Hafenwasser. Schnittstelle: ./index.js
// Bei Dunkelheit leuchten Laternen, Fenster, Leuchtschrift der Bars und Lokale, Lichterketten, Kerzen auf den Terrassen und das Leuchtfeuer der Mole.
// Die Stellen kommen aus ../stadt/licht.gen.js (gebacken von tools/stadt/export.py aus den Regeln und aus LICHT der Viertel-Dateien).
// Wer wann Licht hat, folgt aus Tag, Uhr und Stelle (für beide Spieler gleich). Auf dem Wasser wandert ein Schimmer, an den gebackenen Booten
// hebt und senkt sich nur der Glanz an der Wasserlinie: Die Boote selbst bleiben stehen.
import DATEN from '../stadt/licht.gen.js';
import { rnd, hashStr } from '../kern.js';
import { fern } from '../../quest/ibiza-life.js';

const T = 32, KACHEL = 16 * T, SALZ = hashStr('stadt-licht'), klemm = v => Math.max(0, Math.min(1, v));
const WARM = ['#FFD27A', '#FFC65E', '#FFE2A6', '#F8BC62', '#FFF1D0'];
const rgb = f => `rgb(${f[0]},${f[1]},${f[2]})`, anteil = f => [f[0] / 255, f[1] / 255, f[2] / 255];
const spaet = m => (m < 330 ? m + 1440 : m);                                      // der Urlaubstag läuft von 05:30 bis 05:30
const MAX_LICHT = 90;

// ---------- Stellen in Kacheln von 16 Feldern, einmal gebaut ----------
let K = null;
const key = (x, y) => (Math.floor(x / KACHEL) << 8) | Math.floor(y / KACHEL);
export function kacheln() {
  if (K) return K;
  K = new Map();
  const in_ = (x, y) => { const k = key(x, y); let q = K.get(k); if (!q) K.set(k, (q = { f: [], k: [], l: [], b: [] })); return q; };
  const F = DATEN.fenster || [], Z = DATEN.kerzen || [];
  for (let i = 0; i < F.length; i += 2) in_(F[i], F[i + 1]).f.push([F[i], F[i + 1], (Math.imul(F[i], 73856093) ^ Math.imul(F[i + 1], 19349663)) | 0]);
  for (let i = 0; i < Z.length; i += 2) in_(Z[i], Z[i + 1]).k.push([Z[i], Z[i + 1]]);
  for (const l of DATEN.lichter || []) in_(l[0], l[1]).l.push({ x: l[0], y: l[1], art: DATEN.arten[l[2]], farbe: DATEN.farben[l[3]], r: (l[4] ?? 26) / 10, b: l[5] || 0, h: l[6] || 0, ab: l[7] ?? -1, bis: l[8] ?? -1, blink: l[9] || 0, x2: l[10], y2: l[11] });
  for (const b of DATEN.boote || []) in_(b[0], b[1]).b.push(b);
  return K;
}

// ---------- Wer hat Licht? ----------
// Fenster: drei von zehn bleiben dunkel (Läden zu, keiner da); die anderen gehen zwischen zehn vor sieben und zwanzig nach acht an und zwischen
// halb zehn und kurz vor eins aus, Nachteulen erst um drei; ein paar Frühaufsteher haben ab Viertel vor sechs Licht.
export function fensterAn(seed, L) {
  const typ = rnd(seed, SALZ), m = spaet(L.min);
  if (typ < 0.3) return false;
  if (m < 720) return typ > 0.95 && m >= 345 + rnd(seed, L.tag, 3) * 30 && m < 420;
  const an = 1130 + rnd(seed, L.tag, 1) * 90, aus = typ > 0.92 ? 1620 : 1290 + rnd(seed, L.tag, 2) * 200;
  return m >= an && m < aus;
}
// Schilder und Ketten: ab/bis in Minuten (-1 = solange es dunkel ist); Zeiten nach Mitternacht zählen zum selben Abend
export function lichtAn(l, L, t = 0) {
  const m = spaet(L.min);
  if (l.ab >= 0 && m < (l.ab < 720 ? l.ab + 1440 : l.ab)) return false;
  if (l.bis >= 0 && m >= (l.bis < 720 ? l.bis + 1440 : l.bis)) return false;
  return !l.blink || t % l.blink < Math.max(350, l.blink * 0.18);
}

// ---------- Was im Ausschnitt zu sehen ist: einmal je Urlaubsminute neu bestimmt ----------
const S = { key: '', fenster: [], kerzen: [], lichter: [], boote: [] };
function sicht(c) {
  const v = c.view, L = c.L, x0 = Math.floor((v.x0 - 2) * T / KACHEL), y0 = Math.floor((v.y0 - 2) * T / KACHEL), x1 = Math.floor((v.x1 + 2) * T / KACHEL), y1 = Math.floor((v.y1 + 4) * T / KACHEL);
  const nacht = c.hell.dunkel > 0.05, k = `${x0},${y0},${x1},${y1},${Math.floor(L.min)},${L.tag},${nacht}`;
  if (k === S.key) return S;
  kacheln();
  S.key = k; S.fenster = []; S.kerzen = []; S.lichter = []; S.boote = [];
  const m = spaet(L.min), kerzen = nacht && m >= 1140 && m < 1560;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const q = K.get((x << 8) | y);
    if (!q) continue;
    S.boote.push(...q.b);
    if (!nacht) continue;
    for (const f of q.f) if (fensterAn(f[2], L)) S.fenster.push([f[0], f[1], WARM[Math.floor(rnd(f[2], 40) * WARM.length)]]);
    if (kerzen) S.kerzen.push(...q.k);
    S.lichter.push(...q.l);
  }
  return S;
}
const imBild = (v, x, y, r = 3) => x >= (v.x0 - r) * T && x <= (v.x1 + r) * T && y >= (v.y0 - r) * T && y <= (v.y1 + r + 2) * T;

export function schimmer(g, c) { // Schimmer auf dem Wasser im Ausschnitt (auch der Park, js/park/bild/leben.js) → false, wenn es dafür zu weit weg ist
  const st = c.v?.st, v = c.view;
  if (!st?.tiles || fern(g, 0.45)) return false;
  const d = c.hell.dunkel || 0, a0 = g.globalAlpha, hell = d > 0.5 ? '#9FB8E8' : '#EAF8FF';
    g.fillStyle = hell;
    for (let y = Math.floor(v.y0 / 2) * 2; y <= v.y1; y += 2) for (let x = Math.floor(v.x0 / 2) * 2; x <= v.x1; x += 2) {
      const fx = x + Math.floor(rnd(x, y, SALZ) * 2), fy = y + Math.floor(rnd(x, y, SALZ + 1) * 2);
      if (st.tiles[fy * st.w + fx] !== 'W') continue;
      const ph = rnd(x, y, 7) * 6.283, w = Math.sin(c.t / 1700 + ph);                              // jede Stelle atmet für sich
      if (w < 0.25) continue;
      g.globalAlpha = (w - 0.25) * (d > 0.5 ? 0.32 : 0.5);
      const px = Math.round((fx + rnd(x, y, 9)) * T + Math.sin(c.t / 2600 + ph) * 5), py = Math.round((fy + rnd(x, y, 11)) * T);
      g.fillRect(px, py, 7, 1); g.fillRect(px + 3, py + 2, 4, 1);
    }
  g.globalAlpha = a0;
  return true;
}

export default {
  id: 'stadt', karten: ['stadt'],
  boden(g, c) { // Schimmer auf dem Wasser und Glanz an den Booten; unter den Figuren
    if (!schimmer(g, c)) return;
    const v = c.view, d = c.hell.dunkel || 0, a0 = g.globalAlpha;
    for (const [x, y, lang, lage] of sicht(c).boote) { // lage 0 Bug rechts, 1 unten, 2 links, 3 oben; (x, y) = Heck
      if (!imBild(v, x, y, 12)) continue;
      const quer = lage % 2 === 0, vor = lage === 0 || lage === 1 ? 1 : -1, halb = Math.max(8, Math.round(lang / 8));
      for (let i = 0; i < 3; i++) {
        const u = lang * (0.2 + i * 0.28) * vor, hub = Math.round(Math.sin(c.t / 1300 + (x + y) % 7 + i * 1.7) * 1.5);
        g.globalAlpha = (d > 0.5 ? 0.25 : 0.45) * (0.6 + 0.4 * Math.sin(c.t / 900 + i + x % 5));
        if (quer) { g.fillRect(Math.round(x + u) - 6, y - halb - 2 + hub, 12, 1); g.fillRect(Math.round(x + u) - 6, y + halb + 2 - hub, 12, 1); }
        else { g.fillRect(x - halb - 2 + hub, Math.round(y + u) - 6, 1, 12); g.fillRect(x + halb + 2 - hub, Math.round(y + u) - 6, 1, 12); }
      }
    }
    g.globalAlpha = a0;
  },
  kronen(g, c) { // liegt über der Nacht: Fenster, Schilder, Ketten und Kerzen leuchten wirklich
    const d = c.hell.dunkel;
    if (!(d > 0.05)) return;
    const a0 = g.globalAlpha, al = Math.min(1, d * 1.2), weit = fern(g) ? 2 : fern(g, 0.6) ? 1 : 0, s = sicht(c), v = c.view, L = c.L;
    for (const [x, y, ton] of s.fenster) {
      if (!imBild(v, x, y, 1)) continue;
      g.fillStyle = ton;
      if (!weit) { g.globalAlpha = al * 0.28; g.fillRect(x - 4, y - 5, 9, 13); }                    // Schein auf Sims und Wand
      g.globalAlpha = al; g.fillRect(x - 2, y - 4, weit > 1 ? 3 : 5, weit > 1 ? 4 : 7);
    }
    for (const l of s.lichter) {
      if (!imBild(v, l.x, l.y, 4) || !lichtAn(l, L, c.t)) continue;
      g.fillStyle = rgb(l.farbe);
      if (l.art === 'laterne') { g.globalAlpha = al * 0.35; g.fillRect(l.x - 4, l.y - 4, 9, 9); g.globalAlpha = al; g.fillRect(l.x - 2, l.y - 2, 5, 5); }
      else if (l.art === 'schrift' || l.art === 'fenster') {
        const b = l.b || 20, h = l.h || 6;
        g.globalAlpha = al * 0.3; g.fillRect(l.x - (b >> 1) - 2, l.y - (h >> 1) - 2, b + 4, h + 4);
        g.globalAlpha = al * (0.85 + 0.15 * Math.sin(c.t / 240 + l.x)); g.fillRect(l.x - (b >> 1), l.y - (h >> 1), b, h);
      } else if (l.art === 'kette' && l.x2 != null && weit < 2) {
        const n = Math.max(2, Math.round(Math.hypot(l.x2 - l.x, l.y2 - l.y) / 10));
        g.globalAlpha = al;
        for (let i = 0; i <= n; i++) { const p = i / n; g.fillRect(Math.round(l.x + (l.x2 - l.x) * p) - 1, Math.round(l.y + (l.y2 - l.y) * p + Math.sin(p * Math.PI) * 5) - 1, 2, 2); }
      } else if (l.art === 'feuer') { g.globalAlpha = al * 0.4; g.fillRect(l.x - 6, l.y - 6, 13, 13); g.globalAlpha = 1; g.fillRect(l.x - 3, l.y - 3, 7, 7); }
    }
    if (!weit) for (const [x, y] of s.kerzen) { g.globalAlpha = al * (0.7 + 0.3 * Math.sin(c.t / 130 + x * 0.7 + y)); g.fillStyle = '#FFD890'; g.fillRect(x - 1, y - 1, 2, 2); }
    g.globalAlpha = a0;
  },
  licht(c) { // helle Flecken in der Lichtkarte: Laternen zuerst, dann Schilder, Leuchtfeuer, zuletzt ein paar Fenster
    if (!(c.hell?.dunkel > 0.05)) return []; // ein Kontext ohne Licht (Tests, Vorschau) ist Tag
    const s = sicht(c), v = c.view, out = [];
    for (const l of s.lichter) {
      if (out.length >= MAX_LICHT) break;
      if (!imBild(v, l.x, l.y, 5) || l.art === 'kette' || !lichtAn(l, c.L, c.t)) continue;
      out.push(l.art === 'laterne' ? [l.x / T, (l.y + 44) / T, l.r, anteil(l.farbe), 0.5] : [l.x / T, (l.y + 14) / T, l.r, anteil(l.farbe), l.art === 'feuer' ? 0.8 : 0.36]);
    }
    for (let i = 0; i < s.fenster.length && out.length < MAX_LICHT; i += 5) if (imBild(v, s.fenster[i][0], s.fenster[i][1], 2)) out.push([s.fenster[i][0] / T, (s.fenster[i][1] + 10) / T, 1.3, [1, 0.78, 0.46], 0.2]);
    return out;
  },
};
