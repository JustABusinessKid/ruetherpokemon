// Park-Welt: der Himmel. Horizont mit Wald statt Meer (js/ibiza/licht.js maleHimmel fragt weltDef().licht.horizont) und das Polarlicht über der Polarlichterwelt:
// Vorhänge aus Grün, Blau und Violett, eine kleine Zeichenfläche, die der Browser weich über das Bild zieht. Sie treiben langsam, nichts blinkt.
import { hashStr, rnd } from '../../ibiza/kern.js';

const H = hashStr('park-himmel'), klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), misch = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), rgb = c => `rgb(${c.map(v => Math.round(klemm(v) * 255)).join()})`;
const POLAR = [301, 210, 458, 351]; // park.polar
let nah = 0; // wie weit die Kamera zuletzt in der Polarlichterwelt stand: Dann steht das Licht auch im Himmelsstreifen
export function polarnah(c) {
  const v = c.view, x = (v.x0 + v.x1) / 2, y = (v.y0 + v.y1) / 2, d = Math.max(POLAR[0] - x, x - POLAR[2], POLAR[1] - y, y - POLAR[3]);
  return (nah = klemm(0.6 - d / 20) * klemm(((c.hell.dunkel || 0) - 0.55) / 0.35) * (1 - klemm(c.hell.grau || 0)));
}

let farbe = null; // ein Punkt breit: unten die scharfe grüne Kante, nach oben über Blau ins Violette
function strahl() {
  if (farbe) return farbe;
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1; c.height = 64; const v = g.createLinearGradient(0, 64, 0, 0);
  for (const [k, f] of [[0, '80,255,170,0'], [0.07, '110,255,180,.85'], [0.22, '60,235,170,.6'], [0.45, '50,160,230,.34'], [0.72, '140,80,235,.2'], [1, '150,60,220,0']]) v.addColorStop(k, `rgba(${f})`);
  g.fillStyle = v; g.fillRect(0, 0, 1, 64); return (farbe = c);
}
let ab = -1e9;
// Vorhänge auf eine Fläche: x-Versatz ox und Zeit t bestimmen die Falten; hoch = Anteil der Höhe, den ein Vorhang einnimmt
function vorhang(g, w, h, ox, oy, t, hoch, n) {
  const S = strahl(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < n; i++) {
    const fuss = (((i + 0.62) / n * h * 1.3 - oy * (0.5 + 0.2 * i)) % (h * 1.3) + h * 1.3) % (h * 1.3);
    for (let x = 0; x < w; x++) {
      const u = (x + ox * (0.7 + 0.2 * i)) / 30 + i * 9, falte = Math.sin(u * 0.9 + t / 11000 + i) * 0.11 + Math.sin(u * 2.3 - t / 7000) * 0.045, l = h * hoch * (0.75 + 0.3 * Math.sin(u * 1.7 + t / 9000 + i * 2));
      const strich = 0.5 + 0.5 * Math.sin(u * 13 + Math.sin(u * 5 + t / 5000) * 3), k = (0.45 + 0.55 * strich) * klemm(0.55 + 0.6 * Math.sin(u * 0.55 - t / 13000 + i * 2.4));
      if (k < 0.04) continue;
      g.globalAlpha = k; g.drawImage(S, x, fuss + falte * h - l, 1, l * 1.06);
    }
  }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
export function nordlicht(el, c, k) {
  if (!el) return;
  const an = k > 0.02; if (el.classList.contains('hidden') === an) el.classList.toggle('hidden', !an);
  if (!an || (c.echt - ab < 90 && c.echt >= ab)) return;
  ab = c.echt; const { clientWidth: vw, clientHeight: vh } = el.parentNode, w = Math.ceil(vw / 6), h = Math.ceil(vh / 6);
  if (el.width !== w || el.height !== h) { el.width = w; el.height = h; el.style.cssText = 'height:100%;mix-blend-mode:screen;image-rendering:auto'; }
  el.style.opacity = (k * 0.62).toFixed(2); const g = el.getContext('2d'); g.clearRect(0, 0, w, h);
  vorhang(g, w, h, c.v.cam.x * c.v.zoom / 6, c.v.cam.y * c.v.zoom / 6, c.echt, 0.42, 3);
}

// Horizont des Himmelsstreifens (62 Punkte hoch): ferne Hügel, davor die Spitzen des Fichtenwalds; nach unten läuft das Bild aus
export function horizont(g, w, hor, h, l, t) {
  const nacht = klemm(1 - (l.hell - 0.33) / 0.4), R = (f, x, y, b, z) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.ceil(b), Math.ceil(z)); };
  if (nah > 0.05) { g.save(); g.beginPath(); g.rect(0, 0, w, hor); g.clip(); g.globalAlpha = nah; const k = document.createElement('canvas'); k.width = w; k.height = hor; vorhang(k.getContext('2d'), w, hor, 0, 0, t, 0.8, 2); g.drawImage(k, 0, 0); g.restore(); }
  const luft = misch(l.oben, l.horizont, 0.5), fern = rgb(misch(luft, [0.10, 0.20, 0.20], 0.45)), mitte = rgb(misch(luft, [0.05, 0.15, 0.13], 0.68)), vorn = misch(misch(luft, [0.04, 0.12, 0.08], 0.82), [0.01, 0.03, 0.05], nacht * 0.6), v = rgb(vorn);
  for (let x = 0; x < w; x++) R(fern, x, hor - (6 + 3 * Math.sin(x / 31 + 1) + 2 * Math.sin(x / 13)), 1, 12);
  for (const [f, b, lo, hi, s] of [[mitte, 5, 4, 7, 1], [v, 7, 3, 8, 2]]) for (let i = -1; i * b < w + b; i++) { const z = lo + (hi - lo) * rnd(i, H, s), x = i * b + rnd(i, H, s + 5) * 3; for (let y = 0; y < z; y++) { const br = (y / z) * b * 0.62 + (y % 2) * 0.8; R(f, x - br, hor - z + y + s, br * 2 + 1, 1); } }
  for (let y = hor + 1; y < h; y++) { g.globalAlpha = 1 - ((y - hor) / (h - hor)) ** 1.2; R(v, 0, y, w, 1); }
  g.globalAlpha = 1;
}
