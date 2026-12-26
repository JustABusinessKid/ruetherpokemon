// Ibiza-Welt, Paket „stadtleute“: So zeichnet Maestro Benet. Aus dem echten Pixel-Gesicht (sprites/<id>.png) wird zur Laufzeit eine Karikatur: Stirn schmal,
// Kinn wie eine Birne, Nase vorn, drei Aquarelltöne und Tusche. Darunter ein winziger Körper mit dem, woran man den Menschen erkennt.
// Gespeichert wird davon nichts (nur wer gezeichnet wurde, steht im Spielstand), im Repo liegt kein Bild davon. Vorbild: fahndung/phantom.js.
import { loadImg } from '../../quest/draw.js';

export const N = 32, HOCH = 40, BREIT = 128, LANG = 176;
const TOENE = [[52, 44, 60], [150, 84, 70], [226, 150, 104], [248, 208, 160], [255, 240, 214]], TUSCHE = [34, 30, 44];
const hell = (px, i) => (px[i] * 0.3 + px[i + 1] * 0.59 + px[i + 2] * 0.11) / 255;
// px: RGBA eines N×N-Gesichts → RGBA einer N×HOCH-Karikatur (durchsichtig, wo Papier bleibt)
export function verzerre(px) {
  const out = new Uint8ClampedArray(N * HOCH * 4), hole = (x, y) => (Math.min(N - 1, Math.max(0, Math.round(y))) * N + Math.min(N - 1, Math.max(0, Math.round(x)))) * 4;
  const quelle = (x, y) => {
    const v = y / HOCH, breit = 0.62 + 0.62 * Math.pow(v, 1.4);                       // oben schmal, unten breit: die Birne
    let sx = 16 + (x + 0.5 - 16) / breit, sy = N * Math.pow(v, 0.82);                  // Stirn gestaucht, Kinn gezogen
    const nx = x - 16, ny = y - 24, d = Math.hypot(nx, ny * 0.9); if (d < 7) { const z = 0.5 + 0.5 * d / 7; sx = 16 + nx * z / breit; sy = N * Math.pow(24 / HOCH, 0.82) + ny * z * 0.8; } // die Nase kommt einem entgegen
    return sx < 0 || sx > N - 1 ? -1 : hole(sx, sy);
  };
  for (let y = 0; y < HOCH; y++) for (let x = 0; x < N; x++) {
    const i = quelle(x, y), o = (y * N + x) * 4; if (i < 0 || px[i + 3] < 40) continue;
    const h = hell(px, i), r = quelle(x + 1, y), u = quelle(x, y + 1), kante = (r < 0 || px[r + 3] < 40 || u < 0 || px[u + 3] < 40) || Math.abs(h - hell(px, r)) > 0.2 || Math.abs(h - hell(px, u)) > 0.2;
    const t = kante ? TUSCHE : TOENE[Math.min(4, Math.floor(h * 5))];
    out[o] = t[0]; out[o + 1] = t[1]; out[o + 2] = t[2]; out[o + 3] = 255;
  }
  return out;
}
const strich = (g, farbe, dick, ...p) => { g.strokeStyle = farbe; g.lineWidth = dick; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const INK = '#221E2C';
// Woran man ihn erkennt: in der winzigen Hand
const BEIGABE = {
  christian: g => { g.fillStyle = '#F2994A'; g.beginPath(); g.arc(96, 138, 9, 0, 7); g.fill(); strich(g, INK, 2, 92, 134, 92, 142); strich(g, INK, 2, 100, 132, 96, 126, 104, 122); },                 // eine Münze und ein Pfeil nach oben
  hildegard: g => { g.fillStyle = '#B03B2B'; g.fillRect(86, 134, 20, 14); strich(g, INK, 2, 90, 134, 96, 124, 102, 134); g.fillStyle = '#F2C94C'; g.fillRect(94, 138, 4, 3); },                                // die Handtasche
  micha: g => { strich(g, '#9AA0A6', 3, 92, 146, 104, 124); strich(g, '#E0634C', 5, 90, 150, 93, 144); },                                                                                                        // ein Schraubenzieher
  ramona: g => { g.fillStyle = '#FFFFFF'; g.fillRect(90, 118, 12, 34); for (let y = 122; y < 150; y += 4) strich(g, INK, 1, 92, y, 100, y); },                                                                    // ein sehr langer Kassenzettel
  viktor: g => { strich(g, '#8A5D36', 3, 88, 150, 88, 126, 88, 138, 104, 138, 104, 150); },                                                                                                                       // ein Stuhl
};
// Das ganze Blatt. gesicht: Canvas mit der Karikatur oder null (noch nicht geladen); b: { wer, name } oder null (noch niemand gezeichnet: das Muster an der Staffelei)
export function blatt(g, b, gesicht) {
  g.fillStyle = '#F8F0DC'; g.fillRect(0, 0, BREIT, LANG); g.fillStyle = 'rgba(180,150,110,.18)'; for (let i = 0; i < 40; i++) g.fillRect((i * 37) % BREIT, (i * 53) % LANG, 2, 1); // Aquarellpapier
  strich(g, INK, 2, 4, 5, BREIT - 5, 4, BREIT - 4, LANG - 5, 5, LANG - 4, 4, 5);
  if (!b) { g.fillStyle = INK; g.textAlign = 'center'; g.font = '700 13px monospace'; g.fillText('Karikaturen', 64, 60); g.fillText('20 Minuten', 64, 84); g.font = '700 40px monospace'; g.fillText('?', 64, 132); return; }
  strich(g, INK, 4, 64, 118, 64, 144); strich(g, INK, 3, 64, 126, 48, 136); strich(g, INK, 3, 64, 126, 86, 138); strich(g, INK, 3, 64, 144, 54, 160); strich(g, INK, 3, 64, 144, 74, 160); // der Körper: hat auf dem Blatt kaum Platz
  BEIGABE[b.wer]?.(g);
  if (gesicht) { g.imageSmoothingEnabled = false; g.drawImage(gesicht, 0, 0, N, HOCH, 14, 8, 100, 118); }
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '700 11px monospace'; g.fillText(b.name || '', 64, 171); g.textAlign = 'right'; g.font = 'italic 9px serif'; g.fillText('Benet', BREIT - 8, 158);
}
const fertig = new Map(); // wer → Canvas mit der Karikatur, nur für diese Sitzung
function gesicht(wer, dann) {
  if (fertig.has(wer)) return fertig.get(wer);
  fertig.set(wer, null);
  loadImg(`sprites/${wer}.png`).then(im => {
    if (!im) return fertig.delete(wer);
    const klein = document.createElement('canvas'), cv = document.createElement('canvas'); klein.width = klein.height = cv.width = N; cv.height = HOCH;
    const a = klein.getContext('2d', { willReadFrequently: true }); a.imageSmoothingEnabled = false; a.drawImage(im, 0, 0, N, N);
    const z = cv.getContext('2d'), I = z.createImageData(N, HOCH); I.data.set(verzerre(a.getImageData(0, 0, N, N).data)); z.putImageData(I, 0, 0);
    fertig.set(wer, cv); dann?.();
  });
  return null;
}
const schon = new WeakMap();
export function male(cv, b) {
  if (!cv?.getContext) return;
  const G = b && gesicht(b.wer, () => male(cv, b)), key = JSON.stringify([b, !!G]);
  if (schon.get(cv) === key) return;
  schon.set(cv, key); blatt(cv.getContext('2d'), b, G);
}
