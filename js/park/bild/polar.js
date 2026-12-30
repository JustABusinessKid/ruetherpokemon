// Park-Welt, Bildschicht „polar“: das bewegte Polarlicht unter der Hallendecke, Atemwolken im Schneedorf, die Klimaschleuse und das Kühlhaustor, die Stationen des Forschungslagers.
// Das Polarlicht ist eine eigene kleine Zeichenfläche (ein Fünftel der Auflösung, elfmal je Sekunde), die der Browser weich über das Bild zieht (mix-blend-mode: screen). Sie hängt an der Decke:
// Beim Gehen zieht sie etwas schneller vorbei als der Boden. Auf den Boden fällt ihr Schein als wandernde Farbflecke der Lichtkarte. Nichts blinkt; prefers-reduced-motion: alles steht.
import * as Gaeste from '../besucher/bild.js';
import * as F from '../../ibiza/figuren.js';
import { rnd, hashStr } from '../../ibiza/kern.js';
import { sanft } from './leben.js';
import { decke } from '../polar/decke.js';
import { anteil, SCHLEUSE, aussenGrad, gradSchleuse } from '../polar/kaelte.js';
import { glut, uebergang } from '../polar/klang.js';
import { zeig } from '../polar/lager.js';
import { P, beiMaschinen } from '../polar/grund.js';
import { park, schluss } from '../simwelt.js';

const H = 'park-polarhalle', T = 32, N = hashStr('polar-bild'), klemm = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), DOM = typeof document !== 'undefined';
const S = { el: null, ab: -1e9, D: null, strom: 'an', stromAb: 0, fuchs: null, ruhig: false, koepfe: [], koepfeAb: 0, wegAb: 0, dunkel: 0, glut: 0, bohrN: 0, bohrAb: 0 };
const flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h }), vorrat = new Map(), hol = (k, f) => { if (!vorrat.has(k)) vorrat.set(k, f()); return vorrat.get(k); };

// ---------- Farben: unten die scharfe helle Kante, nach oben in die nächste Farbe hinein ----------
const VERLAUF = {
  gruen: [[0, '60,255,160,0'], [0.05, '150,255,200,.95'], [0.16, '70,245,165,.75'], [0.42, '40,190,190,.42'], [0.72, '90,110,235,.2'], [1, '120,70,220,0']],
  blau: [[0, '80,190,255,0'], [0.05, '170,235,255,.95'], [0.18, '70,170,255,.75'], [0.46, '70,110,245,.44'], [0.76, '120,80,235,.2'], [1, '130,60,210,0']],
  violett: [[0, '255,120,230,0'], [0.05, '255,190,245,.9'], [0.18, '205,110,255,.72'], [0.46, '130,90,250,.44'], [0.76, '70,120,240,.2'], [1, '40,140,220,0']],
};
const SCHEIN = { gruen: [0.34, 1, 0.68], blau: [0.36, 0.66, 1], violett: [0.74, 0.46, 1] }, NEBEN = { gruen: 'violett', blau: 'gruen', violett: 'blau' };
const strahl = f => hol(`s-${f}`, () => { const c = flaeche(1, 64), g = c.getContext('2d'), v = g.createLinearGradient(0, 64, 0, 0); for (const [k, x] of VERLAUF[f]) v.addColorStop(k, `rgba(${x})`); g.fillStyle = v; g.fillRect(0, 0, 1, 64); return c; });
// ---------- Vorhänge: ein Band je dreizehn Felder, x in Feldern der Decke. Jedes Band ist eine Linie mit Falten: Wo sie auf sich selbst zurückläuft, liegen die Strahlen dicht und es wird hell ----------
const ABSTAND = 13, WIE = { ruhig: { hub: 1.3, hoch: 9.5, falte: 0.55, strahl: 0.5, tempo: 0.6 }, vorhang: { hub: 1.9, hoch: 12.5, falte: 1.05, strahl: 0.8, tempo: 1 }, welle: { hub: 3.6, hoch: 8.5, falte: 0.8, strahl: 0.45, tempo: 1.9 } };
export const fuss = (form, i, x, t) => { const w = WIE[form] || WIE.ruhig, s = t / 1000 * w.tempo; return i * ABSTAND + 7 + w.hub * (Math.sin(x / 7.3 + s / 5.2 + i * 1.9) + 0.55 * Math.sin(x / 3.1 - s / 3.7 + i * 4.3)) + (form === 'welle' ? 1.6 * Math.sin(x / 11 + s / 2.6 + i) : 0); };
const kraft = (form, i, x, t) => klemm(0.66 + 0.46 * Math.sin(x / 9.7 - t / 1000 * 0.09 * (WIE[form]?.tempo || 1) + i * 2.6)); // Lücken, die wandern
export const BAND = 1.22; // so viel schneller zieht die Decke vorbei
function vorhaenge(g, w, h, c, form, farbe, a, t) {
  const W = WIE[form]; if (!W || a < 0.02) return;
  const je = 5 / (c.v.zoom * T), fx0 = c.v.cam.x / T * BAND - w / 2 * je, fy0 = c.v.cam.y / T * BAND - h / 2 * je, s = t / 1000 * W.tempo, dx = Math.max(0.09, je * 0.62);
  for (let i = Math.floor((fy0 - 6) / ABSTAND) - 1; i * ABSTAND < fy0 + h * je + 16; i++) {
    const neben = (i % 3 + 3) % 3 === 1, bild = strahl(neben ? NEBEN[farbe] : farbe), stark = neben ? 0.62 : 1;
    for (let n = Math.floor((fx0 - 5) / dx); n * dx < fx0 + w * je + 5; n++) { // n hängt an der Decke: Beim Gehen wandern die Strahlen nicht
      const q = n * dx, k0 = kraft(form, i, q, t); if (k0 < 0.05) continue;
      const f1 = q * 0.86 + s * 0.13 + i * 2.2, f2 = q * 2.05 - s * 0.19 + i * 3.1, fx = q + W.falte * (Math.sin(f1) + 0.45 * Math.sin(f2)), X = (fx - fx0) / je; if (X < -8 || X > w + 8) continue;
      const y = fuss(form, i, q, t) + W.falte * (0.75 * Math.cos(f1) + 0.3 * Math.cos(f2)), r = 0.5 + 0.5 * Math.sin(q * 4.3 + Math.sin(q * 1.7 + s / 2.3) * 2.4 + s * 0.42), lang = W.hoch * (0.55 + 0.3 * Math.sin(q * 0.7 + s / 4 + i * 2) + 0.25 * r) / je;
      g.globalAlpha = Math.min(1, a * k0 * stark * (1 - W.strahl * (1 - r * r)) * 0.4); g.setTransform(1, 0, (X / w - 0.5) * 0.36, 1, X, (y - fy0) / je); g.drawImage(bild, -0.7, -lang, 1.4, lang); // die Strahlen laufen nach oben zusammen
      if (n % 5 === 0) { g.globalAlpha *= 0.3; g.drawImage(bild, -7, -lang * 1.25, 14, lang * 1.32); } // weicher Schein dahinter
    }
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function krone(g, w, h, c, a, t) { // Strahlen aus einem Punkt über dem Ring
  if (a < 0.02) return;
  const je = 5 / (c.v.zoom * T), x = ((71 - c.v.cam.x / T) * 0.5) / je + w / 2, y = ((68 - c.v.cam.y / T) * 0.5) / je + h * 0.4, F3 = ['gruen', 'blau', 'violett'], n = 117;
  for (let i = 0; i < n; i++) {
    const s = t / 1000, l = (0.45 + 0.4 * Math.sin(i * 2.4 + s * 0.35) + 0.25 * Math.sin(i * 0.37 - s * 0.2)) * Math.hypot(w, h) * 0.5, k = 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(i * 5.3 + s * 0.6)); if (l < 6) continue;
    g.save(); g.translate(x, y); g.rotate(i / n * Math.PI * 2 + Math.sin(s / 6 + i) * 0.03); g.scale(1, -1); g.globalAlpha = a * k * 0.42; const b = strahl(F3[Math.floor(i / 9 + s / 14) % 3]), r = 11 + 3.5 * Math.sin(i / n * Math.PI * 6 + s / 5) + 2 * Math.sin(i * 0.9 + s / 3); g.drawImage(b, -0.9, -r - l, 1.8, l); g.globalAlpha *= 0.28; g.drawImage(b, -3.5, -r * 0.8 - l, 7, l); g.restore(); // hell in der Mitte, nach außen läuft es aus
  }
}
const DACH = [[2, 20, 17, 40, 0.9], [41, 19, 52, 24, 0.9], [2, 80, 22, 87, 0.9], [80, 0, 85, 13, 0.95], [68, 18, 84, 35, 0.45], [75, 56, 81, 60, 0.85]]; // Räume mit eigener Decke in der Halle: Dort steht das Licht nicht
function maleDecke(c) {
  const eltern = c.v?.lichtEl?.himmel?.parentNode; if (!DOM || !eltern) return;
  if (S.el?.parentNode !== eltern) { S.el?.remove(); S.el = document.createElement('canvas'); S.el.className = 'q-himmel pw-polar-decke'; S.el.setAttribute('aria-hidden', 'true'); eltern.insertBefore(S.el, c.v.lichtEl.himmel); S.ab = -1e9; }
  if (c.echt - S.ab < (S.ruhig ? 1500 : 88 * Math.max(1, 0.5 / c.v.zoom)) && /* weit herausgezoomt sind es viel mehr Strahlen: seltener */ c.echt >= S.ab && !(S.ruhig && S.sig !== `${Math.round(c.v.cam.x)},${Math.round(c.v.cam.y)}`)) return;
  S.ab = c.echt; S.sig = `${Math.round(c.v.cam.x)},${Math.round(c.v.cam.y)}`;
  const vw = eltern.clientWidth, vh = eltern.clientHeight, w = Math.max(1, Math.ceil(vw / 5)), h = Math.max(1, Math.ceil(vh / 5)), D = S.D; if (!D) return;
  if (S.el.width !== w || S.el.height !== h) { S.el.width = w; S.el.height = h; }
  const g = S.el.getContext('2d'), t = S.ruhig ? 60_000 : c.L.ms % 1e8; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h);
  S.el.style.opacity = (0.85 * D.an).toFixed(2); if (D.an < 0.02) return;
  g.globalCompositeOperation = 'lighter';
  for (const [q, a] of [[D.vorher, 1 - D.k], [D, D.k]]) q.form === 'krone' ? krone(g, w, h, c, a, t) : vorhaenge(g, w, h, c, q.form, q.farbe, a, t);
  g.globalCompositeOperation = 'destination-out'; const je = c.v.zoom * T / 5;
  const W = c.v.st.w || 85, HO = c.v.st.h || 88;
  for (const [x0, y0, x1, y1, a] of [...DACH, [-200, -200, W + 200, 0, 1], [-200, HO, W + 200, HO + 200, 1], [-200, 0, 0, HO, 1], [W, 0, W + 200, HO, 1]]) { const X = (x0 - c.v.cam.x / T) * je + w / 2, Y = (y0 - c.v.cam.y / T) * je + h / 2; if (X > w || Y > h || X + (x1 - x0) * je < 0 || Y + (y1 - y0) * je < 0) continue; g.globalAlpha = a; g.fillStyle = '#000'; g.fillRect(X, Y, (x1 - x0) * je, (y1 - y0) * je); }
  const u = c.u; if (u) { const X = (u.x - c.v.cam.x / T) * je + w / 2, Y = (u.y - c.v.cam.y / T) * je + h / 2, r = 3.4 * je; g.globalAlpha = 0.6; g.drawImage(loch(), X - r, Y - r, 2 * r, 2 * r); } // vor den Gesichtern tritt es zurück
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
}
const rund = (key, stufen) => hol(key, () => { const c = flaeche(64, 64), g = c.getContext('2d'), v = g.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [k, x] of stufen) v.addColorStop(k, `rgba(${x})`); g.fillStyle = v; g.fillRect(0, 0, 64, 64); return c; });
const loch = () => rund('loch', [[0, '0,0,0,1'], [0.4, '0,0,0,.85'], [1, '0,0,0,0']]);
// Schein auf dem Boden: Flecken unter den Vorhängen, dazu warme Lampen in den beheizten Räumen
const LAMPEN = [[4, 24], [13, 24], [8, 30], [4, 35], [13, 36], [46, 21.5], [50, 21.5], [42.5, 20.5], [6, 83], [12, 83], [18, 83], [82, 3], [82, 7.5], [82, 11.5]].map(([x, y]) => [x, y, 6.5, [1, 0.82, 0.56], 0.95]);
const LAGER = [[74.4, 64.6, 6, [1, 0.6, 0.18], 0.95], [70, 64.6, 3.2, [1, 0.66, 0.26], 0.85], [79, 64.6, 3.2, [1, 0.66, 0.26], 0.85], [77.5, 58, 3.6, [0.5, 1, 0.7], 0.6], [77.5, 68.5, 3, [1, 0.96, 0.86], 0.6], [55.5, 71, 7, [0.8, 0.9, 1], 0.55], [55.5, 58, 6, [0.8, 0.9, 1], 0.45], [62.5, 72.5, 2.6, [1, 0.82, 0.56], 0.8], [49.5, 73, 2.6, [1, 0.82, 0.56], 0.8], [45, 12, 7, [0.8, 0.9, 1], 0.4], [43.5, 2, 4, [1, 0.9, 0.7], 0.8], [77, 26, 8, [0.5, 0.8, 1], 0.7], [71, 28, 6, [0.5, 0.8, 1], 0.6]];
const drin = (v, x, y, r) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;
function lichter(c) {
  const v = c.view, D = S.D, out = [];
  if (!c.hell?.ohneStrom) for (const q of LAMPEN) if (drin(v, q[0], q[1], q[2])) out.push(q);
  if (!c.hell?.ohneStrom) for (const q of LAGER) if (drin(v, q[0], q[1], q[2])) out.push(q);
  if (!D || D.an < 0.05) return out;
  const t = S.ruhig ? 60_000 : c.L.ms % 1e8, q = D.k > 0.5 ? D : D.vorher, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2;
  if (q.form === 'krone') { for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + t / 9000, f = ['gruen', 'blau', 'violett'][i % 3]; out.push([71 + Math.cos(a) * 6, 70 + Math.sin(a) * 5, 6, SCHEIN[f], 0.6 * D.an]); } return out; }
  for (let i = Math.floor((v.y0 - 6) / ABSTAND); i * ABSTAND < v.y1 + 4; i++) for (let x = Math.floor(v.x0 / 4) * 4; x < v.x1 + 4; x += 4) {
    const dx = cx * (BAND - 1), dy = cy * (BAND - 1), k = kraft(q.form, i, x + dx, t), y = fuss(q.form, i + Math.round(dy / ABSTAND), x + dx, t) - dy + 1.5; if (k < 0.25 || y < v.y0 - 5 || y > v.y1 + 5) continue;
    out.push([x, y, 5.2, SCHEIN[((i + Math.round(dy / ABSTAND)) % 3 + 3) % 3 === 1 ? NEBEN[q.farbe] : q.farbe], Math.round(k * 4) / 4 * 0.5 * D.an]);
  }
  return out;
}
// LED-Sterne der Decke und Glitzern im Eis: je Zelle eins, Ort und Takt aus der Stelle
function sterne(g, c) {
  const v = c.view, cx = (v.x0 + v.x1) / 2, cy = (v.y0 + v.y1) / 2, ox = cx * 0.1, oy = cy * 0.1, t = S.ruhig ? 0 : c.t;
  for (let y = Math.floor((v.y0 + oy) / 3); y * 3 < v.y1 + oy; y++) for (let x = Math.floor((v.x0 + ox) / 3); x * 3 < v.x1 + ox; x++) {
    const z = rnd(x, y, N); if (z > 0.62) continue;
    g.globalAlpha = 0.35 + 0.4 * Math.sin(t / 1900 + z * 60); if (g.globalAlpha < 0.12) continue; g.fillStyle = z < 0.08 ? '#BFF7DC' : z < 0.16 ? '#D9C8FF' : '#EAF4FF';
    const fx = x * 3 + rnd(x, y, N + 1) * 3 - ox, fy = y * 3 + rnd(x, y, N + 2) * 3 - oy; if (DACH.some(q => q[4] > 0.8 && fx > q[0] && fx < q[2] && fy > q[1] && fy < q[3])) continue;
    const X = Math.round(fx * T), Y = Math.round(fy * T), s = z < 0.1 ? 3 : 2; g.fillRect(X, Y, s, s); if (s === 3) { g.globalAlpha *= 0.4; g.fillRect(X - 3, Y + 1, 9, 1); g.fillRect(X + 1, Y - 3, 1, 9); }
  }
  g.globalAlpha = 1;
}
function glitzern(g, c) {
  const v = c.view, t = S.ruhig ? 0 : c.t;
  for (let y = Math.floor(v.y0 / 2); y * 2 < v.y1; y++) for (let x = Math.floor(v.x0 / 2); x * 2 < v.x1; x++) {
    const z = rnd(x, y, N + 5); if (z > 0.4) continue; const k = Math.sin(t / 2600 + z * 90); if (k < 0.72) continue;
    g.globalAlpha = (k - 0.72) * 3; g.fillStyle = '#F2FBFF'; const X = Math.round((x * 2 + z * 5 % 2) * T), Y = Math.round((y * 2 + z * 11 % 2) * T); g.fillRect(X - 2, Y, 5, 1); g.fillRect(X, Y - 2, 1, 5);
  }
  g.globalAlpha = 1;
}

// ---------- Brunas Wagen auf dem Dorfplatz: Bild, Dampf aus dem Topf ----------
const WAGEN = [394.5, 236.7], BILD_W = 'art/park/polar/wagen.png';
function wagen(g, c) {
  if (c.L.min < 540 || c.L.min >= 1270 || !drin(c.view, ...WAGEN, 3)) return;
  const im = c.v?.img?.(BILD_W), X = Math.round(WAGEN[0] * T), Y = Math.round(WAGEN[1] * T); if (!im) return void c.v?.loadImg?.(BILD_W);
  g.globalAlpha = 0.28; g.fillStyle = '#101820'; g.fillRect(X - 38, Y + 30, 78, 8); g.globalAlpha = 1; g.drawImage(im, X - 44, Y - 50, 88, 88);
  if (!S.ruhig) for (let i = 0; i < 4; i++) { const z = (c.t / 2400 + i / 4) % 1, w = 14 + 26 * z; g.globalAlpha = Math.min(1, Math.sin(Math.PI * z) * 1.1); g.drawImage(wolke(), Math.round(X - 12 + Math.sin(z * 5 + i) * 5 - w / 2), Math.round(Y - 14 - 44 * z), w, w * 0.7); }
  g.globalAlpha = 1;
}
// ---------- Atemwolken ----------
const wolke = () => hol('atem', () => { const c = flaeche(24, 16), g = c.getContext('2d'); for (const [x, y, r] of [[7, 9, 5], [13, 7, 6], [18, 10, 4]]) { const v = g.createRadialGradient(x, y, 0, x, y, r); v.addColorStop(0, 'rgba(255,255,255,.95)'); v.addColorStop(0.55, 'rgba(226,238,250,.7)'); v.addColorStop(0.85, 'rgba(150,178,206,.4)'); v.addColorStop(1, 'rgba(150,178,206,0)'); g.fillStyle = v; g.fillRect(0, 0, 24, 16); } return c; });
export function koepfe(c) { // wer gerade atmet: [x, y, Blick, Seed, Gast], in Feldern
  const out = [];
  if (c.W) for (const { fig, p } of F.sichtbar(c.W, c.L, c.karte, c.view, { n: 6 })) if (out.length < 40 && (!fig.def.tags?.includes('tier') || fig.def.id === P('frost'))) out.push([p.x, p.y, p.dx < 0 ? -1 : 1, fig.seed || 0]);
  const gast = k => { if (out.length < 90 && k.x > c.view.x0 && k.x < c.view.x1 && k.y > c.view.y0 && k.y < c.view.y1) out.push([k.x, k.y, k.p?.dx < 0 ? -1 : 1, (k.fig?.seed || 0) * 0.61, k]); }; // und alle, die sonst noch durchs Dorf laufen oder anstehen
  if (c.karte === 'park') { for (const q of Gaeste.M.gruppen) if (q.z !== 'weg') q.koepfe.forEach(gast); for (const S of Gaeste.M.schlangen?.values() || []) S.leute.forEach(gast); }
  return out;
}
export const kalt = (karte, x, y) => (karte === 'park' ? x > 301 && x < 458 && y > 212 && y < 351 && !beiMaschinen(x, y) : karte === H ? x > 68 && x < 84 && y > 22 && y < 35 : false); // Dorf und Eisbar; in der Halle sind es 13 Grad, da sieht man nichts
function atem(g, c) {
  if (!DOM || S.ruhig || !(kalt(c.karte, c.view.x0, c.view.y1) || kalt(c.karte, c.view.x1, c.view.y1) || kalt(c.karte, (c.view.x0 + c.view.x1) / 2, (c.view.y0 + c.view.y1) / 2))) return;
  if (c.echt - S.koepfeAb > 220 || c.echt < S.koepfeAb) { S.koepfeAb = c.echt; S.koepfe = koepfe(c); }
  const b = wolke(), haucht = (x, y, dx, seed, weit, hoch) => { // vom Mund schräg nach oben, dann vergeht es
    if (!kalt(c.karte, x, y)) return; const t = (c.echt / 3400 + seed * 0.37) % 1; if (t > 0.5) return;
    const k = t / 0.5, w = 18 + 26 * k; g.globalAlpha = Math.min(1, 1.25 * Math.sin(Math.PI * Math.min(1, k + 0.08))); g.drawImage(b, Math.round(x * T + dx * (weit + 13 * k) - w / 2), Math.round(y * T - hoch - 22 * k - w / 3), w, w * 0.66);
  };
  for (const q of S.koepfe) haucht(q[4]?.x ?? q[0], (q[4]?.y ?? q[1]) - 0.3, q[2], q[3], 9, -3);
  const U = (c.v?.st.units || []).filter(u => !u.down).map(u => [u, c.v.upos(u)]);
  for (const [u, p] of U) if (!U.some(([, q]) => q !== p && Math.abs(q.x - p.x) < 1.2 && p.y - q.y > 0.3 && p.y - q.y < 2)) haucht(p.x, p.y, u.dx < 0 ? -1 : 1, u.i * 1.3 + 0.4, 3, 21); // über den Rahmen hinaus, nie vor ein Gesicht
  g.globalAlpha = 1;
}

// ---------- Klimaschleuse: Lianen und Glühwürmchen → Luftschleier → Schneegriesel, dazu Schilder mit den Graden ----------
const RIPPEN = [198.5, 201.6, 204.7, 207.8, 210.9, 214, 217.1, 220.2, 223.3], mitte = y => 402.7 + Math.sin((y - 196) / 9) * 0.6;
function gang(g, c) { // Licht im Gang, unter den Figuren: von Bernstein nach tiefem Blau, Feld für Feld
  const v = c.view; if (v.y1 < SCHLEUSE[0] - 1 || v.y0 > SCHLEUSE[1] + 1 || v.x1 < 395 || v.x0 > 410) return;
  for (let y = Math.max(Math.floor(SCHLEUSE[0]), Math.floor(v.y0)); y < Math.min(SCHLEUSE[1] + 1, v.y1); y++) { const p = anteil(y + 0.5); g.globalAlpha = p < 0.35 ? 0.16 * (1 - p / 0.35) : 0.34 * klemm((p - 0.3) / 0.5) * klemm((SCHLEUSE[1] - 1.2 - y) / 5) /* zum Dorf hin wird es wieder Tag */; g.fillStyle = p < 0.35 ? '#FFB84A' : '#0C2450'; g.fillRect((mitte(y) - 5.4) * T, y * T, 10.8 * T, T); }
  g.globalAlpha = 1;
}
function schleuse(g, c) {
  const v = c.view; if (v.y1 < SCHLEUSE[0] - 3 || v.y0 > SCHLEUSE[1] + 3 || v.x1 < 394 || v.x0 > 411) return;
  const t = S.ruhig ? 0 : c.t;
  for (const [i, y] of RIPPEN.entries()) if (y > v.y0 - 2 && y < v.y1 + 2) { // je Rippe ein Schleier aus Luft
    const p = anteil(y); g.fillStyle = p < 0.4 ? '#FFF1D8' : '#DDF1FF';
    for (let k = 0; k < 14; k++) { const z = (t / (2600 - 700 * p) + rnd(i, k, N)) % 1; g.globalAlpha = (0.12 + 0.3 * p) * Math.sin(Math.PI * z); g.fillRect(Math.round((mitte(y) - 5 + k * 0.76 + Math.sin(t / 900 + k) * 0.1) * T), Math.round((y - 0.7 + z * 1.6) * T), 3, 9); }
  }
  for (let i = 0; i < 34; i++) { // was in der Luft ist, wechselt mit der Tiefe: Glühwürmchen und Blätter oben, Flocken unten
    const y = SCHLEUSE[0] - 2 + rnd(i, 1, N) * 29, p = anteil(y), x = mitte(y) - 5.5 + rnd(i, 2, N) * 11 + Math.sin(t / 1500 + i) * 0.5; if (!drin(v, x, y, 1)) continue;
    if (p < 0.42) { g.globalAlpha = (0.5 + 0.5 * Math.sin(t / 700 + i * 2)) * (1 - p * 1.6); g.fillStyle = i % 3 ? '#FFE27A' : '#7FD069'; const s = i % 3 ? 3 : 5; g.fillRect(Math.round(x * T), Math.round((y + Math.sin(t / 1100 + i * 3) * 0.4) * T), s, i % 3 ? 3 : 3); }
    if (p > 0.45) { const z = (t / 4200 + rnd(i, 3, N)) % 1; g.globalAlpha = klemm((p - 0.4) * 2) * Math.sin(Math.PI * z); g.fillStyle = '#FFFFFF'; g.fillRect(Math.round((x + z * 0.8) * T), Math.round((y - 1 + z * 2.4) * T), 3, 3); }
  }
  g.globalAlpha = 1;
}
export const STRICH = { // Leuchtziffern; auch die Flächenzahlen der Phase 2 (phase2/bild.js)
  o: [1, 0, 6, 2], m: [1, 5, 6, 2], u: [1, 10, 6, 2], a: [0, 1, 2, 5], b: [6, 1, 2, 5], c: [0, 6, 2, 5], d: [6, 6, 2, 5] }, LEUCHT = ['oabcdu', 'bd', 'obmcu', 'obmdu', 'abmd', 'oamdu', 'oamcdu', 'obd', 'oabmcdu', 'oabmdu'];
const SCHILDER = [199.5, 204, 208.5, 213, 217.5, 222];
function schilder(g, c) {
  const v = c.view; if (v.y1 < SCHLEUSE[0] || v.y0 > SCHLEUSE[1] + 1 || v.x1 < 395 || v.x0 > 411) return;
  const aussen = aussenGrad(c.L);
  for (const y of SCHILDER) { const p = anteil(y), x = mitte(y) + 4.3, X = Math.round(x * T), Y = Math.round(y * T), n = gradSchleuse(p, aussen), farbe = p < 0.35 ? '#E0633A' : p < 0.7 ? '#4FB0C8' : '#3F7FE0';
    g.fillStyle = '#0E1F1B'; g.fillRect(X - 27, Y - 11, 54, 22); g.fillStyle = '#24463C'; g.fillRect(X - 25, Y - 9, 50, 18); g.fillStyle = '#0E1F1B'; g.fillRect(X - 21, Y - 6, 5, 12); g.fillStyle = farbe; const h = Math.round(2 + 10 * klemm((n + 6) / 30)); g.fillRect(X - 21, Y + 6 - h, 5, h);
    let q = X - 11 + (Math.abs(n) < 10 ? 5 : 0) - (n < 0 ? 4 : 0); g.fillStyle = '#FFF6DC'; if (n < 0) { g.fillRect(q - 1, Y - 1, 5, 2); q += 7; } // Leuchtziffern: In der Spielschrift sah die 23 aus wie eine 83
    for (const z of String(Math.abs(n))) { for (const s of LEUCHT[z]) { const [a, b, w, h] = STRICH[s]; g.fillRect(q + a, Y - 6 + b, w, h); } q += 11; } g.fillRect(q, Y - 6, 4, 4); g.fillStyle = '#24463C'; g.fillRect(q + 1, Y - 5, 2, 2);
  }
}
// ---------- Kühlhaustor: Dampf von Südwesten, Reif von Nordosten, Glut hinter der Mauer ----------
const dampf = () => hol('dampf', () => { const c = flaeche(48, 48), g = c.getContext('2d'); for (const [x, y, r] of [[18, 26, 14], [30, 22, 13], [24, 32, 12]]) { const v = g.createRadialGradient(x, y, 1, x, y, r); v.addColorStop(0, 'rgba(255,252,246,.8)'); v.addColorStop(0.55, 'rgba(246,240,232,.42)'); v.addColorStop(1, 'rgba(240,232,224,0)'); g.fillStyle = v; g.fillRect(0, 0, 48, 48); } return c; });
function toroeffnung(g, c) { // Glut von drüben und Kälte von hier laufen am Boden ineinander, unter den Figuren
  if (!DOM || c.view.x1 < 316 || c.view.x0 > 356 || c.view.y1 < 268 || c.view.y0 > 307) return;
  for (let i = 0; i < 8; i++) { const a = i / 7, x = 345 - 19 * a, y = 279 + 18 * a, p = glut(x, y), warm = p > 0.45, r = 4.6 * T; if (!drin(c.view, x, y, 5)) continue; g.globalAlpha = warm ? 0.42 * (p - 0.45) / 0.55 : 0.3 * (0.45 - p) / 0.45; g.drawImage(warm ? rund('glut', [[0, '255,150,60,.9'], [0.45, '255,110,40,.5'], [1, '255,90,30,0']]) : rund('frost', [[0, '200,232,255,.9'], [0.45, '170,212,255,.5'], [1, '150,200,255,0']]), x * T - r, y * T - r * 0.8, 2 * r, 1.6 * r); }
  g.globalAlpha = 1;
}
function kuehlhaus(g, c) {
  const v = c.view; if (v.x1 < 318 || v.x0 > 354 || v.y1 < 270 || v.y0 > 305) return;
  const t = S.ruhig ? 5200 : c.t;
  if (DOM) for (let i = 0; i < 11; i++) { // Dampf steigt auf, je näher an der Glut, desto dichter
    const z = (t / 5200 + rnd(i, 7, N)) % 1, a = 0.35 + 0.65 * rnd(i, 8, N), x = 345 - 19 * a + (rnd(i, 9, N) - 0.5) * 5 + z * 1.6, y = 279 + 18 * a + 1.5 - z * 4.2; if (!drin(v, x, y, 2)) continue;
    const w = 34 + 70 * z; g.globalAlpha = Math.sin(Math.PI * z) * 0.55 * a; g.drawImage(dampf(), Math.round(x * T - w / 2), Math.round(y * T - w / 2), w, w);
  }
  for (let i = 0; i < 12; i++) { const a = rnd(i, 11, N), p = glut(345 - 19 * a, 279 + 18 * a), z = (t / 2300 + rnd(i, 12, N)) % 1, x = 345 - 19 * a + (rnd(i, 13, N) - 0.5) * 6, y = 279 + 18 * a - z * 2.6; if (!drin(v, x, y, 1)) continue; g.globalAlpha = Math.sin(Math.PI * z) * 0.9; g.fillStyle = p > 0.55 ? '#FFC04A' : '#FFFFFF'; g.fillRect(Math.round((x + Math.sin(z * 6 + i) * 0.2) * T), Math.round(y * T), 3, 3); } // Funken drüben, Reif hier
  g.globalAlpha = 1;
}

// ---------- Forschungslager: Bohrer, Gesten, die fünfte Fährte, Funk ----------
const FAEHRTE = [[70.5, 62.6], [66.6, 57], [66, 50], [61, 43], [54, 37.6], [52, 27], [52.6, 16], [47, 14]];
export const abdruecke = hol('faehrte', () => { const out = []; for (let i = 1; i < FAEHRTE.length; i++) { const [ax, ay] = FAEHRTE[i - 1], [bx, by] = FAEHRTE[i], l = Math.hypot(bx - ax, by - ay); for (let s = 0; s < l; s += 0.9) out.push([ax + (bx - ax) * s / l + ((out.length % 2) - 0.5) * 0.22, ay + (by - ay) * s / l]); } return out; });
function lagerBoden(g, c) {
  if (DOM) for (const [x, y, r] of [[74.4, 64.7, 3.4], [70, 65, 1.6], [79, 65, 1.6]]) if (drin(c.view, x, y, 4)) { const R = r * T * (S.ruhig ? 1 : 1 + 0.05 * Math.sin(c.t / 210 + x) + 0.03 * Math.sin(c.t / 87)); g.globalAlpha = 0.6; g.drawImage(rund('glut', [[0, '255,150,60,.9'], [0.45, '255,110,40,.5'], [1, '255,90,30,0']]), x * T - R, y * T - R * 0.7, 2 * R, 1.4 * R); } // Feuerschein im Schnee
  g.globalAlpha = 1;
  if (c.s?.flags?.[P('fuenfte-da')]) { g.fillStyle = '#DCEBFF'; for (const [x, y] of abdruecke) if (drin(c.view, x, y, 1)) { const X = Math.round(x * T), Y = Math.round(y * T); g.globalAlpha = 0.75; g.fillRect(X - 2, Y, 5, 4); g.fillRect(X - 4, Y - 3, 2, 2); g.fillRect(X - 1, Y - 5, 2, 2); g.fillRect(X + 2, Y - 5, 2, 2); g.fillRect(X + 4, Y - 3, 2, 2); } g.globalAlpha = 1; }
}
function lager(g, c) {
  if (!drin(c.view, 74, 65, 12)) return;
  if (zeig.bohrt !== S.bohrN) { S.bohrN = zeig.bohrt; S.bohrAb = c.echt; }
  const L = c.L.ms, rest = 9000 - (c.echt - S.bohrAb);
  if (zeig.bohrt && rest > 0 && rest <= 9000) { // die Schnecke dreht, Späne fliegen, zuletzt steigt der Kern
    const X = 69.05 * T, Y = 58.4 * T, k = 1 - rest / 9000, dreh = Math.floor(c.t / 60) % 4; g.fillStyle = '#5B6470'; g.fillRect(X - 3, Y - 58, 6, 58); g.fillStyle = '#C8D2DC'; for (let i = 0; i < 7; i++) g.fillRect(X - 7 + ((i + dreh) % 4) * 3, Y - 54 + i * 8, 6, 3);
    for (let i = 0; i < 12; i++) { const z = (c.t / 520 + i / 12) % 1, a = i * 2.4; g.globalAlpha = 1 - z; g.fillStyle = '#E8F7FF'; g.fillRect(X + Math.cos(a) * z * 34, Y + 2 + Math.sin(a) * z * 12 - Math.sin(z * Math.PI) * 14, 4, 4); } g.globalAlpha = 1;
    if (k > 0.72) { const h = (k - 0.72) / 0.28; g.fillStyle = '#16302A'; g.fillRect(X + 13, Y - 6 - 46 * h, 16, 46 * h + 4); g.fillStyle = '#BFE8FA'; g.fillRect(X + 15, Y - 4 - 46 * h, 12, 46 * h); g.fillStyle = '#5E9CC4'; for (let i = 0; i < 4 * h; i++) g.fillRect(X + 15, Y - 10 - i * 11, 12, 2); }
  }
  const s = (L - zeig.gesteAb) / 1000;
  if (zeig.geste && s >= 0 && s < 4) { // von den vier Säulen laufen Strahlen in die Hände, der Ring geht nach oben auf
    const k = 1 - s / 4, u = c.u, f = zeig.geste === 'violett' ? '190,130,255' : zeig.geste === 'blau' ? '110,190,255' : '110,255,190', ux = u ? u.x : 71, uy = u ? u.y : 71;
    if (Math.hypot(ux - 71, uy - 71) < 9) for (const [x, y] of [[68.5, 69], [73.5, 69], [68.5, 72], [73.5, 72]]) { g.strokeStyle = `rgba(${f},${0.55 * k})`; g.lineWidth = 4; g.beginPath(); g.moveTo(x * T, y * T); g.quadraticCurveTo((x + ux) / 2 * T, (Math.min(y, uy) - 2.2) * T, ux * T, (uy - 0.7) * T); g.stroke(); }
    for (let i = 0; i < 3; i++) { const q = s * 0.8 - i * 0.35; if (q < 0 || q > 1.6) continue; g.strokeStyle = `rgba(${f},${0.6 * (1 - q / 1.6)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(71 * T, (71 - q * 3.5) * T, (2 + q) * T, (1.9 + q) * T * 0.8, 0, 0, 7); g.stroke(); }
  }
}

// Der Fuchs tut, was das Blatt sagt: Erschrickt er, rennt er aus dem Bild und bleibt eine Weile fort; fasst er Vertrauen, bleibt er sitzen, solange jemand in der Nähe ist
const BAU = [[46, 13], [13, 20], [18, 53], [33, 64], [62, 40], [77, 78], [40, 80]];
function fuchs(c) {
  const fig = c.W && c.u && F.figur(c.W, P('fuchs')); if (zeig.fuchs) { S.fuchs = fig ? { fig, was: zeig.fuchs, bis: c.echt + 45_000 } : null; zeig.fuchs = null; if (S.fuchs?.was === 'weg') renne(c, fig); }
  if (!S.fuchs) return; const { was, bis } = S.fuchs, p = F.stand(c.W, fig, c.L);
  if (!p || p.karte !== c.karte || (was === 'weg' ? c.echt > bis : Math.hypot(p.x - c.u.x, p.y - c.u.y) > 14)) { if (fig.lokal) F.lasse(c.W, fig, c.L); S.fuchs = null; } else if (!fig.lokal) was === 'weg' ? renne(c, fig) : F.halte(c.W, fig, c.L, c.u); // das Blatt ist zu und hat ihn losgelassen
}
function renne(c, fig) { // dorthin, wo die Gruppe nicht im Weg steht, dreimal so schnell wie sonst
  const p = F.stand(c.W, fig, c.L); if (!p) return; const vx = p.x - c.u.x, vy = p.y - c.u.y, wert = ([x, y]) => { const dx = x - c.u.x, dy = y - c.u.y, d = Math.hypot(dx, dy) || 1; return d < 18 ? -2 : (dx * vx + dy * vy) / d / (Math.hypot(vx, vy) || 1); };
  const z = BAU.reduce((a, b) => (wert(b) > wert(a) ? b : a)), l = F.hole(c.W, fig, c.L, z[0], z[1]); if (l) l.leg.ms /= 3;
}

const GLOCKE = [51.5, 56.6];
function glocke(g, c) { if (!drin(c.view, ...GLOCKE, 2)) return; const X = GLOCKE[0] * T, Y = GLOCKE[1] * T, d = Math.sin(c.t / 380) * 2; g.fillStyle = '#5A3A22'; g.fillRect(X - 14, Y - 18, 28, 4); g.fillRect(X - 14, Y - 18, 4, 26); g.fillRect(X + 10, Y - 18, 4, 26); g.fillStyle = '#16302A'; g.fillRect(X - 7 + d, Y - 14, 14, 15); g.fillStyle = '#F2C94C'; g.fillRect(X - 5 + d, Y - 13, 10, 11); g.fillRect(X - 6 + d, Y - 3, 12, 3); g.fillStyle = '#FFF3B8'; g.fillRect(X - 3 + d, Y - 11, 2, 6); }

export default {
  id: 'polar', karten: ['park', H],
  takt(c, dt) {
    if (!c.v) return;
    if (c.echt - S.wegAb > 250 || c.echt < S.wegAb) {
      S.wegAb = c.echt; S.ruhig = sanft();
      const q = c.u; if (c.karte === 'park' && q && ((q.x > 392 && q.x < 412 && q.y > 194 && q.y < 226) || (q.x > 322 && q.x < 356 && q.y > 274 && q.y < 300))) { const k = c.kx(); if (uebergang(k)) c.fertig?.(k); }
      if (c.karte === H) { const n = c.kx && park(c.kx())?.lies('netze')?.strom; S.strom = c.hell?.ohneStrom ? (n?.notlicht?.an ? 'notlicht' : 'aus') : 'an'; }
    }
    if (c.karte === H) fuchs(c);
    if (c.karte === H) S.D = decke(c.L, c.s?.pakete?.polar?.decke, S.strom, schluss(c.s));
    const q = c.u, k = Math.min(1, dt / 900), im = c.karte === 'park' && q && q.x > 394 && q.x < 411, p = im ? (q.y - SCHLEUSE[0]) / (SCHLEUSE[1] - SCHLEUSE[0]) : 0; // Augen gewöhnen sich: in der Mitte am dunkelsten, im Dorf wieder Tag
    S.dunkel += ((im && p > 0 && p < 1.15 ? Math.sin(Math.PI * klemm(p / 1.15)) ** 1.3 : 0) - S.dunkel) * k;
    S.glut += ((c.karte === 'park' && q && q.x > 322 && q.x < 348 && q.y > 276 && q.y < 300 ? glut(q.x, q.y) : 0) - S.glut) * k;
  },
  hell(l, L, karte) {
    if (karte === H) { // immer dunkel: das blaue Grundlicht der Halle, nachts eine Stufe tiefer. Farbe und Helligkeit kommen von der Decke
      if (l.ohneStrom) return l;
      const n = 0.72 + 0.28 * klemm(((S.D?.an ?? 1) - 0.35) / 0.65);
      return { ...l, sonne: [0.46 * n, 0.53 * n, 0.76 * n], schatten: [0.33 * n, 0.4 * n, 0.64 * n], lampen: 0, dunkel: 0.9, drin: true };
    }
    if (karte !== 'park' || (S.dunkel < 0.01 && S.glut < 0.01)) return l;
    const d = S.dunkel * 0.5, w = S.glut * 0.16, f = c => [c[0] * (1 - d) * (1 - w * 0.1), c[1] * (1 - d * 0.86) * (1 - w * 0.7), c[2] * (1 - d * 0.62) * (1 - w * 1.5)];
    return { ...l, sonne: f(l.sonne), schatten: f(l.schatten) };
  },
  licht: c => (c.karte === H ? lichter(c) : []),
  boden(g, c) { if (c.karte === H) { glitzern(g, c); lagerBoden(g, c); maleDecke(c); } else { gang(g, c); toroeffnung(g, c); wagen(g, c); } },
  figuren(g, c) { if (c.karte === H) { lager(g, c); glocke(g, c); } },
  kronen(g, c) { if (c.karte === H) sterne(g, c); else { schleuse(g, c); schilder(g, c); kuehlhaus(g, c); } atem(g, c); },
  geht() { S.el?.remove(); S.el = null; S.D = null; S.koepfe = []; S.dunkel = 0; S.glut = 0; zeig.geste = null; S.bohrAb = -1e9; if (S.fuchs) { S.fuchs.fig.lokal = null; S.fuchs = null; } zeig.fuchs = null; },
};
