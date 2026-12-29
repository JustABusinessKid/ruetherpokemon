// v26: Starkregen und Überschwemmung der Ibiza-Welt („Gabrielle“, Oktober 2025). Drei Teile:
// 1. Zeitplan (rein, für beide Spieler gleich): mindestens jeder vierte Tag ist ein Regentag mit 1–3 Schauern zwischen 9 und 20 Uhr.
// 2. Flut: art/ibiza/flood.png (tools/ibiza/flood.py) ist die Geländehöhe; alles unter dem Pegel steht unter Wasser.
// 3. Bild: Flutflächen (gestückelt, nur bei Pegeländerung neu gerechnet), Treibgut, Ringe und Spritzer, Regenschichten, Blitz, Regenbogen.
// Kein Zustand im Spielstand; die Vorschau kann ein Unwetter von Hand auslösen (forceToggle).
const TILE = 32, DAY = 86_400_000, MIN = 60_000, INK = '#1E2A22';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); };
const rnd = (a, b = 0, c = 0) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// ---------- 1. Zeitplan ----------
// In jedem Block aus vier Tagen regnet es an einem sicher, an den anderen mit 12 % (im Schnitt gut jeder dritte Tag).
export const rainDay = day => day - Math.floor(day / 4) * 4 === Math.floor(rnd(Math.floor(day / 4), 1) * 4) || rnd(day, 2) < 0.12;
// Schauer eines Tages: Beginn (ms ab Mitternacht), Aufzug, Guss, Abklingen, Ablaufen, höchster Pegel (0,36 = teilweise, 0,72 = fast alles)
export function showers(day) {
  if (!rainDay(day)) return [];
  const n = 1 + Math.floor(rnd(day, 3) * 3), slot = 11 * 60 / n, out = [];
  for (let i = 0; i < n; i++) out.push({
    at: Math.round((9 * 60 + slot * i + rnd(day, 10 + i) * (slot - 50)) * MIN), build: 3 * MIN, pour: Math.round((7 + rnd(day, 20 + i) * 6) * MIN),
    ease: 2.5 * MIN, drain: Math.round((12 + rnd(day, 30 + i) * 10) * MIN), peak: 0.36 + rnd(day, 40 + i) * 0.36,
  });
  return out;
}
// Wetter t ms nach Schauerbeginn: rain 0..1, level = Pegel, dark = Wolken, sun = Regenbogen, storm = Gewitter; null = vorbei
export function showerAt(s, t) {
  const b = s.build, p = b + s.pour, e = p + s.ease, d = e + s.drain;
  if (!(t >= 0 && t < d)) return null;
  if (t < b) return { phase: 'build', rain: 0.18 * ss(b * 0.7, b, t), level: 0, dark: 0.85 * ss(0, b, t), sun: 0, storm: 0 };
  if (t < p) return { phase: 'pour', rain: 0.18 + 0.82 * ss(b, b + s.pour * 0.12, t), level: s.peak * ss(b + s.pour * 0.06, p, t), dark: 0.85 + 0.15 * ss(b, b + s.pour * 0.2, t), sun: 0, storm: 1 };
  if (t < e) return { phase: 'ease', rain: 1 - 0.9 * ss(p, e, t), level: s.peak, dark: 1 - 0.25 * ss(p, e, t), sun: 0, storm: 1 - ss(p, e, t) };
  const k = (t - e) / s.drain;
  return { phase: 'drain', rain: 0.1 * (1 - ss(0, 0.08, k)), level: s.peak * Math.pow(1 - ss(0, 1, k), 1.3), dark: 0.75 * (1 - ss(0, 0.4, k)), sun: ss(0.04, 0.2, k) * (1 - ss(0.55, 0.85, k)), storm: 0 };
}
const CLEAR = Object.freeze({ phase: 'clear', rain: 0, level: 0, dark: 0, sun: 0, storm: 0 });
const DEMO = { build: 9000, pour: 70_000, ease: 14_000, drain: 55_000, peak: 0.72 }; // von Hand ausgelöst: im Zeitraffer
let force = null; // { s, t0, hold }
// Vorschau-Knopf: Unwetter jetzt (hält am Höhepunkt, bis man es beendet) → abziehen lassen → wieder nach Plan
export function forceToggle(ms) {
  if (!force) { force = { s: DEMO, t0: ms, hold: true }; return 'storm'; }
  if (force.hold) {
    const w = wetterPlan(ms);
    force = w.phase === 'build' ? null : { s: { ...DEMO, build: 0, pour: 0, peak: w.level }, t0: ms, hold: false };
    return force ? 'drain' : 'auto';
  }
  force = null; return 'auto';
}
export const forceState = () => (force ? (force.hold ? 'storm' : 'drain') : 'auto');
// >>> ibiza:welt  Test der Ibiza-Welt (js/ibiza/uhr.js setWetter): festes Wetter auch im Bild, null = wieder nach Plan
const FIX = { schoen: CLEAR, nachflut: CLEAR, regen: { phase: 'pour', rain: 0.9, level: 0.1, dark: 0.9, sun: 0, storm: 0.5 }, flut: { phase: 'pour', rain: 1, level: 0.6, dark: 1, sun: 0, storm: 1 }, aufzug: { phase: 'build', rain: 0.1, level: 0, dark: 0.7, sun: 0, storm: 0 } };
let fix = null;
export function forceFix(name) { fix = FIX[name] || null; }
// <<<
// Das Gewitter der Ibiza-Welt (js/ibiza/bild/gewitter.js) gibt dem Bild sein eigenes Wetter: Regenwand (wand = Weltzeile in Punkten, bis zu der sie gekommen ist), Wolkenbruch (guss),
// eigene Blitze (ohneBlitz). Es wird in jedem Bild neu gesetzt und verfällt von selbst, wenn die Welt nicht mehr da ist. uhr.js fragt wetterPlan, sonst läse sie ihr eigenes Bild
let himmel = null; // { w, ms }
export function setHimmel(w, ms) { himmel = w ? { w, ms } : null; }
export const himmelJetzt = ms => (himmel && Math.abs(ms - himmel.ms) < 1500 ? himmel.w : null);
export function weatherAt(ms) { return himmelJetzt(ms) || wetterPlan(ms); }
// Der Schauer nach Plan zur echten Zeit ms: { s, t (ms seit Beginn), i, tag } | null
export function schauerBei(ms) {
  const off = ms - new Date(ms).getTimezoneOffset() * MIN, tag = Math.floor(off / DAY), l = showers(tag);
  for (let i = 0; i < l.length; i++) { const t = off - tag * DAY - l[i].at; if (showerAt(l[i], t)) return { s: l[i], t, i, tag }; }
  return null;
}
export function wetterPlan(ms) {
  if (fix) return fix; // ibiza:welt
  if (force) {
    const s = force.s, w = showerAt(s, force.hold ? Math.min(ms - force.t0, s.build + s.pour - 1) : ms - force.t0);
    if (w) return w;
    force = null;
  }
  const S = schauerBei(ms);
  return S ? showerAt(S.s, S.t) : CLEAR;
}

// ---------- 2. Flutkarte ----------
let F = null, TH = null; // F: { url, w, h, d: Uint8Array, k: Weltpixel je Kartenpixel }; TH: Höhe je Feldmitte
const chunks = new Map();
let will = null; // ibiza:missionen: zuletzt verlangte Flutkarte. Lädt die Außenkarte noch, während schon eine Innenkarte gilt, darf sie sie nicht überschreiben
export function setField(f) { F = f; will = f?.url || null; TH = null; chunks.clear(); }
export async function loadField(url, worldW) {
  will = url;
  if (F?.url === url) return;
  let im;
  for (let i = 0; ; i++) { // Netz weg: später wieder, solange diese Karte noch gemeint ist
    im = new Image(); im.src = url;
    try { await im.decode(); break; } catch { await new Promise(r => setTimeout(r, Math.min(8000, 500 * 2 ** i))); if (will !== url) return; }
  }
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const px = x.getImageData(0, 0, c.width, c.height).data, d = new Uint8Array(c.width * c.height);
  for (let i = 0; i < d.length; i++) d[i] = px[i * 4];
  if (will !== url) { c.width = c.height = 0; return; }
  setField({ url, w: c.width, h: c.height, d, k: worldW / c.width });
  c.width = c.height = 0;
}
// Höhe 0..1 am Weltpixel, 2 = fest (Gebäude, Meer, Pool). Weich zwischen den Kartenpixeln; feste Nachbarn zählen nicht mit,
// damit das Wasser bis an die Wand reicht.
export function heightAt(wx, wy) {
  if (!F) return 2;
  const { w, h, d } = F, fx = wx / F.k - 0.5, fy = wy / F.k - 0.5, xf = Math.floor(fx), yf = Math.floor(fy), ax = fx - xf, ay = fy - yf;
  const x0 = clamp(xf, 0, w - 1), x1 = clamp(xf + 1, 0, w - 1), y0 = clamp(yf, 0, h - 1) * w, y1 = clamp(yf + 1, 0, h - 1) * w;
  const a = d[y0 + x0], b = d[y0 + x1], c = d[y1 + x0], e = d[y1 + x1];
  if ((ay < 0.5 ? (ax < 0.5 ? a : b) : (ax < 0.5 ? c : e)) === 255) return 2;
  let s = 0, n = 0, k;
  if (a !== 255) { k = (1 - ax) * (1 - ay); s += a * k; n += k; }
  if (b !== 255) { k = ax * (1 - ay); s += b * k; n += k; }
  if (c !== 255) { k = (1 - ax) * ay; s += c * k; n += k; }
  if (e !== 255) { k = ax * ay; s += e * k; n += k; }
  return s / n / 255;
}
// Wassertiefe in Pegel-Einheiten (≤ 0 = trocken, ab etwa 0,25 tief)
export const depthAt = (wx, wy, level) => level - heightAt(wx, wy);
function tileHeights(tw, th) {
  if (TH?.w === tw) return TH.d;
  const d = new Float32Array(tw * th);
  for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) d[y * tw + x] = heightAt((x + 0.5) * TILE, (y + 0.5) * TILE);
  TH = { w: tw, d };
  return d;
}

// ---------- 3a. Flutflächen ----------
// Je Stück 256 × 256 Zellen; eine Zelle ist bei naher Ansicht ein Bildpixel, weiter weg entsprechend gröber (immer etwa 2 Gerätepixel).
const CH = 256, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const rgba = (r, g, b, a) => ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
// Farbbänder nach Tiefe: Schaumsaum, Pfütze (der Boden scheint noch durch), dann Lehmwasser: undurchsichtig wie echtes Flutwasser.
// Was hoch ist (Autos, Laternen, Hecken), zeichnet die Ansicht danach aus der Ebene obj darüber; Liegen und Handtücher gehen unter.
const BANDS = [[0.012, rgba(252, 244, 220, 240)], [0.06, rgba(234, 204, 148, 150)], [0.14, rgba(226, 192, 134, 226)], [0.3, rgba(204, 166, 106, 255)], [0.48, rgba(180, 143, 92, 255)], [9, rgba(152, 122, 84, 255)]];
// Schlieren: weiches Rauschen (an der Welt verankert) verschiebt die Bandgrenzen, damit die Flächen nicht nur dem Gelände folgen
const NZ = Float32Array.from({ length: 4096 }, (_, i) => rnd(i, 5, 33) - 0.5);
function nz(x, y) {
  const xf = Math.floor(x), yf = Math.floor(y), ax = x - xf, ay = y - yf, sx = ax * ax * (3 - 2 * ax), sy = ay * ay * (3 - 2 * ay);
  const x0 = xf & 63, x1 = (xf + 1) & 63, y0 = (yf & 63) << 6, y1 = ((yf + 1) & 63) << 6;
  return (NZ[y0 + x0] * (1 - sx) + NZ[y0 + x1] * sx) * (1 - sy) + (NZ[y1 + x0] * (1 - sx) + NZ[y1 + x1] * sx) * sy;
}
const DAMP = 0.035;
let scratch = null;
// v30: Höhe und Schlieren je Zelle einmal je Stück vorrechnen (ändern sich mit dem Pegel nicht). Danach ist das Neuzeichnen bei
// steigendem Pegel nur noch ein Vergleich je Zelle statt Interpolation und Rauschen: Das hat auf dem Handy geruckelt.
// H: Höhe 0..254 (255 = fest), N: Schlieren in Tausendstel Pegel.
function prepChunk(ch) {
  const c = ch.c, { w, h, d, k } = F, H = ch.H = new Uint8Array(CH * CH), N = ch.N = new Int8Array(CH * CH);
  for (let j = 0; j < CH; j++) {
    const wy = (ch.cy * CH + j + 0.5) * c, fy = wy / k - 0.5, yf = Math.floor(fy), ay = fy - yf, y0 = clamp(yf, 0, h - 1) * w, y1 = clamp(yf + 1, 0, h - 1) * w;
    for (let i = 0; i < CH; i++) {
      const wx = (ch.cx * CH + i + 0.5) * c, fx = wx / k - 0.5, xf = Math.floor(fx), ax = fx - xf, x0 = clamp(xf, 0, w - 1), x1 = clamp(xf + 1, 0, w - 1);
      const a = d[y0 + x0], b = d[y0 + x1], e = d[y1 + x0], f = d[y1 + x1];
      let v = 255;
      if ((ay < 0.5 ? (ax < 0.5 ? a : b) : (ax < 0.5 ? e : f)) !== 255) {
        let s = 0, n = 0, q;
        if (a !== 255) { q = (1 - ax) * (1 - ay); s += a * q; n += q; }
        if (b !== 255) { q = ax * (1 - ay); s += b * q; n += q; }
        if (e !== 255) { q = (1 - ax) * ay; s += e * q; n += q; }
        if (f !== 255) { q = ax * ay; s += f * q; n += q; }
        v = Math.min(254, Math.round(s / n));
        N[j * CH + i] = Math.round(1000 * (0.16 * nz(wx / 58, wy / 42) + 0.06 * nz(wx / 17, wy / 13)));
      }
      H[j * CH + i] = v;
    }
  }
}
function renderChunk(ch, level) {
  if (!ch.H) prepChunk(ch);
  const H = ch.H, N = ch.N, px = new Uint32Array((scratch ||= new ImageData(CH, CH)).data.buffer), L = level * 255, gx0 = ch.cx * CH, gy0 = ch.cy * CH;
  let any = false;
  for (let j = 0, o = 0; j < CH; j++) {
    const gj = ((gy0 + j) & 3) << 2;
    for (let i = 0; i < CH; i++, o++) {
      const hv = H[o];
      let v = 0;
      if (hv !== 255) {
        let dep = (L - hv) / 255;
        if (dep > 0) {
          if (dep > 0.012) dep = Math.max(0.0121, dep + Math.min(1, dep * 8) * N[o] / 1000 + BAYER[gj | ((gx0 + i) & 3)] * 0.05); // Schlieren, Bänder ineinander rastern
          let m = 0; while (dep >= BANDS[m][0]) m++;
          if (m > 2 && (Math.imul(gx0 + i, 73856093) ^ Math.imul(gy0 + j, 19349663)) % 61 === 0) m--; // einzelne helle Flecken
          v = BANDS[m][1];
        } else if (dep > -DAMP) v = rgba(34, 44, 58, Math.round(78 * (1 + dep / DAMP))); // feuchter Rand
      }
      px[o] = v; any ||= v !== 0;
    }
  }
  ch.level = level; ch.any = any;
  if (any) ch.g.putImageData(scratch, 0, 0);
}
function chunkAt(c, cx, cy) {
  const key = `${c}:${cx}:${cy}`;
  let ch = chunks.get(key);
  if (!ch) {
    if (chunks.size >= 30) { let old = null; for (const x of chunks.values()) if (!old || x.used < old.used) old = x; chunks.delete(old.key); old.cv.width = old.cv.height = 0; }
    const cv = document.createElement('canvas'); cv.width = cv.height = CH;
    ch = { key, c, cx, cy, cv, g: cv.getContext('2d'), level: -1, any: false, used: 0, H: null, N: null };
    chunks.set(key, ch);
  }
  return ch;
}
let q = 2; // Bildqualität 2..0: fällt, wenn das Gerät Regen und Flut nicht flüssig schafft (skyDraw misst)
const TOYS = 320; // Treibgut über die ganze Welt verteilt; sichtbar nur, wo gerade Wasser steht
function toy(g, kind, x, y, seed) {
  const R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); };
  if (kind < 2) { // Liege
    R(INK, -9, -5, 18, 10); R('#F4F1E8', -8, -4, 16, 8); R(kind ? '#3FC1B0' : '#F2994A', -7, -3, 11, 6); R('#FFFFFF', -7, -1, 11, 1); R('#D9D4C6', 5, -3, 2, 6);
  } else if (kind === 2) { // Flamingo-Schwimmring
    R(INK, -7, -6, 14, 12); R('#F28FB0', -6, -5, 12, 10); R('#F7B7CD', -5, -5, 6, 2); R('#3E6E86', -2, -2, 4, 4); R(INK, 4, -10, 5, 6); R('#F28FB0', 5, -9, 3, 5); R('#F2C94C', 8, -8, 2, 2);
  } else if (kind === 3) { // Wasserball
    R(INK, -4, -4, 8, 8); R('#FFFFFF', -3, -3, 6, 6); R('#E0634C', -3, -3, 2, 6); R('#3F8EF5', 1, -3, 2, 6); R('#F2C94C', -1, -1, 2, 2);
  } else if (kind === 4) { // Dosenbier
    R(INK, -3, -2, 7, 5); R('#F2C94C', -2, -1, 5, 3); R('#C9CDD2', 2, -1, 1, 3); R('#B03B2B', -1, -1, 2, 3);
  } else if (kind === 5) { // Koffer
    R(INK, -7, -5, 14, 10); R(['#8A5D36', '#345CA0', '#B22C28'][seed % 3], -6, -4, 12, 8); R('#1E2A22', -6, -1, 12, 1); R(INK, -2, -7, 4, 2); R('#F2C94C', 3, -3, 2, 2);
  } else if (kind === 6) { // Palmwedel
    for (let i = 0; i < 6; i++) { R('#2F7A3C', -9 + i * 3, -3 + (i % 2), 4, 2); R('#3CA050', -8 + i * 3, 0 - (i % 2), 3, 2); } R('#5A3A1E', -9, -1, 18, 1);
  } else { // Badelatsche
    R(INK, -4, -3, 9, 6); R(seed % 2 ? '#3FC1B0' : '#E0634C', -3, -2, 7, 4); R('#FFFFFF', -1, -2, 1, 4); R('#FFFFFF', 1, -1, 2, 2);
  }
}
// Flutflächen, Strömungsstriche und Treibgut (Weltpixel, unter den Figuren). v = sichtbarer Ausschnitt in Feldern, s = Gerätepixel je Weltpixel.
export function floodDraw(g, v, s, t, level, tw, th) {
  if (!F) return;
  if (!(level > 0)) { if (chunks.size) { for (const c of chunks.values()) c.cv.width = c.cv.height = 0; chunks.clear(); } return; }
  const c = s >= 2 ? 1 : Math.min(16, Math.max(2, Math.round(2 / s))), size = CH * c, W = tw * TILE, H = th * TILE;
  const cx0 = Math.max(0, Math.floor(v.x0 * TILE / size)), cy0 = Math.max(0, Math.floor(v.y0 * TILE / size));
  const cx1 = Math.min(Math.ceil(W / size) - 1, Math.floor(v.x1 * TILE / size)), cy1 = Math.min(Math.ceil(H / size) - 1, Math.floor(v.y1 * TILE / size));
  let stale = null, miss = 0;
  for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
    const ch = chunkAt(c, cx, cy);
    ch.used = t;
    if (ch.level < 0) { if (miss++ < 1) renderChunk(ch, level); } // neu im Bild: höchstens eins je Bild
    else if (Math.abs(ch.level - level) > 0.004 && (!stale || Math.abs(ch.level - level) > Math.abs(stale.level - level))) stale = ch;
    if (ch.any && ch.level >= 0) g.drawImage(ch.cv, cx * size, cy * size, size, size);
  }
  if (stale && !miss && ++tick % (q > 1 ? 1 : 2) === 0) renderChunk(stale, level); // sonst das am weitesten zurückliegende Stück nachziehen (schwaches Gerät: jedes zweite Bild)
  // Strömung: helle Striche treiben zum Meer (nach unten)
  if (s >= 0.5 && q > 0) { // v30: auf schwachen Geräten ohne Strömungsstriche
    const hs = tileHeights(tw, th), x0 = Math.max(0, Math.floor(v.x0)), y0 = Math.max(0, Math.floor(v.y0)), x1 = Math.min(tw - 1, Math.ceil(v.x1)), y1 = Math.min(th - 1, Math.ceil(v.y1));
    g.fillStyle = '#FFF4DC';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const dep = level - hs[y * tw + x];
      if (dep < 0.03) continue;
      for (let k = 0; k < 2; k++) {
        const h = rnd(x, y, 7 + k), ph = (t / (1500 + h * 900) + h * 5) % 1, al = Math.sin(ph * Math.PI) * Math.min(1, dep * 8) * 0.8;
        if (al < 0.08 || (k && (h < 0.45 || q < 2))) continue;
        g.globalAlpha = al;
        const px = x * TILE + Math.floor(h * 20), py = y * TILE + Math.floor(ph * 38) - 4, w = Math.round(Math.sin(t / 420 + h * 9));
        g.fillRect(px, py, 4, 1); g.fillRect(px + 4, py + 1, 5, 1); g.fillRect(px + 9, py, 3, 1); g.fillRect(px + 3 + w, py + 4, 4, 1);
      }
    }
    g.globalAlpha = 1;
  }
  // Treibgut: Liegen, Schwimmtiere, Dosenbier, Koffer
  const vx0 = v.x0 * TILE - 20, vy0 = v.y0 * TILE - 20, vx1 = v.x1 * TILE + 20, vy1 = v.y1 * TILE + 20, SPAN = 520;
  for (let i = 0, n = Math.min(q > 0 ? TOYS : 140, Math.ceil(W * H / 90_000)); i < n; i++) { // ibiza:missionen: kleine Innenkarten bekommen entsprechend weniger Treibgut
    const hx = rnd(i, 1, 90) * W;
    if (hx < vx0 - 80 || hx > vx1 + 80) continue;
    const ph = ((t * (9 + rnd(i, 3, 90) * 14) / 1000 + rnd(i, 4, 90) * SPAN) % SPAN) / SPAN, y = rnd(i, 2, 90) * H + (ph - 0.5) * SPAN;
    if (y < vy0 || y > vy1) continue;
    const x = hx + Math.sin(t / 2600 + i) * 10 + (ph - 0.5) * SPAN * (rnd(i, 5, 90) - 0.5) * 0.5, dep = depthAt(x, y, level);
    if (dep < 0.06) continue;
    const al = clamp((dep - 0.06) / 0.05) * Math.min(1, Math.sin(ph * Math.PI) * 6), X = Math.round(x), Y = Math.round(y + Math.sin(t / 500 + i));
    g.globalAlpha = al * 0.4; g.fillStyle = '#FFF4DC'; g.fillRect(X - 6, Y - 9, 12, 1); g.fillRect(X - 3, Y - 12, 6, 1); // Kielwasser
    g.globalAlpha = al; toy(g, Math.floor(rnd(i, 6, 90) * 8), X, Y, i);
  }
  g.globalAlpha = 1;
}
// Figur im Wasser: Wasserband über den Füßen und zwei Ringe (x, y = Mitte der Spielfigur, k = Größe)
export function wadeDraw(g, x, y, dep, t, k = 1) {
  if (!(dep > 0.02)) return;
  const d = clamp(dep / 0.25), hgt = Math.round((4 + 9 * d) * k), w = Math.round(30 * k), X = Math.round(x - w / 2), Y = Math.round(y + 15 * k - hgt);
  g.fillStyle = 'rgba(188,152,98,.88)'; g.fillRect(X, Y, w, hgt + 2);
  g.fillStyle = 'rgba(255,244,220,.8)'; g.fillRect(X, Y + Math.round(Math.sin(t / 260)), w, 1);
  for (let i = 0; i < 2; i++) {
    const ph = (t / 1100 + i * 0.5) % 1, rx = Math.round((16 + ph * 16) * k), ry = Math.round((5 + ph * 5) * k), cy = Math.round(y + 14 * k);
    g.globalAlpha = (1 - ph) * 0.65;
    g.fillRect(Math.round(x) - rx + 2, cy - ry, 2 * rx - 4, 1); g.fillRect(Math.round(x) - rx + 2, cy + ry, 2 * rx - 4, 1);
    g.fillRect(Math.round(x) - rx, cy - ry + 2, 1, 2 * ry - 3); g.fillRect(Math.round(x) + rx - 1, cy - ry + 2, 1, 2 * ry - 3);
  }
  g.globalAlpha = 1;
}

// ---------- 3b. Regen trifft auf: Ringe auf Wasser, Spritzer auf Boden und Dächern (Weltpixel, über allem) ----------
const drops = [];
let tick = 0;
export function rainDraw(g, v, s, t, wx, isWater, q = 2) {
  if (!(wx.rain > 0.02)) return;
  const A = (v.x1 - v.x0) * (v.y1 - v.y0), n = Math.round(wx.rain * clamp(A * 0.1, 90, 260) * (q ? 1 : 0.5)), u = Math.max(1, Math.round(1 / s));
  g.fillStyle = '#E6F0FF';
  const wand = wx.wand ?? -1e9; // Gewitter der Ibiza-Welt: davor fallen nur einzelne Tropfen
  for (let i = 0; i < n; i++) {
    const life = 420 + 380 * rnd(i, 1, 60), cyc = Math.floor((t + rnd(i, 2, 60) * life) / life), ph = ((t + rnd(i, 2, 60) * life) % life) / life;
    let d = drops[i];
    if (!d || d.cyc !== cyc) { // neuer Tropfen: Ort im aktuellen Ausschnitt würfeln und für seine Dauer behalten
      const x = (v.x0 + rnd(i, cyc, 61) * (v.x1 - v.x0)) * TILE, y = (v.y0 + rnd(i, cyc, 62) * (v.y1 - v.y0)) * TILE;
      d = drops[i] = { cyc, x: Math.round(x), y: Math.round(y), wet: isWater(Math.floor(x / TILE), Math.floor(y / TILE)) || depthAt(x, y, wx.level) > 0.01 };
    }
    if (d.y < wand && i > 14) continue;
    g.globalAlpha = Math.min(1, (1 - ph) * 1.15);
    if (d.wet) {
      const rx = Math.round((1.5 + ph * 6) * u), ry = Math.max(u, Math.round(rx * 0.55));
      g.fillRect(d.x - rx + u, d.y - ry, 2 * rx - 2 * u, u); g.fillRect(d.x - rx + u, d.y + ry, 2 * rx - 2 * u, u);
      g.fillRect(d.x - rx, d.y - ry + u, u, 2 * ry - u); g.fillRect(d.x + rx - u, d.y - ry + u, u, 2 * ry - u);
    } else if (ph < 0.7) {
      const up = Math.round(Math.sin(ph / 0.7 * Math.PI) * 3) * u, out = Math.round(1 + ph * 4) * u;
      g.fillRect(d.x, d.y - up - u, u, u); g.fillRect(d.x - out, d.y - up, u, u); g.fillRect(d.x + out, d.y - up, u, u);
    }
  }
  g.globalAlpha = 1;
}

// ---------- 3c. Himmel (Bildschirm): Wolkenschatten, Dämmerung, drei Regenschichten, Blitz, Regenbogen ----------
export const SLANT = 0.22;
let rainTex = null, gussTex = null, cloudTex = null, lastFlash = -1, ema = 16, qAt = 0;
export function buildRain(g, dpr, viel = 1) { // viel: Wolkenbruch = dichtere Strähnen im selben Bild, kostet je Bild nichts zusätzlich
  const k = Math.max(1, dpr / 2);
  const mk = (n, len, wid, alpha, vy, seed) => {
    const cv = document.createElement('canvas'), w = cv.width = 256, h = cv.height = 512, x = cv.getContext('2d');
    x.fillStyle = '#DCE9FF';
    for (let i = 0; i < n; i++) {
      const px = rnd(i, seed, 1) * w, py = rnd(i, seed, 2) * h, L = len * k * (0.7 + rnd(i, seed, 3) * 0.6);
      for (let j = 0; j < L; j += wid) { x.globalAlpha = alpha * (0.55 + rnd(i, seed, 4) * 0.45) * (0.35 + 0.65 * j / L); x.fillRect((((Math.round(px - j * SLANT)) % w) + w) % w, Math.round(py + j) % h, wid, wid); }
    }
    return { cv, w, h, vy: vy * k, pat: g.createPattern(cv, 'repeat') };
  };
  return { dpr, layers: [mk(280 * viel, 14, Math.max(1, Math.round(k * 0.6)), 0.36, 0.9, 71), mk(170 * viel, 25, Math.max(1, Math.round(k)), 0.5, 1.35, 72), mk(60 * viel, 46, Math.max(2, Math.round(k * 1.5)), 0.64, 1.95, 73)] };
}
export function buildCloud(g) {
  const cv = document.createElement('canvas'), w = cv.width = cv.height = 256, x = cv.getContext('2d');
  for (let i = 0; i < 30; i++) {
    const cx = rnd(i, 1, 81) * w, cy = rnd(i, 2, 81) * w, r = 26 + rnd(i, 3, 81) * 44;
    for (const ox of [-w, 0, w]) for (const oy of [-w, 0, w]) {
      const gr = x.createRadialGradient(cx + ox, cy + oy, 0, cx + ox, cy + oy, r);
      gr.addColorStop(0, 'rgba(8,16,34,.5)'); gr.addColorStop(1, 'rgba(8,16,34,0)');
      x.fillStyle = gr; x.fillRect(cx + ox - r, cy + oy - r, 2 * r, 2 * r);
    }
  }
  return { cv, pat: g.createPattern(cv, 'repeat') };
}
// Blitz zur Zeit t: Sekundenraster, je Sekunde mit 12 % ein Blitz; e = Helligkeit (Doppelschlag), dt = ms seit Beginn
export function flashAt(t, storm) {
  for (let n = Math.floor(t / 1000), i = 0; i < 2; i++, n--) {
    if (rnd(n, 77) >= 0.12 * storm) continue;
    const dt = t - (n * 1000 + rnd(n, 78) * 600);
    if (dt >= 0 && dt < 520) return { n, dt, e: dt < 70 ? 1 : dt < 130 ? 0.25 : dt < 220 ? 0.8 : 0.6 * (1 - (dt - 220) / 300) };
  }
  return null;
}
function bolt(g, n, W, H, k) {
  const seg = (x, y, yEnd, id, thick) => {
    for (let i = 0; y < yEnd && i < 40; i++) {
      const nx = x + (rnd(n, id, i) - 0.5) * 64 * k, ny = y + (20 + rnd(n, id + 1, i) * 26) * k, st = Math.max(1, Math.ceil(Math.hypot(nx - x, ny - y) / (2 * k)));
      for (let j = 0; j <= st; j++) {
        const px = Math.round(x + (nx - x) * j / st), py = Math.round(y + (ny - y) * j / st);
        g.fillStyle = 'rgba(150,185,255,.22)'; g.fillRect(px - 4 * k, py - 4 * k, 8 * k + thick, 8 * k + thick);
        g.fillStyle = '#FFFFFF'; g.fillRect(px, py, thick, thick);
      }
      if (thick > k && rnd(n, id + 2, i) < 0.3) seg(nx, ny, ny + (40 + rnd(n, id + 3, i) * 90) * k, id + 10 + i * 4, Math.max(1, Math.round(k)));
      x = nx; y = ny;
    }
  };
  seg(W * (0.15 + 0.7 * rnd(n, 80)), -6, H * (0.38 + 0.3 * rnd(n, 81)), 100, Math.max(2, Math.round(2 * k)));
}
// o: { vw, vh, dpr, cam, zoom, t, dt, wx, indoor }. Gibt { thunder: Stärke } zurück, wenn gerade ein neuer Blitz einschlägt, und q
// (Bildqualität 2..0: fällt, wenn das Gerät den Regen nicht mit 30 Bildern schafft).
export function skyDraw(g, o) {
  const { wx, t, dpr } = o, W = Math.round(o.vw * dpr), H = Math.round(o.vh * dpr), out = { thunder: 0, q };
  if (!(wx.dark > 0.005 || wx.rain > 0.005 || wx.sun > 0.005)) { q = 2; ema = 16; return out; }
  ema += (Math.min(100, o.dt || 16) - ema) * 0.1;
  if (ema > 25 && q > 0 && t - qAt > 1200) { q--; qAt = t; ema = 19; } // v30: schon unter 40 Bildern je Sekunde eine Stufe herunter
  const dk = wx.dark * (o.indoor ? 0.45 : 1), s = dpr * o.zoom;
  g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
  if (!o.indoor && q > 1 && dk > 0.02 && !wx.ohneRegen) { // Wolkenschatten ziehen über das Gelände (an der Welt verankert)
    cloudTex ||= buildCloud(g);
    const sc = 9 * s, ox = W / 2 - o.cam.x * s + t * 0.04 * s, oy = H / 2 - o.cam.y * s + t * 0.015 * s;
    g.globalAlpha = 0.4 * dk; g.imageSmoothingEnabled = true; g.fillStyle = cloudTex.pat;
    g.setTransform(sc, 0, 0, sc, ox, oy); g.fillRect(-ox / sc, -oy / sc, W / sc, H / sc); g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  }
  if (dk > 0.005) { // Gewitterlicht: abdunkeln und ins Blaugraue ziehen
    g.fillStyle = `rgba(22,34,62,${(0.3 * dk).toFixed(3)})`; g.fillRect(0, 0, W, H); // v30: einfache Abdunklung statt multiply (auf dem Handy teuer)
    if (q > 1 && !o.indoor && !wx.ohneRegen) {
      const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56);
      gr.addColorStop(0, 'rgba(6,12,28,0)'); gr.addColorStop(1, `rgba(6,12,28,${(0.24 * dk).toFixed(3)})`);
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
  }
  if (!o.indoor && wx.rain > 0.01 && !wx.ohneRegen) { // ohneRegen: Eine zweite Welt legt Strähnen und Wolkenschatten selbst über das Bild (js/park/bild/wetter.js)
    if (rainTex?.dpr !== dpr) rainTex = buildRain(g, dpr);
    const gust = 0.82 + 0.18 * Math.sin(t / 1700) * Math.sin(t / 610 + 1), yw = wx.wand == null ? 0 : clamp((wx.wand - o.cam.y) * s + H / 2, 0, H); // yw: Bildzeile, über der es noch trocken ist
    if (yw > 0) { g.save(); g.beginPath(); g.rect(0, yw, W, H - yw); g.clip(); }
    if (wx.guss > 0.5 && gussTex?.dpr !== dpr) gussTex = buildRain(g, dpr, 2.6);
    (wx.guss > 0.5 ? gussTex : rainTex).layers.forEach((L, i) => {
      if (i < 2 - q) return; // schwaches Gerät: erst die ferne, dann die mittlere Schicht weglassen
      const oy = (t * L.vy) % L.h - L.h, ox = (((-t * L.vy * SLANT) % L.w) + L.w) % L.w - L.w;
      g.globalAlpha = clamp(wx.rain * gust * (i === 2 ? wx.rain : 1));
      g.fillStyle = L.pat; g.translate(ox, oy); g.fillRect(0, 0, W + L.w, H + L.h); g.translate(-ox, -oy);
    });
    g.globalAlpha = 0.05 * wx.rain; g.fillStyle = '#C3D2E2'; g.fillRect(0, 0, W, H); // Regenschleier
    g.globalAlpha = 1; if (yw > 0) g.restore();
  }
  const fl = wx.storm > 0.3 && !wx.ohneBlitz ? flashAt(t, wx.storm) : null;
  if (fl) {
    g.fillStyle = `rgba(226,236,255,${(0.46 * fl.e * (o.indoor ? 0.6 : 1)).toFixed(3)})`; g.fillRect(0, 0, W, H);
    if (!o.indoor && (fl.dt < 70 || (fl.dt > 130 && fl.dt < 210))) bolt(g, fl.n, W, H, Math.max(1, Math.round(dpr)));
    if (fl.n !== lastFlash) { lastFlash = fl.n; out.thunder = 0.5 + 0.5 * rnd(fl.n, 79); }
  }
  if (wx.sun > 0.01 && !o.indoor) { // Regenbogen, wenn es aufklart
    const R = Math.max(W * 0.62, H * 0.5), bw = Math.max(3, Math.round(3 * dpr));
    g.lineWidth = bw; g.globalAlpha = 0.3 * wx.sun;
    ['#E0634C', '#F2994A', '#F2C94C', '#6FCF6F', '#3F8EF5', '#7A63D6'].forEach((c, i) => { g.strokeStyle = c; g.beginPath(); g.arc(W / 2, H * 1.02, R - i * bw, Math.PI, 2 * Math.PI); g.stroke(); });
    g.globalAlpha = 1;
  }
  g.restore();
  out.q = q;
  return out;
}
