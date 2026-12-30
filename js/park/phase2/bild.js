// Park-Welt, Paket „phase2“: die Baustelle auf der Westwiese. Steht der Merker eigentuemer-phase2, liegt hier Erde statt Korn; sonst nur das Schild mit der Zahl.
// Der Berg wächst jeden Urlaubstag um eine Stufe. Was ein Spieler gerade ausprobiert (Schacht, Lore, Ballonschnur, Ausblick), steht in Z; die Schicht führt dann die Kamera.
import { PARK } from '../daten.gen.js';
import { wirke, rnd } from '../../ibiza/kern.js';
import { kasten, imBild } from '../nacht/nacht.js';
import { F, UMRISS, achterbahn, rechne, planVon, zahl, HOCH, KURZ } from './flaeche.js';

export const Q = n => `phase2-${n}`, FLAGGE = 'eigentuemer-phase2';
export const baut = s => { const w = s?.flags?.[FLAGGE]; return !!w && w !== 'aus'; };
export const stufe = (s, l) => Math.max(0, Math.min(4, l.tag - (s.pakete.phase2?.seit ?? l.tag)));
// Schautafeln: hier wird angetippt, hier steht die Tafel
export const TAFEL = { modell: [77, 274.3], ausblick: [71, 282.2], schlot: [59, 283.2], geysir: [63.8, 291.6], hotel: [82, 290.3], boote: [70, 296.8], felsen: [63.5, 303.3], grotte: [72, 309.2], hinter: [83, 308.2], plateau: [77.3, 304.6], bahn: [63, 313], berg: [69, 328] };
// Bild, Fuß (x, y), Breite und Höhe in Punkten, was davon fest ist (Felder x0, y0, x1, y1)
const STUECKE = [
  ['container', 83, 273.5, 192, 112, [80, 271, 85, 272]], ['modell', 77, 273.2, 96, 80, [76, 272, 77, 272]], ['turm', 70, 281, 96, 220, [69, 279, 70, 280]], ['schlot', 59, 282, 160, 128, [57, 279, 60, 281]],
  ['hoehle', 82, 289, 192, 140, [79, 286, 84, 288]], ['spalt', 57, 301.2, 236, 84, [54, 299, 59, 300]], ['wand', 83, 306, 256, 180, [79, 302, 86, 305]], ['kran', 50.5, 300, 192, 256, [48, 298, 49, 299]],
  ['fels-0', 66.5, 286, 104, 80, [65, 284, 67, 285]], ['fels-1', 54, 308, 72, 56, [53, 307, 54, 307]], ['fels-2', 79, 295, 48, 36], ['fels-1', 86.5, 296, 72, 56, [86, 295, 87, 295]], ['fels-2', 75.5, 288, 48, 36], ['fels-0', 50.5, 316, 104, 80, [49, 314, 51, 315]],
];
const BERG = [69, 326, 16], TEICH = [[70, 293, 4.6, 2.5], [72, 305, 5, 2.9], [83, 306.6, 2.6, 1.1]], GEYSIR = [61, 291], FEUER = [75.4, 303.2], WINDE = [61, 311.6], SCHIENE = [48.5, 66, 301.7], SCHILD = [92, 330];
const ERDE = [[89, 269], [87.6, 280], [88.6, 300], [88, 318], [89.4, 333], [84, 340], [70, 338], [58, 339], [47, 326], [45, 306], [46, 285], [52, 273], [66, 268.6], [79, 268.4]];
const STRASSE = [[84, 268], [75, 276], [75.5, 285], [66, 297], [66.4, 312], [80, 316], [90, 329], [95, 330]];
const FEST = [...STUECKE.flatMap(s => (s[5] ? [s[5]] : [])), [62, 322, 76, 325]];
// Was auf jeder Baustelle herumliegt: Bild, Fuß, Größe
const KRAM = [['kies', 66, 277, 128, 64], ['kies', 85, 326, 128, 64], ['kies', 56, 332, 128, 64], ['rohre', 52, 279, 104, 68], ['rohre', 79.5, 330.5, 104, 68], ['rohre', 86.6, 302.5, 104, 68], ['palette', 86, 281, 88, 58], ['palette', 64.4, 307, 88, 58], ['palette', 53, 321, 88, 58], ['palette', 74, 317, 88, 58], ...[[88, 271], [82.4, 268.9], [77, 279], [72.5, 285.5], [68, 298.5], [64.6, 294], [65, 316], [82, 319.5], [87.5, 325], [78.5, 312], [54.5, 291], [60, 306.5]].map(([x, y]) => ['kegel', x, y, 32, 46])], PFUETZEN = [[76, 296.5, 1.1, 0.4], [57, 289.5, 1.5, 0.5], [67, 281, 0.9, 0.35], [80, 313.5, 1.3, 0.45], [60, 323, 1.2, 0.4], [84.5, 293.5, 0.9, 0.35]];
const LEUTE = [['bau-a', [[55, 288], [63, 284], [66, 290], [56, 294]]], ['bau-b', [[78, 299], [66, 300], [65, 309], [74, 312]]], ['bau-c', [[80, 278], [73, 286], [77, 292], [87, 284]]], ['bau-a', [[60, 318], [58, 328], [70, 330], [80, 322]]], ['bau-b', [[72, 319], [82, 326], [70, 331]]]];
const innen = ([x, y], P) => { let an = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) an = !an; return an; };
const KRUME = Array.from({ length: 3200 }, (_, i) => [45 + rnd(i, 1) * 45, 268 + rnd(i, 2) * 73, Math.floor(rnd(i, 3) * 5), 2 + Math.floor(rnd(i, 4) ** 2 * 6)]).filter(p => innen(p, ERDE));
const ANTEIL = [...Array(9)].map((_, i) => rnd(i, 9));

// ---------- was gerade läuft ----------
let Z = null; // { art, t (Sekunden), ids }
export const DAUER = { schub: 16, lore: 13, schnur: 18, ausblick: 38, boot: 18, plan: 36 };
export const los = art => k => { Z = { art, t: 0, ids: [...k.team], hoch: planVon(k.s.pakete.phase2).hoehe }; return 1; }, aus = () => { Z = null; }, laeuft = () => Z;
const weich = q => { q = Math.max(0, Math.min(1, q)); return q * q * (3 - 2 * q); };
const zwischen = (S, t) => { let i = 0; while (i < S.length - 2 && t > S[i + 1][0]) i++; const a = S[i], b = S[i + 1], q = weich((t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, n) => v + (b[n + 1] - v) * q); };
export const schubHoehe = t => zwischen([[0, 0], [6, 0], [6.9, 30], [9.4, 30], [10.2, 9], [11, 25], [11.8, 7], [12.5, 17], [13.3, 4], [14.5, 0], [30, 0]], t)[0];
const loreX = t => zwischen([[0, 62], [1.5, 62], [6, 50], [7.5, 50], [12, 62], [30, 62]], t)[0];
const schnurY = (t, hoch) => zwischen([[0, 0], [2, 0], [8, hoch / F], [11.5, hoch / F], [16.5, 0], [40, 0]], t)[0]; // so hoch, wie die Bahn gerade geplant ist
// Probeboot: vom Steg einmal rund ums dunkle Becken und zurück
export const bootBei = t => { const a = Math.PI / 2 + 2 * Math.PI * weich((t - 1.5) / 14.5); return [70 + 3.1 * Math.cos(a), 293 + 1.35 * Math.sin(a) + zwischen([[0, 1.5], [1.5, 0], [16, 0], [17.5, 1.5], [60, 1.5]], t)[0]]; };
const DUNKEL = [[0, 0], [1.5, 0], [3, 0.93], [15, 0.93], [16.5, 0], [60, 0]], SPEIER = [[6, 66.9, 292], [11, 73.3, 292.2]]; // Geysire in der Höhle: wann, wo
// Planfahrt: der Umriss der Achterbahn in wahrer Größe, über den Weg verteilt die Höhe. Tempo aus der Energie: Was an Höhe weg ist, ist Tempo, minus Reibung
const HUEGEL = [[0, 0], [0.05, 0], [0.22, 1], [0.33, 0.02], [0.45, 0.7], [0.55, 0.02], [0.64, 0.46], [0.72, 0.02], [0.79, 0.28], [0.86, 0.02], [0.93, 0], [1, 0]], TAELER = [0.33, 0.55, 0.72, 0.86], HUB = 0.17;
export const hoeheBei = s => zwischen(HUEGEL, s)[0], tempoBei = (s, hoch) => (s < 0.22 ? 12 : Math.max(5, Math.sqrt(19.62 * hoch * (1 - hoeheBei(s)) * (1 - 0.3 * s)) * (s > 0.9 ? 1 - 8.5 * (s - 0.9) : 1))); // Meter je Sekunde
let strecke = null;
export function planstrecke(hoch) { // 240 Punkte in gleichem Abstand, Ecken gerundet
  if (strecke?.hoch === hoch) return strecke; const a = achterbahn(hoch), x0 = Math.min(...a.map(p => p[0])), y0 = Math.min(...a.map(p => p[1])); let P = a.map(p => [p[0] - x0 + UMRISS[0][0], p[1] - y0 + UMRISS[0][1]]);
  for (let n = 0; n < 4; n++) P = P.flatMap((p, i) => { const q = P[(i + 1) % P.length]; return [[p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]]; });
  const L = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1])), ganz = L.reduce((x, y) => x + y, 0), p = []; let i = 0, war = 0;
  for (let n = 0; n < 240; n++) { const d = ganz * n / 240; while (d > war + L[i]) war += L[i++]; const q = (d - war) / L[i], A = P[i], B = P[(i + 1) % P.length]; p.push([A[0] + (B[0] - A[0]) * q, A[1] + (B[1] - A[1]) * q]); }
  return (strecke = { hoch, p, meter: ganz * F });
}
const wagen = () => { const P = planstrecke(Z.hoch).p, n = (Z.s || 0) * 240, a = P[Math.floor(n) % 240], b = P[Math.ceil(n) % 240], q = n % 1; return [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q]; };
const KAMERA = [[0, 70, 279, 1], [2.5, 68, 290, 0.4], [6, 52, 322, 0.105], [21, 52, 322, 0.105], [25, 128, 312, 0.105], [31, 128, 312, 0.105], [37, 70, 280, 1], [60, 70, 280, 1]];
const AB = { umriss: 5.5, bahn: 7.5, fels: 10, schlot: 11.5, boote: 13, hotel: 14.5, essen: 16, fehlt: 20 };
// Grundflächen für den Ausblick, in Feldern: die Achterbahn mit ihrem Umriss, alles andere als Rechteck wahrer Größe
const LAGE = { fels: [38, 340, 1.1], schlot: [66, 322, 1], boote: [8, 250, 1.7], hotel: [10, 296, 1], essen: [60, 252, 1.6] };
export function grundriss(R) {
  const a = achterbahn(R.hoehe), x0 = Math.min(...a.map(p => p[0])), y0 = Math.min(...a.map(p => p[1])), l = [{ ...R.teile[0], form: a.map(p => [p[0] - x0 + UMRISS[0][0], p[1] - y0 + UMRISS[0][1]]) }];
  for (const t of R.teile.slice(1)) { const [x, y, v] = LAGE[t.id], h = Math.sqrt(t.m2 / F / F / v), w = h * v; l.push({ ...t, form: [[x, y], [x + w, y], [x + w, y + h], [x, y + h]] }); }
  const s = Math.sqrt(Math.max(0, R.fehlt)) / F; return { teile: l, fehlt: s ? [[96, 300 - s / 2], [96 + s, 300 - s / 2], [96 + s, 300 + s / 2], [96, 300 + s / 2]] : null };
}

const bild = (g, c, name, x, y, w, h) => { const src = `art/park/phase2/${name}.png`, im = c.v.img?.(src); if (im) g.drawImage(im, Math.round(x * c.TILE - w / 2), Math.round(y * c.TILE - h), w, h); else c.v.loadImg?.(src); };
const pfad = (g, T, P, zu = true) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0] * T, p[1] * T) : g.moveTo(p[0] * T, p[1] * T))); if (zu) g.closePath(); };
const an = (c, e) => c.L.ereignisse.includes(Q(e)), nacht = c => c.L.min >= 1050 || c.L.min < 450;
const schicht0 = c => !c.L.wetter?.gewitter && ((c.L.min >= 420 && c.L.min < 715) || (c.L.min >= 768 && c.L.min < 1020)); // Schicht auf dem Bau, dazwischen Pause am Sammelplatz
const dahinter = (c, y, h) => { const u = c.u; return u && u.y < y - 0.3 && u.y > y - h / c.TILE - 1; }; // wer hinter einem Stück steht, wird davon verdeckt
const spritzt = t => { const q = t / 1000 % 24; return q < 6 ? Math.sin(q / 6 * Math.PI) : 0; }; // Geysir: alle 24 Sekunden, sechs lang
function wo(P, t) { // Bauleute: von Punkt zu Punkt, an jedem kurz stehen
  const L = P.map((p, i) => Math.hypot(P[(i + 1) % P.length][0] - p[0], P[(i + 1) % P.length][1] - p[1]) / 1.5 + 4); let q = t % L.reduce((a, b) => a + b, 0), i = 0; while (q > L[i]) q -= L[i++];
  const a = P[i], b = P[(i + 1) % P.length], f = Math.max(0, (q - 4) / (L[i] - 4)); return { x: a[0] + (b[0] - a[0]) * f, y: a[1] + (b[1] - a[1]) * f, steht: q < 4 };
}
function wasser(g, c, [x, y, a, b], farbe = ['#1D4C66', '#2E6E8C', '#5FA6BE']) {
  const T = c.TILE; for (let i = -6; i <= 6; i++) { const w = a * Math.sqrt(1 - (i / 6.6) ** 2); g.fillStyle = '#2E2A26'; g.fillRect((x - w - 0.25) * T, (y + i / 6 * b) * T - 2, (w * 2 + 0.5) * T, b * T / 6 + 6); }
  for (let i = -6; i <= 6; i++) { const w = a * Math.sqrt(1 - (i / 6.4) ** 2); g.fillStyle = i < -3 ? farbe[0] : farbe[1]; g.fillRect((x - w) * T, (y + i / 6 * b) * T, w * 2 * T, b * T / 6 + 1); }
  g.fillStyle = farbe[2]; for (let i = 0; i < 9; i++) { const q = (c.t / 2600 + ANTEIL[i]) % 1, w = 10 + ANTEIL[(i + 3) % 9] * 22; g.fillRect((x + (ANTEIL[(i + 5) % 9] - 0.5) * a * 1.3) * T + q * 14, (y + (i / 8 - 0.5) * b * 1.5) * T, w * Math.sin(q * Math.PI), 2); }
}
function berg(g, c, n) { // Stahlgerüst, Etage um Etage; die unteren tragen schon Fels aus Spritzbeton
  const [x, y, w] = BERG, T = c.TILE, et = 1.9; g.save(); g.translate(x * T, y * T);
  for (let i = 0; i <= n; i++) {
    const b = (w - i * 2.8) * T, h = et * T, u = -(i + 1) * h, R = (f, a, o, q, r) => { g.fillStyle = f; g.fillRect(Math.round(a), Math.round(o), Math.round(q), Math.round(r)); }, voll = i < n - 1;
    if (voll) bild(g, c, `etage-${i}`, 0, -i * et, [512, 422, 332][i], 80); else {
      for (let s = 0; s <= 8; s++) { R('#20262B', -b / 2 + s * b / 8 - 3, u, 6, h); R('#C0622E', -b / 2 + s * b / 8 - 1, u, 3, h); } R('#20262B', -b / 2 - 4, u - 2, b + 8, 7); R('#D9773C', -b / 2 - 3, u - 1, b + 6, 3);
      g.strokeStyle = '#8E4A26'; g.lineWidth = 2; g.beginPath(); for (let s = 0; s < 8; s++) { g.moveTo(-b / 2 + s * b / 8, s % 2 ? u : u + h); g.lineTo(-b / 2 + (s + 1) * b / 8, s % 2 ? u + h : u); } g.stroke();
    }
  }
  g.restore();
}
function gesichter(g, c, wo) { c.v.st.units.filter(u => Z.ids.includes(u.id)).forEach((u, i, l) => { const [x, y] = wo(i, l.length), src = `sprites/${u.id}.png`; g.save(); g.translate(Math.round(x * c.TILE), Math.round(y * c.TILE)); c.v.faceFrame?.(g, c.v.img(src), 0, 0, 28, null, { color: '#F2C94C', src }); g.restore(); }); }
function fall(g, c) { // vier Meter Wasserfall in der Rinne des Probefelsens
  const T = c.TILE, x = 83 * T - 22, o = 306 * T - 144, h = 150, k = kasten(g, 1, x, o); k('rgba(120,190,214,.82)', 0, 0, 44, h);
  for (let i = 0; i < 22; i++) { const q = (c.t / (520 + ANTEIL[i % 9] * 300) + rnd(i, 6)) % 1; k(i % 3 ? 'rgba(226,246,252,.85)' : 'rgba(74,146,178,.8)', (i * 13) % 42, q * (h - 18), 3, 10 + (i % 4) * 6); }
  for (let i = 0; i < 12; i++) { const q = (c.t / 700 + rnd(i, 7)) % 1; g.globalAlpha = (1 - q) * 0.8; k('#EAF6FA', -10 + i * 5.4, h - 8 - q * 16, 7, 5); } g.globalAlpha = 1;
}
function saeule(g, c, x, y, h, kraft) { // Wasser, das hochschießt: ein Kern aus Bändern, außen Gischt, unten ein Kranz
  const T = c.TILE, R = (f, a, o, w, r) => { g.fillStyle = f; g.fillRect(Math.round(a), Math.round(o), Math.round(w), Math.round(r)); }, X = x * T, Y = y * T, H = h * T;
  g.globalAlpha = kraft; R('#5AA9C8', X - 15, Y - H, 30, H); R('#9FD6EA', X - 9, Y - H, 18, H); R('#EAF8FD', X - 3, Y - H, 6, H);
  for (let i = 0, n = Math.min(120, 20 + h * 4); i < n; i++) { const q = (c.t / 700 + rnd(i, 8)) % 1, seite = i % 2 ? 1 : -1, r = 6 + q * 10; g.globalAlpha = kraft * (1 - q * 0.6); R(['#FFFFFF', '#CDEBF6', '#7CC0DA'][i % 3], X + seite * (8 + rnd(i, 9) * 22 * (0.4 + q)) - r / 2, Y - (rnd(i, 10) * 0.8 + q * 0.2) * H, r, r); }
  for (let i = 0; i < 14; i++) { const q = (c.t / 500 + rnd(i, 21)) % 1; g.globalAlpha = kraft * (1 - q); R('#EAF8FD', X + (i - 6.5) * 5 * (1 + q), Y - 6 - Math.sin(q * 3.1) * 26, 8, 8); R('#FFFFFF', X + (i - 6.5) * 4 * (1 + q), Y - H - 8 + q * 22, 9, 9); } g.globalAlpha = 1;
}

let gebaut = null; // welche Karte (st) gerade feste Stücke trägt
export const schicht = {
  id: 'phase2-bild', karten: ['park'], geht() { Z = null; gebaut = null; },
  blick(karte) {
    if (!Z || karte !== 'park') return null; const t = Z.t;
    if (Z.art === 'schub') { const h = schubHoehe(t); return { x: 59, y: 280 - h, zoom: 1 - 0.35 * h / 30 }; }
    if (Z.art === 'schnur') { const h = schnurY(t, Z.hoch); return { x: WINDE[0], y: WINDE[1] - h, zoom: 1 - 0.5 * weich(h / 12) }; }
    if (Z.art === 'ausblick') { const [x, y, zoom] = zwischen(KAMERA, t); return { x, y, zoom }; }
    if (Z.art === 'boot') { const [x, y] = bootBei(t); return { x: 70 + (x - 70) * 0.4, y: 291.6 + (y - 293) * 0.4 }; }
    if (Z.art === 'plan') { const [x, y] = wagen(), h = hoeheBei(Z.s || 0) * Z.hoch * HUB; return { x, y: y - h, zoom: 0.5 - 0.16 * weich(h / 12) }; }
    return { x: loreX(t), y: 300.5 };
  },
  takt(c, dt) {
    const st = c.v.st, da = baut(c.s);
    if (st.tiles && (gebaut !== st ? da : !da)) { // Wände: nur solange die Baustelle steht. Wer gerade dort steht, wo eine Wand hinkommt, geht einen Schritt nach vorn
      const alt = (st.phase2 ||= new Map()); for (const [a, b, e, f] of FEST) for (let y = b; y <= f; y++) for (let x = a; x <= e; x++) { const i = y * st.w + x; if (da) { if (!alt.has(i)) alt.set(i, st.tiles[i]); st.tiles[i] = 'T'; } else if (alt.has(i)) st.tiles[i] = alt.get(i); }
      if (da) for (const u of st.units) { const w = FEST.find(([a, b, e, f]) => u.x >= a && u.x < e + 1 && u.y >= b && u.y < f + 1); if (w) { u.y = w[3] + 1.5; u.path = []; u.goal = null; } }
      st.paths?.clear?.(); gebaut = da ? st : null;
    }
    for (const u of st.units) if (['boot', 'plan'].includes(Z?.art) && Z.ids.includes(u.id)) u.versteckt = u.faehrtMit = true; else if (u.faehrtMit) u.versteckt = u.faehrtMit = false; // sie sitzen im Boot oder im Zug, die Schicht zeichnet sie dort
    if (Z) {
      Z.t += dt / 1000; if (Z.t > DAUER[Z.art] + 4) { Z = null; return; }
      if (Z.art === 'lore') st.units.filter(u => Z.ids.includes(u.id)).forEach((u, i) => { u.x = loreX(Z.t) + i * 2.1; u.y = 301.2; u.path = []; u.goal = null; u.intent = null; });
      if (Z.art === 'boot') { const n = SPEIER.filter(q => Z.t > q[0]).length; if (n > (Z.n || 0)) { Z.n = n; wirke({ ton: [{ f: 900, f2: 240, type: 'triangle', t: 0.9, g: 0.07 }, { f: 90, f2: 50, type: 'sine', t: 0.8, g: 0.12 }] }, c.kx()); } }
      if (Z.art === 'plan') { Z.s = Math.min(1, (Z.s || 0) + tempoBei(Z.s || 0, Z.hoch) * Math.min(dt, 250) / 1000 / planstrecke(Z.hoch).meter); const n = TAELER.filter(s => Z.s > s - 0.01).length; if (n > (Z.n || 0)) { Z.n = n; wirke({ ton: [{ f: 220, f2: 900, type: 'triangle', t: 0.7, g: 0.08 }] }, c.kx()); } }
      if (Z.art === 'schub' && !Z.knall && Z.t > 6) { Z.knall = true; c.effekt?.({ art: 'bebt', ms: 700 }); wirke({ ton: [{ f: 70, f2: 520, type: 'sawtooth', t: 0.8, g: 0.16 }, { f: 1200, f2: 200, type: 'triangle', t: 0.9, g: 0.08 }] }, c.kx()); }
      if (Z.art === 'schub' && !Z.tropf && Z.t > 1) { Z.tropf = true; wirke({ ton: [0, 1, 2, 3, 4].map(i => ({ f: 900 - i * 60, f2: 500, type: 'sine', t: 0.12, g: 0.07, d: i * 0.9 })) }, c.kx()); }
      return;
    }
    if (da && c.u && spritzt(c.t) > 0.6 && Math.hypot(c.u.x - GEYSIR[0], c.u.y - GEYSIR[1]) < 2.2 && c.s.einmal[Q('geysir-nass')] !== c.L.tag) wirke({ einmal: Q('geysir-nass'), nass: 90, effekt: { art: 'spritzt', gruppe: true }, sagt: 'Er war pünktlich. Ihr standet drauf.' }, c.kx());
  },
  boden(g, c) {
    const T = c.TILE, V = c.view, da = baut(c.s), im = (x, y, r = 6) => imBild(V, x, y, r);
    if (!da || !(V.x0 < 97 && V.y1 > 262 && V.y0 < 342)) return;
    pfad(g, T, ERDE); g.fillStyle = '#7A5C3E'; g.fill(); g.strokeStyle = '#5A4230'; g.lineWidth = 10; g.stroke(); g.strokeStyle = 'rgba(160,126,88,.5)'; g.lineWidth = 3; g.stroke();
    for (const [x, y, f, r] of KRUME) if (im(x, y, 1)) { g.fillStyle = ['#6A4E34', '#8C6C4A', '#9A7A55', '#5E4530', '#A78B66'][f]; g.fillRect(Math.round(x * T), Math.round(y * T), r * 2, r); }
    const weiss = Math.max(c.L.wetter?.decke || 0, c.hell?.schnee?.k || 0); if (weiss > 0.15) { g.fillStyle = `rgba(232,240,250,${Math.min(0.85, weiss)})`; KRUME.forEach(([x, y, , r], i) => { if (i % 3 === 0 && im(x, y, 1)) { g.fillRect(Math.round(x * T) - r, Math.round(y * T), r * 5, 3); g.fillRect(Math.round(x * T) + r, Math.round(y * T) + 3, r * 4, 3); if (i % 2) g.fillRect(Math.round(x * T) + r * 2, Math.round(y * T) - 3, r * 2, 3); } }); } // Schnee bleibt in den Furchen liegen
    g.lineJoin = g.lineCap = 'round'; pfad(g, T, STRASSE, false); g.strokeStyle = '#A08A6A'; g.lineWidth = 3 * T; g.stroke(); g.strokeStyle = '#8B7657'; g.lineWidth = 6; g.setLineDash?.([14, 9]); for (const s of [-0.75, 0.75]) { pfad(g, T, STRASSE.map(([x, y]) => [x + s, y + s * 0.5]), false); g.stroke(); } g.setLineDash?.([]);
    pfad(g, T, ERDE); g.setLineDash?.([18, 18]); g.strokeStyle = '#D8443A'; g.lineWidth = 3; g.stroke(); g.lineDashOffset = 18; g.strokeStyle = '#F4EFE4'; g.stroke(); g.lineDashOffset = 0; g.setLineDash?.([]);
    for (const [x, y, a, b] of PFUETZEN) if (im(x, y, 3)) { g.fillStyle = '#4C4A46'; g.beginPath(); g.ellipse(x * T, y * T, a * T + 3, b * T + 3, 0, 0, 7); g.fill(); g.fillStyle = '#6F8A94'; g.beginPath(); g.ellipse(x * T, y * T, a * T, b * T, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(226,240,246,.55)'; g.fillRect((x - a * 0.5) * T, (y - b * 0.3) * T, a * 0.6 * T, 2); }
    for (const [n, x, y, w, h] of KRAM) if (im(x, y, 3)) bild(g, c, n, x, y, w, h);
    for (const p of TEICH) if (im(p[0], p[1], 8)) wasser(g, c, p);
    if (im(70, 293, 8) && an(c, 'leuchten')) for (let i = 0; i < 70; i++) { const q = (c.t / 2400 + rnd(i, 11)) % 1, a = rnd(i, 12) * 6.28, r = Math.sqrt(rnd(i, 13)); g.globalAlpha = Math.sin(q * Math.PI); g.fillStyle = i % 4 ? '#5CF2D6' : '#8FE3FF'; g.fillRect(Math.round((70 + Math.cos(a) * r * 4.2) * T), Math.round((293 + Math.sin(a) * r * 2.1) * T), 4, 4); } g.globalAlpha = 1;
    if (im(72, 305, 8)) { bild(g, c, 'insel', 72, 306.3, 128, 92); for (let i = 0; i < 4; i++) kasten(g, T, 72 + (i % 2 ? 0.35 : -0.35), 308.3 - i * 0.55)('#8F9092', -9, -5, 18, 9); }
    if (im(...GEYSIR)) { const k = kasten(g, T, ...GEYSIR); k('#4A3A2C', -26, -12, 52, 24); k('#B79A6E', -20, -9, 40, 18); k('#3E7F96', -13, -6, 26, 12); k('#1F4C60', -7, -3, 14, 7); }
    if (im(57, 301, 14)) { for (let x = SCHIENE[0]; x < SCHIENE[1]; x += 0.6) kasten(g, T, x, SCHIENE[2])('#4E3826', 0, -9, 7, 20); for (const o of [-7, 7]) { g.fillStyle = '#2A3036'; g.fillRect(SCHIENE[0] * T, SCHIENE[2] * T + o - 1, (SCHIENE[1] - SCHIENE[0]) * T, 5); g.fillStyle = '#A9B4BC'; g.fillRect(SCHIENE[0] * T, SCHIENE[2] * T + o - 1, (SCHIENE[1] - SCHIENE[0]) * T, 2); } if (Z?.art !== 'lore') bild(g, c, 'lore', 62, 302, 64, 48); }
    for (const [id, x, y, w, h] of STUECKE) if (im(x, y - h / T / 2, Math.max(w, h) / T) && !dahinter(c, y, h)) { bild(g, c, id, x, y, w, h); if (id === 'wand') fall(g, c); }
    if (im(BERG[0], BERG[1] - 4, 14) && !dahinter(c, BERG[1], 320)) berg(g, c, stufe(c.s, c.L));
    if (im(...FEUER)) { const k = kasten(g, T, ...FEUER), f = an(c, 'feuer'); for (let i = 0; i < 8; i++) k(i % 2 ? '#7C7E82' : '#5B5F66', Math.cos(i / 8 * 6.28) * 22 - 6, Math.sin(i / 8 * 6.28) * 12 - 4, 13, 9); k('#2A1E16', -14, -6, 28, 12); k('#6B4326', -12, -4, 22, 5); k('#8A5D36', -8, 0, 20, 5); if (f) for (let i = 0; i < 16; i++) { const q = (c.t / 640 + rnd(i, 14)) % 1; g.globalAlpha = 1 - q; k(['#FFE27A', '#F59A2E', '#E2512B'][i % 3], (rnd(i, 15) - 0.5) * 22 * (1 - q * 0.6), -q * 38 - 4, 8 - q * 5, 9 - q * 5); } g.globalAlpha = 1; }
    if (im(...WINDE)) { const k = kasten(g, T, ...WINDE); k('#20262B', -20, -12, 40, 22); k('#C9A24A', -14, -9, 28, 14); k('#8A5D36', -10, -7, 20, 10); k('#20262B', 14, -18, 5, 16); }
    for (const [x, y] of Object.values(TAFEL)) if (im(x, y, 3)) bild(g, c, 'tafel', x + 1.5, y + 0.4, 48, 48);
    if (planVon(c.s.pakete.phase2).geschenkt && im(88, 270, 4)) { const k = kasten(g, T, 87.3, 269.6); k('#6FA04E', 0, 0, 25, 25); for (const o of [0, 21]) { k('#F4EFE4', o, 0, 4, 25); k('#F4EFE4', 0, o, 25, 4); } }
    if (im(53, 285)) { const s = schicht0(c) ? Math.sin(c.t / 1700) * 0.38 : 0.1; bild(g, c, 'bagger', 53, 286, 112, 96); const a = c.v.img?.('art/park/phase2/arm.png'); if (a) { g.save(); g.translate(53 * T + 38, 286 * T - 46); g.rotate(s); g.drawImage(a, -10, -78, 120, 96); g.restore(); } else c.v.loadImg?.('art/park/phase2/arm.png'); if (s > 0.25) for (let i = 0; i < 8; i++) kasten(g, T, 56.8, 285.6)('#5E4530', rnd(i, 16) * 40 - 20, -((c.t / 300 + rnd(i, 17)) % 1) * 18, 5, 5); }
    if (schicht0(c)) LEUTE.forEach(([b, P], i) => { const q = wo(P, c.t / 1000 + i * 7); if (im(q.x, q.y, 2)) { kasten(g, T, q.x, q.y)('rgba(6,10,14,.3)', -12, -4, 24, 8); bild(g, c, b, q.x, q.y + (q.steht ? 0 : Math.abs(Math.sin(c.t / 130)) * -0.08), 44, 44); } });
  },
  figuren(g, c) { if (Z?.art === 'lore') c.v.st.units.filter(u => Z.ids.includes(u.id)).forEach((u, i) => bild(g, c, 'lore', loreX(Z.t) + i * 2.1, 302, 64, 48)); },
  kronen(g, c) {
    const T = c.TILE, V = c.view, da = baut(c.s), im = (x, y, r = 6) => imBild(V, x, y, r), R = rechne(c.s?.pakete?.phase2);
    if (im(...SCHILD, 5) && SCHILD[1] > V.y0 + 6 /* sonst stünde die Zahl am Himmel */ && Z?.art !== 'ausblick') c.v.label?.(SCHILD[0] * T, (SCHILD[1] + 1.4) * T, da ? (R.fehlt > 0 ? `Fehlt noch: ${zahl(R.fehlt)} m²` : `Passt. ${R.hoehe} Meter hoch, nicht ${HOCH}`) : `Geplant. Es fehlen ${zahl(Math.max(0, R.fehlt))} m²`, R.fehlt > 0 ? '#FFD0C4' : '#CFF5D2', 15);
    if (!da) return;
    for (const [id, x, y, w, h] of STUECKE) if (im(x, y - h / T / 2, Math.max(w, h) / T) && (dahinter(c, y, h) || (id === 'spalt' && Z?.art === 'lore'))) { bild(g, c, id, x, y, w, h); if (id === 'wand') fall(g, c); }
    if (dahinter(c, BERG[1], 320) && im(BERG[0], BERG[1] - 4, 14)) berg(g, c, stufe(c.s, c.L));
    if (schicht0(c) && im(50.5, 295, 9)) { const h = 90 + Math.sin(c.t / 3100) * 40, x = 50.5 * T + 60 + Math.sin(c.t / 5200) * 22, k = kasten(g, 1, x, 300 * T - 222); k('#20262B', 0, 0, 2, h); k('#7C7E82', -14, h, 30, 20); k('#A09F9A', -14, h, 30, 5); }
    const sp = spritzt(c.t); if (sp && im(...GEYSIR, 10)) saeule(g, c, ...GEYSIR, 7 * sp, sp);
    if (an(c, 'ballon') || Z?.art === 'schnur') { // eine Schnur, so lang wie die Bahn hoch wird; an jeder Höhe, die der Park schon hat, ein Fähnchen
      const [x, y] = WINDE, hoch = R.hoehe, h = hoch / F; if (im(x, (y + y - h) / 2, h)) {
        const m = (V.x1 - V.x0) / 12.9; g.fillStyle = '#F4EFE4'; g.fillRect(x * T - m, (y - h) * T, 2 * m, h * T);
        if (Z?.art === 'schnur') [...PARK.bahnen.filter(b => b.hoehe > 12 && !b.inHalle).map(b => [b.hoehe, b.name.replace(/.*„(.*)“/, '$1')]), ...(hoch > KURZ ? [[KURZ, 'die gekürzte Fassung']] : []), [hoch, 'die Naturgewalt']].forEach(([q, n]) => { g.fillStyle = '#D8443A'; g.fillRect(x * T, (y - q / F) * T, 16 * m, 9 * m); c.v.label?.(x * T, (y - q / F) * T + 24 * m, `${q} m: ${n}`, '#FFFFFF', 13); });
        const k = kasten(g, T, x + Math.sin(c.t / 1500) * 0.3, y - h - 1.6); for (const [f, a, b, w, q] of [['#20262B', -30, -26, 60, 56], ['#20262B', -22, -34, 44, 72], ['#D8443A', -27, -23, 54, 50], ['#D8443A', -19, -31, 38, 66], ['#F4EFE4', -27, -6, 54, 14], ['#F08A7A', -18, -24, 12, 12]]) k(f, a, b, w, q); } }
    if (!Z) return;
    if (Z.art === 'schub') { const h = schubHoehe(Z.t), x = 59, y = 279.6 - h;
      if (h > 0.3) { saeule(g, c, x, 280, h + 1.5, 0.9); const k = kasten(g, T, x, y); k('#20262B', -62, -26, 124, 52); k('#4E6B78', -58, -22, 116, 44); k('#C9A24A', -62, 18, 124, 6); gesichter(g, c, (i, n) => [x + (i - (n - 1) / 2) * 0.95, y]); }
      if (Z.t < 6.15) { g.globalAlpha = Z.t < 6 ? Math.min(0.96, Z.t * 0.9) : 0.5; g.fillStyle = '#04070A'; g.fillRect(V.x0 * T, V.y0 * T, (V.x1 - V.x0) * T, (V.y1 - V.y0) * T); g.globalAlpha = 1; if (Z.t > 1) for (let i = 0; i < 5; i++) { const q = (Z.t * 0.9 + rnd(i, 18)) % 1; kasten(g, T, 56 + rnd(i, 19) * 6, 272 + q * 9)('rgba(150,210,230,.7)', 0, 0, 2, 8); } } }
    if (Z.art === 'boot') { const t = Z.t, d = zwischen(DUNKEL, t)[0], [bx, by] = bootBei(t), X = V.x1 - V.x0;
      g.globalAlpha = d; g.fillStyle = '#04070A'; g.fillRect(V.x0 * T, V.y0 * T, X * T, (V.y1 - V.y0) * T);
      for (let i = 0; i < 9; i++) { const x = V.x0 + X * (i + rnd(i, 31)) / 9, h = 1.6 + rnd(i, 32) * 2.6; for (let q = 0; q < 6; q++) kasten(g, T, x, V.y0 + X * 0.22 + h * q / 6)(q % 2 ? '#1B2A33' : '#22343F', -20 + q * 3, 0, 40 - q * 6, h * T / 6 + 1); } // Tropfsteine
      for (const [i, x] of [64.6, 75.4].entries()) for (let q = 0; q < 26; q++) kasten(g, T, x + rnd(q, 33 + i) * 0.9, 287 + ((t * 0.55 + rnd(q, 35 + i)) % 1) * 6)(q % 3 ? '#3F8FB0' : '#BFEFF8', 0, 0, 3, 16); // links und rechts fällt Wasser
      for (let i = 0; i < 90; i++) { const q = (t / 2.4 + rnd(i, 11)) % 1, a = rnd(i, 12) * 6.28, r = Math.sqrt(rnd(i, 13)); g.globalAlpha = d * 0.7 * Math.sin(q * Math.PI); g.fillStyle = i % 4 ? '#2FB8A4' : '#5AA8E0'; g.fillRect(Math.round((70 + Math.cos(a) * r * 4.3) * T), Math.round((293 + Math.sin(a) * r * 2.2) * T), 4, 4); }
      for (let i = 0; i < 130; i++) { const alt = i / 130 * 4, [x, y] = bootBei(Math.max(0, t - alt)), w = 0.25 + alt * 0.3; g.globalAlpha = d * (1 - alt / 4); g.fillStyle = i % 5 ? '#5CF2D6' : '#E6FFF8'; const s = i % 3 ? 5 : 8; g.fillRect(Math.round((x + (rnd(i, 36) - 0.5) * 2 * (w + 0.9)) * T), Math.round((y + 0.35 + (rnd(i, 37) - 0.5) * w) * T), s, s - 1); } // wo das Boot war, leuchtet es
      g.globalAlpha = 1; for (const [von, x, y] of SPEIER) { const q = (t - von) / 2.6; if (q > 0 && q < 1) saeule(g, c, x, y, 5 * Math.sin(q * Math.PI), 0.9); }
      const n = Z.ids.length, w = n * 31 + 26, k = kasten(g, T, bx, by); gesichter(g, c, (i, m) => [bx + (i - (m - 1) / 2) * 0.95, by]); k('#20262B', -w / 2 - 6, 9, w + 12, 20); k('#8A5D36', -w / 2 - 3, 11, w + 6, 8); k('#6B4326', -w / 2 + 3, 19, w - 6, 7); k('#C9A24A', -w / 2 - 3, 11, w + 6, 2); k('#FFE27A', w / 2 + 1, -4, 8, 11); return; }
    if (Z.art === 'plan') { const { p } = planstrecke(Z.hoch), m = (V.x1 - V.x0) / 12.9, s = Z.s || 0, hub = n => hoeheBei(n / 240) * Z.hoch * HUB, hin = n => [p[n % 240][0], p[n % 240][1] - hub(n % 240)], alle = [...p.keys()];
      pfad(g, T, p); g.setLineDash?.([10 * m, 8 * m]); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2 * m; g.stroke(); g.setLineDash?.([]); // die Kreidelinie am Boden, darüber der Plan: Stützen und Schiene
      g.beginPath(); for (const n of alle) if (n % 3 === 0 && hub(n) > 0.3 && im(...p[n], 14)) { g.moveTo(p[n][0] * T, p[n][1] * T); g.lineTo(p[n][0] * T, hin(n)[1] * T); } for (const [f, b] of [['#16202A', 5], ['#DCEBFA', 2.5]]) { g.strokeStyle = f; g.lineWidth = b * m; g.stroke(); }
      for (const [f, b] of [['#16202A', 9], ['#F2994A', 5], ['#FFE0B8', 1.5]]) { pfad(g, T, alle.map(hin)); g.strokeStyle = f; g.lineWidth = b * m; g.stroke(); }
      for (const q of TAELER) { const kraft = 1 - Math.abs(s - q) / 0.035; if (kraft > 0) { const [x, y] = p[Math.round(q * 240)]; for (const o of [-1.1, 1.1]) saeule(g, c, x + o * m, y, 5 * m * kraft, 0.95); } } // im Tal schießt das Wasser hoch
      const [x, y0] = wagen(), y = y0 - hoeheBei(s) * Z.hoch * HUB, w = Z.ids.length * 15.5 + 14, k = (f, a, b, e, h) => { g.fillStyle = f; g.fillRect(x * T + a * m, y * T + b * m, e * m, h * m); };
      k('#16202A', -w / 2 - 2, -14, w + 4, 18); k('#D8443A', -w / 2, -12, w, 14); k('#FFD75E', -w / 2, -1, w, 2); c.v.st.units.filter(u => Z.ids.includes(u.id)).forEach((u, i, l) => { const src = `sprites/${u.id}.png`; g.save(); g.translate(x * T + (i - (l.length - 1) / 2) * 15.5 * m, y * T - 13 * m); g.scale(m / 2, m / 2); c.v.faceFrame?.(g, c.v.img(src), 0, 0, 28, null, { color: '#F2C94C', src }); g.restore(); });
      c.v.label?.(x * T, y * T - 32 * m, `${Math.round(hoeheBei(s) * Z.hoch)} m · ${Math.round(tempoBei(s, Z.hoch) * 3.6)} km/h`, '#FFFFFF', 16); return; }
    if (Z.art === 'ausblick') { const G = grundriss(R), m = (V.x1 - V.x0) / 12.9, t = Z.t; if (t < AB.umriss || t > 35.5) return;
      const male = (P, f, rand, text, x, y, gr = 13) => { pfad(g, T, P); g.fillStyle = f; g.fill(); g.strokeStyle = rand; g.lineWidth = 3 * m; g.stroke(); if (text) c.v.label?.(x * T, y * T, text, '#FFFFFF', gr); };
      male(UMRISS, 'rgba(255,255,255,.12)', '#FFFFFF', `Da sind ${zahl(R.da)} m²`, 46, 243, 15); const xy = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
      for (const q of G.teile) if (t > AB[q.id]) { const [x, y] = q.id === 'bahn' ? [62, 300] : xy(q.form); male(q.form, q.id === 'bahn' ? 'rgba(242,153,74,.42)' : q.innen ? 'rgba(92,190,120,.45)' : 'rgba(63,142,245,.5)', q.id === 'bahn' ? '#F2994A' : q.innen ? '#5CBE78' : '#8FC4FF', `${q.name}${q.innen ? ' (im Berg)' : ''}`, x, y, 11); if (q.id !== 'essen') c.v.label?.(x * T, y * T + 15 * m, `${zahl(q.m2)} m²`, '#FFFFFF', 11); }
      if (t > AB.fehlt && G.fehlt) { const [x, y] = xy(G.fehlt); male(G.fehlt, 'rgba(216,68,58,.42)', '#FF6A5C', 'So viel fehlt', x, y - 2, 17); c.v.label?.(x * T, y * T + 22 * m, `${zahl(R.fehlt)} m²`, '#FFFFFF', 17); } }
  },
  hell(l) { return Z?.art === 'schub' && Z.t < 6 ? { ...l, lampen: 0, fenster: 0, feuer: 0 } : l; },
  licht(c) {
    if (!baut(c.s) || !nacht(c)) return []; const V = c.view, l = [];
    if (imBild(V, 70, 293, 8) && an(c, 'leuchten')) l.push([70, 293, 6 + Math.sin(c.t / 900) * 0.5, [0.35, 1, 0.88], 0.95]);
    if (imBild(V, ...FEUER, 7) && an(c, 'feuer')) l.push([...FEUER, 6 + Math.sin(c.t / 140) * 0.3, [1, 0.66, 0.3], 1]);
    if (imBild(V, ...GEYSIR, 9)) l.push([GEYSIR[0], GEYSIR[1] - 2, 4.5, [0.7, 0.92, 1], 0.35 + 0.5 * spritzt(c.t)]);
    if (imBild(V, 83, 303, 9)) l.push([83, 302.5, 5, c.s.flags[Q('tisch')] ? [1, 0.8, 0.5] : [0.7, 0.9, 1], 0.75]);
    for (const [x, y, r] of [[82, 287, 4.5], [82, 272, 5], [77, 272, 4], [70, 276, 4.5], [59, 280, 4], [57, 300, 4.5], [72, 305, 5], [69, 320, 9], [61, 311, 4]]) if (imBild(V, x, y, r + 3)) l.push([x, y, r, [1, 0.9, 0.68], 0.8]);
    return l;
  },
};
