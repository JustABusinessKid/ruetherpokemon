// Park-Welt, Bildschicht „dschungel“ (Paket js/park/dschungel/): Nebel aus den Luftbefeuchtern, Vögel und ihre Schatten, Schmetterlinge, nachts Glühwürmchen, der kleine Wasserfall
// am Tempelpfad, das Boot der Wildwasserbahn auf der Rutsche, die Übergänge zu Hafen, Maschinen und Polar, Blüten im Frühling, das Erwachen des Tempels.
// Wie tief man im Dschungel steht, sagt tiefe(x, y): 0 an der Grenze der Welt, 1 nach 28 Metern Weg. Daran hängen Nebel, Licht und Klang, darum gibt es keinen harten Schnitt.
// Alles folgt aus Lage, Uhr und rnd(). prefers-reduced-motion: keine Vögel, kein Flackern; Boot und Wasser bleiben.
import { rnd, hashStr } from '../../ibiza/kern.js';
import { fern } from '../../quest/ibiza-life.js';
import { PARK } from '../daten.gen.js';
import { offen } from '../simwelt.js';
import { KRONEN } from '../dschungel/kronen.gen.js';
import { sanft, ballen, heller } from './leben.js';

const T = 32, H = hashStr('park-dschungel'), DOM = typeof document !== 'undefined', klemm = v => Math.max(0, Math.min(1, v)), rampe = (m, a, b) => klemm((m - a) / (b - a)), TAU = Math.PI * 2;

// ---------- Wie tief im Dschungel? ----------
const UMRISS = PARK.orte.dschungel.umriss.map(p => p.map(v => v / PARK.karte.feld)), BLENDE = 22; // Felder: 28 m, so lang ist die Klimaschleuse
export function tiefe(x, y) {
  let d = 1e9, drin = false;
  for (let i = 0, j = UMRISS.length - 1; i < UMRISS.length; j = i++) {
    const [a, b] = UMRISS[i], [c, e] = UMRISS[j], t = klemm(((x - a) * (c - a) + (y - b) * (e - b)) / ((c - a) ** 2 + (e - b) ** 2));
    if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) drin = !drin;
    d = Math.min(d, Math.hypot(x - a - t * (c - a), y - b - t * (e - b)));
  }
  return drin ? klemm(d / BLENDE) : 0;
}
// Die drei Tore: so dunkel wird es in der Mitte, kalt = dahinter liegt Eis. Rechteck in Feldern, laengs: Achse, auf der man hindurchgeht
export const TORE = { hafen: { r: [244, 154, 258, 168], laengs: 0, dunkel: 0.26 }, maschinen: { r: [274, 222, 288, 236], laengs: 1, dunkel: 0.28 }, polar: { r: [394, 197, 412, 224], laengs: 1, dunkel: 0.34, kalt: true } };
export function tor(x, y) { // → { id, k: 0 Dschungelseite … 1 drüben } oder null
  for (const [id, G] of Object.entries(TORE)) if (x >= G.r[0] && x <= G.r[2] && y >= G.r[1] && y <= G.r[3]) { const k = G.laengs ? (y - G.r[1]) / (G.r[3] - G.r[1]) : 1 - (x - G.r[0]) / (G.r[2] - G.r[0]); return { id, k: klemm(k) }; }
  return null;
}

// ---------- Der Sturz der Wildwasserbahn ----------
export const SEE = [354.3, 173], STURZ = { alle: 20_000, kippt: 1.2, faellt: 2.2, gleitet: 6.5 }; // ms Weltzeit (vier Parkminuten), dann Sekunden. Oben kippt es, unten im See gleitet es unter die Pyramide zurück
const AUFSCHLAG = STURZ.kippt + STURZ.faellt, BAHN = [[354.3, 172.4], [354.5, 176.5], [356.6, 179.6], [360, 180.2], [362.8, 177.8], [363.3, 173.2]];
export const sturz = L => ({ nr: Math.floor(L.ms / STURZ.alle), s: (L.ms % STURZ.alle) / 1000 });
export function boot(s) { // Sekunde im Umlauf → { x, y, dreh, da (0..1 zu sehen) } oder null
  if (s < STURZ.kippt) return { x: SEE[0], y: 145.4 + s, dreh: 0, da: klemm(s * 2) };
  if (s < AUFSCHLAG) return { x: SEE[0], y: 146.6 + (BAHN[0][1] - 146.6) * ((s - STURZ.kippt) / STURZ.faellt) ** 1.7, dreh: 0, da: 1 };
  const q = (s - AUFSCHLAG) / STURZ.gleitet; if (q >= 1) return null;
  const w = (1 - (1 - q) ** 1.8) * (BAHN.length - 1), i = Math.min(BAHN.length - 2, Math.floor(w)), f = w - i, [a, b] = BAHN[i], [c, d] = BAHN[i + 1];
  return { x: a + (c - a) * f, y: b + (d - b) * f, dreh: Math.atan2(d - b, c - a) - Math.PI / 2, da: klemm((1 - q) * 7) };
}
// Fährt sie gerade? Ohne Simulation nach der Uhr: 9 bis 20 Uhr, nicht bei Gewitter
export function faehrt(k) { const o = offen(k, 'bahnen-wildwasser'); return o ? o.offen : k.l.min >= 540 && k.l.min < 1200 && !k.l.wetter.gewitter; }

// ---------- Nebel, Jahreszeit, Tempel ----------
export const NEBEL = 'dschungel-nebel'; // Merker: 0 dünn, 1 wie immer, 2 dicht (Nebelmeister Tau stellt ihn für den Chef)
export function nebel(L, s) {
  const stufe = [0.4, 1, 1.75][s?.flags?.[NEBEL] ?? 1] ?? 1, frueh = L.min < 780 ? 1 - rampe(L.min, 480, 620) : 0;
  if (L.ereignisse.includes('dschungel-nebelstoss')) return 0.95; // alle Düsen auf einmal: Da zählt nicht, wie sie vorher standen
  return Math.min(0.95, (0.42 + 0.42 * frueh + 0.2 * (L.wetter.naesse || 0)) * stufe + 0.35 * (L.wetter.nebel || 0));
}
export const fruehling = s => /^fr(ue|ü)h/i.test(String(s?.flags?.['eigentuemer-jahreszeit'] ?? '')); // „fruehling“, „fruehlingserwachen“
const wach = L => L.ereignisse.includes('dschungel-erwacht'), IDOL = [294.4, 106.6], SONNE = [315.7, 179.7];
const GOLD = [[294.4, 106.6], [275.4, 106.6], [270.7, 93.7], [289.9, 112], [273.4, 147.3], [277.8, 140.4], [291, 182], [299, 187], [330.6, 159], [271.4, 133.8], [301, 109], [266.4, 116.3], [294.4, 122.2], [268.8, 89.7], [327, 168.5], [282, 227], [280.8, 213], [354.3, 140], [334, 169], [341, 169], [366.5, 169], [373.5, 169], [328, 91], [317, 91], [392, 121.5]]; // Statuen, Idole, Bögen: nachts golden angestrahlt
const PFADE = [[[255, 160], [267, 154], [271, 139], [289, 131], [300, 142], [307, 162], [316, 178]], [[284, 222], [289, 209], [281, 194], [297, 183], [316, 178]], [[316, 178], [334, 189], [346, 200], [368, 197], [385, 185], [395, 167], [391, 145], [398, 124], [384, 107], [358, 103], [335, 108], [316, 103], [300, 114], [289, 131]], [[271, 139], [262, 128], [267, 111], [285, 108], [300, 114]], [[385, 185], [402, 193]]];
let D = null; // einmal gerechnet: Düsen am Wegrand, angestrahlte Kronen, Kronen je Kachel
export function stellen() {
  if (D) return D;
  const duesen = [], gruen = [], kachel = new Map();
  for (const l of PFADE) for (let i = 1; i < l.length; i++) {
    const [a, b] = l[i - 1], [c, d] = l[i], n = Math.hypot(c - a, d - b);
    for (let s = 4; s < n; s += 9) { const seite = duesen.length % 2 ? 1 : -1; duesen.push([a + (c - a) * s / n - (d - b) / n * 3.4 * seite, b + (d - b) * s / n + (c - a) / n * 3.4 * seite, rnd(duesen.length, 1, H)]); }
  }
  for (let i = 0; i < KRONEN.length; i += 2) {
    const x = KRONEN[i], y = KRONEN[i + 1], key = (Math.floor(x / 16) << 6) | Math.floor(y / 16), e = { x, y, i };
    (kachel.get(key) || kachel.set(key, []).get(key)).push(e);
    if (duesen.some(([a, b]) => Math.hypot(a - x, b - y) < 10) && gruen.every(q => Math.hypot(q.x - x, q.y - y) > 5)) gruen.push(e);
  }
  return (D = { duesen, gruen, kachel });
}
const da = (v, x, y, r = 2) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;
const kronenIn = v => { const { kachel } = stellen(), out = []; for (let y = Math.floor((v.y0 - 2) / 16); y <= Math.floor((v.y1 + 2) / 16); y++) for (let x = Math.floor((v.x0 - 2) / 16); x <= Math.floor((v.x1 + 2) / 16); x++) for (const e of kachel.get((x << 6) | y) || []) if (da(v, e.x, e.y)) out.push(e); return out; };
const ZONE = [225, 48, 456, 240], inZone = v => v.x1 > ZONE[0] - 4 && v.x0 < ZONE[2] + 4 && v.y1 > ZONE[1] - 4 && v.y0 < ZONE[3] + 4;

// ---------- Klang: Trommeln, Rufe, der Sturz. Jeder Ton kommt von seiner Stelle, leiser mit dem Weg, und der Schall braucht seine Zeit ----------
const MUSTER = { ruhe: 'T..tT...T.ttT...', fest: 'T.tTt.T.TttT.tTt' }, HEILIGTUM = [323, 89], PLATZ = [312, 183];
export const FESTLICH = ['dschungel-trommeln', 'dschungel-erwacht'];
const abstand = (u, [x, y]) => Math.hypot(u.x - x, u.y - y), leise = (d, r) => 1 / (1 + d / r);
const RUFE = [[{ f: 1500, f2: 2300, t: 0.16 }, { f: 2300, f2: 1700, t: 0.2 }], [{ f: 900, f2: 620, t: 0.12 }, { f: 900, f2: 620, t: 0.12 }, { f: 940, f2: 560, t: 0.22 }], [{ f: 2600, f2: 3200, t: 0.07 }, { f: 2700, f2: 3300, t: 0.07 }, { f: 2800, f2: 3500, t: 0.1 }], [{ f: 520, f2: 980, t: 0.4 }], [{ f: 1900, f2: 1880, t: 0.3 }, { f: 1500, f2: 1480, t: 0.36 }]], NACHTS = [[{ f: 4300, f2: 4250, t: 0.05 }, { f: 4300, f2: 4250, t: 0.05 }, { f: 4300, f2: 4250, t: 0.05 }], [{ f: 300, f2: 190, t: 0.1, type: 'triangle' }, { f: 280, f2: 170, t: 0.16, type: 'triangle' }], [{ f: 640, f2: 420, t: 0.5 }]];
const Z = { u: null, tick: -1, ruf: 0, sturz: null, schrei: null, echo: [], faehrt: false, frag: -1e9, warm: 0, dampf: 0, ruht: 0, weg: new Map() };
export const probe = () => Object.assign(Z, { u: null, tick: -1, ruf: 0, sturz: null, schrei: null, echo: [], faehrt: false, frag: -1e9, warm: 0, dampf: 0, ruht: 0, weg: new Map() }); // Tests: von vorn
function takt(c, dt = 16) {
  const u = c.u, L = c.L, t = c.echt; Z.ruht = u && Z.u && Math.hypot(u.x - Z.u[0], u.y - Z.u[1]) < 0.01 ? Z.ruht + dt : 0; Z.u = u ? [u.x, u.y] : null; if (!u) return;
  if (t - Z.frag > 1000 || t < Z.frag) { Z.frag = t; const k = c.kx?.(); Z.faehrt = !!k && faehrt(k); }
  const n = tiefe(u.x, u.y), G = tor(u.x, u.y), spiel = x => c.kx?.().env?.ton?.(x), auf = L.min >= 540 && L.min < 1200;
  // Wer warm und feucht aus dem Dschungel in die Kälte tritt, dampft eine Weile
  if (n > 0.6) Z.warm = Math.min(90_000, Z.warm + dt); else if (n === 0) { if (G?.id === 'polar' && G.k > 0.5 && Z.warm > 20_000) Z.dampf = 9000; Z.warm = 0; }
  Z.dampf = Math.max(0, Z.dampf - dt);
  if (n > 0) {
    const fest = FESTLICH.some(e => L.ereignisse.includes(e)), schlag = Math.floor(t / (60_000 / (fest ? 112 : 88) / 2));
    if (schlag !== Z.tick) { // die Trommeln: am Heiligtum der Inka-Station alle paar Takte, bei der Zeremonie auf dem Tempelplatz durch
      Z.tick = schlag; const m = (fest ? MUSTER.fest : MUSTER.ruhe)[schlag % 16], g = 0.17 * n * leise(abstand(u, fest ? PLATZ : HEILIGTUM), 30);
      if (m !== '.' && g > 0.004 && (fest || (auf && Math.floor(schlag / 16) % 5 < 2))) spiel(m === 'T' ? { f: 96, f2: 54, type: 'sine', t: 0.26, g } : { f: 210, f2: 150, type: 'triangle', t: 0.09, g: g * 0.6 });
    }
    if (t >= Z.ruf || Z.ruf - t > 20_000) { // Vögel am Tag, Frösche und Grillen in der Nacht; bei Regen halten die Vögel den Schnabel
      const i = Math.floor(t / 997), nacht = L.min < 360 || L.min > 1110, l = nacht ? NACHTS : RUFE; Z.ruf = t + 3500 + 6500 * rnd(i, 3, H);
      if (!L.wetter.regen || nacht) { const g = (nacht ? 0.028 : 0.05) * n * (0.5 + 0.5 * rnd(i, 4, H)), h = 0.86 + 0.28 * rnd(i, 5, H); spiel(l[Math.floor(rnd(i, 6, H) * l.length)].map(q => ({ type: 'sine', ...q, f: q.f * h, f2: q.f2 * h, g }))); }
    }
    const S = sturz(L), d = abstand(u, SEE), schall = d * PARK.karte.feld / 340 * 1000, hoert = Math.max(n, 0.2);
    if (Z.faehrt && S.s >= STURZ.kippt && Z.schrei !== S.nr) { Z.schrei = S.nr; if (S.s < AUFSCHLAG && d < 46) for (let i = 0; i < 3; i++) Z.echo.push([t + schall + i * 170, { f: 720 + 160 * rnd(S.nr, i, H), f2: 1000 + 200 * rnd(S.nr, i, H + 1), type: 'triangle', t: 0.9, g: 0.035 * hoert * leise(d, 16) }]); }
    if (Z.faehrt && S.s >= AUFSCHLAG && Z.sturz !== S.nr) { // der Aufschlag: ein Grollen, je weiter weg, desto tiefer
      Z.sturz = S.nr;
      if (S.s < AUFSCHLAG + 2) { const g = 0.2 * hoert * leise(d, 45); for (const x of [{ f: 58 + 60 * leise(d, 20), f2: 34, type: 'sawtooth', t: 1.6, g: g * 0.55 }, { f: 88, f2: 41, type: 'triangle', t: 1.3, g }, ...(d < 40 ? [{ f: 900, f2: 160, type: 'sawtooth', t: 0.7, g: g * 0.16 }] : [])]) Z.echo.push([t + schall, x]); }
    }
  }
  for (let i = Z.echo.length; i--;) if (t >= Z.echo[i][0]) spiel(Z.echo.splice(i, 1)[0][1]);
}

// ---------- Bilder auf Vorrat ----------
const vorrat = new Map(), hol = (k, f) => { if (!vorrat.has(k)) vorrat.set(k, f()); return vorrat.get(k); }, flaeche = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const muster = (zeilen, farben, m = 2) => { const b = Math.max(...zeilen.map(z => z.length)), c = flaeche(b * m, zeilen.length * m), g = c.getContext('2d'); zeilen.forEach((z, y) => [...z].forEach((q, x) => { if (farben[q]) { g.fillStyle = farben[q]; g.fillRect(x * m, y * m, m, m); } })); return c; };
const PAPAGEI = [['#D8362B', '#F2C94C', '#2F6FD0'], ['#2C62C8', '#F2C94C', '#1C3F8C'], ['#2FA84F', '#D8362B', '#1D7A3A'], ['#F28C28', '#FFE08A', '#2FA84F']];
const vogel = (i, f) => hol(`v${i}${f}`, () => muster([ // von oben, fliegt nach rechts: Flügel ausgebreitet, halb, angelegt
  ['....ss.....', '...saa.....', '..saaa.....', '.saaak.....', 'sskkkkkkxy.', '.saaak.....', '..saaa.....', '...saa.....', '....ss.....'], ['...........', '....ss.....', '...saa.....', '..saak.....', 'sskkkkkkxy.', '..saak.....', '...saa.....', '....ss.....', '...........'],
  ['...........', '...........', '...ss......', '..saak.....', 'sskkkkkkxy.', '..saak.....', '...ss......', '...........', '...........']][f], i < 0 ? { s: '#15131C', a: '#241F30', k: '#2E2638', x: '#3A3044' } : { k: PAPAGEI[i][0], a: PAPAGEI[i][1], s: PAPAGEI[i][2], x: '#F4E8C8', y: '#28282F' }));
const SITZT = ['..kk...', '.kkxy..', '.kkk...', '.akk...', '.aakk..', '..akk..', '...s...', '...ss..', '....s..'];
const sitzvogel = i => hol(`p${i}`, () => muster(SITZT, { k: PAPAGEI[i][0], a: PAPAGEI[i][1], s: PAPAGEI[i][2], x: '#F4E8C8', y: '#28282F' }));
const wolke = i => hol(`w${i}`, () => { // eine Nebelbank, 64 × 26 grobe Punkte, der Rand franst aus
  const c = flaeche(64, 26), g = c.getContext('2d'), l = Array.from({ length: 9 }, (_, n) => [8 + 48 * rnd(n, i, H + 20), 8 + 10 * rnd(n, i, H + 21), 7 + 8 * rnd(n, i, H + 22)]);
  for (let y = 0; y < 26; y++) for (let x = 0; x < 64; x++) { let k = 0; for (const [a, b, r] of l) k = Math.max(k, 1 - Math.hypot(x - a, (y - b) * 1.7) / r); k = Math.min(1, k * 1.5); if (k > 0.04 && (k > 0.22 || (x + y) % 2)) { g.fillStyle = `rgba(226,240,232,${(0.62 * k).toFixed(2)})`; g.fillRect(x, y, 1, 1); } }
  return c;
});
const bootBild = nr => hol(`b${nr % 3}`, () => { // zehn Plätze in fünf Reihen, von oben; die Arme sind oben
  const c = flaeche(60, 116), g = c.getContext('2d'), R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  for (let y = 0; y < 116; y += 2) { const b = 26 * Math.sin(Math.PI * Math.min(0.5, (y + 12) / 60)) * (y > 92 ? 1 - (y - 92) / 60 : 1); R('#2A1C12', 30 - b, y, b * 2, 2); R('#8A5D36', 32 - b, y, b * 2 - 4, 2); if (y % 8 === 0) R('#6E4728', 32 - b, y, b * 2 - 4, 2); }
  R('#F2C94C', 26, 104, 8, 8); R('#B8862B', 28, 106, 4, 4); R('#4B3020', 14, 14, 32, 84); // Bug mit Sonnenscheibe, Sitzwanne
  for (let i = 0; i < 10; i++) { const x = i % 2 ? 33 : 15, y = 18 + (i >> 1) * 16, haut = ['#F2C79E', '#D9A06B', '#8C5A3A', '#F6D3B4'][Math.floor(rnd(i, nr % 3, H + 30) * 4)], hemd = ['#E0634C', '#3FC1B0', '#F2C94C', '#7B5EA7', '#EDEDED', '#3F6FB5'][Math.floor(rnd(i, nr % 3, H + 31) * 6)], haar = ['#3A2A1C', '#C9943A', '#1E1A1A', '#8A4A24'][Math.floor(rnd(i, nr % 3, H + 32) * 4)];
    R(hemd, x, y + 4, 12, 8); R(haut, x - 1, y - 4, 3, 9); R(haut, x + 10, y - 4, 3, 9); R(haar, x + 2, y, 8, 8); R(haut, x + 3, y + 5, 6, 3); }
  return c;
});
const BLUETEN = [['#F7B7D2', '#E86FA6'], ['#FFFFFF', '#F2C94C'], ['#FFD75E', '#E08A2A'], ['#C99BEF', '#7E48BF'], ['#FF8F70', '#D2402E']];
const sorte = i => i % 5; // je Krone eine Farbe
const glut = () => hol('glut', () => { const c = flaeche(96, 96), g = c.getContext('2d'); for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const a = 1 - Math.hypot(x - 11.5, y - 11.5) / 11.5; if (a > 0) { g.globalAlpha = Math.ceil(a * 6) / 6 * 0.75; g.fillStyle = '#FFB63C'; g.fillRect(x * 4, y * 4, 4, 4); } } return c; }); // Goldglut auf einer Krone
const strauss = i => hol(`bl${i}`, () => { const c = flaeche(64, 56), g = c.getContext('2d'), [a, b] = BLUETEN[sorte(i)]; for (let n = 0; n < 24; n++) { const w = rnd(n, i, H + 41) * TAU, r = 27 * Math.sqrt(rnd(n, i, H + 42)), x = 32 + Math.cos(w) * r, y = 27 + Math.sin(w) * r * 0.85, R = (f, p, q, s, h) => { g.fillStyle = f; g.fillRect(Math.round(x) + p, Math.round(y) + q, s, h); }; R('rgba(20,40,24,.35)', -3, 0, 8, 6); R(a, -3, -1, 8, 4); R(a, -1, -3, 4, 8); R(b, 0, 0, 2, 2); } return c; });
const falter = (i, f) => hol(`f${i}${f}`, () => muster(f ? ['a.a', 'aka', 'b.b'] : ['...', '.k.', '.b.'], { a: ['#F2C94C', '#4FB6E8', '#F28C28', '#F4E8C8'][i], b: ['#E08A2A', '#2C62C8', '#8A2E1E', '#C99BEF'][i], k: '#28282F' }));

// ---------- Wasser ----------
const BACH = [[256.6, 103.5], [254.8, 107.5], [255.4, 112], [256.6, 116], [258.2, 119.6], [260, 123], [260.8, 126.6]], FALL = [[264.3, 133.4], [264.5, 136.6], [262.6, 140.8], [259.8, 145]];
const aufLinie = (l, k) => { const w = klemm(k) * (l.length - 1), i = Math.min(l.length - 2, Math.floor(w)), f = w - i, [a, b] = l[i], [c, d] = l[i + 1]; return [a + (c - a) * f, b + (d - b) * f, c - a, d - b]; };
function straehnen(g, c, linie, n, breite, dauer, laenge, kraft) {
  for (let i = 0; i < n; i++) {
    const p = (c.t / (dauer * (0.75 + 0.5 * rnd(i, 2, H))) + rnd(i, 3, H)) % 1, [x, y, dx, dy] = aufLinie(linie, p), s = Math.hypot(dx, dy) || 1, q = (rnd(i, 4, H) - 0.5) * breite;
    g.globalAlpha = kraft * Math.sin(Math.PI * p) + 0.08;
    for (let j = 0; j < laenge; j++) g.fillRect(Math.round((x - dy / s * q) * T + dx / s * j * 4), Math.round((y + dx / s * q) * T + dy / s * j * 4), 3, 4);
  }
}
// Nachts wechselt das Licht im Wasser langsam zwischen Grün und Gold
export const farbe = (t, z = 0) => { const k = 0.5 + 0.5 * Math.sin(t / 2600 + z), m = (a, b) => a + (b - a) * k; return [m(0.24, 1), m(1, 0.76), m(0.46, 0.22)]; };
const css = (f, a) => `rgba(${f.map(v => Math.round(v * 255)).join()},${a})`;
const nachts = c => (c.hell?.ohneStrom ? 0 : klemm((c.hell?.dunkel || 0) * 1.4) * klemm(c.hell?.lampen || 0) * (c.hell?.ruhe > 0.6 ? 0.55 : 1));

function malBoot(g, c, S) {
  const b = boot(S.s); if (!b || !da(c.view, b.x, b.y, 5)) return;
  const B = bootBild(S.nr), k = S.s < AUFSCHLAG ? 1 : 0.96 + 0.03 * Math.sin(c.t / 300);
  g.save(); g.globalAlpha = b.da; g.translate(Math.round(b.x * T), Math.round(b.y * T)); g.rotate(b.dreh); g.scale(k, k); g.drawImage(B, -30, -70); g.restore();
  if (S.s > STURZ.kippt && S.s < AUFSCHLAG) { g.fillStyle = '#F2FDFF'; for (let i = 0; i < 26; i++) { const q = rnd(i, Math.floor(c.t / 60), H + 50), s = i % 2 ? 1 : -1; g.globalAlpha = 0.75 * (1 - q); g.fillRect(Math.round(b.x * T + s * (26 + 40 * q)), Math.round((b.y - 1.6) * T - 90 * q + 50 * rnd(i, 7, H)), 4, 9); } } // Bugwelle links und rechts, hinter ihm her
  if (S.s > AUFSCHLAG) { g.fillStyle = '#E6F8FF'; for (let r = 0; r < 3; r++) { const a = (S.s - AUFSCHLAG) / 4 - r * 0.16; if (a > 0 && a < 1) for (let i = 0; i < 40; i++) { const w = i / 40 * TAU; g.globalAlpha = 0.6 * (1 - a); g.fillRect(Math.round((SEE[0] + Math.cos(w) * (2 + 11 * a)) * T), Math.round((SEE[1] + 3 + Math.sin(w) * (1 + 7.5 * a)) * T), 6, 3); } } }
}
function gischt(g, c, S) { // der Aufschlag über dem See: Wasser steigt und fällt, darüber steht noch lange der Dunst
  const a = S.s - AUFSCHLAG; if (a < 0 || a > 5 || !da(c.view, ...SEE, 12)) return;
  const h = heller(c), w = c.L.wind || { x: 0.6, y: 0, kraft: 0.2 };
  if (a < 1.5) { g.fillStyle = '#F4FDFF'; for (let i = 0; i < 90; i++) { const v = 0.6 + 0.4 * rnd(i, 1, H + 60), q = (rnd(i, 2, H + 60) - 0.5) * 2, x = SEE[0] + q * a * 6.2 * v, y = SEE[1] - 0.6 - (a * 11 * v - a * a * 7.4), s = 3 + Math.round(4 * rnd(i, 3, H + 60)); g.globalAlpha = klemm(1.7 - a) * 0.95; g.fillRect(Math.round(x * T), Math.round(y * T), s, s + 2); } }
  for (let i = 0; i < 16; i++) { const s = 40 + 74 * Math.sqrt(a) * (0.6 + 0.4 * rnd(i, 4, H + 60)), x = (SEE[0] + (rnd(i, 5, H + 60) - 0.5) * (4 + 3.4 * a)) * T + w.x * 40 * a, y = (SEE[1] - 0.5 - 1.5 * a * rnd(i, 6, H + 60)) * T; g.globalAlpha = 0.8 * klemm(a * 5) * klemm((5 - a) / 4) ** 1.5; g.drawImage(ballen('dampf', i % 4, h), Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s)); }
}
// Steht die Pyramide außerhalb des Bildes: wo auf dem Rand liegt sie? → [x, y, Entfernung in Feldern] oder null
export function amRand(v, [x, y] = SEE) {
  const mx = (v.x0 + v.x1) / 2, my = (v.y0 + v.y1) / 2, dx = x - mx, dy = y - my, k = Math.min(Math.abs((v.x1 - v.x0) / 2 / (dx || 1e-6)), Math.abs((v.y1 - v.y0) / 2 / (dy || 1e-6)));
  return k >= 1 ? null : [mx + dx * k, my + dy * k, Math.hypot(dx, dy)];
}

const einwaerts = (v, R) => [Math.max(v.x0 + 1.6, Math.min(v.x1 - 1.6, R[0])), Math.max(v.y0 + 2.6, Math.min(v.y1 - 1.6, R[1]))];
// Der Aussichtsplatz am See: Wer dort stehen bleibt, sieht den Sturz ins Bild rücken; wer weitergeht, hat die Kamera gleich wieder
export const AUSBLICK = [346, 192, 366, 200];

// ---------- Forscherbuch: Über dem nächsten Zeichen steht Goldstaub, gelöste Zeichen glimmen weiter ----------
export const SCHRITT = 'dschungel-schritt', ZIELE = [null, [266.4, 116.3], [266.6, 139.6], [271.4, 133.8], [292.3, 144], [294.4, 106.6]]; // Merker 1 bis 5: Sonne, Frosch, Katze, Trommel, Idol; 6 = es ist wach gewesen
export const KALEBASSE = [265.6, 103.2], schoepfen = s => s?.flags?.[SCHRITT] === 2 && !(s.tasche?.['dschungel-wasser'] > 0); // Schritt zwei beginnt am Teich: erst Wasser holen, dann zum Frosch
export const naechstes = s => (schoepfen(s) ? KALEBASSE : ZIELE[s?.flags?.[SCHRITT]] || null); // die Stelle, an der es weitergeht: Goldstaub hier, Punkt auf dem Plan
function zeichen(g, c) {
  const n = c.s?.flags?.[SCHRITT] || 0; if (!n) return;
  g.fillStyle = '#FFD75E';
  for (let z = 1; z <= 5 && z <= n; z++) { const jetzt = z === n, [x, y] = jetzt ? naechstes(c.s) : ZIELE[z]; if (!da(c.view, x, y, 3)) continue; for (let i = 0; i < (jetzt ? 26 : 5); i++) { const p = sanft() ? rnd(i, z, H + 111) : (c.t / (jetzt ? 2600 : 5200) + rnd(i, z, H + 111)) % 1, r = (jetzt ? 1.1 : 0.7) * (1 - p * 0.6), w = rnd(i, z, H + 112) * TAU + p * 5; g.globalAlpha = (jetzt ? 0.95 : 0.6) * Math.sin(Math.PI * p); g.fillRect(Math.round((x + Math.cos(w) * r) * T) - 2, Math.round((y + 0.6 - p * (jetzt ? 4.2 : 1.8)) * T), 4, 4); } }
  if (n > 1 && c.L.min > 480 && c.L.min < 1040 && !c.L.wetter.nass && da(c.view, 264, 110, 9)) { g.globalCompositeOperation = 'lighter'; g.fillStyle = '#FFE9A0'; for (let i = 0; i < 60; i++) { const q = i / 60, x = 266.2 - 3.4 * q, y = 116 - 12.4 * q; g.globalAlpha = 0.16 * (0.7 + 0.3 * Math.sin(c.t / 700 + i)); g.fillRect(Math.round(x * T) - 9 - i / 6, Math.round(y * T) - 5, 18 + i / 3, 10); } g.globalCompositeOperation = 'source-over'; } // die Scheibe wirft die Sonne in den Teich
  if (n > 2 && da(c.view, 266.6, 139.6, 4)) { g.fillStyle = '#D8F6FF'; for (let i = 0; i < 22; i++) { const p = (c.t / 900 + i / 22) % 1; g.globalAlpha = 0.9 * (1 - p * 0.6); g.fillRect(Math.round((266.6 + p * 1.9 + rnd(i, 1, H) * 0.15) * T), Math.round((139 - 2.2 * p + 3.6 * p * p) * T), 4, 4); } } // der Frosch speit Wasser
}
function regenbogen(g, c, S) { // mittags in der Sonne steht er im Dunst über dem See
  const a = S.s - AUFSCHLAG; if (a < 0.4 || a > 5 || !bogen(c.L) || !da(c.view, ...SEE, 10)) return;
  ['#E0564C', '#F29A3C', '#F2DC5A', '#6CCB6A', '#5AA8E8', '#9A74DC'].forEach((f, n) => { g.fillStyle = f; g.globalAlpha = 0.5 * Math.sin(Math.PI * klemm((a - 0.4) / 4.6)); for (let i = 0; i <= 90; i++) { const w = Math.PI * (1 + i / 90), r = 8.2 - n * 0.24; g.fillRect(Math.round((SEE[0] + Math.cos(w) * r) * T), Math.round((SEE[1] + 5 + Math.sin(w) * r) * T), 9, 9); } });
}
export const bogen = L => L.min >= 660 && L.min < 900 && !L.wetter.nass && !L.wetter.schnee && !L.wetter.frost;

// ---------- Vögel ----------
export function schwarm(L, i, j, frei = 1) { // je Gegend von 36 Feldern und 24 Sekunden höchstens einer: { q 0..1, x, y, w (Richtung), n, art } oder null
  const lauf = L.ms + 24_000 * rnd(i, j, H + 70), nr = Math.floor(lauf / 24_000), s = (lauf % 24_000) / 11_000;
  if (s >= 1 || rnd(nr % 100_000, i * 97 + j, H + 71) > 0.62 * frei) return null;
  const w = rnd(nr % 100_000, i * 97 + j, H + 72) * TAU, X = (i + 0.5) * 36, Y = (j + 0.5) * 36;
  return { q: s, x: X + Math.cos(w) * (s - 0.5) * 78, y: Y + Math.sin(w) * (s - 0.5) * 78, w, n: 4 + Math.floor(rnd(nr % 100_000, i, H + 73) * 5), art: Math.floor(rnd(nr % 100_000, j, H + 74) * 4), nr };
}
function schwaerme(c, fn) {
  const m = c.L.min, nacht = m > 1110 || m < 375, still = c.L.wetter.regen || (c.L.wetter.staerke || 0) > 0.2; if (sanft() || (nacht && (m > 1380 || m < 1110)) || (still && !nacht)) return; // nachts bis 23 Uhr Flughunde
  const v = c.view, S = sturz(c.L);
  for (let j = Math.floor((v.y0 - 40) / 36); j <= Math.floor((v.y1 + 40) / 36); j++) for (let i = Math.floor((v.x0 - 40) / 36); i <= Math.floor((v.x1 + 40) / 36); i++) {
    const s = schwarm(c.L, i, j); if (s && tiefe(s.x, s.y) > 0.15) fn(s, nacht ? -1 : s.art, i * 31 + j);
  }
  const a = S.s - AUFSCHLAG, R = amRand(v); // der Sturz scheucht sie auf: Aus der Richtung der Pyramide kommt ein Schwarm über das Bild
  if (Z.faehrt && !nacht && R && R[2] < 150 && a > 0.4 && a < 7 && rnd(S.nr % 100_000, 9, H) < 0.6 && Z.u && tiefe(...Z.u) > 0.15) { const w = Math.atan2(R[1] - SEE[1], R[0] - SEE[0]) + (rnd(S.nr % 100_000, 8, H) - 0.5) * 0.5, q = (a - 0.4) / 6.6; fn({ x: R[0] + Math.cos(w) * (q * 48 - 4), y: R[1] + Math.sin(w) * (q * 48 - 4), w, n: 6, nr: S.nr }, S.nr % 4, 77); }
}
const mitglied = (s, i) => { const r = (i % 2 ? 1 : -1) * Math.ceil(i / 2), a = s.w; return [s.x - Math.cos(a) * Math.abs(r) * 1.5 - Math.sin(a) * r * 1.25 + (rnd(i, s.nr % 1000, H) - 0.5), s.y - Math.sin(a) * Math.abs(r) * 1.5 + Math.cos(a) * r * 1.25 + (rnd(i, s.nr % 1000, H + 1) - 0.5)]; };
const SITZE = [[275.4, 104.6], [270.7, 91.8], [289.9, 110.2], [273.4, 145.4], [268.8, 88.2], [300.4, 170.8], [287.9, 182.2], [266.5, 113.5], [294.4, 120.2], [283, 130.2], [302.5, 158.5], [331.5, 157.2], [280.5, 189], [345, 200.6], [387.8, 142.5], [396.8, 147.2], [390.4, 187.6], [382, 105.4], [355, 101.3], [312.6, 107.5]];

// ---------- Übergänge ----------
function uebergaenge(g, c, weit) {
  const v = c.view, h = heller(c), L = c.L, tag = L.min > 480 && L.min < 1060 && !L.wetter.nass;
  const [ax, ay, bx, by] = TORE.polar.r;
  if (v.x1 > ax && v.x0 < bx && v.y1 > ay - 3 && v.y0 < by + 3) { // Klimaschleuse: von oben zieht warmer Dunst herein, von unten kriecht kalte Luft, dazwischen glitzert Reif
    for (let i = 0; i < (weit ? 7 : 16); i++) { const warm = i % 2 === 0, a = (c.t / (warm ? 9000 : 13_000) + rnd(i, 1, H + 80)) % 1, x = ax + 2 + (bx - ax - 4) * rnd(i, 2, H + 80) + Math.sin(c.t / 2400 + i) * 0.5, y = warm ? ay - 2 + 15 * a : by + 2 - 14 * a, s = 60 + 70 * a; g.globalAlpha = (warm ? 0.6 : 0.75) * Math.sin(Math.PI * a); g.drawImage(ballen('dampf', i % 4, h), Math.round(x * T - s / 2), Math.round(y * T - s * 0.3), Math.round(s), Math.round(s * 0.6)); }
    if (!weit) { g.fillStyle = '#EAF6FF'; for (let i = 0; i < 46; i++) { const p = c.t / 1300 + rnd(i, 3, H + 80) * 9, n = Math.floor(p), x = ax + (bx - ax) * rnd(i, n, H + 81), y = ay + 9 + (by - ay - 9) * Math.sqrt(rnd(i, n, H + 82)), k = Math.sin(Math.PI * (p - n)); g.globalAlpha = 0.9 * k; g.fillRect(Math.round(x * T), Math.round(y * T), 2, 2); if (k > 0.8) { g.fillRect(Math.round(x * T) - 2, Math.round(y * T), 6, 2); g.fillRect(Math.round(x * T), Math.round(y * T) - 2, 2, 6); } } }
  }
  const M = TORE.maschinen.r;
  if (v.x1 > M[0] && v.x0 < M[2] && v.y1 > M[1] - 6 && v.y0 < M[3] + 4) for (let i = 0; i < (weit ? 6 : 14); i++) { const a = (c.t / 7000 + rnd(i, 1, H + 83)) % 1, x = M[0] + 2 + (M[2] - M[0] - 4) * rnd(i, 2, H + 83), y = M[3] + 1 - 17 * a, s = 44 + 80 * a; g.globalAlpha = 0.9 * Math.sin(Math.PI * a) * (1 - 0.3 * a); g.drawImage(ballen('dampf', i % 4, h), Math.round(x * T - s / 2), Math.round(y * T - s / 2), Math.round(s), Math.round(s)); } // Dampftunnel: Der Dampf der Maschinen zieht herein und wird im Grünen zu Dunst
  const W = TORE.hafen.r;
  if (tag && !weit && v.x1 > W[0] && v.x0 < W[2] + 6 && v.y1 > W[1] && v.y0 < W[3]) { // Wurzeltunnel: Licht fällt durch die Ritzen
    g.fillStyle = '#FFF6C8'; for (let i = 0; i < 6; i++) { const x = (W[0] + 1.5 + i * 2.2) * T, k = 0.1 + 0.07 * Math.sin(c.t / 1900 + i * 2.1); g.globalAlpha = k; for (let n = 0; n < 34; n++) g.fillRect(Math.round(x + n * 5), Math.round((W[1] + 1.4) * T + n * 11), 13 + (i % 3) * 7, 11); }
    for (let i = 0; i < 22; i++) { const p = (c.t / 8000 + rnd(i, 1, H + 84)) % 1; g.globalAlpha = 0.7 * Math.sin(Math.PI * p); g.fillRect(Math.round((W[0] + 1 + 12 * rnd(i, 2, H + 84) + Math.sin(p * 9 + i) * 0.3) * T), Math.round((W[1] + 3 + 9 * rnd(i, 3, H + 84) - p * 1.6) * T), 2, 2); }
  }
}

export default {
  id: 'park-dschungel', karten: ['park'], takt,
  blick(karte) { // Kamera am See: Steht die Gruppe am Geländer, zieht das Bild zum Sturz
    const u = Z.u; return karte === 'park' && u && Z.faehrt && Z.ruht > 1400 && u[0] > AUSBLICK[0] && u[0] < AUSBLICK[2] && u[1] > AUSBLICK[1] && u[1] < AUSBLICK[3] ? { x: SEE[0] + (u[0] - SEE[0]) * 0.55, y: u[1] - 8, zoom: 1 } : null;
  },
  geht() { Z.u = null; Z.ruht = 0; },
  hell(l) { // im Grünen ist das Licht ein wenig grün, in den drei Toren wird es dunkel, in der Schleuse dazu kalt
    if (!Z.u || !l.sonne) return l;
    const n = tiefe(...Z.u), G = tor(...Z.u), m = G ? 1 - TORE[G.id].dunkel * Math.sin(Math.PI * G.k) ** 0.7 : 1; if (!n && m === 1) return l;
    const kalt = G && TORE[G.id].kalt ? Math.sin(Math.PI * Math.min(1, G.k * 0.75)) : 0, f = [m * (1 - 0.09 * n - 0.16 * kalt), m * (1 - 0.02 * n - 0.04 * kalt), m * (1 - 0.12 * n * (1 - kalt))];
    return { ...l, sonne: l.sonne.map((v, i) => v * f[i]), schatten: l.schatten.map((v, i) => v * f[i]) };
  },
  boden(g, c) {
    if (!DOM || !inZone(c.view)) return;
    const v = c.view, a0 = g.globalAlpha, weit = fern(g), nk = nachts(c);
    if (!weit) {
      if (v.x0 < 262 && v.x1 > 252 && v.y0 < 128 && v.y1 > 102) { g.fillStyle = '#E8FBFF'; straehnen(g, c, BACH, 26, 2.6, 7600, 3, 0.4); }
      if (v.x0 < 268 && v.x1 > 256 && v.y0 < 148 && v.y1 > 131) {
        g.fillStyle = '#F4FEFF'; straehnen(g, c, FALL, 54, 3.4, 1700, 6, 0.6);
        for (let i = 0; i < 9; i++) { const a = (c.t / 1700 + i / 9) % 1, s = 16 + 30 * a, oben = i % 4 === 3; g.globalAlpha = 0.55 * (1 - a) * Math.min(1, a * 6); g.drawImage(ballen('dampf', i % 4, heller(c)), Math.round(((oben ? 264.4 : 259.4) + (rnd(i, 6, H) - 0.5) * 3) * T - s / 2), Math.round((oben ? 133.4 : 145.2) * T - 16 * a - s / 2), Math.round(s), Math.round(s)); }
      }
    }
    if (nk > 0.05) { // Wasser, nachts von unten beleuchtet
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 12; i++) if (da(v, SEE[0], 148 + i * 2, 5)) { g.globalAlpha = 0.34 * nk; g.fillStyle = css(farbe(c.t, i * 0.5), 1); g.fillRect(351.4 * T, (147 + i * 2) * T, 5.9 * T, 2 * T); }
      for (let i = 0; i < 9; i++) { const [x, y] = aufLinie(FALL, i / 8); if (da(v, x, y, 4)) { g.globalAlpha = 0.18 * nk; g.fillStyle = css(farbe(c.t, i * 0.6 + 2), 1); g.fillRect(Math.round((x - 1.7) * T), Math.round((y - 0.8) * T), Math.round(3.4 * T), Math.round(1.6 * T)); } }
      g.globalCompositeOperation = 'source-over';
    }
    if (Z.faehrt) malBoot(g, c, sturz(c.L));
    if (!weit) { g.fillStyle = '#0E1E16'; schwaerme(c, s => { for (let i = 0; i < s.n; i++) { const [x, y] = mitglied(s, i); if (da(v, x, y)) { g.globalAlpha = 0.2; g.fillRect(Math.round((x + 1.6) * T - 7), Math.round((y + 2.6) * T - 3), 15, 6); } } }); }
    if (!weit && fruehling(c.s)) for (const e of kronenIn(v)) if (rnd(e.i, 1, H + 43) < 0.75) for (let n = 0; n < 5; n++) { g.globalAlpha = 0.85; g.fillStyle = BLUETEN[sorte(e.i % 15)][0]; g.fillRect(Math.round((e.x + (rnd(n, e.i, H + 44) - 0.5) * 4.6) * T), Math.round((e.y + 0.6 + rnd(n, e.i, H + 45) * 2) * T), 4, 3); } // Blütenblätter am Boden
    if (wach(c.L) && da(v, ...SONNE, 9)) { // der Sonnenstein auf dem Tempelplatz leuchtet, seine Strahlen wandern
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) for (let r = 3; r < 7.4; r += 0.4) { const w = i / 16 * TAU + (sanft() ? 0 : c.t / 5000); g.globalAlpha = 0.5 * (1 - r / 8); g.fillStyle = '#FFC94A'; g.fillRect(Math.round((SONNE[0] + Math.cos(w) * r) * T) - 5, Math.round((SONNE[1] + Math.sin(w) * r) * T) - 5, 11, 11); }
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = a0;
  },
  kronen(g, c) {
    if (!DOM) return;
    const v = c.view, a0 = g.globalAlpha, still = sanft(), h = heller(c), weit = fern(g);
    if (Z.dampf > 0 && !still) for (const q of c.v?.st?.units || []) for (let i = 0; i < 5; i++) { const a = (c.t / 1600 + i / 5 + q.i * 0.3) % 1, s = 10 + 26 * a; g.globalAlpha = 0.55 * (1 - a) * klemm(Z.dampf / 3000); g.drawImage(ballen('dampf', i % 4, h), Math.round(q.x * T + Math.sin(a * 5 + i * 2) * 9 - s / 2), Math.round(q.y * T - 22 - 46 * a - s / 2), Math.round(s), Math.round(s)); } // warm und feucht in die Kälte: Wir dampfen
    if (!inZone(v)) { g.globalAlpha = a0; return; }
    const L = c.L, fr = fruehling(c.s), menge = nebel(L, c.s), w = L.wind || { x: 0.6, y: 0, kraft: 0.2 }, nk = nachts(c), abend = L.min > 1100 || L.min < 380;
    if (fr && !fern(g)) for (const e of kronenIn(v)) if (rnd(e.i, 1, H + 43) < 0.75) {
      g.globalAlpha = 1; g.drawImage(strauss(e.i % 15), Math.round(e.x * T - 32), Math.round(e.y * T - 30));
      if (!weit && !still && rnd(e.i, 2, H + 43) < 0.35) { const p = (c.t / 6000 + rnd(e.i, 3, H + 43)) % 1; g.globalAlpha = Math.sin(Math.PI * p); g.fillStyle = BLUETEN[sorte(e.i % 15)][0]; g.fillRect(Math.round((e.x + w.x * p * 3 + Math.sin(p * 14 + e.i) * 0.4) * T), Math.round((e.y - 0.6 + p * 2.6) * T), 4, 3); }
    }
    if (!weit) for (let i = 0; i < SITZE.length; i++) { // Papageien auf Totems und Köpfen: Kommt man näher, fliegen sie auf und sind nach einer Dreiviertelminute wieder da
      const [x, y] = SITZE[i]; if (!da(v, x, y, 12) || abend || L.wetter.regen) continue;
      let f = Z.weg.get(i); if (f && (c.echt - f.ab > 45_000 || c.echt < f.ab)) { Z.weg.delete(i); f = null; }
      if (!f && Z.u && Math.hypot(Z.u[0] - x, Z.u[1] - y) < 3.4) Z.weg.set(i, f = { ab: c.echt, w: Math.atan2(y - Z.u[1], x - Z.u[0]) - 0.5 + rnd(i, 1, H) });
      g.globalAlpha = 1;
      if (!f) { const kopf = Math.floor(c.t / 1700 + i * 3) % 5 === 0 ? 2 : 0; g.drawImage(sitzvogel(i % 4), Math.round(x * T) - 7, Math.round(y * T) - 16 + (still ? 0 : kopf)); continue; }
      const p = (c.echt - f.ab) / 1000; if (p < 6 && !still) { g.save(); g.translate(Math.round((x + Math.cos(f.w) * p * p * 1.5) * T), Math.round((y + Math.sin(f.w) * p * p * 1.5 - p * 0.8) * T)); g.rotate(f.w); g.drawImage(vogel(i % 4, Math.floor(c.t / 80) % 3), -11, -9); g.restore(); }
    }
    if (!weit && !abend && !L.wetter.nass && !still) for (let y = Math.floor(v.y0 / 7); y <= Math.floor(v.y1 / 7); y++) for (let x = Math.floor(v.x0 / 7); x <= Math.floor(v.x1 / 7); x++) if (rnd(x, y, H + 90) < (fr ? 0.75 : 0.22) && tiefe(x * 7 + 3, y * 7 + 3) > 0.4) { const p = c.t / 1000 + 60 * rnd(x, y, H + 91), X = x * 7 + 3.5 + Math.sin(p * 0.7) * 2.6 + Math.sin(p * 2.3) * 0.5, Y = y * 7 + 3.5 + Math.cos(p * 0.53) * 2.2 + Math.sin(p * 3.1) * 0.35; g.globalAlpha = 1; g.drawImage(falter(Math.floor(rnd(x, y, H + 92) * 4), Math.floor(c.t / 110 + x) % 2), Math.round(X * T), Math.round(Y * T)); }
    if (!fern(g)) schwaerme(c, (s, art) => { for (let i = 0; i < s.n; i++) { const [x, y] = mitglied(s, i); if (!da(v, x, y)) continue; g.save(); g.globalAlpha = 1; g.translate(Math.round(x * T), Math.round(y * T)); g.rotate(s.w); g.drawImage(vogel(art < 0 ? -1 : (art + (i % 3 === 2)) % 4, [0, 1, 2, 1][Math.floor(c.t / (art < 0 ? 120 : 75) + i * 1.7) % 4]), -11, -9); g.restore(); } });
    if (Z.faehrt) { gischt(g, c, sturz(L)); if (!weit) regenbogen(g, c, sturz(L)); }
    if (!weit) zeichen(g, c);
    // Nebel: Bänke zwischen den Bäumen und Dunst aus den Luftbefeuchtern an den Wegen
    if (!weit) g.imageSmoothingEnabled = false;
    const dicht = klemm((menge - 0.68) / 0.27) * tiefe((v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2); // dichter Nebel: ein Schleier über allem und eine zweite Lage Bänke
    if (dicht > 0.02) { g.globalAlpha = 0.42 * dicht; g.fillStyle = '#E6EFEC'; g.fillRect(Math.floor(v.x0 * T), Math.floor(v.y0 * T), Math.ceil((v.x1 - v.x0) * T), Math.ceil((v.y1 - v.y0) * T)); }
    for (let lage = 0; lage < (dicht > 0.02 ? 3 : 1); lage++) for (let y = Math.floor(v.y0 / 9) - 1; y <= Math.floor(v.y1 / 9); y++) for (let x = Math.floor((v.x0 - 8) / 11) - 1; x <= Math.floor(v.x1 / 11); x++) {
      const z = rnd(x, y, H + 95 + lage * 7), X = x * 11 + 6 * z + (still ? 0 : Math.sin(c.t / 14_000 + z * 20) * 4 * (0.4 + w.kraft)), Y = y * 9 + 5 * rnd(x, y, H + 96), n = tiefe(X + 4, Y + 1.6); if (n <= 0.02) continue;
      g.globalAlpha = Math.min(0.8, menge * n * (0.7 + 0.45 * Math.sin(c.t / 9000 + z * 30)) * (abend ? 0.7 : 1)); g.drawImage(wolke(Math.floor(z * 5)), Math.round(X * T), Math.round(Y * T), 288, 117);
    }
    g.imageSmoothingEnabled = true;
    if (!weit && !still && !c.hell?.ohneStrom) for (const [x, y, z] of stellen().duesen) if (da(v, x, y, 5)) { const p = (c.t / 15_000 + z) % 1; if (p < 0.45) for (let i = 0; i < 6; i++) { const a = p / 0.45 * 1.6 - i * 0.1; if (a <= 0 || a >= 1) continue; const s = 12 + 74 * a; g.globalAlpha = Math.min(0.75, 0.25 + menge) * (1 - a) * Math.min(1, a * 7); g.drawImage(ballen('dampf', i % 4, h), Math.round((x + w.x * a * 1.4 + (rnd(i, Math.floor(z * 90), H) - 0.5) * a) * T - s / 2), Math.round((y - 1.3 * a) * T - s / 2), Math.round(s), Math.round(s)); } }
    uebergaenge(g, c, weit);
    const R = amRand(v); // der Sturz von weitem: Am Rand des Bildes, dort wo die Pyramide steht, steigt der Dunst über die Kronen
    if (R && Z.faehrt && Z.u && tiefe(...Z.u) > 0.1) { const a = sturz(L).s - AUFSCHLAG, k = leise(R[2], 160), [ex, ey] = einwaerts(v, R); if (a > 0 && a < 4.5) for (let i = 0; i < 9; i++) { const q = klemm(a / 4.5 - i * 0.03), s = (44 + 110 * q) * (0.5 + k); g.globalAlpha = 0.95 * k * klemm(a * 3) * (1 - q); g.drawImage(ballen('dampf', i % 4, h), Math.round((ex + (rnd(i, 3, H) - 0.5) * 3.4) * T - s / 2), Math.round((ey - 0.6 - 2.6 * q * rnd(i, 4, H)) * T - s / 2), Math.round(s), Math.round(s)); } }
    if (abend && !L.wetter.regen && !weit) { // Glühwürmchen
      g.globalCompositeOperation = 'lighter';
      for (let y = Math.floor(v.y0 / 4); y <= Math.floor(v.y1 / 4); y++) for (let x = Math.floor(v.x0 / 4); x <= Math.floor(v.x1 / 4); x++) if (rnd(x, y, H + 97) < 0.42 && tiefe(x * 4 + 2, y * 4 + 2) > 0.3) { const p = c.t / 1000 * (still ? 0 : 1) + 80 * rnd(x, y, H + 98), a = Math.max(0, Math.sin(p * 1.3)) ** 2, X = Math.round((x * 4 + 2 + Math.sin(p * 0.4) * 1.6) * T), Y = Math.round((y * 4 + 2 + Math.cos(p * 0.31) * 1.4) * T); g.fillStyle = '#C8FF6A'; g.globalAlpha = 0.25 * a; g.fillRect(X - 5, Y - 5, 13, 13); g.globalAlpha = a; g.fillRect(X, Y, 3, 3); }
      g.globalCompositeOperation = 'source-over';
    }
    if (wach(L)) { // der Tempel erwacht: Alles steht in Gold, vom Idol laufen Wellen über Boden und Kronen, aus dem Idol steigt ein Strahl
      const mitte = tiefe((v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2), welle = (x, y) => { const d = Math.hypot(x - IDOL[0], y - IDOL[1]), p = still ? 0.6 : ((c.t / 4200 - d / 30) % 1 + 1) % 1; return p ** 3; }; // läuft vom Idol weg, dreißig Felder je Welle
      g.globalAlpha = (0.2 + (still ? 0 : 0.05 * Math.sin(c.t / 420))) * mitte; g.fillStyle = '#FFA81E'; g.fillRect(Math.floor(v.x0 * T), Math.floor(v.y0 * T), Math.ceil((v.x1 - v.x0) * T), Math.ceil((v.y1 - v.y0) * T));
      g.globalCompositeOperation = 'lighter';
      if (!fern(g)) for (const e of kronenIn(v)) { const a = welle(e.x, e.y); if (a > 0.08) { g.globalAlpha = 0.85 * a; g.drawImage(glut(), Math.round(e.x * T) - 48, Math.round(e.y * T) - 48); } }
      g.fillStyle = '#FFCF5A';
      for (let y = Math.floor(v.y0); y <= v.y1; y += weit ? 2 : 1) for (let x = Math.floor(v.x0) + (y & 1); x <= v.x1; x += 2) { const a = welle(x, y); if (a > 0.45 && rnd(x, y, H + 101) < 0.6 && tiefe(x, y) > 0.05) { g.globalAlpha = 0.8 * a; g.fillRect(Math.round((x + rnd(x, y, H + 102)) * T), Math.round((y + rnd(x, y, H + 103)) * T), 6, 6); } }
      if (da(v, ...IDOL, 12)) for (let i = 0; i < 5; i++) { const b = (5 - i) * 7 + (still ? 0 : Math.round(3 * Math.sin(c.t / 300 + i))); g.globalAlpha = 0.16; g.fillRect(Math.round(IDOL[0] * T - b / 2), Math.round((IDOL[1] - 16) * T), b, 16 * T); }
      if (!still) for (let i = 0; i < 70; i++) { const p = (c.t / 3600 + rnd(i, 1, H + 99)) % 1; g.globalAlpha = Math.sin(Math.PI * p) * 0.95 * mitte; g.fillRect(Math.round((v.x0 + (v.x1 - v.x0) * rnd(i, 2, H + 99)) * T), Math.round((v.y0 + (v.y1 - v.y0) * rnd(i, 3, H + 99) - p * 3) * T), 4, 4); }
      g.globalCompositeOperation = 'source-over';
    }
    g.globalAlpha = a0;
  },
  licht(c) { // nachts: Gold an den Statuen, Grün in den Kronen, beides im Wechsel im Wasser; am Bildrand der Schein der Pyramide
    const k = nachts(c), v = c.view, out = []; if (!DOM || !inZone(v) || (k < 0.03 && !wach(c.L))) return out;
    const t = sanft() ? 0 : c.t, W = wach(c.L) ? 0.5 + 0.5 * Math.sin(t / 420) : 0;
    for (const [x, y] of GOLD) if (da(v, x, y, 5)) out.push([x, y, 3.2 + W, [1, 0.76, 0.28], Math.min(1, 0.62 * k + 0.5 * W)]);
    for (const e of stellen().gruen) if (da(v, e.x, e.y, 5)) out.push([e.x, e.y, 3.4, [0.25, 1, 0.42], 0.5 * k]);
    for (let i = 0; i < 6; i++) if (da(v, SEE[0], 149 + i * 4.4, 7)) out.push([SEE[0], 149 + i * 4.4, 4.6, farbe(t, i * 1.1), 0.85 * k]);
    if (da(v, 355, 181, 14)) for (const [x, y, z] of [[349, 179, 1], [360, 179, 2], [354.5, 186, 3]]) out.push([x, y, 6.5, farbe(t, z), 0.5 * k]);
    for (let i = 0; i < 4; i++) { const [x, y] = aufLinie(FALL, i / 3); if (da(v, x, y, 5)) out.push([x, y, 3, farbe(t, i * 0.9 + 2), 0.6 * k]); }
    const R = amRand(v); if (R && R[2] < 140) out.push([R[0], R[1], 5.5, farbe(t), 0.6 * k * leise(R[2], 60)]);
    return out;
  },
};
