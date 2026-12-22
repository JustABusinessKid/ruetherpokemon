// v19: Feuerwerk (Spec §7.3). Eigenes Canvas-Overlay über Karte und Menü, das Schaustück von Silvester.
// createFireworks(canvas, { onBang, onWhistle, onCrackle, faces, quality }) -> { start, stop, launch, battery, finale, pause, step, count, TYPES }
//
// Aufbau: Alles wird auf einem groben Raster gerechnet (eine Zelle = etwa 2 CSS-Pixel, kurze Seite rund 190 Zellen) und als
// ImageData auf das Canvas gelegt; das Canvas wird per image-rendering: pixelated hochgezogen. Das Licht liegt in einem
// Float-Puffer: Jedes Bild blendet ihn ab (Nachleuchten), dann addieren die Partikel ihr Licht drauf (additives Mischen,
// überstrahlte Stellen laufen ins Weiße). Kein fillStyle, keine Objekte je Bild: Partikel-Pool aus typisierten Arrays.
// Ohne DOM importierbar: Ohne 2D-Kontext läuft alles genauso, nur das Auflegen entfällt (Tests, Standbilder über view()).
// Töne spielt das Modul nicht: onWhistle beim Start, onBang verzögert nach Höhe, onCrackle beim Knistern.

export const TYPES = ['kugel', 'ring', 'weide', 'palme', 'crossette', 'knister', 'doppel', 'bitcoin', 'gesicht'];
export const CAPS = { low: 900, mid: 1800, high: 3600 }; // Partikel-Obergrenze je Stufe
const DENS = { low: 0.5, mid: 0.75, high: 1 };           // Dichte (Partikel je Effekt) je Stufe
export const FINALE_S = 60;

// ---------- Formen: Ziffern 5×7, ₿ 11×16 ----------
export const DIGITS = {
  0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.', 1: '..#../.##../..#../..#../..#../..#../.###.',
  2: '.###./#...#/....#/...#./..#../.#.../#####', 3: '.###./#...#/....#/..##./....#/#...#/.###.',
  4: '...#./..##./.#.#./#..#./#####/...#./...#.', 5: '#####/#..../####./....#/....#/#...#/.###.',
  6: '..##./.#.../#..../####./#...#/#...#/.###.', 7: '#####/....#/...#./..#../.#.../.#.../.#...',
  8: '.###./#...#/#...#/.###./#...#/#...#/.###.', 9: '.###./#...#/#...#/.####/....#/...#./.##..',
};
export const BTC = '...#..#..../...#..#..../########.../#########../.##....###./.##.....##./.##....###./.########../'
  + '.#########./.##.....###/.##......##/.##.....###/##########./#########../...#..#..../...#..#....';

// Bitmap-Text ('#' = Punkt, '/' = neue Zeile) -> { w, h, pts: [x0, y0, x1, y1, …] }
export function bitmapPoints(src) {
  const rows = src.split('/'), pts = [];
  rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x] === '#') pts.push(x, y); });
  return { w: rows[0].length, h: rows.length, pts };
}
// Ziffernfolge nebeneinander, eine Spalte Abstand. bold: doppelte Strichstärke (jeder Punkt wird 2×2, Ziffern dann 6×8;
// die Null ohne Schrägstrich, der liefe sonst zu)
export function textPoints(text, bold = false) {
  const pts = [], seen = new Set(), d = bold ? 1 : 0; let w = 0;
  for (const ch of String(text)) {
    const g = bold && ch === '0' ? '.###./#...#/#...#/#...#/#...#/#...#/.###.' : DIGITS[ch]; if (!g) continue;
    const b = bitmapPoints(g);
    for (let i = 0; i < b.pts.length; i += 2) for (let ey = 0; ey <= d; ey++) for (let ex = 0; ex <= d; ex++) {
      const px = b.pts[i] + w + ex, py = b.pts[i + 1] + ey, key = py * 1000 + px;
      if (!seen.has(key)) { seen.add(key); pts.push(px, py); }
    }
    w += 6 + d;
  }
  return { w: Math.max(0, w - 1), h: 7 + d, pts };
}
// Bild (RGBA, w×h) auf ein n×n-Raster mitteln -> Uint8Array n·n·4. Farben bleiben, wie sie sind (kein Einfärben).
export function sampleFace(data, w, h, n) {
  const out = new Uint8Array(n * n * 4);
  for (let cy = 0; cy < n; cy++) for (let cx = 0; cx < n; cx++) {
    const x0 = Math.floor(cx * w / n), x1 = Math.max(x0 + 1, Math.floor((cx + 1) * w / n));
    const y0 = Math.floor(cy * h / n), y1 = Math.max(y0 + 1, Math.floor((cy + 1) * h / n));
    let r = 0, g = 0, b = 0, a = 0, k = 0;
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const o = (y * w + x) * 4; r += data[o]; g += data[o + 1]; b += data[o + 2]; a += data[o + 3]; k++; }
    const o = (cy * n + cx) * 4;
    out[o] = r / k; out[o + 1] = g / k; out[o + 2] = b / k; out[o + 3] = a / k;
  }
  return out;
}

// Zufall mit Startwert: das Finale ist bei jedem Aufruf gleich
const mulberry = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Farben: Gold, Bernstein, Türkis aus dem Designsystem, aufgehellt; dazu Rot, Grün, Blau, Violett, Rosa, Weiß
const PAL = [[255, 64, 48], [255, 201, 76], [255, 150, 40], [63, 230, 205], [96, 240, 112], [72, 150, 255], [186, 96, 255], [255, 104, 190], [255, 244, 224]];
const ROT = 0, GOLD = 1, AMBER = 2, WEISS = 8;
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
// Mittelpunkt so legen, dass ein Bild der halben Breite half ganz im Bild bleibt
const fit = (v, half, max) => (max < 2 * half ? max / 2 : Math.min(max - half, Math.max(half, v)));

// Partikelarten
const SPARK = 0, SHAPE = 1, SPLIT = 2, CRACK = 3, TRAILER = 4, TWO = 5, FLASH = 6;
const SOLID = 1, GLITTER = 2; // aux-Bits: deckend (Gesicht), Glitzern (Goldregen)
const FADE = 9.5;             // Nachleuchten: Abklingrate je Sekunde (bei 60 Bildern bleiben je Bild 85 %)
const RMAX = 48, SMAX = 40, EMAX = 8;
// Gewichte für Zufallsraketen (Reihenfolge wie TYPES); das Gesicht nur, wenn eins geladen ist
const WEIGHT = [3, 2, 2, 2, 2, 2, 2, 1, 1];
const WAVE = [0, 1, 6, 4, 0, 2, 3, 5]; // Folge der Effekte im Dauerfeuer

export function createFireworks(canvas, opts = {}) {
  const ctx = canvas?.getContext?.('2d') || null;
  const nav = globalThis.navigator;
  const weak = (nav?.hardwareConcurrency || 8) <= 4 || (nav?.deviceMemory || 8) <= 2;
  const adaptive = !(opts.quality in CAPS); // 'auto': Bildrate messen
  const level = adaptive ? (weak ? 'mid' : 'high') : opts.quality;
  let cap = CAPS[level], dens = DENS[level];
  const reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const call = (fn, arg) => { try { fn?.(arg); } catch { /* Rückruf darf das Feuerwerk nicht anhalten */ } };

  // ---------- Partikel-Pool ----------
  const N = CAPS.high, F32 = () => new Float32Array(N);
  const kind = new Uint8Array(N), size = new Uint8Array(N), aux = new Uint8Array(N);
  const x = F32(), y = F32(), vx = F32(), vy = F32(), age = F32(), life = F32(), r = F32(), g = F32(), b = F32();
  const r2 = F32(), g2 = F32(), b2 = F32(), tx = F32(), ty = F32(), hold = F32(), drag = F32(), grav = F32();
  const FIELDS = [kind, size, aux, x, y, vx, vy, age, life, r, g, b, r2, g2, b2, tx, ty, hold, drag, grav];
  let n = 0;
  // Raketen
  const rx0 = new Float32Array(RMAX), rtx = new Float32Array(RMAX), rty = new Float32Array(RMAX), rt = new Float32Array(RMAX), rT = new Float32Array(RMAX);
  const rph = new Float32Array(RMAX), rsc = new Float32Array(RMAX), rx = new Float32Array(RMAX), ry = new Float32Array(RMAX), racc = new Float32Array(RMAX);
  const rtype = new Uint8Array(RMAX), rc1 = new Uint8Array(RMAX), rc2 = new Uint8Array(RMAX), rface = new Uint8Array(RMAX);
  const RF = [rx0, rtx, rty, rt, rT, rph, rsc, rx, ry, racc, rtype, rc1, rc2, rface];
  let rn = 0;
  // Rauch
  const sx = new Float32Array(SMAX), sy = new Float32Array(SMAX), ss = new Float32Array(SMAX), sa = new Float32Array(SMAX), sl = new Float32Array(SMAX);
  const sr = new Float32Array(SMAX), sg = new Float32Array(SMAX), sb = new Float32Array(SMAX);
  const SF = [sx, sy, ss, sa, sl, sr, sg, sb];
  let sn = 0;
  // Dauerquellen (Fontäne am Boden, Goldregen von oben)
  const em = Array.from({ length: EMAX }, () => ({ on: false, rain: false, x: 0, until: 0, rate: 0, acc: 0, c: 0 }));
  let emN = 0;

  let rnd = mulberry(opts.seed ?? (Date.now() & 0xffffff)), noise = mulberry(77);
  let clock = 0, wind = 0, lastCrackle = -1e9;
  const queue = []; // { t (ms), fn }
  const at = (sec, fn) => queue.push({ t: clock + sec * 1000, fn });

  // ---------- Raster und Puffer ----------
  let gw = 0, gh = 0, cell = 2, cw = 0, ch = 0, L = null, img = null, out = null, lit = false;
  const cssW = () => canvas?.clientWidth || globalThis.innerWidth || 360, cssH = () => canvas?.clientHeight || globalThis.innerHeight || 640;
  function resize() {
    const ow = gw, oh = gh;
    cw = cssW(); ch = cssH();
    const dpr = globalThis.devicePixelRatio || 1;
    cell = Math.max(1, Math.round(Math.max(2, Math.min(cw, ch) / 190) * dpr)) / dpr; // ganze Geräte-Pixel je Zelle
    gw = Math.ceil(cw / cell); gh = Math.ceil(ch / cell);
    if (canvas) { canvas.width = gw; canvas.height = gh; if (canvas.style) canvas.style.imageRendering = 'pixelated'; }
    L = new Float32Array(gw * gh * 4);
    img = ctx?.createImageData?.(gw, gh) || null;
    out = img ? img.data : new Uint8ClampedArray(gw * gh * 4);
    lit = false;
    if (ow) { // laufende Partikel mitnehmen
      const fx = gw / ow, fy = gh / oh;
      for (let i = 0; i < n; i++) { x[i] *= fx; tx[i] *= fx; y[i] *= fy; ty[i] *= fy; }
      for (let i = 0; i < rn; i++) { rx0[i] *= fx; rtx[i] *= fx; rty[i] *= fy; }
      for (let i = 0; i < sn; i++) { sx[i] *= fx; sy[i] *= fy; }
    }
  }

  // ---------- Gesichter ----------
  const grids = (d, w, h) => ({ 32: sampleFace(d, w, h, 32), 24: sampleFace(d, w, h, 24) });
  const faceBm = (opts.faces || []).map(() => null);
  (opts.faces || []).forEach((src, i) => {
    if (src?.data) { faceBm[i] = grids(src.data, src.w ?? src.width, src.h ?? src.height); return; } // fertige Bilddaten (Tests)
    if (typeof Image === 'undefined' || !globalThis.document?.createElement) return;
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        const cx = c.getContext('2d'); cx.drawImage(im, 0, 0);
        faceBm[i] = grids(cx.getImageData(0, 0, c.width, c.height).data, c.width, c.height);
      } catch { /* nicht lesbar: der Effekt bleibt eine Kugel */ }
    };
    im.src = src;
  });

  // ---------- Erzeugen und Entfernen ----------
  function spawn(k, px, py, pvx, pvy, plife, c, m = 1, psize = 1) {
    if (n >= cap) return -1;
    const i = n++;
    kind[i] = k; size[i] = psize; aux[i] = 0; x[i] = px; y[i] = py; vx[i] = pvx; vy[i] = pvy; age[i] = 0; life[i] = plife;
    r[i] = c[0] * m; g[i] = c[1] * m; b[i] = c[2] * m; drag[i] = 2.3; grav[i] = 24; hold[i] = 0;
    return i;
  }
  function kill(i) { n--; if (i !== n) for (let f = 0; f < FIELDS.length; f++) FIELDS[f][i] = FIELDS[f][n]; }
  // Platz für ein Funkenbild schaffen: lose Funken weichen (Bilder bleiben)
  function makeRoom(need) {
    for (let i = n - 1; i >= 0 && cap - n < need; i--) if (kind[i] !== SHAPE) kill(i);
  }
  const cnt = (v, sc = 1) => Math.max(4, Math.round(v * dens * sc));
  function flash(cx, cy, s) { const i = spawn(FLASH, cx, cy, 0, 0, s > 8 ? 0.14 : 0.09, PAL[WEISS], 1, Math.max(2, Math.min(120, Math.round(s)))); return i; }
  function puff(cx, cy, c) {
    for (let k = dens >= 0.75 ? 2 : 1; k > 0; k--) {
      if (sn >= SMAX) return;
      const i = sn++;
      sx[i] = cx + (noise() - 0.5) * 14; sy[i] = cy + (noise() - 0.5) * 10; ss[i] = 9 + noise() * 7; sa[i] = 0; sl[i] = 4 + noise() * 3;
      sr[i] = 13 + c[0] * 0.02; sg[i] = 13 + c[1] * 0.02; sb[i] = 14 + c[2] * 0.02;
    }
  }
  // Knall kommt später an, je höher die Explosion steht
  function bang(cx, cy, c, power) {
    if (!opts.onBang) return;
    const arg = { color: hex(c), power, x: cx * cell, y: cy * cell };
    at(0.06 + 0.4 * clamp01(1 - cy / gh), () => call(opts.onBang, arg));
  }
  // gebündelt: ein Rückruf steht für ein ganzes Knistern, höchstens alle 0,3 s
  function crackle() { if (clock - lastCrackle < 300) return; lastCrackle = clock; call(opts.onCrackle); }

  // Kugelschale: Richtungen gleichmäßig auf einer Kugel, auf die Bildebene gelegt (außen dichter Rand, innen gefüllt)
  function ball(k, cx, cy, count, speed, c, lifeS, m = 1, psize = 1) {
    for (let j = 0; j < count; j++) {
      const z = noise() * 2 - 1, ph = noise() * 6.2832, q = Math.sqrt(1 - z * z), v = speed * (0.9 + 0.2 * noise());
      const i = spawn(k, cx, cy, Math.cos(ph) * q * v, Math.sin(ph) * q * v, lifeS * (0.8 + 0.4 * noise()), c, m, psize);
      if (i < 0) return;
    }
  }
  // Funkenbild aus Punkten: Jeder Punkt wird k×k Funken, die von der Mitte auf ihren Platz fliegen, stehen und dann fallen.
  // P = Zellen je Bildpunkt. holdS = Standzeit, fallS = Dauer des Herabfallens.
  function shape(bm, cx, cy, P, c, holdS, fallS) {
    const k = Math.max(1, Math.floor(P / 3 * Math.min(1, dens) + 0.01)), s = Math.max(2, Math.floor(P / k)), sz = Math.max(1, s - 1);
    P = s * k;
    makeRoom(bm.pts.length / 2 * k * k);
    const ox = fit(cx, bm.w * P / 2, gw) - bm.w * P / 2, oy = fit(cy, bm.h * P / 2, gh) - bm.h * P / 2;
    // Heller Kern: Funken, die rundum Nachbarn haben (Strichmitte), leuchten fast weiß
    const set = new Set(); for (let p = 0; p < bm.pts.length; p += 2) set.add(bm.pts[p + 1] * 1000 + bm.pts[p]);
    const has = (X, Y) => X >= 0 && Y >= 0 && set.has(Math.floor(Y / k) * 1000 + Math.floor(X / k));
    for (let p = 0; p < bm.pts.length; p += 2) for (let a = 0; a < k; a++) for (let q = 0; q < k; q++) {
      const X = bm.pts[p] * k + a, Y = bm.pts[p + 1] * k + q;
      const i = spawn(SHAPE, cx, cy, noise() * 6.28, 0, fallS, c, 1, sz);
      if (i < 0) return;
      if (has(X - 1, Y) && has(X + 1, Y) && has(X, Y - 1) && has(X, Y + 1)) { r[i] += (255 - r[i]) * 0.6; g[i] += (250 - g[i]) * 0.6; b[i] += (225 - b[i]) * 0.6; }
      tx[i] = ox + bm.pts[p] * P + a * s; ty[i] = oy + bm.pts[p + 1] * P + q * s; hold[i] = holdS + noise() * 0.22;
    }
  }
  // Gesicht: n×n Bildpunkte in ihren echten Farben, deckend, mit hellem Rahmen. false = kein Bild da.
  function face(fi, cx, cy, sc) {
    const set = faceBm[fi]; if (!set) return false;
    const m = dens >= 1 && cap >= CAPS.mid ? 32 : 24, bm = set[m];
    const s = Math.max(2, Math.round(Math.min(gw, gh) * 0.5 * sc / m));
    makeRoom(m * m + 4 * m + 4);
    const half = (m + 2) * s / 2, ox = Math.round(fit(cx, half, gw) - m * s / 2), oy = Math.round(fit(cy, half, gh) - m * s / 2);
    for (let py = -1; py <= m; py++) for (let px = -1; px <= m; px++) {
      const edge = px < 0 || py < 0 || px === m || py === m;
      let i;
      if (edge) i = spawn(SHAPE, cx, cy, noise() * 6.28, 0, 1.1, PAL[WEISS], 1, s);
      else {
        const o = (py * m + px) * 4; if (bm[o + 3] < 128) continue;
        i = spawn(SHAPE, cx, cy, noise() * 6.28, 0, 1.1, PAL[WEISS], 1, s);
        if (i >= 0) { r[i] = bm[o]; g[i] = bm[o + 1]; b[i] = bm[o + 2]; aux[i] = SOLID; }
      }
      if (i < 0) return true;
      tx[i] = ox + px * s; ty[i] = oy + py * s; hold[i] = 1.35 + (py + 1) / m * 0.3 + noise() * 0.2; // zerfällt von oben nach unten
    }
    return true;
  }

  // ---------- Die Effekte ----------
  function explode(t, cx, cy, ci, ci2, sc, fi) {
    const c = PAL[ci], c2 = PAL[ci2];
    let power = t === 1 ? 0.6 : t === 2 ? 0.8 : t === 3 ? 0.85 : t === 5 ? 0.5 : 0.7, bc = c;
    if (t === 8) { if (face(fi, cx, cy, sc)) { power = 1; bc = PAL[WEISS]; } else t = 0; } // kein Bild: Kugel
    if (t < 7) { // heller Kern im ersten Moment: weiße Funken, die sofort verglühen
      power = Math.min(1, power * sc); sc *= 1.35;
      ball(SPARK, cx, cy, cnt(26, sc), 48 * sc, PAL[WEISS], 0.3, 1, 2);
      flash(cx, cy, 7 * sc);
    }
    if (t === 0) { // Kugel: volle Schale, heller Kern
      ball(SPARK, cx, cy, cnt(110, sc), 125 * sc, c, 1.9, 1, 2);
      ball(SPARK, cx, cy, cnt(36, sc), 58 * sc, PAL[WEISS], 1.2);
    } else if (t === 1) { // Ring: klare Ellipse, innen ein zweiter Ring in der Gegenfarbe
      const rot = rnd() * 3.14, sq = 0.4 + 0.6 * rnd(), cr = Math.cos(rot), sr2 = Math.sin(rot);
      for (let ring = 0; ring < 2; ring++) {
        const m = cnt(ring ? 30 : 64, sc), v = (ring ? 60 : 120) * sc;
        for (let j = 0; j < m; j++) {
          const a = j / m * 6.2832, ex = Math.cos(a) * v, ey = Math.sin(a) * v * sq;
          const i = spawn(SPARK, cx, cy, ex * cr - ey * sr2, ex * sr2 + ey * cr, 1.5, ring ? c2 : c, 1, ring ? 1 : 2);
          if (i >= 0) grav[i] = 10;
        }
      }
    } else if (t === 2) { // Weide: wenige Sterne, die lange fallen und Glut hinter sich lassen
      for (let j = cnt(46, sc); j > 0; j--) {
        const z = noise() * 2 - 1, ph = noise() * 6.2832, q = Math.sqrt(1 - z * z), v = 88 * sc * (0.5 + 0.5 * noise());
        const i = spawn(TRAILER, cx, cy, Math.cos(ph) * q * v, Math.sin(ph) * q * v - 10, 3.4 + noise() * 0.8, PAL[GOLD]);
        if (i >= 0) { drag[i] = 1.15; grav[i] = 27; hold[i] = 15; }
      }
    } else if (t === 3) { // Palme: wenige dicke Wedel, die im Bogen kippen
      const arms = Math.max(5, Math.round(9 * Math.min(1, dens + 0.25)));
      for (let j = 0; j < arms; j++) {
        const a = -1.5708 + (j / (arms - 1) - 0.5) * 3.7 + (noise() - 0.5) * 0.2;
        for (let k = 0; k < 3; k++) {
          const v = (128 - k * 19) * sc * (0.95 + 0.1 * noise());
          const i = spawn(TRAILER, cx, cy, Math.cos(a) * v, Math.sin(a) * v, 1.7 + noise() * 0.3, k ? PAL[AMBER] : c, 1, k ? 1 : 2);
          if (i >= 0) { drag[i] = 1.5; grav[i] = 58; hold[i] = 42; }
        }
      }
    } else if (t === 4) { // Crossette: Sterne, die im Flug ein zweites Mal als Kreuz platzen
      const m = cnt(16, sc);
      for (let j = 0; j < m; j++) {
        const a = j / m * 6.2832 + noise() * 0.2, v = 108 * sc * (0.85 + 0.3 * noise());
        const i = spawn(SPLIT, cx, cy, Math.cos(a) * v, Math.sin(a) * v, 0.5 + noise() * 0.18, c, 1, 2);
        if (i >= 0) { drag[i] = 1.9; r2[i] = c2[0]; g2[i] = c2[1]; b2[i] = c2[2]; }
      }
    } else if (t === 5) { // Knisterwolke: matte Sterne, die nacheinander als weiße Blitze zerknallen
      for (let j = cnt(150, sc); j > 0; j--) {
        const z = noise() * 2 - 1, ph = noise() * 6.2832, q = Math.sqrt(1 - z * z), v = 135 * sc * (0.3 + 0.7 * noise());
        const i = spawn(CRACK, cx, cy, Math.cos(ph) * q * v, Math.sin(ph) * q * v, 0.55 + noise() * 1.25, PAL[AMBER], 0.6);
        if (i >= 0) { drag[i] = 2.6; grav[i] = 14; }
      }
    } else if (t === 6) { // Doppelfarbe: Schale, die auf halbem Weg die Farbe wechselt
      const n0 = n;
      ball(TWO, cx, cy, cnt(120, sc), 125 * sc, c, 1.9, 1, 2);
      for (let i = n0; i < n; i++) { r2[i] = c2[0]; g2[i] = c2[1]; b2[i] = c2[2]; }
    } else if (t === 7) { // ₿ in Gold, steht und zerfällt
      const P = sc > 1.5 ? Math.floor(Math.min(gw * 0.62 / 11, gh * 0.42 / 16)) : Math.round(5 * sc);
      shape(BTC_BM, cx, cy, P, PAL[GOLD], sc > 1.5 ? 3.0 : 1.3, 1.3);
      ball(SPARK, cx, cy, cnt(36, 1), 70 * Math.min(sc, 1.6), PAL[AMBER], 0.9);
      power = 0.9; bc = PAL[GOLD];
    }
    flash(cx, cy, 15 * sc); if (t < 7) puff(cx, cy, bc); // kein Rauch vor einem Funkenbild
    bang(cx, cy, bc, power);
  }
  const BTC_BM = bitmapPoints(BTC);

  function split(i) { // Crossette: zweiter Knall als Kreuz
    const a0 = Math.atan2(vy[i], vx[i]) + 0.785, c = [r2[i], g2[i], b2[i]]; // ein kleines Array je Splitter, nicht je Bild
    for (let k = 0; k < 4; k++) {
      const a = a0 + k * 1.5708;
      for (let m = 0; m < 3; m++) { const v = 22 + m * 15, j = spawn(SPARK, x[i], y[i], Math.cos(a) * v + vx[i] * 0.3, Math.sin(a) * v + vy[i] * 0.3, 0.55 + noise() * 0.25, c); if (j >= 0) drag[j] = 2.8; }
    }
    flash(x[i], y[i], 4); crackle();
  }
  function crack(i) { // Knistern: kurzer weißer Blitz, ein Funke fliegt weg
    flash(x[i], y[i], 3 + (noise() < 0.3 ? 2 : 0));
    spawn(SPARK, x[i], y[i], (noise() - 0.5) * 40, (noise() - 0.5) * 40, 0.18, PAL[WEISS]);
    crackle();
  }

  // ---------- Raketen ----------
  function pickType() {
    let sum = 0; const has = faceBm.some(Boolean);
    for (let i = 0; i < WEIGHT.length; i++) if (i < 8 || has) sum += WEIGHT[i];
    let v = rnd() * sum;
    for (let i = 0; i < WEIGHT.length; i++) { if (i === 8 && !has) break; if ((v -= WEIGHT[i]) < 0) return i; }
    return 0;
  }
  // gx/gy = Ziel in Rasterzellen. o: { type, face, color, color2 (Palettenindex), scale }
  function fire(gx, gy, o = {}) {
    if (rn >= RMAX) return;
    let t = TYPES.indexOf(o.type); if (t < 0) t = pickType();
    const i = rn++, c1 = o.color ?? Math.floor(rnd() * 8), c2 = o.color2 ?? (c1 + 3 + Math.floor(rnd() * 3)) % 8;
    let fi = o.face;
    if (fi == null) { const ok = []; faceBm.forEach((f, k) => { if (f) ok.push(k); }); fi = ok.length ? ok[Math.floor(rnd() * ok.length)] : 0; }
    rtype[i] = t; rc1[i] = t === 2 ? GOLD : c1; rc2[i] = c2; rface[i] = fi; 
    // Größe streuen: klein, normal, gelegentlich eine große (Funkenbilder bleiben, wie sie sind)
    const pick = t < 7 && o.scale == null ? rnd() : 0.5;
    rsc[i] = o.scale ?? (pick < 0.22 ? 0.72 : pick < 0.82 ? 1 : 1.3);
    rtx[i] = gx; rty[i] = gy; rx0[i] = gx + (rnd() - 0.5) * 34; rt[i] = 0; rT[i] = 0.55 + 0.75 * clamp01((gh - gy) / gh);
    rph[i] = rnd() * 6.28; rx[i] = rx0[i]; ry[i] = gh + 2; racc[i] = 0;
    call(opts.onWhistle, { x: gx * cell, duration: rT[i] });
  }
  function emitter(rain, ex, secs, rate, c) {
    const e = em.find(q => !q.on); if (!e) return;
    e.on = true; e.rain = rain; e.x = ex; e.until = clock + secs * 1000; e.rate = rate; e.acc = 0; e.c = c; emN++;
  }

  // ---------- Simulation (ein Teilschritt, dt in Sekunden) ----------
  function sim(dt) {
    for (let i = 0; i < queue.length; i++) if (queue[i].t <= clock) { const e = queue[i]; queue.splice(i--, 1); e.fn(); }
    if (autoOn && clock >= autoNext) {
      autoNext = clock + 1500 + rnd() * 2300;
      const ax = (0.14 + rnd() * 0.72) * gw, ay = (0.14 + rnd() * 0.32) * gh;
      // Jahr 2027: autoColors = nur diese Palettenfarben (z. B. grün-lila am 31.10.), dann ohne bunte Batterie
      if (autoColors) { const c = autoColors[Math.floor(rnd() * autoColors.length)]; fire(ax, ay, { color: c, color2: autoColors[(autoColors.indexOf(c) + 1) % autoColors.length] }); }
      else if (rnd() < 0.08) salvo(ax, ay); else fire(ax, ay);
    }
    const ts = clock / 1000;
    wind = 5 * Math.sin(ts * 0.31) + 2 * Math.sin(ts * 0.83 + 1);

    // Raketen: abbremsender Aufstieg, Schlingern, Funkenschweif
    for (let i = rn - 1; i >= 0; i--) {
      const u = (rt[i] += dt) / rT[i];
      if (u >= 1) {
        const t = rtype[i], ex = rtx[i], ey = rty[i], c1 = rc1[i], c2 = rc2[i], sc = rsc[i], fi = rface[i];
        rn--; if (i !== rn) for (let f = 0; f < RF.length; f++) RF[f][i] = RF[f][rn];
        explode(t, ex, ey, c1, c2, sc, fi);
        continue;
      }
      const e = 1 - (1 - u) * (1 - u);
      rx[i] = rx0[i] + (rtx[i] - rx0[i]) * u + Math.sin(rt[i] * 17 + rph[i]) * 1.6 * (1 - u);
      ry[i] = gh + 2 + (rty[i] - gh - 2) * e;
      for (racc[i] += dt * 140 * Math.min(1, dens + 0.25); racc[i] >= 1; racc[i]--) {
        const j = spawn(SPARK, rx[i], ry[i] + 1, (noise() - 0.5) * 10, 8 + noise() * 22, 0.3 + noise() * 0.35, PAL[noise() < 0.3 ? WEISS : AMBER]);
        if (j >= 0) drag[j] = 3;
      }
    }
    // Dauerquellen
    for (let k = 0; k < EMAX; k++) {
      const e = em[k]; if (!e.on) continue;
      if (clock >= e.until) { e.on = false; emN--; continue; }
      for (e.acc += dt * e.rate * dens; e.acc >= 1; e.acc--) {
        if (e.rain) {
          const i = spawn(SPARK, noise() * gw, noise() * gh * 0.8 - 4, wind * 0.5, 24 + noise() * 34, 2.2 + noise() * 1.2, PAL[noise() < 0.2 ? WEISS : GOLD]);
          if (i >= 0) { drag[i] = 0.45; grav[i] = 11; aux[i] = GLITTER; }
        } else {
          const i = spawn(SPARK, e.x + (noise() - 0.5) * 3, gh, (noise() - 0.5) * 30, -(100 + noise() * 55), 0.85 + noise() * 0.5, PAL[noise() < 0.25 ? WEISS : e.c]);
          if (i >= 0) { drag[i] = 0.6; grav[i] = 95; }
        }
      }
    }
    // Rauch: steigt kaum, zieht mit dem Wind, wird größer
    for (let i = sn - 1; i >= 0; i--) {
      if ((sa[i] += dt) >= sl[i]) { sn--; if (i !== sn) for (let f = 0; f < SF.length; f++) SF[f][i] = SF[f][sn]; continue; }
      sx[i] += wind * dt; sy[i] -= 1.5 * dt; ss[i] += 1.2 * dt;
    }
    // Partikel (rückwärts: Entfernen tauscht den letzten nach vorn)
    const q = 1 - Math.exp(-dt * 14);
    for (let i = n - 1; i >= 0; i--) {
      const a = (age[i] += dt), k = kind[i];
      if (k === SHAPE) {
        if (a < hold[i]) { // fliegt auf seinen Platz und rastet ein (sonst bliebe er ewig eine Zelle davor)
          x[i] += (tx[i] - x[i]) * q; y[i] += (ty[i] - y[i]) * q;
          if (Math.abs(tx[i] - x[i]) < 0.3) x[i] = tx[i];
          if (Math.abs(ty[i] - y[i]) < 0.3) y[i] = ty[i];
          continue;
        }
        // Standzeit um: Das Bild zerfällt, jeder Punkt fällt als Funke
        kind[i] = SPARK; age[i] = 0; life[i] *= 0.6 + noise() * 0.8; vx[i] = (noise() - 0.5) * 18; vy[i] = 4 + noise() * 22;
        grav[i] = 60; drag[i] = 0.9; aux[i] = 0; if (size[i] > 2) size[i] = 2;
        continue;
      }
      if (a >= life[i]) { if (k === SPLIT) split(i); else if (k === CRACK) crack(i); kill(i); continue; }
      if (k === FLASH) continue;
      const d = Math.max(0, 1 - drag[i] * dt);
      vx[i] = (vx[i] + wind * 0.3 * dt) * d; vy[i] = (vy[i] + grav[i] * dt) * d;
      x[i] += vx[i] * dt; y[i] += vy[i] * dt;
      if (y[i] > gh + 3) { kill(i); continue; }
      if (k === TRAILER && noise() < hold[i] * dt) { // Glut bleibt in der Luft stehen
        const j = spawn(SPARK, x[i], y[i], (noise() - 0.5) * 3, noise() * 3, 0.6 + noise() * 0.6, PAL[AMBER], 0.75);
        if (j >= 0) { drag[j] = 2; grav[j] = 7; }
      }
    }
  }

  // ---------- Zeichnen in den Lichtpuffer ----------
  function plot(px, py, w, h, cr, cg, cb, gain, solid) {
    let x0 = Math.floor(px), y0 = Math.floor(py), x1 = x0 + w, y1 = y0 + h;
    if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 > gw) x1 = gw; if (y1 > gh) y1 = gh;
    cr *= gain; cg *= gain; cb *= gain;
    const a = solid ? 255 * gain : Math.max(cr, cg, cb);
    for (let yy = y0; yy < y1; yy++) {
      let o = (yy * gw + x0) * 4;
      for (let xx = x0; xx < x1; xx++, o += 4) { L[o] += cr; L[o + 1] += cg; L[o + 2] += cb; L[o + 3] += a; }
    }
  }
  function render(dt) {
    // Nachleuchten: abblenden statt löschen. base = Anteil, den ein stehender Funke je Bild nachlegt, damit er genau seine Farbe hält.
    const f = Math.exp(-dt * FADE), base = 1 - f;
    for (let o = 0; o < L.length; o++) L[o] *= f;
    // Rauch: gerasterte Flecken (Schachbrett, Ecken ab), bleibt stehen
    for (let i = 0; i < sn; i++) {
      const u = sa[i] / sl[i], env = Math.min(1, sa[i] * 3) * (1 - u) * base, s = ss[i] | 0, cut = s >> 2;
      const x0 = Math.floor(sx[i] - s / 2), y0 = Math.floor(sy[i] - s / 2);
      const cr = sr[i] * env, cg = sg[i] * env, cb = sb[i] * env;
      for (let yy = 0; yy < s; yy++) {
        const Y = y0 + yy; if (Y < 0 || Y >= gh) continue;
        for (let xx = 0; xx < s; xx++) {
          const X = x0 + xx;
          if (X < 0 || X >= gw || ((X + Y) & 1) || ((xx < cut || xx >= s - cut) && (yy < cut || yy >= s - cut))) continue;
          const o = (Y * gw + X) * 4; L[o] += cr; L[o + 1] += cg; L[o + 2] += cb; L[o + 3] += cb;
        }
      }
    }
    for (let i = 0; i < rn; i++) plot(rx[i], ry[i], 2, 2, 255, 240, 200, 1, false);
    for (let i = 0; i < n; i++) {
      const k = kind[i], s = size[i];
      if (k === SHAPE) { // fliegt auf seinen Platz (hell), steht dann und funkelt
        const far = (Math.abs(tx[i] - x[i]) + Math.abs(ty[i] - y[i])) * 0.25, solid = aux[i] & SOLID;
        const tw = solid ? 1 : 0.72 + 0.45 * Math.abs(Math.sin(age[i] * 7 + vx[i]));
        plot(x[i], y[i], s, s, r[i] * tw, g[i] * tw, b[i] * tw, far > base ? Math.min(solid ? 0.35 : 1, far) : base, solid);
        if (!solid && far <= base && noise() < dt * 0.9) plot(x[i] - 1, y[i] - 1, s + 2, s + 2, 255, 250, 235, 0.9, false); // Blitzer
        continue;
      }
      const u = age[i] / life[i];
      if (k === FLASH) { // Blitz als Pixel-Stern: Kern und Kreuz
        const gn = 1 - u, t3 = Math.max(1, Math.round(s > 24 ? s / 8 : s / 3)); // große Blitze als schlanke Strahlen
        plot(x[i] - s / 2, y[i] - t3 / 2, s, t3, r[i], g[i], b[i], gn, false);
        plot(x[i] - t3 / 2, y[i] - s / 2, t3, s, r[i], g[i], b[i], gn, false);
        continue;
      }
      let cr = r[i], cg = g[i], cb = b[i], br = 1;
      if (k === TWO) { const w = clamp01((u - 0.22) / 0.08); cr += (r2[i] - cr) * w; cg += (g2[i] - cg) * w; cb += (b2[i] - cb) * w; }
      if (aux[i] & GLITTER) br = noise() < 0.3 ? 1.5 : 0.3;
      if (u > 0.6) { // Glut: verblasst, flackert, wird rötlich
        const w = (u - 0.6) / 0.4;
        br *= (1 - w) * (0.5 + 0.6 * noise()); cg *= 1 - 0.4 * w; cb *= 1 - 0.7 * w;
      }
      // Schnelle Funken ziehen einen Strich (bis vier Punkte je Bild); langsame legen nur so viel nach, wie abgeblendet wurde
      const mx = vx[i] * dt, my = vy[i] * dt, d = Math.sqrt(mx * mx + my * my) / s;
      if (d <= 1) plot(x[i], y[i], s, s, cr, cg, cb, br * (d > base ? d : base), false);
      else { const m = d > 4 ? 4 : Math.ceil(d); for (let j = 0; j < m; j++) plot(x[i] - mx * j / m, y[i] - my * j / m, s, s, cr, cg, cb, br, false); }
    }
    // Lichtpuffer -> Bildpunkte. Deckkraft = Helligkeit (Licht über der Karte), Gesichter decken voll. Überstrahltes läuft ins Weiße.
    let any = false;
    for (let o = 0; o < L.length; o += 4) {
      let R = L[o], G = L[o + 1], B = L[o + 2], A = L[o + 3];
      let m = R > G ? (R > B ? R : B) : (G > B ? G : B);
      if (m < 1 && A < 1) { if (m > 0 || A > 0) L[o] = L[o + 1] = L[o + 2] = L[o + 3] = 0; out[o] = out[o + 1] = out[o + 2] = out[o + 3] = 0; continue; }
      any = true;
      if (m > 255) { const sp = (m - 255) * 0.4; R += sp; G += sp; B += sp; m = 255; }
      if (A < m) A = m; if (A > 255) A = 255;
      const q = 255 / A;
      out[o] = R * q; out[o + 1] = G * q; out[o + 2] = B * q; out[o + 3] = A;
    }
    lit = any;
  }

  // ---------- Takt ----------
  let rafId = 0, last = 0, paused = false, autoOn = false, autoNext = 0, fin = null, fAcc = 0, fN = 0, autoColors = null;
  const idle = () => !autoOn && !fin && !n && !rn && !sn && !emN && !queue.length && !lit;
  function clear() { n = rn = sn = 0; queue.length = 0; for (const e of em) e.on = false; emN = 0; L?.fill(0); out?.fill(0); lit = false; ctx?.clearRect?.(0, 0, gw, gh); }
  // Schrittmodus: feste Zeit, ohne rAF. Lange Schritte werden in Teilschritte von höchstens 34 ms zerlegt.
  function step(ms) {
    if (cssW() !== cw || cssH() !== ch) resize();
    if (!(ms > 0)) return;
    const k = Math.ceil(ms / 34), t0 = clock;
    for (let j = 1; j <= k; j++) { clock = t0 + ms * j / k; sim(ms / k / 1000); }
    if (!n && !rn && !sn && !lit) return; // nichts am Himmel: nichts zu zeichnen
    render(ms / 1000);
    if (img) ctx.putImageData(img, 0, 0);
    if (!lit) ctx?.clearRect?.(0, 0, gw, gh);
  }
  function frame(t) {
    rafId = 0;
    const raw = t - last; last = t;
    // quality 'auto': unter Last die Bildrate messen, unter 40 die Dichte halbieren
    if (adaptive && raw > 0 && raw < 250 && n > cap * 0.25) {
      fAcc += raw;
      if (++fN >= 45) { if (fN * 1000 / fAcc < 40) halve(); fAcc = fN = 0; }
    }
    step(Math.max(0, Math.min(100, raw)));
    if (!idle()) rafId = requestAnimationFrame(frame);
  }
  function halve() {
    if (dens <= 0.25) return;
    dens /= 2; cap = Math.max(CAPS.low, cap / 2);
    while (n > cap) kill(n - 1);
  }
  const canRun = () => !paused && !globalThis.document?.hidden && typeof globalThis.requestAnimationFrame === 'function';
  function wake() { if (rafId || !canRun() || idle()) return; last = globalThis.performance?.now() ?? 0; rafId = requestAnimationFrame(frame); }
  function sleep() { if (rafId) { cancelAnimationFrame(rafId); rafId = 0; } }
  globalThis.document?.addEventListener?.('visibilitychange', () => (document.hidden ? sleep() : wake()));
  globalThis.addEventListener?.('resize', () => { if (cssW() !== cw || cssH() !== ch) resize(); });

  // Fünf Schuss kurz nacheinander, leicht gestreut
  function salvo(gx, gy) {
    for (let j = 0; j < 5; j++) {
      const o = { type: TYPES[[0, 1, 6, 4, 5][Math.floor(rnd() * 5)]] }, px = gx + (j - 2) * 11 + (rnd() - 0.5) * 8, py = gy + (rnd() - 0.5) * 22;
      at(j * 0.17, () => fire(px, py, o));
    }
  }

  // ---------- Mitternachts-Finale: 60 s, fest ----------
  // Funkenbild aus Ziffern mit Auftritt: Blitz über die ganze Höhe, Funkenkranz in der Farbe, Knall
  function text(str, fy, wide, c, holdS, fallS, bold, power) {
    const bm = textPoints(str, bold), cx = gw / 2, cy = gh * fy;
    const P = Math.max(2, Math.floor(Math.min(gw * wide / bm.w, gh * 0.3 / bm.h)));
    shape(bm, cx, cy, P, c, holdS, fallS);
    flash(cx, cy, bm.h * P * 0.6); flash(cx, cy, bm.h * P * 0.25);
    ball(SPARK, cx, cy, cnt(70), 120, c, 0.55);
    ball(SPARK, cx, cy, cnt(24), 60, PAL[WEISS], 0.35, 1, 2);
    bang(cx, cy, c, power);
  }
  const F = (fx, fy, o) => fire(fx * gw, fy * gh, o); // Rakete auf einen Punkt in Bildschirm-Anteilen
  function finale({ year = new Date(Date.now() + 6 * 3600e3).getFullYear() } = {}) {
    if (fin) return fin.promise;
    const wasAuto = autoOn;
    clear(); autoOn = false; clock = 0; lastCrackle = -1e9;
    rnd = mulberry(2027); noise = mulberry(1231);
    let done; const promise = new Promise(res => { done = res; });
    fin = { promise, done, wasAuto };
    // 0–10 s: Countdown 10 … 1, zum Schluss rot; ab 5 Fontänen an den Rändern
    for (let s = 0; s < 10; s++) at(s, () => {
      const left = 10 - s;
      text(left, 0.36, 0.8, PAL[left > 3 ? (left & 1 ? WEISS : GOLD) : left === 3 ? GOLD : left === 2 ? AMBER : ROT], 0.62, 0.9, false, left <= 3 ? 0.6 : 0.45);
      if (left <= 5) { emitter(false, gw * 0.1, 0.55, 150, GOLD); emitter(false, gw * 0.9, 0.55, 150, GOLD); }
    });
    // 10–14,5 s: die Jahreszahl steht über die ganze Breite, darunter Fontänen und kleine Ringe
    at(10, () => {
      text(year, 0.34, 0.97, PAL[GOLD], 4.2, 1.3, true, 1);
      for (const fx of [0.08, 0.3, 0.7, 0.92]) emitter(false, gw * fx, 4.2, 110, fx > 0.2 && fx < 0.8 ? WEISS : GOLD);
    });
    for (let k = 0; k < 6; k++) { const fx = k & 1 ? 0.84 : 0.16, fy = 0.62 + rnd() * 0.1, o = { type: k % 3 ? 'ring' : 'kugel', scale: 0.6, color: Math.floor(rnd() * 8) }; at(10.4 + k * 0.6, () => F(fx, fy, o)); }
    // 14,6–36 s: Dauerfeuer in drei Wellen, jede dichter; am Ende eine Salve über die ganze Breite
    let k = 0;
    const wave = (from, to, gap, sc) => { for (let t = from; t < to; t += gap, k++) { const fx = 0.1 + rnd() * 0.8, fy = 0.13 + rnd() * 0.36, o = { type: TYPES[WAVE[k % WAVE.length]], color: Math.floor(rnd() * 8), scale: sc }; at(t, () => F(fx, fy, o)); } };
    wave(14.6, 22, 0.55, 1); wave(22.2, 29, 0.33, 1); wave(29.2, 35.2, 0.17, 0.9);
    for (const t of [24, 27]) { const fx = 0.25 + rnd() * 0.5; at(t, () => salvo(gw * fx, gh * 0.3)); }
    for (let j = 0; j < 7; j++) { const o = { type: j & 1 ? 'palme' : 'kugel', color: j, scale: 1.15 }; at(35.5 + j * 0.04, () => F(0.08 + j * 0.14, 0.24 + (j & 1) * 0.1, o)); }
    // 37–50 s: die Gesichter, eins nach dem anderen (ohne Bilder: große Kugeln)
    const nf = Math.max(1, faceBm.length);
    for (let j = 0; j < 5; j++) at(37.2 + j * 2.55, () => {
      F(0.5, 0.36, { type: 'gesicht', face: j % nf, scale: 1.3, color: j * 2 % 8 });
      emitter(false, gw * 0.12, 2.1, 70, GOLD); emitter(false, gw * 0.88, 2.1, 70, GOLD);
    });
    // 50–60 s: Goldregen über alles, Weiden, das große ₿, Knistern zum Ausklang
    at(50, () => { emitter(true, 0, 6, 300, GOLD); for (let j = 0; j < 5; j++) F(0.1 + j * 0.2, 0.2 + (j & 1) * 0.08, { type: 'weide', scale: 1 }); });
    at(51.7, () => { for (let j = 0; j < 4; j++) F(0.2 + j * 0.2, 0.3, { type: 'weide', scale: 1 }); });
    at(52.6, () => F(0.5, 0.4, { type: 'bitcoin', scale: 2 }));
    at(56.6, () => { for (const fx of [0.2, 0.5, 0.8]) explode(5, gw * fx, gh * 0.3, AMBER, WEISS, 1.1, 0); });
    at(FINALE_S, () => endFinale(true));
    wake();
    return promise;
  }
  function endFinale(resume) { const f = fin; if (!f) return; fin = null; if (resume && f.wasAuto) { autoOn = true; autoNext = clock + 1500; } f.done(); }

  resize();
  return {
    TYPES,
    // Dauerbetrieb: zufällige Raketen in ruhigem Takt (bei „Bewegung reduzieren“ nur eigene Raketen und das Finale)
    // colors (Jahr 2027): Palettenindizes 0–8 (rot, gold, bernstein, türkis, grün, blau, lila, pink, weiß) für die zufälligen Raketen
    start({ auto = true, colors = null } = {}) { autoColors = Array.isArray(colors) && colors.length ? colors : null; autoOn = !!auto && !reduced() && !fin; autoNext = clock + 600; wake(); },
    // Läuft aus: nichts Neues mehr, was fliegt, brennt ab; danach ist das Canvas leer und kein rAF mehr aktiv.
    // Kann gerade nichts laufen (pausiert, versteckt, kein rAF), wird sofort geleert.
    stop() { autoOn = false; queue.length = 0; for (const e of em) e.on = false; emN = 0; endFinale(false); if (canRun()) wake(); else { sleep(); clear(); } },
    launch(px, py, o) { fire(px / cell, py / cell, o); wake(); },
    battery(px, py) { salvo(px / cell, py / cell); wake(); },
    finale,
    pause(p) { paused = !!p; if (paused) sleep(); else wake(); },
    step,
    count: () => n,
    // Zusatz für Tests, Vorführseite und Standbilder
    resize,
    quality: () => ({ level, cap, density: dens }),
    view: () => ({ w: gw, h: gh, cell, data: out, rockets: rn, smoke: sn, running: !!rafId, time: clock }),
  };
}
