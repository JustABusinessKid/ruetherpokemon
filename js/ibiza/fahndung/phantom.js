// Ibiza-Welt, Paket „fahndung“: So zeichnet Señora Falcó. Aus dem echten Pixel-Gesicht (sprites/<id>.png) wird zur Laufzeit ein schlechtes Phantombild:
// verrutschte Zeilen, zu hohe Stirn, die falsche Nase, fünf Buntstifte, Körper aus Streichhölzern. Gespeichert wird davon nichts.
import { loadImg } from '../../quest/draw.js';

export const N = 32, HOCH = 40; // Raster des Gesichts, Raster der Zeichnung
// Buntstifte nach Helligkeit: dunkel → hell. Haut wird orange, Haare lila
const STIFTE = [[58, 42, 90], [122, 62, 140], [217, 104, 52], [242, 162, 96], [250, 222, 160]];
// px: RGBA eines N×N-Gesichts → RGBA einer N×HOCH-Zeichnung (durchsichtig, wo Papier bleibt). nase 0..3: so oft hat sich jemand über die Nase beschwert
export function verzerre(px, nase = 0) {
  const out = new Uint8ClampedArray(N * HOCH * 4), hole = (x, y) => (Math.min(N - 1, Math.max(0, y)) * N + Math.min(N - 1, Math.max(0, x))) * 4;
  for (let y = 0; y < HOCH; y++) for (let x = 0; x < N; x++) {
    const fx = (x + 0.5 - N / 2) / 14, fy = (y + 0.5 - HOCH / 2) / 19; if (fx * fx + fy * fy > 1) continue; // ausgeschnitten wie mit der Kinderschere
    let v = y / HOCH, sx = x + Math.round(Math.sin(y * 0.7) * 1.4), sy = (v < 0.4 ? v * 0.75 : 0.3 + (v - 0.4) * 1.17) * N; // Stirn zu hoch, Kinn zu kurz
    const nx = x - 16, ny = y - 23, d = Math.hypot(nx, ny * 0.8), r = 5 + nase * 2; if (d < r) { const z = 0.45 + 0.55 * d / r; sx = 16 + nx * z; sy = 18 + ny * z * 0.8; } // die Nase: jedes Mal größer
    if (y > 13 && y < 20 && x > 16) sy += 2; // ein Auge sitzt tiefer
    const i = hole(Math.round(sx), Math.round(sy)), hell = (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255, s = STIFTE[Math.min(4, Math.floor(hell * 5))], o = (y * N + x) * 4, strich = (x + y * 2) % 5 === 0 ? 0.86 : 1;
    out[o] = s[0] * strich; out[o + 1] = s[1] * strich; out[o + 2] = s[2] * strich; out[o + 3] = 255;
  }
  return out;
}

export const BREIT = 128, LANG = 176;
const TINTE = '#2B2350';
const strich = (g, farbe, dick, ...p) => { g.strokeStyle = farbe; g.lineWidth = dick; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
// Was Gäste dazumalen: roter Filzstift
const GEMALT = {
  bart: g => { strich(g, '#C22B2B', 4, 64, 82, 54, 78, 44, 84, 36, 78); strich(g, '#C22B2B', 4, 64, 82, 74, 78, 84, 84, 92, 78); strich(g, '#C22B2B', 3, 58, 82, 50, 86, 42, 82); strich(g, '#C22B2B', 3, 70, 82, 78, 86, 86, 82); },
  brille: g => { for (const x of [50, 78]) { strich(g, '#C22B2B', 4, x - 10, 50, x + 10, 50, x + 10, 66, x - 10, 66, x - 10, 50); } strich(g, '#C22B2B', 4, 60, 56, 68, 56); strich(g, '#C22B2B', 3, 40, 54, 30, 50); strich(g, '#C22B2B', 3, 88, 54, 98, 50); },
  haare: g => { for (let i = 0; i < 13; i++) strich(g, '#C22B2B', 3, 36 + i * 4.6, 34 - Math.sin(i / 12 * 3.14) * 12, 30 + i * 5.6 + (i % 2 ? 5 : -5), 14 - Math.sin(i / 12 * 3.14) * 6); },
  englaender: g => { g.globalAlpha = 0.55; g.fillStyle = '#E8402A'; g.fillRect(38, 34, 52, 62); g.globalAlpha = 1; strich(g, '#C22B2B', 3, 98, 120, 98, 106, 110, 106, 110, 120, 98, 120); strich(g, '#C22B2B', 5, 46, 158, 53, 158); strich(g, '#C22B2B', 5, 75, 158, 82, 158); },
};
// Das ganze Blatt. gesicht: Canvas mit der Zeichnung oder null (noch nicht geladen, dann nur das Papier); b: { wer, name, gemalt, lohn } oder null (niemand gesucht)
export function blatt(g, b, gesicht) {
  g.fillStyle = '#F4E8C8'; g.fillRect(0, 0, BREIT, LANG); g.fillStyle = 'rgba(255,255,255,.35)'; for (let y = 6; y < LANG; y += 12) g.fillRect(4, y, BREIT - 8, 2); // laminiert
  strich(g, TINTE, 3, 3, 3, BREIT - 3, 3, BREIT - 3, LANG - 3, 3, LANG - 3, 3, 3);
  g.fillStyle = '#B03B2B'; g.textAlign = 'center'; g.font = '700 17px monospace'; g.fillText('GESUCHT', 64, 19);
  if (!b) { strich(g, '#9AA0A6', 3, 44, 60, 44, 44, 64, 34, 84, 44, 84, 60, 64, 72, 64, 88); g.fillStyle = TINTE; g.font = '700 12px monospace'; g.fillText('niemand', 64, 120); g.fillText('(vorerst)', 64, 136); return; }
  strich(g, TINTE, 4, 64, 104, 64, 138); strich(g, TINTE, 4, 34, 116, 64, 112, 98, 122); strich(g, TINTE, 4, 50, 156, 64, 138, 78, 156); // Körper: drei Streichhölzer und ein halbes
  if (gesicht) { g.imageSmoothingEnabled = false; g.drawImage(gesicht, 0, 0, N, HOCH, 24, 22, 80, 86); }
  GEMALT[b.gemalt?.was]?.(g);
  g.fillStyle = TINTE; g.font = '700 12px monospace'; g.fillText(`Belohnung ${b.lohn}`, 64, 170);
}

const fertig = new Map(); // `${wer}:${nase}` → Canvas mit der Zeichnung, sobald das Gesicht geladen ist
function gesicht(wer, nase, dann) {
  const key = `${wer}:${nase}`; if (fertig.has(key)) return fertig.get(key);
  fertig.set(key, null);
  loadImg(`sprites/${wer}.png`).then(im => {
    if (!im) return fertig.delete(key);
    const klein = document.createElement('canvas'), cv = document.createElement('canvas'); klein.width = klein.height = cv.width = N; cv.height = HOCH;
    const a = klein.getContext('2d', { willReadFrequently: true }); a.imageSmoothingEnabled = false; a.drawImage(im, 0, 0, N, N);
    const z = cv.getContext('2d'), I = z.createImageData(N, HOCH); I.data.set(verzerre(a.getImageData(0, 0, N, N).data, nase)); z.putImageData(I, 0, 0);
    fertig.set(key, cv); dann?.();
  });
  return null;
}
const schon = new WeakMap(); // Canvas → was darauf ist: nur neu malen, wenn sich etwas geändert hat
export function male(cv, b) {
  if (!cv?.getContext) return;
  const G = b && gesicht(b.wer, b.nase || 0, () => male(cv, b)), key = JSON.stringify([b, !!G]);
  if (schon.get(cv) === key) return;
  schon.set(cv, key); blatt(cv.getContext('2d'), b, G);
}
