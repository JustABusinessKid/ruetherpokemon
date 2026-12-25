// Ibiza-Welt, Bildschicht. Wind im Bild: Blätter, Servietten und Sandschlieren ziehen in Windrichtung, lose Handtücher flattern an der Kante, die Flagge am
// Rettungsturm zeigt, woher er kommt, auf dem Meer stehen Schaumkronen. Bei Mittagshitze ohne Wind flirrt der Boden. Schnittstelle: ./index.js
// Die Teile sind keine Teilchen mit Gedächtnis: Jedes hat eine feste Startstelle, der Ort folgt aus der Bildzeit und wird in den Ausschnitt gefaltet. So kostet
// Verschieben nichts, und es sind nie mehr als 30.
import { rnd, hashStr, gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { ablagen, lookVon } from '../figuren.js';
import { ROT, GRUEN } from '../strand/strandleben.js';
import { fern } from '../../quest/ibiza-life.js';

const H = hashStr('luft'), TURM = [128.5, 182.5], ZAHL = [0, 6, 16, 24], TEMPO = [0, 1.3, 3.2, 6], INK = '#14332A', STURM = 'weltlauf-sandsturm', HAELT = ['schuhe', 'tasche'];
const FEST = Array.from({ length: 30 }, (_, i) => [0, 1, 2, 3].map(j => rnd(i, H, j))), mod = (a, b) => ((a % b) + b) % b;
const LAUB = ['#6E9A3C', '#D19A3E', '#A9772F', '#9CC653'], DUNKEL = ['#3C5F24', '#8A5D20', '#64431A', '#5B8230'];
let grund = null, jede = { ab: 0 };

// Einmal: was wo Sand (1) oder Meer (2) ist, und wo auf dem Meer eine Schaumkrone stehen kann, nach Zeilen
function baue(G) {
  const { w, h } = G, art = new Uint8Array(w * h), kronen = Array.from({ length: h }, () => []), sand = Object.values(ORTE).filter(o => o.map === 'out' && o.kind === 'strand').map(o => o.rect);
  for (const [x0, y0, x1, y1] of sand) for (let y = y0; y <= Math.min(h - 1, y1); y++) for (let x = x0; x <= Math.min(w - 1, x1); x++) if (G.frei(x, y)) art[y * w + x] = 1;
  for (let y = 186; y < h; y++) for (let x = 0; x < w; x++) if (G.wasser(x, y)) { art[y * w + x] = 2; const z = rnd(y * w + x, H, 7); if (z < 0.11) kronen[y].push([x + rnd(x, y, 1), y + rnd(x, y, 2), z, rnd(x, y, 3) * 9]); }
  return { G, w, h, art, kronen };
}
const artBei = (x, y) => (x < 0 || y < 0 || x >= grund.w || y >= grund.h ? 0 : grund.art[Math.floor(y) * grund.w + Math.floor(x)]);
// Einmal je Sekunde: Farbe der Flagge und alle Handtücher, an denen der Wind zieht: eigene und die, die eine Figur hingelegt hat
function frisch(c) {
  const k = c.kx(), s = c.s, L = c.L, tuch = [], mit = s.pakete?.liegen?.wi?.mit || {};
  for (const [key, bis] of Object.entries(s.plaetze || {})) { const [ort, platz, i] = key.split(':'), p = bis > L.ms && ORTE[ort]?.map === 'out' && ORTE[ort].spots[platz]?.[+i]; if (p) tuch.push({ x: p[0], y: p[1], hw: 7, hh: 11, farbe: '#3FC1B0', mit: mit[key] }); }
  for (const a of ablagen(c.W, L, 'out')) if ((a.form || 'handtuch') === 'handtuch' && s.einmal[`ab:${a.id}`] !== L.tag) tuch.push({ x: a.x, y: a.y, hw: 12, hh: 12, farbe: a.farbe || lookVon(a.fig, null).hemd, mit: a.name === 'Krämers Handtuch' ? 'klammer' : '' });
  jede = { ab: c.echt + 1000, s, tuch, flagge: gilt(ROT, k) ? '#E0634C' : gilt(GRUEN, k) ? '#3E9E52' : '#F2C94C' };
}

function boden(g, c) { // Schaumkronen: Ein Strich wächst quer zum Wind, läuft ein Stück mit und zerfällt
  const G = c.W?.N?.G?.out, wind = c.L.wind;
  if (!G || !wind) return;
  if (grund?.G !== G) grund = baue(G);
  const { TILE, view: v, t } = c, viel = [0, 0.03, 0.075, 0.11][wind.st], weit = fern(g);
  if (!viel || v.y1 < 186) return;
  for (let y = Math.max(186, Math.floor(v.y0)); y <= Math.min(grund.h - 1, v.y1); y++) for (const [x, fy, z, ph] of grund.kronen[y]) {
    if (z > viel || x < v.x0 || x > v.x1) continue;
    const q = mod(t / 2600 + ph, 1), a = Math.sin(q * Math.PI), l = Math.round((9 + z * 160) * a), px = Math.round((x + wind.x * q * 0.8) * TILE), py = Math.round((fy + wind.y * q * 0.8) * TILE);
    if (l < 2) continue;
    g.fillStyle = '#FFFFFF'; g.globalAlpha = 0.9 * a;
    if (weit) { g.fillRect(px - l, py - 2, 2 * l, 6); continue; }
    g.fillRect(px - l, py, 2 * l, 4); g.fillRect(px - (l >> 1), py - 3, l, 3);
    g.globalAlpha = 0.45 * a; g.fillRect(px - l + 5, py + 6, l, 3); g.fillStyle = '#2B8F94'; g.globalAlpha = 0.35 * a; g.fillRect(px - l, py + 4, 2 * l, 2);
  }
  g.globalAlpha = 1;
}

function flagge(g, c) {
  const { t, TILE, L: { wind } } = c, x = Math.round(TURM[0] * TILE), y = Math.round(TURM[1] * TILE) + 12, R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(x + a, y + b, w, h); };
  R(INK, -7, -4, 14, 7); R('#F1D88C', -5, -2, 10, 3); R(INK, -3, -50, 6, 48); R('#8A5D36', -1, -48, 2, 45);
  const st = wind.st, d = wind.x < -0.1 ? -1 : 1, w = st ? [0, 3, 5, 6][st] * (Math.abs(wind.x) < 0.3 ? 0.6 : 1) : 2; // Breite je Streifen: ohne Wind hängt das Tuch am Mast, bei Nord und Süd sieht man es von der Kante
  const teil = (rand, f) => { for (let i = 0; i < 5; i++) { const b = Math.round(i * w), bw = Math.ceil(w) + 1, hub = Math.round(Math.sin(t / (520 - st * 130) - i * 0.9) * (st ? 0.6 + i * 0.5 : 0.3)) + (st < 2 ? Math.round(i * (3 - 2 * st)) : 0); R(f, d > 0 ? 3 + b - rand : -3 - b - bw - rand, -48 + hub - rand, bw + 2 * rand, 15 + 2 * rand); } };
  teil(2, INK); teil(0, jede.flagge);
}
function tuecher(g, c) {
  const { TILE, US, view: v, t, L: { wind } } = c, quer = Math.abs(wind.x) >= Math.abs(wind.y);
  let n = 0;
  for (const q of jede.tuch) {
    if (q.x < v.x0 || q.x > v.x1 || q.y < v.y0 || q.y > v.y1 || ++n > 12) continue;
    const x = q.x * TILE, y = q.y * TILE, R = (f, a, b, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x + a * US), Math.round(y + b * US), Math.round(w * US), Math.round(h * US)); };
    if (wind.st > 1 && q.mit !== 'klammer') for (let j = 0; j < 4; j++) { // die Kante, die im Wind liegt: vier Streifen, jeder hebt sich etwas später
      const l = (HAELT.includes(q.mit) ? 1.5 : 2 + wind.st * 1.5) * (0.6 + 0.4 * Math.sin(t / (150 - wind.st * 25) + q.x * 3 + j * 1.3)), br = (quer ? q.hh : q.hw) / 2, a = (j - 2) * br;
      const [rx, ry, rw, rh] = quer ? [wind.x > 0 ? q.hw : -q.hw - l, a, l, br] : [a, wind.y > 0 ? q.hh : -q.hh - l, br, l];
      R(INK, rx - 0.6, ry - 0.6, rw + 1.2, rh + 1.2); R(j % 2 ? '#FFFFFF' : q.farbe, rx, ry, rw, rh);
    }
    if (q.mit === 'schuhe') for (const [a, b] of [[-5, -9], [1, 3]]) { R(INK, a - 0.6, b - 0.6, 5.2, 7.2); R('#F4F1E4', a, b, 4, 6); R('#E0634C', a, b + 2, 4, 1.5); }
    else if (q.mit === 'tasche') { R(INK, -6, -5, 12, 11); R('#F2C94C', -5, -3, 10, 8); R('#E0634C', -5, 0, 10, 2); }
    else if (q.mit === 'klammer') for (const a of [-1, 1]) { R(INK, a * (q.hw - 2) - 2, -q.hh - 1, 4, 5); R('#D4DAE2', a * (q.hw - 2) - 1.2, -q.hh - 0.2, 2.4, 3.4); }
  }
}
function treiben(g, c, sturm) {
  const { TILE, view: v, t, L: { wind } } = c, n = sturm ? 30 : ZAHL[wind.st], bx = v.x1 - v.x0 + 4, by = v.y1 - v.y0 + 4, sek = t / 1000, wx = wind.x, wy = wind.y;
  for (let i = 0; i < n; i++) {
    const [a, b, f, h] = FEST[i], tempo = (sturm ? 8 : TEMPO[wind.st]) * (0.7 + 0.6 * f), quer = Math.sin(sek * (1 + f) + h * 9) * 0.5;
    const x = v.x0 - 2 + mod(a * 97 + wx * tempo * sek - wy * quer - v.x0, bx), y = v.y0 - 2 + mod(b * 89 + wy * tempo * sek + wx * quer - v.y0, by), art = artBei(x, y), px = Math.round(x * TILE), py = Math.round(y * TILE);
    if (art === 2) continue; // über dem Meer gehören die weißen Striche den Wellen
    if (sturm || (art === 1 && i % 4)) { // Sandschliere: heller Strich mit dunklerem Schatten, in Stücken entlang der Windrichtung
      const m = 5 + wind.st * 2;
      for (let j = 0; j < m; j++) { const s = 1 - j / m, sx = px - Math.round(wx * j * 9), sy = py - Math.round(wy * j * 9 + Math.sin(j * 0.7 + sek * 3 + i) * 4); g.globalAlpha = 0.6 * s; g.fillStyle = '#A37B42'; g.fillRect(sx, sy + 3, 10, 3); g.globalAlpha = 0.95 * s; g.fillStyle = '#FFFBEA'; g.fillRect(sx, sy, 10, 3); }
      g.globalAlpha = 1; continue;
    }
    const dreh = Math.sin(sek * (4 + 3 * f) + i), hoch = Math.round(14 + 7 * Math.sin(sek * 2 + i)), serviette = i % 5 === 2;
    g.globalAlpha = 0.25; g.fillStyle = INK; g.fillRect(px - 1, py + hoch, 9, 3); g.globalAlpha = 1; // Schatten: Es fliegt
    const R = (f, a, b, w, h2) => { g.fillStyle = f; g.fillRect(px + a, py + b, w, h2); };
    if (serviette) { const w = 8 + Math.round(4 * dreh); R('#8FA3AD', -w / 2 - 1, -6, w + 2, 13); R('#FFFFFF', -w / 2, -5, w, 11); R('#D5E0E6', -w / 2, -5, 3, 11); continue; }
    const farbe = LAUB[i % 4], dunkel = DUNKEL[i % 4]; // ein Blatt dreht sich: längs, schräg, von der Kante
    if (dreh > 0.4) { R(dunkel, -6, -2, 13, 5); R(farbe, -4, -4, 8, 8); R(farbe, -6, -2, 12, 3); R(dunkel, -5, 0, 11, 1); } else if (dreh > -0.4) { R(dunkel, -4, -4, 7, 7); R(farbe, -5, -5, 6, 6); R(farbe, -1, -1, 6, 5); } else { R(dunkel, -2, -6, 5, 13); R(farbe, -4, -4, 8, 8); R(farbe, -2, -6, 3, 12); R(dunkel, 0, -5, 1, 11); }
  }
}
function flirren(g, c) { // kein Wind, Mittagssonne: Über dem Boden zittern helle und dunkle Streifen und steigen auf
  const { TILE, view: v, t, L: { min } } = c, G = grund.G, bx = v.x1 - v.x0 + 2, by = v.y1 - v.y0 + 2, stark = Math.min(1, (min - 700) / 40, (980 - min) / 40);
  for (let i = 0; i < 16; i++) {
    const [a, b, f, h] = FEST[i], q = mod(t / (2600 + 1400 * f) + h, 1), x = v.x0 - 1 + mod(a * 97 - v.x0, bx), y = v.y0 - 1 + mod(b * 89 - v.y0, by);
    if (!G.frei(x, y)) continue;
    const px = Math.round(x * TILE), py = Math.round(y * TILE - q * 34), al = Math.sin(q * Math.PI) * stark;
    for (let j = 0; j < 8; j++) { const o = Math.round(Math.sin(t / 170 + j * 0.9 + i) * 4); g.globalAlpha = 0.7 * al; g.fillStyle = '#FFFDF2'; g.fillRect(px + j * 8 - 32, py + o, 8, 3); g.globalAlpha = 0.34 * al; g.fillStyle = '#7A5A2C'; g.fillRect(px + j * 8 - 32, py + o + 4, 8, 3); }
  }
  g.globalAlpha = 1;
}
function figuren(g, c) {
  const { L, view: v } = c;
  if (!c.W?.N?.G?.out || !L.wind) return;
  if (grund?.G !== c.W.N.G.out) grund = baue(c.W.N.G.out);
  if (c.echt >= jede.ab || jede.s !== c.s) frisch(c);
  if (TURM[0] > v.x0 - 1 && TURM[0] < v.x1 + 1 && TURM[1] > v.y0 - 1 && TURM[1] < v.y1 + 2) flagge(g, c);
  tuecher(g, c);
  const sturm = L.ereignisse?.includes(STURM);
  if (L.wind.st || sturm) treiben(g, c, sturm);
  else if (L.wetter.schoen && L.min > 700 && L.min < 980) flirren(g, c);
}
export default { id: 'luft', karten: ['out'], boden, figuren };
