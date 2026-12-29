// Park-Welt: wie hoch steht was? Die gebackene Höhenkarte (tools/park/wetterkarte.py nass: Dächer, Kronen, Möbel, vier Punkte je Feld) für die Schatten eines Blitzes
// (js/ibiza/bild/gewitter-malen.js hoehenkarte fragt weltDef().gewitter.hoehen). Gelesen wird nur die Gegend um den Ausschnitt.
import { NAESSE } from './karten.gen.js';

const HK = 4, N = 14; // Punkte je Feld, Felder ringsum
let im = null, da = false, K = null;
export function hoehen(v) { // → { d: Zehntel Felder, w, h, x0, y0 } | null, solange sie lädt
  if (typeof Image === 'undefined') return null;
  if (!im) { im = new Image(); im.src = `${NAESSE.dir}/hoehe.webp?v=${NAESSE.v}`; im.decode().then(() => { da = true; }, () => setTimeout(() => { im = null; }, 3000)); }
  if (!da) return null;
  if (K && v.x0 >= K.x0 + 4 && v.y0 >= K.y0 + 4 && v.x1 <= K.x0 + K.w / HK - 4 && v.y1 <= K.y0 + K.h / HK - 4) return K;
  const x0 = Math.floor(v.x0) - N, y0 = Math.floor(v.y0) - N, w = (Math.ceil(v.x1) + N - x0) * HK, h = (Math.ceil(v.y1) + N - y0) * HK, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, -x0 * HK, -y0 * HK); const p = g.getImageData(0, 0, w, h).data, d = new Uint8Array(w * h); for (let i = 0; i < d.length; i++) d[i] = p[i * 4];
  return (K = { d, w, h, x0, y0 });
}
