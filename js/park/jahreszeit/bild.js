// Park-Welt, Paket „jahreszeit“: was man davon sieht. Das Rad im Büro; am Verteilerplatz das Beet, die Leine, die Kürbisse oder der Baum und ein Tuch mit dem Namen;
// Blütenblätter, Glühwürmchen, Laub oder Funkeln über dem ganzen Park; in der Sommernacht Laternen auf den Kanälen. Bleibt der Park länger auf, bleiben die Laternen hell.
import { rnd } from '../../ibiza/kern.js';
import { fahrt } from '../sim/bahnen/index.js';
import { parkuhr } from '../simwelt.js';
import { JAHR, jahr, werk, NAECHSTE } from './jahr.js';

const RAD = [270.5, 192.7], WERK = [268.5, 375], TUCH = [269.6, 378.2] /* zwischen dem Mitmach-Stück und Frau Lohse: weiter oben liegen die Schienen der Bahn darüber, weiter rechts eine Baumkrone */, FELD = 1.28, SPUKPLATZ = [[253.5, 300.5], [198.5, 350.5], [280.5, 385.5], [265.5, 363.5]]; // da spuken die Zusatzkräfte: grünes Licht von unten
const drin = (V, x, y, r = 3) => x > V.x0 - r && x < V.x1 + r && y > V.y0 - r && y < V.y1 + r;
const bild = (g, c, name, x, y, s) => { const src = `art/park/jahreszeit/${name}.png`, im = c.v.img?.(src); if (im) g.drawImage(im, Math.round(x * c.TILE - s / 2), Math.round(y * c.TILE - s), s, s); else c.v.loadImg?.(src); };
const dunkel = c => c.L.min >= 1050 || c.L.min < 450;
// Platz i des Mitmach-Stücks in Feldern: Beet und Kürbisse in zwei Reihen, Lampions an der Leine, Kugeln am Baum
const stelle = (id, i) => (id === 'sommer' ? [WERK[0] + 0.8 + i * 1.05, WERK[1] + 0.3 + Math.sin((i + 0.5) / NAECHSTE * Math.PI) * 0.7] : id === 'winter' ? [WERK[0] + 4 + [-0.5, 0.6, -1, 0, 1.1, -1.4, 0.4, 1.6][i], WERK[1] - [3.2, 2.6, 1.9, 1.7, 1.5, 0.6, 0.5, 0.4][i]] : [WERK[0] + 1 + (i % 4) * 1.9, WERK[1] + (i < 4 ? 0 : 1.5)]);
const LAUB = { fruehling: ['#F7B6CC', '#FFE3EC', '#F28FB0'], halloween: ['#D9772B', '#B5532E', '#E2A33A'], winter: ['#FFFFFF', '#DFF2FF', '#FFE9A8'], sommer: ['#FFF3A0', '#E9FF9A', '#FFE27A'] };
const N0 = 64, laterne = i => i * 460 / N0 + (i * 37) % 5; // Laternen auf dem Kanal: Meter auf der Runde der Hafenrundfahrt
const treibt = (c, i) => { const p = fahrt('hafenrundfahrt', (laterne(i) + c.t / 1000 * 0.35) % 460).ort, w = Math.sin(c.t / 1900 + i * 2.3); return [p[0] / FELD + w * 0.5 + (i % 3 - 1) * 0.9, p[1] / FELD + Math.cos(c.t / 2300 + i) * 0.4 + (i % 2 ? 0.7 : -0.7)]; };
let gemerkt = null; // je Bild einmal gerechnet, Boden und Licht brauchen dieselben Stellen
const schwimmt = c => (gemerkt?.t === c.t ? gemerkt.l : (gemerkt = { t: c.t, l: Array.from({ length: laternen(c) }, (_, i) => treibt(c, i)) }).l);
const laternen = c => N0 + werk(c.s, 'wasser').length, nachtLicht = c => c.L.min >= 1110 && c.L.min < 1500;

// Der Baum steht: Wer dahinter steht, wird verdeckt
const BAUM = 1.8, davor = c => (c.u?.y ?? 0) < WERK[1] + BAUM - 0.2;
function baum(g, c, jetzt, vorher) { vorher?.(); if (!jetzt) return; bild(g, c, 'baum', WERK[0] + 4, WERK[1] + BAUM, 208); werk(c.s, 'winter').forEach((art, i) => { const [a, b] = stelle('winter', i); bild(g, c, `winter-${art}`, a, b + BAUM - 0.3, 26); }); }

export const schicht = {
  id: 'jahreszeit-bild', karten: ['park', 'park-gaenge'],
  boden(g, c) {
    const T = c.TILE, V = c.view, z = jahr(c.s), R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    if (c.karte === 'park-gaenge') { // das Jahresrad: fünf Felder, ein Zeiger, eine Kurbel
      if (!drin(V, ...RAD)) return;
      JAHR.slice(1).forEach((q, i) => { if (q.id === z.id) return; const [x, y] = [271.8 + (i % 2) * 1.05, 193.9 - (i >> 1) * 0.75]; bild(g, c, 'kiste', x, y, 32); R(q.farbe, x * T - 5, y * T - 18, 10, 5); }); // vier Kisten: Was gerade läuft, ist ausgepackt
      const x = RAD[0] * T, y = RAD[1] * T, r = 30; R('#3A2A1E', x - 5, y, 10, 38); R('#5E4430', x - 24, y + 34, 48, 7);
      JAHR.forEach((q, i) => { g.fillStyle = q.farbe; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, (i - 0.5) / 5 * Math.PI * 2 - Math.PI / 2, (i + 0.5) / 5 * Math.PI * 2 - Math.PI / 2); g.closePath(); g.fill(); });
      g.strokeStyle = '#3A2A1E'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); const a = JAHR.indexOf(z) / 5 * Math.PI * 2; g.save(); g.translate(x, y); g.rotate(a); R('#1E2A22', -3, -26, 6, 30); R('#F4EFE4', -1, -24, 2, 20); g.restore(); R('#C9A24A', x - 5, y - 5, 10, 10); R('#8A5D36', x + 28, y - 3, 14, 5); R('#C9A24A', x + 38, y - 10, 6, 10); return;
    }
    if (z.id === 'februar') return;
    if (nachtLicht(c) && z.id === 'sommer' && V.x0 < 205 && V.x1 > 118 && V.y0 < 222) for (let i = laternen(c) - 1; i >= 0; i--) { const [x, y] = schwimmt(c)[i]; if (!drin(V, x, y, 1)) continue; const X = x * T, Y = y * T, e = i >= N0; R('rgba(255,190,90,.25)', X - 5, Y + 10, 10, 12); R('#5E3A20', X - 9, Y + 6, 18, 4); R(e ? '#FF9EC0' : '#FFD27A', X - 7, Y - 9, 14, 15); R('#FFF6D8', X - 3, Y - 4, 6, 8); R('#8A5D36', X - 8, Y - 11, 16, 2); }
    if (!drin(V, WERK[0] + 4, WERK[1], 10)) return;
    const [x, y] = [WERK[0] * T, WERK[1] * T], l = werk(c.s, z.id);
    if (z.id === 'fruehling') { R('#3A2A1E', x, y - 22, 8 * T, 3.1 * T); R('#5B4030', x + 4, y - 18, 8 * T - 8, 3.1 * T - 8); for (let i = 0; i < 26; i++) R(i % 2 ? '#4C3426' : '#6B4C38', x + 10 + (i * 53) % (8 * T - 24), y - 12 + (i * 29) % (3.1 * T - 22), 6, 3); }
    if (z.id === 'halloween') { for (let i = 0; i < 2; i++) { R('#4A3524', x, y + 2 + i * 1.5 * T, 8 * T, 10); R('#7A5A3C', x, y - 2 + i * 1.5 * T, 8 * T, 6); } }
    if (z.id === 'sommer') { for (const q of [0.2, 8.6]) { R('#3A2A1E', x + q * T, y - T, 6, 2.6 * T); R('#C9A24A', x + q * T - 2, y - 1.1 * T, 10, 6); } for (let i = 0; i <= 42; i++) R('#2A2420', x + (0.3 + i * 0.2) * T, y + (-0.85 + Math.sin(i / 42 * Math.PI) * 0.7) * T, 7, 2); }
    if (z.id === 'winter') return baum(g, c, !davor(c), tuch);
    l.forEach((art, i) => { const [a, b] = stelle(z.id, i); bild(g, c, `${z.id}-${art}`, a, b + (z.id === 'sommer' ? 0.55 : 0.5), z.id === 'halloween' ? 46 : 40); });
    for (let i = l.length; i < NAECHSTE; i++) if (z.id === 'fruehling' || z.id === 'halloween') { const [a, b] = stelle(z.id, i); R('rgba(0,0,0,.28)', a * T - 8, b * T + 4, 16, 6); }
    tuch();
    function tuch() {
    const [a, b] = TUCH, w = 6.4 * T, h = 1.2 * T, X = a * T - w / 2, Y = b * T - h / 2; R('rgba(6,10,14,.3)', X + 4, Y + 8, w, h); R('#1E2A22', X - 3, Y - 3, w + 6, h + 6); R(z.farbe, X, Y, w, h); R('rgba(255,255,255,.35)', X, Y, w, 4); for (const q of [0, 1]) R('#3A2A1E', X + q * w - 4, Y - 8, 8, h + 34);
      g.save(); g.font = `700 ${Math.min(25, 350 / z.name.length)}px "Pixelify Sans", ui-monospace, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1E2A22'; g.fillText?.(z.name, a * T, b * T + 3); g.restore(); // auf dem Tuch, nicht darüber: Ist das Tuch nicht im Bild, steht auch kein Name am Himmel
    }
  },
  kronen(g, c) {
    const z = jahr(c.s), T = c.TILE, V = c.view; if (z.id === 'februar' || c.karte === 'park-gaenge') return;
    if (z.id === 'winter' && drin(V, WERK[0] + 4, WERK[1], 6)) { if (davor(c)) baum(g, c, true); else { g.save(); g.beginPath(); g.rect(WERK[0] * T, (WERK[1] - 3) * T, 8 * T, 3.2 * T); g.clip(); baum(g, c, true); g.restore(); } } // die Spitze ragt immer über die Schienen
    if (V.x1 - V.x0 > 46 || (z.id === 'sommer' && !dunkel(c))) return; // von weit oben ist das nur Rauschen; Glühwürmchen gibt es erst in der Dämmerung
    const F = LAUB[z.id], t = c.t / 1000, faellt = z.id === 'fruehling' || z.id === 'halloween';
    for (let X = Math.floor(V.x0 / 4); X <= V.x1 / 4; X++) for (let Y = Math.floor(V.y0 / 4); Y <= V.y1 / 4; Y++) { const s = X * 7919 + Y * 104729, a = rnd(s, 1), b = rnd(s, 2), f = F[Math.floor(rnd(s, 3) * 3)];
      if (faellt) { const p = (t * (0.09 + a * 0.05) + b) % 1, x = (X + a) * 4 + Math.sin(t * 1.1 + b * 9) * 0.8 + p * 1.4, y = (Y + p) * 4, d = Math.sin(t * 3 + a * 9) > 0; g.globalAlpha = Math.min(1, p * 6, (1 - p) * 6) * 0.9; g.fillStyle = f; g.fillRect(Math.round(x * T), Math.round(y * T), d ? 8 : 5, d ? 4 : 6); }
      else { const x = (X + a) * 4 + Math.sin(t * 0.5 + b * 20) * (z.id === 'sommer' ? 1.3 : 0), y = (Y + b) * 4 + Math.cos(t * 0.4 + a * 20) * (z.id === 'sommer' ? 0.9 : 0), p = Math.sin(t * (1.2 + a) + b * 30); if (p < 0.15) continue; g.globalAlpha = p * 0.95; g.fillStyle = f; const q = z.id === 'winter' ? 3 : 4; g.fillRect(Math.round(x * T), Math.round(y * T), q, q); if (z.id === 'winter' && p > 0.8) { g.fillRect(Math.round(x * T) - 4, Math.round(y * T) + 1, 11, 1); g.fillRect(Math.round(x * T) + 1, Math.round(y * T) - 4, 1, 11); } } }
    g.globalAlpha = 1;
  },
  licht(c) {
    const z = jahr(c.s), V = c.view, l = []; if (z.id === 'februar' || c.karte === 'park-gaenge' || !dunkel(c)) return l;
    if (drin(V, WERK[0] + 4, WERK[1], 10)) { if (z.id === 'winter') l.push([WERK[0] + 4, WERK[1] + 0.2, 5, [1, 0.88, 0.6], 0.95]); if (z.id === 'sommer' || z.id === 'halloween') werk(c.s, z.id).forEach((_, i) => l.push([...stelle(z.id, i), 2.3, z.id === 'sommer' ? [1, 0.85, 0.5] : [1, 0.62, 0.25], 0.85])); l.push([...TUCH, 5, [1, 0.92, 0.75], 0.7]); }
    if (z.id === 'halloween' && c.L.min >= 1060 && c.L.min < 1380) for (const [x, y] of SPUKPLATZ) if (drin(V, x, y, 12)) for (const [a, b, r] of [[0, 0, 7], [-7, 4, 4.5], [7, -4, 4.5], [5, 7, 4.5], [-6, -6, 4.5]]) l.push([x + a, y + b + Math.sin(c.t / 700 + a) * 0.3, r, [0.62, 1, 0.55], 0.5 + 0.12 * Math.sin(c.t / 430 + a * 3)]);
    if (z.id === 'sommer' && nachtLicht(c)) for (let i = laternen(c) - 1; i >= 0; i--) { const p = schwimmt(c)[i]; if (drin(V, ...p, 2)) l.push([...p, 3, i >= N0 ? [1, 0.6, 0.75] : [1, 0.8, 0.45], 0.85]); }
    return l;
  },
  hell(l, L, karte) { // Der Park hat länger auf (Jahreszeit oder Leitstand): Laternen und Feuer brennen voll, die Pumpen laufen, bis der Letzte draußen ist
    return karte === 'park' && !l.ohneStrom && L.min >= 1190 && L.min < schicht.zu ? { ...l, lampen: Math.max(l.lampen || 0, 1), feuer: Math.max(l.feuer || 0, 1), ruhe: 0 } : l;
  },
  zu: 1200,
  takt(c) { const m = Math.floor(c.L.min); if (m !== schicht.m) { schicht.m = m; schicht.zu = (c.kx && parkuhr(c.kx())?.zu) ?? jahr(c.s).zeit[1]; } },
};
