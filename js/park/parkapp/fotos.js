// Park-Welt, Paket „parkapp“: Onride-Fotos. Je große Achterbahn zwei Kameras (Auftrag Kapitel 12), dazu Grotte und Wildwasser mit einer. Gespeichert werden nur
// Bahn, Kamera, Tag, Uhrzeit und wer mitfuhr; das Bild malt sich daraus jedes Mal neu, mit den echten Gesichtern aus sprites/.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { BAHNEN, bahn, st, neu, jetzt, sag } from './daten.js';

const fahrten = (k, b) => (k.s.zaehler[`akt:bahnen-${b.id}-fahrt`] || 0) + (k.s.zaehler[`akt:parkapp-${b.id}-fahrt`] || 0);
/** Jede Minute: Ist eine Fahrt mit Kamera dazugekommen, liegen die Fotos in der App */
export function takt(k) {
  const s = st(k);
  for (const b of BAHNEN) {
    const n = fahrten(k, b); if (n === (s.zahl[b.id] || 0)) continue;
    const mehr = n > (s.zahl[b.id] || 0); s.zahl[b.id] = n; if (!mehr || !b.kam) continue;
    for (let c = 1; c <= b.kam; c++) s.fotos.push({ nr: neu(k), bahn: b.id, kam: c, tag: k.l.tag, min: jetzt(k), wer: k.team.slice(0, 4), chat: false });
    s.fotos = s.fotos.slice(-24); s.neu++;
    sag(k, `App: ${b.kam > 1 ? 'Zwei neue Onride-Fotos' : 'Ein neues Onride-Foto'} von ${b.name}.`);
  }
}
const KULISSE = { maschinen: ['#2A1A16', '#8A3B1E', '#F2994A'], hafen: ['#101C2E', '#2A4A5E', '#7FB2C9'], dschungel: ['#12301F', '#2F6B3A', '#A6C85A'], polar: ['#0C1433', '#1E3A6B', '#7CF0C0'] };
const bilder = new Map(), lade = id => { if (!bilder.has(id)) { const im = new Image(); im.src = `sprites/${id}.png`; bilder.set(id, im.decode().then(() => im, () => { bilder.delete(id); return null; })); } return bilder.get(id); };
/** Malt das Foto in eine Zeichenfläche von 160 × 110 Punkten */
export async function male(cv, f) {
  const g = cv.getContext('2d'), b = bahn(f.bahn), [dunkel, mittel, hell] = KULISSE[b.welt], S = hashStr(`${f.bahn}${f.kam}${f.nr}`) | 0, r = (i, j = 0) => rnd(S, i, j), W = 160, H = 110;
  const im = await Promise.all(f.wer.map(lade));
  g.imageSmoothingEnabled = false; g.fillStyle = dunkel; g.fillRect(0, 0, W, H);
  // Hintergrund: was hinter dem Zug vorbeifliegt, in Streifen auf den Betrachter zu
  for (let i = 0; i < 70; i++) { const a = r(i) * 6.283, d = 24 + r(i, 1) * 90, l = 8 + r(i, 2) * 26; g.fillStyle = r(i, 3) > 0.25 ? mittel : hell; for (let t = 0; t < l; t += 2) g.fillRect(Math.round(80 + Math.cos(a) * (d + t)), Math.round(42 + Math.sin(a) * (d + t) * 0.7), 2, 2); }
  if (b.welt === 'polar') for (let x = 0; x < W; x += 2) { const y = 14 + Math.sin(x / 13 + r(1) * 6) * 7; g.fillStyle = 'rgba(124,240,192,.35)'; g.fillRect(x, y, 2, 12); g.fillStyle = 'rgba(162,79,224,.3)'; g.fillRect(x, y + 10, 2, 8); }
  if (b.welt === 'maschinen') for (let i = 0; i < 26; i++) { g.fillStyle = i % 3 ? '#F2C94C' : '#FFF3C0'; g.fillRect(Math.round(r(i, 7) * W), Math.round(r(i, 8) * 80), 2, 2); }
  // Schiene und Wagen
  g.fillStyle = '#15161A'; g.fillRect(0, 100, W, 10); g.fillStyle = hell; g.fillRect(12, 99, 136, 2);
  const n = Math.max(1, f.wer.length), B = Math.min(40, 136 / n), x0 = 80 - n * B / 2, k = b.nass ? '#3A6EA5' : { maschinen: '#8E2F1E', hafen: '#6B4A2A', dschungel: '#4A5A2A', polar: '#2A5A8A' }[b.welt];
  g.fillStyle = '#0F1014'; g.fillRect(x0 - 8, 76, n * B + 16, 28); g.fillStyle = k; g.fillRect(x0 - 6, 80, n * B + 12, 22); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x0 - 6, 80, n * B + 12, 3);
  f.wer.forEach((wer, i) => {
    const cx = x0 + B * (i + 0.5), wild = f.kam === 1 ? 1 : 0.4, dy = Math.round((r(i, 20) - 0.5) * 10 * wild), rot = (r(i, 21) - 0.5) * 0.5 * wild, arme = r(i, 22) < (f.kam === 1 ? 0.6 : 0.25), y = 46 + dy, s = Math.min(34, B - 3);
    g.fillStyle = '#0F1014'; g.fillRect(cx - s * 0.42, y + s * 0.42, s * 0.84, 34); g.fillStyle = ['#C4622D', '#2B6FD1', '#2F8F4E', '#9A4FC0'][i % 4]; g.fillRect(cx - s * 0.42 + 1, y + s * 0.42 + 1, s * 0.84 - 2, 33);
    if (arme) for (const v of [-1, 1]) { g.fillStyle = '#E8B48A'; g.fillRect(Math.round(cx + v * s * 0.55) - 2, y - 26, 5, 34); g.fillRect(Math.round(cx + v * s * 0.55) - 3, y - 31, 7, 6); }
    g.save(); g.translate(Math.round(cx), Math.round(y)); g.rotate(rot); g.fillStyle = '#0F1014'; g.beginPath(); g.arc(0, 0, s / 2 + 2, 0, 7); g.fill(); g.beginPath(); g.arc(0, 0, s / 2, 0, 7); g.clip();
    if (im[i]) g.drawImage(im[i], -s / 2, -s / 2, s, s * (f.kam === 1 ? 1.12 : 1)); else { g.fillStyle = '#E8B48A'; g.fillRect(-s / 2, -s / 2, s, s); } g.restore();
    g.fillStyle = '#22252B'; g.fillRect(cx - s * 0.5, 72, s, 5); g.fillStyle = '#F2C94C'; g.fillRect(cx - s * 0.5, 72, s, 2); // Bügel
  });
  if (b.nass) for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? '#CFEFFF' : '#7FC4E8'; const h = 2 + r(i, 31) * 3; g.fillRect(Math.round(r(i, 30) * W), Math.round(50 + r(i, 32) * 56), h, h); }
  for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; const x = r(i, 40) < 0.5 ? 0 : W - 26, y = Math.round(r(i, 41) * 90); g.fillRect(x, y, 14 + r(i, 42) * 12, 1); } // Fahrtwind
}
const SPRUCH = [
  f => `${f.length > 1 ? 'Alle' : 'Einer'} mutig, ${f.length > 1 ? 'keiner' : 'er'} gibt es zu.`, () => 'Kurz vor dem Schrei.', () => 'Kurz nach dem Schrei.', () => 'Die Brille ist noch da. Glückwunsch.', () => 'Genau hier hat jemand „war doch gar nichts“ gesagt.', () => 'Das Passfoto fürs nächste Mal.',
];
export const spruch = f => (f.wer.includes('viktor') && f.nr % 2 ? 'Viktor hat sich umgedreht. Er wollte sehen, ob das Wasser nachkommt.' : SPRUCH[f.nr % SPRUCH.length](f.wer));
