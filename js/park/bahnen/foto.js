// Park-Paket „bahnen“: das Onride-Foto. Wird bei jedem Öffnen neu gezeichnet, aus den Gesichtern in sprites/ und dem, was die Kamera gemerkt hat
// ({ wer, sitz, fotos: [{ nr, tempo, h, g }], wahl, tag, min }). Es gibt nie eine Bilddatei davon. Der eine Maler für alle Fahrtfotos des Parks: Mitfahr-Pass, Bildschirm und
// Abzug am Fotodruck (shops), Rahmen in der Suite, App und Familienchat (parkapp). Der eine Stand dazu: s.pakete.bahnen.bild[x]. pappe: gestellt im Pappwagen; Zahlen in wer: gezeichnete Gäste
import { rnd, hashStr, hhmm } from '../../ibiza/kern.js';
import { BAHNEN } from './plan.js';

/** g-Kraft als Text, mit Komma und echtem Minus: „−0,4 g“ */
export const gText = g => `${(Math.round(g * 10) / 10 + 0 /* nie -0 */).toFixed(1).replace('.', ',').replace('-', '−')} g`;
const NAMEN = ['christian', 'hildegard', 'viktor', 'micha', 'ramona'], plain = v => !!v && typeof v === 'object' && !Array.isArray(v), zahl = (v, a, z) => (Number.isFinite(v) ? Math.max(a, Math.min(z, Math.round(v * 10) / 10)) : a);
/** Ein gemerktes Bild aus einem Spielstand; null, wenn keiner darauf ist */
export function cleanBild(f) {
  if (!plain(f) || !Array.isArray(f.wer) || !Array.isArray(f.fotos)) return null;
  const wer = f.wer.filter(id => NAMEN.includes(id)).slice(0, 3), fotos = f.fotos.filter(plain).slice(0, 2).map(q => ({ nr: zahl(q.nr, 0, 1) | 0, tempo: zahl(q.tempo, 0, 200), h: zahl(q.h, -20, 100), g: zahl(q.g, -5, 9) }));
  return wer.length && fotos.length ? { wer, sitz: f.sitz ? 1 : 0, wahl: Math.min(fotos.length - 1, zahl(f.wahl, 0, 1) | 0), tag: zahl(f.tag, 0, 1e6) | 0, min: zahl(f.min, 0, 1739) | 0, fotos, ...(f.pappe && { pappe: true }) } : null;
}
/** Das Onride-Foto der letzten Fahrt mit Bahn x, oder null */
export const bildVon = (k, x) => k.s.pakete.bahnen?.bild?.[x] || null;
export const dasselbe = (a, b) => !!a && !!b && a.tag === b.tag && a.min === b.min && a.wahl === b.wahl && !a.pappe === !b.pappe;

const HAUT = ['#F0C8A0', '#C68C5E', '#8A5A3A', '#F6D8BC'], HAAR = ['#1E1A18', '#7A4A2E', '#C98A3C', '#C9C4BC', '#B03B2B'], fremde = new Map();
function fremd(n) { // ein gezeichneter Gast, 8 × 8 Kästchen
  let c = fremde.get(n); if (c || typeof document === 'undefined') return c || null; c = Object.assign(document.createElement('canvas'), { width: 40, height: 40 }); const g = c.getContext('2d'), R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x * 5, y * 5, w * 5, h * 5); }, haar = HAAR[Math.floor(rnd(n, 3) * 5)];
  R(['#6E8FA8', '#8A6A5A', '#5E7A5A'][n % 3], 0, 0, 8, 8); R(HAUT[Math.floor(rnd(n, 2) * 4)], 1, 1, 6, 7); R(haar, 0.6, 0, 6.8, 2.4); if (rnd(n, 4) > 0.5) { R(haar, 0.6, 0, 1.2, 6); R(haar, 6.2, 0, 1.2, 6); } R('#223A2C', 2.2, 3.4, 1, 1); R('#223A2C', 4.8, 3.4, 1, 1); R('#7A2438', 3, 5.2, 2, rnd(n, 5) > 0.4 ? 2 : 1);
  fremde.set(n, c); return c;
}
const BILDER = new Map(); // Gesichter und Pappkulissen, einmal geladen
const gesicht = (id, fertig) => (typeof id === 'number' ? fremd(id) : lade(`sprites/${id}.png`, fertig));
function lade(src, fertig) {
  let im = BILDER.get(src); if (!im) { im = new Image(); im.src = src; BILDER.set(src, im); }
  if (im.complete && im.naturalWidth) return im;
  im.addEventListener('load', fertig, { once: true }); return null;
}
// Hintergrund je Bahn: [oben, unten, was vorbeifliegt]
const GRUND = { dive: ['#2A3540', '#C96A3A', 'dampf'], mlc: ['#3B4A5A', '#B87A4A', 'dampf'], inka: ['#2C5A44', '#7FA84E', 'blatt'], familie: ['#6FB2C8', '#5E8A3E', 'blatt'], schweber: ['#8CCBE0', '#4C7F45', 'blatt'], flug: ['#0E1A33', '#2F6F8F', 'nordlicht'], eis: ['#0C1C30', '#4FA9C9', 'schnee'],
  turm: ['#7FB6D8', '#C9DDE3', 'wolke'], rafting: ['#1F2C3A', '#3F7F92', 'gischt'], grotte: ['#0F1822', '#2F5560', 'funke'], rundfahrt: ['#9FCBD8', '#5C97A8', 'wolke'], grabkammern: ['#2A1C10', '#C08A34', 'gold'], wildwasser: ['#7FBCD0', '#4C8F6A', 'gischt'], nordlicht: ['#0C1530', '#2E4E6E', 'nordlicht'] };
const WAGEN = { dive: ['#2B2B30', '#D0A243'], mlc: ['#8A4B2A', '#D0A243'], inka: ['#1F8C86', '#E0B23C'], familie: ['#6B4526', '#C9853C'], schweber: ['#8A5A2E', '#E0C27A'], flug: ['#D7E3EA', '#E2622B'], eis: ['#3A7FA8', '#DDF3FA'], turm: ['#B03B2B', '#E8E2D0'], rafting: ['#C9A03C', '#3A3A3A'], grotte: ['#5A3A22', '#A5743C'], rundfahrt: ['#7A2F26', '#E8DFC8'], grabkammern: ['#C99A2C', '#7A5A1A'], wildwasser: ['#7A4E28', '#C99A2C'], nordlicht: ['#7A2F26', '#E8DFC8'] };
const SCHRIFT = 'ui-monospace, Consolas, monospace';

export function maleFoto(cv, x, foto) {
  const b = BAHNEN[x], g = cv?.getContext?.('2d'); if (!b || !g || !foto) return;
  const f = cv.width / 192, hoch = cv.height > cv.width, W = cv.width / f, H = cv.height / f, aufnahme = foto.fotos[foto.wahl] || foto.fotos[0], von = foto.sitz ? 'hinten' : 'vorn', saat = hashStr(`${x}${foto.tag}${foto.min}${foto.wahl}`), noch = () => maleFoto(cv, x, foto);
  g.save(); g.scale(f, f); // gezeichnet wird auf 192 Punkte Breite; feiner aufgelöst bleibt die Schrift scharf
  g.imageSmoothingEnabled = false; g.fillStyle = '#F4E8C8'; g.fillRect(0, 0, W, H);
  const B = 5, w = W - 2 * B, h = hoch ? Math.round(w * 0.98) : H - 2 * B - 22, y0 = B; g.save(); g.beginPath(); g.rect(B, y0, w, h); g.clip(); g.translate(B, y0);
  if (foto.pappe) { // der Wagen aus Pappe vor der gemalten Kulisse: 56 × 44 Punkte, darin der Wagen ab Punkt 30
    const im = lade(`art/park/shops/foto-${x}.png`, noch), m = Math.max(w / 56, h / 44), X = (w - 56 * m) / 2, Y = h - 44 * m, kante = Y + 30 * m, n = foto.wer.length, gr = Math.min(kante * 0.8, 46 * m / n); g.fillStyle = '#3A3440'; g.fillRect(0, 0, w, h); if (im) g.drawImage(im, 4, 8, 56, 44, X, Y, 56 * m, 44 * m);
    foto.wer.forEach((id, i) => { const q = gesicht(id, noch), x1 = w / 2 + (i - (n - 1) / 2) * gr * 0.96 - gr / 2, y1 = kante - gr * 0.9 - (i % 2) * 4; g.fillStyle = '#1E2A22'; g.fillRect(x1 - 2, y1 - 2, gr + 4, gr + 4); if (q) g.drawImage(q, x1, y1, gr, gr); });
    if (im) g.drawImage(im, 12, 38, 40, 14, X + 8 * m, kante, 40 * m, 14 * m);
  } else fahrt();
  g.restore();
  g.fillStyle = '#1E2A22'; g.textBaseline = 'top'; const zeile = (t, y, s, fett) => { g.font = `${fett ? '700 ' : ''}${s}px ${SCHRIFT}`; while (g.measureText(t).width > w && s > 6) g.font = `${fett ? '700 ' : ''}${--s}px ${SCHRIFT}`; g.fillText(t, B, y); };
  const y1 = y0 + h + 4; zeile(b.name, y1, 10, true); zeile(foto.pappe ? 'Pappwagen · 0 km/h' : `${aufnahme.tempo} km/h · ${String(aufnahme.h).replace('-', '−')} m · ${gText(aufnahme.g)}`, y1 + 12, 9); if (hoch) zeile(`${hhmm(foto.min)} Uhr${foto.pappe ? '' : `, Sitz ${von}`}`, y1 + 24, 9);
  g.restore();
  function fahrt() {
  const [oben, unten, art] = GRUND[x], G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, oben); G.addColorStop(1, unten); g.fillStyle = G; g.fillRect(0, 0, w, h);
  const schnell = Math.min(1, aufnahme.tempo / 80), R = (c, X, Y, bb, hh) => { g.fillStyle = c; g.fillRect(Math.round(X), Math.round(Y), Math.round(bb), Math.round(hh)); };
  if (art === 'nordlicht') for (let i = 0; i < 26; i++) { const X = i / 26 * w, Y = h * 0.12 + Math.sin(i * 0.5 + saat) * h * 0.08; g.globalAlpha = 0.5; const N = g.createLinearGradient(0, Y, 0, Y + h * 0.4); N.addColorStop(0, i % 3 ? '#5BE0A0' : '#9C7BE0'); N.addColorStop(1, 'rgba(91,224,160,0)'); g.fillStyle = N; g.fillRect(X, Y, w / 26 + 1, h * 0.4); g.globalAlpha = 1; }
  for (let i = 0; i < 46; i++) { // verwischter Hintergrund: Striche, die auf die Mitte zulaufen
    const a = rnd(saat, i) * Math.PI * 2, r0 = w * (0.25 + rnd(saat, i, 1) * 0.5), l = 6 + schnell * 46 * rnd(saat, i, 2), cx = w / 2, cy = h * 0.42; g.globalAlpha = 0.18 + rnd(saat, i, 3) * 0.3; g.strokeStyle = rnd(saat, i, 4) < 0.5 ? '#FFFFFF' : '#0B1016'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * (r0 + l), cy + Math.sin(a) * (r0 + l)); g.stroke();
  } g.globalAlpha = 1;
  const n = foto.wer.length, gr = Math.min(h * 0.56, w / (n * 0.86)), luecke = Math.min(gr * 0.92, (w - gr) / Math.max(1, n - 1)), x0 = w / 2 - (n - 1) * luecke / 2, kipp = b.art === 'schiene' ? (rnd(saat, 9) - 0.5) * 0.34 : (rnd(saat, 9) - 0.5) * 0.12;
  g.save(); g.translate(w / 2, h * 0.5); g.rotate(kipp); g.translate(-w / 2, -h * 0.5);
  const [c1, c2] = WAGEN[x]; // Rückenlehnen
  foto.wer.forEach((id, i) => R('#14181E', x0 + i * luecke - gr * 0.44, h * 0.3, gr * 0.88, h * 0.5));
  foto.wer.forEach((id, i) => {
    const im = gesicht(id, noch), X = x0 + i * luecke, Y = h * 0.44 + (i % 2 ? 4 : 0), z = Math.max(-1, Math.min(1, (aufnahme.g - 1) / 3)), s = b.wasser || b.art === 'seil' ? 0 : z, arme = b.art === 'schiene' && id !== 'viktor'; // unter Last wird das Gesicht breit, im Fall lang
    if (arme) for (const q of [-1, 1]) { R('#1E2A22', X + q * gr * 0.42 - 4, h * 0.02, 9, h * 0.42); R(['#C0392B', '#3F7D4E', '#3A5A9A', '#8A5A2E', '#A0458A'][hashStr(id) % 5], X + q * gr * 0.42 - 3, h * 0.12, 7, h * 0.32); R('#E8B48C', X + q * gr * 0.42 - 3, h * 0.04, 7, 9); }
    g.save(); g.translate(X, Y); g.rotate((rnd(saat, i, 11) - 0.5) * 0.3 * (0.3 + schnell)); g.scale(1 + s * 0.16, 1 - s * 0.14); R('#1E2A22', -gr / 2 - 2, -gr / 2 - 2, gr + 4, gr + 4); if (im) g.drawImage(im, -gr / 2, -gr / 2, gr, gr); else R('#3FC1B0', -gr / 2, -gr / 2, gr, gr);
    if (schnell > 0.35) { g.globalAlpha = 0.28; if (im) g.drawImage(im, -gr / 2 + 3 + schnell * 4, -gr / 2, gr, gr); g.globalAlpha = 1; } g.restore();
  });
  R('#1E2A22', w * 0.04, h * 0.72, w * 0.92, h * 0.34); R(c1, w * 0.05, h * 0.735, w * 0.9, h * 0.34); R(c2, w * 0.05, h * 0.735, w * 0.9, 5); for (let i = 0; i < 9; i++) R(c2, w * (0.09 + i * 0.1), h * 0.86, 5, 5); // Bug des Wagens
  if (b.art === 'schiene') foto.wer.forEach((id, i) => { R('#1E2A22', x0 + i * luecke - gr * 0.3, h * 0.66, gr * 0.6, 8); R('#8B939B', x0 + i * luecke - gr * 0.3 + 1, h * 0.66 + 1, gr * 0.6 - 2, 5); }); // Bügel
  g.restore();
  const DAVOR = { gischt: ['#EAF8FC', 90], schnee: ['#FFFFFF', 60], blatt: ['#9CCB5A', 16], dampf: ['#E8E4DA', 34], gold: ['#F6D368', 46], funke: ['#FFC45A', 26], nordlicht: ['#FFFFFF', 26], wolke: ['#FFFFFF', 14] }[art];
  for (let i = 0; i < DAVOR[1]; i++) { const q = rnd(saat, i, 21), s = art === 'dampf' || art === 'wolke' ? 6 + q * 16 : 2 + q * 4; g.globalAlpha = art === 'dampf' || art === 'wolke' ? 0.2 : 0.85; R(DAVOR[0], rnd(saat, i, 22) * w, (art === 'gischt' ? 0.35 + 0.65 * rnd(saat, i, 23) : rnd(saat, i, 23)) * h, s, s); } g.globalAlpha = 1;
  }
}
