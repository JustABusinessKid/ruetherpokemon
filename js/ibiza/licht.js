// Ibiza-Welt: Tag und Nacht. Drei Dinge, alle aus der Urlaubsminute gerechnet (nichts wird gespeichert):
//   1. Lichtkarte: eine winzige Zeichenfläche (ein Punkt je 8 Bildschirmpixel), die der Browser weich über das ganze Bild zieht und mit ihm malnimmt
//      (css: mix-blend-mode). Weiß = Tag, Blau = Nacht; Laternen, Terrassen und beleuchtete Becken sind darin hell und holen ihre Tagesfarben zurück.
//   2. Lichter: die hellen Punkte selbst (Laternenköpfe, Lichterketten, Glitzern auf dem Meer), über den Kronen gemalt.
//   3. Himmel: ein Streifen am oberen Rand mit Sonne, Mond, Sternen, solange sie auf- oder untergeht und in der Nacht.
// Osten ist rechts (Meer, Sonnenaufgang), Westen links (Salzsee, Sonnenuntergang). tagsüber ist alles aus und kostet nichts.
import { ORTE } from './orte.gen.js';
import { aussen, weltDef } from './kern.js';

const TILE = 32;
// Punkte der festen Lichtkarte je Feld: vier, ab 500 Feldern Kante zwei (eine Karte mit 560 × 560 Feldern wären sonst 2240 × 2240 Punkte; die Stadt mit 435 bleibt bei vier)
export const lichtPunkte = (w, h) => (Math.max(w, h) >= 500 ? 2 : 4);
const klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), misch = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
const zuf = (a, b = 0, c = 0) => { let h = (a * 374761393 + b * 668265263 + c * 2246822519) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(klemm(v) * 255)).join(',')},${a})`;
const W = [1, 1, 1], SONNE_X = 0.7; // dort steht die Sonne im Himmelsstreifen, quer gemessen

// ---------- Der Tag: Minute, Licht auf der Sonnenseite, Licht auf der Schattenseite, Lampen 0..1, Himmel oben, Himmel am Horizont ----------
export const AUFGANG = 380, UNTERGANG = 1212; // 06:20 und 20:12: dann steht die Sonne auf dem Horizont
const TAG = [
  [330, [0.40, 0.44, 0.74], [0.27, 0.32, 0.62], 1, [0.07, 0.10, 0.27], [0.36, 0.30, 0.50]],
  [358, [0.80, 0.60, 0.72], [0.40, 0.44, 0.72], 0.85, [0.16, 0.21, 0.45], [0.93, 0.52, 0.45]],
  [380, [1.00, 0.72, 0.56], [0.62, 0.56, 0.74], 0.35, [0.33, 0.42, 0.68], [1.00, 0.68, 0.38]],
  [415, [1.00, 0.90, 0.72], [0.88, 0.80, 0.78], 0, [0.45, 0.66, 0.88], [1.00, 0.86, 0.60]],
  [465, W, W, 0, [0.36, 0.68, 0.95], [0.78, 0.92, 1.00]],
  [1085, W, W, 0, [0.36, 0.68, 0.95], [0.78, 0.92, 1.00]],
  [1140, [1.00, 0.93, 0.74], [0.97, 0.87, 0.78], 0, [0.42, 0.62, 0.86], [1.00, 0.84, 0.55]],
  [1185, [1.00, 0.80, 0.50], [0.90, 0.68, 0.64], 0.2, [0.36, 0.42, 0.70], [1.00, 0.64, 0.30]],
  [1212, [1.00, 0.64, 0.42], [0.70, 0.48, 0.62], 0.55, [0.28, 0.25, 0.55], [1.00, 0.45, 0.26]],
  [1234, [0.88, 0.52, 0.60], [0.50, 0.40, 0.68], 0.85, [0.17, 0.16, 0.42], [0.86, 0.34, 0.42]],
  [1258, [0.52, 0.46, 0.78], [0.38, 0.38, 0.70], 1, [0.09, 0.11, 0.32], [0.42, 0.26, 0.52]],
  [1290, [0.36, 0.40, 0.70], [0.30, 0.35, 0.65], 1, [0.04, 0.06, 0.20], [0.14, 0.17, 0.42]],
  [1470, [0.29, 0.34, 0.64], [0.25, 0.30, 0.60], 1, [0.03, 0.04, 0.16], [0.09, 0.12, 0.34]],
  [1590, [0.26, 0.31, 0.60], [0.22, 0.27, 0.56], 1, [0.02, 0.03, 0.13], [0.07, 0.10, 0.30]],
  [1690, [0.30, 0.35, 0.65], [0.24, 0.29, 0.58], 1, [0.04, 0.05, 0.18], [0.13, 0.14, 0.36]],
  [1740, [0.38, 0.42, 0.72], [0.27, 0.32, 0.62], 1, [0.06, 0.09, 0.25], [0.30, 0.26, 0.47]],
];
// → { sonne, schatten, lampen, oben, horizont, hell: 0..1 (1 = Tag), glut: 0..1 (nahe Auf- oder Untergang), morgen, himmel: 0..1 (so weit ist der Streifen da) }
// Eine zweite Welt hat eigene Sonnenzeiten (weltDef().licht.tag = { auf, unter } in Minuten): Gerechnet wird mit derselben Tabelle, der Morgen um den Abstand
// zum Aufgang verschoben, der Abend um den zum Untergang. min im Ergebnis ist dann die Minute der Tabelle (danach stehen Sonne und Mond im Himmelsstreifen)
export function tageslicht(min, { grau = 0 } = {}) {
  const T = weltDef().licht?.tag;
  if (Number.isFinite(T?.auf) && Number.isFinite(T?.unter)) min = min < (T.auf + T.unter) / 2 ? Math.min(779, min - (T.auf - AUFGANG)) : Math.max(780, min - (T.unter - UNTERGANG));
  let i = 1;
  while (i < TAG.length - 1 && TAG[i][0] < min) i++;
  const a = TAG[i - 1], b = TAG[i], k = klemm((min - a[0]) / (b[0] - a[0])), v = n => misch(a[n], b[n], k), trueb = c => { const g = (c[0] + c[1] + c[2]) / 3; return misch(c, [g * 0.8, g * 0.88, g * 1.02], grau * 0.7); };
  const sonne = trueb(v(1)), schatten = trueb(v(2)), morgen = min < 780, d = Math.abs(min - (morgen ? AUFGANG : UNTERGANG));
  return { min, grau, sonne, schatten, lampen: a[3] + (b[3] - a[3]) * k, oben: trueb(v(4)), horizont: trueb(v(5)), morgen, hell: klemm((schatten[0] + schatten[1] + schatten[2]) / 3), glut: klemm(1 - d / 45) * (1 - grau * 0.7), himmel: morgen ? klemm((470 - min) / 25) : klemm((min - 1100) / 30) };
}
// Licht für eine Karte: draußen der Himmel, drinnen gehen abends warme Lampen an, durch die Fenster fällt etwas vom Himmel (licht: 0..1, Regel des Raums)
export function lichtFuer(min, { draussen = true, licht = 0.45, grau = 0, strom = true } = {}) {
  const T = tageslicht(min, { grau: draussen ? grau : 0 });
  if (!strom) return { ...T, sonne: misch(T.sonne, [0.3, 0.33, 0.5], draussen ? 0 : T.lampen), schatten: misch(T.schatten, [0.24, 0.28, 0.46], draussen ? 0 : T.lampen), lampen: 0, dunkel: T.lampen, drin: !draussen };
  if (draussen) return { ...T, dunkel: T.lampen };
  const warm = misch(W, [0.99, 0.88, 0.70], T.lampen * klemm(licht * 1.6)), f = k => misch(W, k, licht * 0.45 * (1 - T.lampen)).map((q, i) => q * warm[i]);
  return { ...T, sonne: f(T.sonne), schatten: f(T.schatten), lampen: 0, dunkel: 0, drin: true };
}
export const istTag = l => l.sonne.every(v => v > 0.995) && l.schatten.every(v => v > 0.995);

// ---------- Was leuchtet: einmal je Karte aus den Orten und dem Feldraster abgeleitet ----------
// lampen: [x, y, r, Farbe, Stärke] in Feldern · ketten: [[x0, y0, x1, y1], …] · becken: Set der Wasserfelder in Schwimmbecken · meer: Set der übrigen
const WARM = [1, 0.80, 0.50], KALT = [0.86, 0.92, 1], POOL = [0.30, 0.96, 1];
export function lichtquellen(karte, w, h, feld, orte = ORTE) { // feld(x, y) → Zeichen des Rasters · orte: das Ortsverzeichnis der Welt (welt.js reicht env.orte; ohne Angabe das der Ibiza-Welt)
  const lampen = [], koepfe = [], ketten = [], becken = new Set(), meer = new Set(), mitBecken = weltDef().licht?.becken !== false; // licht.becken: false = kein Wasser leuchtet als Schwimmbecken (ein Kanal ist keins)
  const L = (x, y, r, f = WARM, s = 1) => lampen.push([x, y, r, f, s]);
  if (!aussen(karte)) return { lampen, koepfe, ketten, becken, meer }; // draußen: das Resort und Zusatzkarten unter freiem Himmel (welt.frei), aus ihren eigenen Orten
  const da = new Uint8Array(w * h); // Wasserflächen trennen: klein und ohne Kartenrand = Schwimmbecken
  for (let i = 0; i < w * h; i++) if (!da[i] && feld(i % w, (i / w) | 0) === 'W') {
    const l = [i]; let rand = false; da[i] = 1;
    for (let n = 0; n < l.length; n++) { const x = l[n] % w, y = (l[n] / w) | 0; if (!x || !y || x === w - 1 || y === h - 1) rand = true; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy, j = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && !da[j] && feld(X, Y) === 'W') { da[j] = 1; l.push(j); } } }
    const Z = mitBecken && !rand && l.length < 1500 ? becken : meer; for (const j of l) Z.add(j);
  }
  if (weltDef().licht?.fest?.(karte)) return { lampen, koepfe, ketten, becken, meer }; // die Welt bringt für diese Karte eigene Lichtkarten mit
  for (const [id, O] of Object.entries(orte)) if (O.map === karte) {
    const S = O.spots || {}, [x0, y0, x1, y1] = O.rect;
    for (const [x, y] of S.gecko || []) { L(x + 0.3, y - 0.3, 4.6); koepfe.push([x + 0.27, y - 1.15]); }
    for (const [x, y] of S.tuer || []) L(x, y, 3.4, WARM, 0.9);
    if (['bar', 'poolbar', 'strandclub'].includes(O.kind)) for (const [i, [x, y]] of (S.theke || []).entries()) if (i % 2 === 0) L(x, y, 3.2, WARM, 0.55);
    if (O.kind === 'terrasse' || O.kind === 'platz') for (const [i, [x, y]] of (S.tisch || []).entries()) if (i % 2 === 0) L(x, y, 2.6, WARM, 0.6);
    if (O.kind === 'theater') { L((x0 + x1) / 2, (y0 + y1) / 2, 11, [1, 0.86, 0.72], 0.55); for (const [x, y] of S.buehne || []) L(x, y, 5, KALT, 0.8); }
    if (O.kind === 'sport' && /tennis|fussball|multi|volley/.test(id)) for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) { L(x + 0.5, y + 0.5, 8, KALT, 0.5); koepfe.push([x + 0.5, y - 0.6, KALT]); }
    // Lichterketten hängen über Terrassen und Bars von Rand zu Rand
    if (O.kind === 'terrasse' || O.kind === 'poolbar' || O.kind === 'bar' || id === 'baumplatz' || id === 'platz-lobby-west') for (let y = y0 + 1; y < y1; y += 4) ketten.push([x0, y, x1 + 1, y + 1.5]);
  }
  // Wandlampen: an Hausmauern, vor denen man gehen kann, alle paar Felder eine
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) if (feld(x, y) === '#' && zuf(x, y, 5) < 0.085) {
    const n = [[0, 1], [1, 0], [-1, 0], [0, -1]].find(([dx, dy]) => { const c = feld(x + dx, y + dy); return c === '.' || c === '_' || c === ','; });
    if (n) L(x + 0.5 + n[0] * 0.7, y + 0.5 + n[1] * 0.7, 2.7, WARM, 0.5 + zuf(x, y, 6) * 0.25);
  }
  return { lampen, koepfe, ketten, becken, meer };
}

const flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function fleck(farbe) { // weicher Lichtfleck, 32 × 32
  const c = flaeche(32, 32), g = c.getContext('2d', { willReadFrequently: true }), v = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  for (const [k, a] of [[0, 1], [0.25, 0.72], [0.5, 0.34], [0.75, 0.1], [1, 0]]) v.addColorStop(k, rgb(farbe, a));
  g.fillStyle = v; g.fillRect(0, 0, 32, 32); return c;
}
// Zeichner für eine Karte. el: { licht, himmel } = die beiden Zeichenflächen im Seitenlayout (view.js)
export function createLicht(karte, w, h, feld, el, orte = ORTE) {
  const F = lichtPunkte(w, h), Q = lichtquellen(karte, w, h, feld, orte), gl = el.licht.getContext('2d', { willReadFrequently: true }), gh = el.himmel.getContext('2d', { willReadFrequently: true }), flecken = new Map();
  let sonneX = SONNE_X;
  const F1 = f => { const k = f.join(); return flecken.get(k) || flecken.set(k, fleck(f)).get(k); };
  let fest = null, himmelAb = -1, zuletzt = '', rand = 0, mitte = 0; // rand: Bildschirmzeile des Horizonts, solange der Himmelsstreifen deckt
  function baueFest() { // alle festen Lichter einmal zusammengezählt (kleine Fläche, ohne Grafikkarte: siehe boden.js, Firefox auf Android)
    fest = flaeche(w * F, h * F); const g = fest.getContext('2d', { willReadFrequently: true });
    g.fillStyle = '#000'; g.fillRect(0, 0, w * F, h * F); g.globalCompositeOperation = 'lighter';
    const z = (x, y, r, f, s) => { g.globalAlpha = s; g.drawImage(F1(f), (x - r) * F, (y - r) * F, 2 * r * F, 2 * r * F); };
    for (const i of Q.becken) { const x = i % w, y = (i / w) | 0; if ((x + y) % 2 === 0) z(x + 0.5, y + 0.5, 1.9, POOL, 0.34); }
    for (const l of Q.lampen) z(...l);
  }
  // o: { l: lichtFuer(…), cam: { x, y } in Weltpixeln, zoom, vw, vh, t, extra: [[x, y, r, Farbe, Stärke]] in Feldern (Gruppe, Bühne), schnuppen, immer }
  function male(o) {
    const { l, cam, zoom, vw, vh, t } = o, an = !istTag(l) || (!!o.dort && !istTag(o.dort));
    el.licht.classList.toggle('hidden', !an); sonneX = vw > vh ? 0.5 : SONNE_X; // im Querformat stehen oben rechts die Gesichter
    if (an) {
      const cw = Math.max(8, Math.ceil(vw / 8)), ch = Math.max(8, Math.ceil(vh / 8)), s = zoom * TILE / 8, x0 = cam.x / TILE - vw / 16 / s, y0 = cam.y / TILE - vh / 16 / s; // s: Punkte der Lichtkarte je Feld; x0, y0: Feld links oben
      if (el.licht.width !== cw || el.licht.height !== ch) { el.licht.width = cw; el.licht.height = ch; }
      gl.globalCompositeOperation = 'source-over'; gl.globalAlpha = 1;
      const v = gl.createLinearGradient(l.morgen ? cw : 0, 0, l.morgen ? 0 : cw, ch * 0.35); v.addColorStop(0, rgb(l.sonne)); v.addColorStop(1, rgb(l.schatten));
      gl.fillStyle = v; gl.fillRect(0, 0, cw, ch);
      for (const [a, b, c, d] of o.freie || []) { gl.fillStyle = rgb(misch(o.dort.sonne, o.dort.schatten, 0.4)); gl.fillRect((a - x0) * s, (b - y0) * s, (c + 1 - a) * s, (d + 1 - b) * s); } // Bereiche unter freiem Himmel auf einer Karte mit Dach
      gl.globalCompositeOperation = 'lighter'; gl.imageSmoothingEnabled = true;
      const eigen = weltDef().licht?.fest?.(karte, l); // zweite Welt: [[Bild mit F Punkten je Feld oder null, Stärke], …] statt der Lampen aus den Orten
      if (eigen) { for (const [b, k] of eigen) if (b && k > 0.02) { gl.globalAlpha = klemm(k); gl.drawImage(b, x0 * F, y0 * F, cw / s * F, ch / s * F, 0, 0, cw, ch); } }
      else if (l.lampen > 0.02 && aussen(karte)) { if (!fest) baueFest(); gl.globalAlpha = l.lampen; gl.drawImage(fest, x0 * F, y0 * F, cw / s * F, ch / s * F, 0, 0, cw, ch); }
      if (l.dunkel > 0.02) for (const [x, y, r, f, st] of o.extra || []) { gl.globalAlpha = klemm(st * l.dunkel); gl.drawImage(F1(f), (x - r - x0) * s, (y - r - y0) * s, 2 * r * s, 2 * r * s); }
      gl.globalAlpha = 1;
    }
    mitte = vh / 2; const him = !l.drin && Math.max(l.himmel, o.immer ? 1 : 0), key = him > 0 ? him.toFixed(2) : '0';
    if (key !== zuletzt) { zuletzt = key; if (!(him > 0.5)) rand = 0; el.himmel.classList.toggle('hidden', !(him > 0)); el.himmel.style.opacity = key; }
    if (him > 0 && (t - himmelAb > 160 || t < himmelAb)) {
      himmelAb = t; const cw = Math.ceil(vw / 3), ch = 62; if (el.himmel.width !== cw || el.himmel.height !== ch) { el.himmel.width = cw; el.himmel.height = ch; }
      maleHimmel(gh, cw, ch, l, t, { schnuppen: o.schnuppen, sonneX });
      const hoch = Math.round(Math.max(78 * (1 - Math.max(l.glut, o.immer ? 1 : 0)), 186 - vh * 0.3)); rand = him > 0.5 ? (weltDef().licht?.kante ?? 149) - hoch : 0; el.himmel.style.transform = `translateY(${-hoch}px)`; // höchstens 30 % des Bilds (Querformat); nachts und lange davor schaut nur der untere Teil hinter der Uhr hervor
    }
  }
  // die hellen Punkte selbst, in Weltpixeln über den Kronen. sicht: { x0, y0, x1, y1 } in Feldern
  function punkte(g, l, sicht, zoom, t) {
    if (l.drin || (l.lampen < 0.05 && l.glut < 0.05)) return;
    const drin = (x, y, r = 1) => x > sicht.x0 - r && x < sicht.x1 + r && y > sicht.y0 - r && y < sicht.y1 + r, a0 = g.globalAlpha;
    if (l.lampen > 0.05) {
      for (const [x, y, f = WARM] of Q.koepfe) if (drin(x, y, 2)) { g.globalAlpha = 0.55 * l.lampen; g.drawImage(F1(f), (x - 1.1) * TILE, (y - 1.1) * TILE, 2.2 * TILE, 2.2 * TILE); g.globalAlpha = l.lampen; g.fillStyle = '#FFF6D8'; g.fillRect(Math.round(x * TILE - 4), Math.round(y * TILE - 2), 8, 4); }
      for (const [xa, ya, xb, yb] of Q.ketten) { if (xb < sicht.x0 || xa > sicht.x1 || yb < sicht.y0 - 2 || ya > sicht.y1 + 2) continue;
        const n = Math.round((xb - xa) * 1.6);
        for (let i = 0; i <= n; i++) { const k = i / n, x = xa + (xb - xa) * k, y = ya + (yb - ya) * k + Math.abs(Math.sin(k * Math.PI * Math.max(1, Math.round((xb - xa) / 5)))) * 0.7, z = zuf(i, xa, ya); if (!drin(x, y) || feld(Math.floor(x), Math.floor(y)) === '#') continue; // nicht über Dächern
          g.globalAlpha = l.lampen * (0.72 + 0.28 * Math.sin(t / 700 + z * 40)); g.fillStyle = z < 0.8 ? '#FFD98A' : '#FFB0A0'; g.fillRect(Math.round(x * TILE - 2), Math.round(y * TILE - 2), 4, 4); g.globalAlpha *= 0.25; g.fillRect(Math.round(x * TILE - 5), Math.round(y * TILE - 5), 10, 10); }
      }
    }
    // Lichtstraße auf dem offenen Wasser: unter der Sonne bzw. dem Mond, wie sie oben im Himmelsstreifen stehen
    const sonne = l.glut > 0.15, kraft = (sonne ? l.glut : 0.6 * l.lampen) * (1 - l.grau), mx = sicht.x0 + (sicht.x1 - sicht.x0) * sonneX, br = (sicht.x1 - sicht.x0) * 0.16, gr = Math.max(1, 0.8 / zoom), X0 = Math.max(0, Math.floor(sicht.x0)), X1 = Math.min(w - 1, Math.ceil(sicht.x1)), Y0 = Math.max(0, Math.floor(sicht.y0)), Y1 = Math.min(h - 1, Math.ceil(sicht.y1));
    if ((X1 - X0) * (Y1 - Y0) < 5000) for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) { if (!Q.meer.has(y * w + x)) continue;
      const q = (x - mx) / br, p = Math.exp(-q * q), takt = t / 1500 + zuf(x, y, 1) * 9, z = zuf(x, y, Math.floor(takt));
      if (z > 0.05 + 0.6 * p) continue;
      g.globalAlpha = Math.sin((takt % 1) * Math.PI) * kraft * (0.35 + 0.6 * p); g.fillStyle = !sonne ? '#DCE8FF' : z < 0.3 ? '#FFF0B8' : '#FFB45C';
      g.fillRect(x * TILE + Math.floor(z * 180) % 22, y * TILE + Math.floor(z * 997) % 28, 11 * gr, 2 * gr);
    }
    g.globalAlpha = a0;
  }
  return { male, punkte, quellen: Q, kante: (cam, zoom) => (rand > 0 ? cam.y + (rand - mitte) / zoom : -Infinity) }; // kante: Weltzeile (px), über der nichts leuchten darf: Dort steht der Himmel
}

// ---------- Der Himmel als kleines Pixelbild (auch groß im Blatt beim Warten und beim Sonnenuntergang) ----------
export function maleHimmel(g, w, h, l, t, { schnuppen = false, sonneX = SONNE_X } = {}) {
  const hor = Math.round(h * 0.80), glut = l.glut, nacht = klemm(1 - (l.hell - 0.33) / 0.4), R = (c, x, y, b, z) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(b)), Math.max(1, Math.round(z))); };
  g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  for (let y = 0; y < hor; y++) { // Verlauf in Stufen, jede zweite Zeile um eine halbe Stufe versetzt
    const k = klemm(Math.pow((y + (y % 2) * 1.5) / hor, 1.5)); R(rgb(misch(l.oben, l.horizont, k)), 0, y, w, 1);
  }
  const klar = l.grau < 0.5; // hinter Regenwolken stehen weder Sonne noch Mond noch Sterne
  if (klar && nacht > 0.1) for (let i = 0; i < 70; i++) { const x = zuf(i, 1) * w, y = zuf(i, 2) * hor * 0.86, f = 0.45 + 0.55 * Math.sin(t / 900 + i * 2.1); g.globalAlpha = klemm(nacht * f * (1 - y / hor * 0.7)); R(i % 9 ? '#FFFFFF' : '#FFE9B0', x, y, i % 13 ? 1 : 2, 1); }
  g.globalAlpha = 1;
  // Sonne: steigt rechts aus dem Meer, sinkt links hinter die Hügel am Salzsee; davor und danach nur noch das Glühen
  const sx = w * sonneX, hoch = l.morgen ? (l.min - AUFGANG) / 50 : (UNTERGANG - l.min) / 60, sy = hor - hoch * h * 0.62, sr = Math.max(5, h * 0.125);
  if (glut > 0.02) { for (let i = 5; i > 0; i--) { g.globalAlpha = 0.09 * glut; const r = sr * (1 + i * 1.15); g.fillStyle = '#FFD27A'; g.beginPath(); g.arc(sx, Math.min(sy, hor), r, 0, 7); g.fill(); } g.globalAlpha = 1; }
  if (klar && hoch > -0.3 && hoch < 2.2) for (let y = -Math.floor(sr); y <= sr; y++) { const b = Math.sqrt(sr * sr - y * y), Y = Math.round(sy + y); if (Y < hor && Y >= 0) R(rgb(misch([1, 0.95, 0.66], l.morgen ? [1, 0.72, 0.38] : [1, 0.42, 0.24], klemm((y + sr) / (2 * sr) * 0.7 + 0.5 - hoch * 0.6))), sx - b, Y, 2 * b, 1); }
  // Mond: zieht ab 21 Uhr über den Streifen, als Sichel
  const spaet = l.morgen ? 1 : klemm((l.min - 1485) / 255), mk = l.morgen ? klemm((l.min - 250) / 130) * 0.1 + 0.02 : klemm((l.min - 1245) / 240) * (1 - 0.92 * spaet); // nach Mitternacht zieht er hinüber und sinkt
  const mx = w * (l.morgen ? 0.12 : misch([sonneX + 0.1 - klemm((l.min - 1245) / 240) * 0.14], [0.12], spaet)[0]); // zwischen Uhr und Zoomknöpfen
  if (klar && nacht > 0.55) { const my = hor * (0.82 - Math.sin(klemm(mk * 1.1 + 0.1) * Math.PI) * 0.16), r = Math.max(4, h * 0.085); g.globalAlpha = klemm(nacht * 1.4) * 0.12; g.fillStyle = '#CFE0FF'; g.beginPath(); g.arc(mx, my, r * 2.4, 0, 7); g.fill(); g.globalAlpha = klemm(nacht * 1.4);
    for (let y = -Math.floor(r); y <= r; y++) { const b = Math.sqrt(r * r - y * y); R('#FFF6DC', mx - b, my + y, 2 * b, 1); } R('#E4DCC0', mx - 1, my - 2, 2, 2); R('#E4DCC0', mx + 1, my + 1, 2, 1); g.globalAlpha = 1; }
  // Wolken: schmale Bänke, von unten angestrahlt
  for (let i = 0; i < 6; i++) { const b = w * (0.14 + zuf(i, 3) * 0.2), x = ((zuf(i, 4) * w * 1.4 + t / 900 * (0.5 + zuf(i, 5))) % (w * 1.4)) - w * 0.2, y = hor * (0.42 + zuf(i, 6) * 0.42), hellk = misch(misch(l.horizont, W, 0.25 + 0.3 * l.hell), l.oben, 0.15); g.globalAlpha = 0.35 + 0.35 * l.hell + 0.2 * glut; R(rgb(misch(hellk, l.oben, 0.45)), x + 3, y - 1, b * 0.6, 1); R(rgb(hellk), x, y, b, 1); R(rgb(misch(hellk, [1, 0.75, 0.5], glut * 0.7)), x + b * 0.12, y + 1, b * 0.7, 1); }
  g.globalAlpha = 1;
  if (schnuppen && klar) { const n = Math.floor(t / 2600), k = (t % 2600) / 520; if (k < 1) { const x = w * (0.25 + zuf(n, 7) * 0.7), y = hor * (0.54 + zuf(n, 8) * 0.2); /* weiter oben liegt der Streifen nachts außerhalb des Bilds */ for (let i = 0; i < 9; i++) { g.globalAlpha = (1 - i / 9) * (1 - k); R('#FFFFFF', x - k * 26 + i * 1.6, y + k * 12 - i * 0.8, 1, 1); } g.globalAlpha = 1; } }
  if (weltDef().licht?.horizont) return weltDef().licht.horizont(g, w, hor, h, l, t); // zweite Welt: Wald statt Meer
  // Horizont: morgens das Meer mit der Lichtstraße, abends die Hügel hinter dem Salzsee; nach unten läuft das Bild aus
  const dunkel = misch(misch(l.oben, l.horizont, 0.35), [0, 0, 0.05], 0.45), wasser = misch(l.oben, l.horizont, 0.45);
  if (!l.morgen) for (let x = 0; x < w; x++) { const z = 3 + 3 * Math.sin(x / 17 + 1) + 2 * Math.sin(x / 7.3) + (x % 5 === 0 ? 1 : 0); R(rgb(dunkel), x, hor - z, 1, z); }
  for (let y = hor; y < h; y++) { g.globalAlpha = 1 - Math.pow((y - hor) / (h - hor), 1.4); R(rgb(misch(wasser, dunkel, (y - hor) / (h - hor) * 0.6)), 0, y, w, 1); }
  const lx = nacht > 0.6 && glut < 0.2 ? mx : sx, lc = nacht > 0.6 && glut < 0.2 ? '#E8F0FF' : '#FFDF9A';
  if (klar) for (let y = hor; y < h - 1; y++) for (let i = 0; i < 4; i++) { const z = zuf(i, y, Math.floor(t / 260)); g.globalAlpha = 0.75 * z * (1 - (y - hor) / (h - hor)) * Math.max(glut, nacht * 0.6, 0.2); R(lc, lx + (zuf(i, y, Math.floor(t / 260) + 9) - 0.5) * (6 + (y - hor) * 2.4), y, 2 + z * 4, 1); }
  g.globalAlpha = 1;
}
