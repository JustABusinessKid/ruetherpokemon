// Ibiza-Welt, Bildschicht: das Gewitter. Wann was geschieht, steht in ../chaos/gewitter.js (Akte, Blitze, Donner, Spuren), die Bilder kommen aus ./gewitter-malen.js, die Folgen aus
// ../chaos/gewitter-welt.js. Diese Datei legt sie hin: Licht (hell), Regen und Himmel der Ansicht (setHimmel), Bolzen, Schatten, Wasser am Boden, Ton. Schnittstelle: ./index.js, dazu
//   hell(l, L, karte, v) → l: Die Schicht darf das Licht der Karte ändern (welt.js lichtJetzt); wird in jedem Bild gerufen, auch in der Pause.
// Ausnahme von der Regel „kein großes drawImage“: im Augenblick eines Blitzes (unter einer Sekunde) liegt ein kleines Schattenbild über dem ganzen Ausschnitt.
// prefers-reduced-motion: kein Zucken, kein Bolzen im Vollbild, nur ein weiches Aufhellen; das Beben schaltet css/ibiza/kern.css ab.
import { rnd, hashStr, aktivVon, weltDef } from '../kern.js';
import * as W from '../chaos/gewitter.js';
import { NEBEN, getroffen, kommentar } from '../chaos/gewitter-welt.js';
import * as M from './gewitter-malen.js';
import { PALMEN as P0, KRONEN as K0 } from './kronen.gen.js';
import { FENSTER } from './fenster-innen.gen.js';
import { sichtbar } from '../figuren.js';
import { fern } from '../../quest/ibiza-life.js';
import { setHimmel } from '../../quest/ibiza-weather.js';
import { haptic } from '../../audio.js';

const T = 32, H = hashStr('gewitter-schicht'), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a || 1)); return t * t * (3 - 2 * t); }, misch = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), mod = (a, b) => ((a % b) + b) % b;
// Eine zweite Welt (weltDef().gewitter, ../chaos/gewitter.js) hat ihre eigene Hauptkarte, keine Palmen und keinen Strand
const daheim = () => !weltDef().gewitter, haupt = () => weltDef().haupt || 'out', oben = c => c.karte === haupt(), mitte = y => (daheim() ? y : W.hoehe() / 2), palmenVon = () => (daheim() ? P0 : []), kronenVon = () => (daheim() ? K0 : []);
const STROM = 'weltlauf-stromausfall', HAAR = 'chaos-geblitzt';
let sanft = null, an = false;                    // sanft: prefers-reduced-motion
export const setzeSanft = v => { sanft = v; };    // Prüfung; null = Gerät fragen
const ruhig = () => (sanft ??= !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

// ---------- Was gerade zu sehen ist ----------
// Z: örtlicher Stand der Schicht. vor: letzte Zeit (Donner), schnell: Die Uhr läuft im Zeitraffer (dann blitzt und kracht nichts), blitz: { b, ab, bild, schatten, leute, wo }
let Z = null;
const frisch = () => ({ key: '', t: -1, schnell: false, blitz: null, vorrat: null, letzter: -1e9, klima: '', klimaAb: 0, tonAb: 0, rot: -1e9, zug: [0, 0], v: null, spur: { ab: -1, l: [] }, haar: { ab: 0, l: [] } });
Z = frisch();
const gleichjetzt = (G, echt) => { // → [Blitz, dt, Helligkeit] | null: was der Zeitplan jetzt zeigt; im Zeitraffer nichts
  if (!G || Z.schnell) return null;
  const J = W.blitzJetzt(G); return J && !(Z.blitz && Z.blitz.b.n !== J[0].n && echt != null && echt - Z.letzter < 1000) ? [J[0], J[1], W.helligkeit(J[0], J[1], ruhig())] : null;
};
// Nach einem hellen Blitz ist es kurz schwarz im Auge
const blind = G => { if (!G || ruhig() || Z.schnell) return 0; const b = Z.blitz?.b; if (!b || b.kraft < 0.7) return 0; const dt = G.t - b.t; return dt > 480 && dt < 2300 ? 0.55 * b.kraft * ss(480, 760, dt) * (1 - ss(900, 2300, dt)) : 0; };

// ---------- Licht der Karte und Wetter der Ansicht ----------
const TAG1 = [0.52, 0.55, 0.67], TAG2 = [0.30, 0.41, 0.41], NACHT = [0.62, 0.7, 0.74], DRIN = [0.46, 0.51, 0.64], AUS = [0.26, 0.30, 0.46];
let gemerkt = {}; // das Licht wird je Bild mehrmals gefragt
function licht(l, L, karte, v) {
  const G = weltDef().gewitter?.still?.(karte) ? null : W.gewitterVon(L);
  if (!G) { if (an) { setHimmel(null); an = false; } return l; }
  if (gemerkt.L === L && gemerkt.karte === karte && gemerkt.y === v?.cam?.y && gemerkt.grau === l.grau && gemerkt.b === Z.blitz) return gemerkt.out;
  an = true;
  const merke = out => { gemerkt = { L, karte, y: v?.cam?.y, grau: l.grau, b: Z.blitz, out }; return out; };
  const drin = !!l.drin, draussen = karte === haupt(), y = draussen && v?.cam ? v.cam.y / T : mitte(110), d = W.dunkelBei(G, y), J = gleichjetzt(G, null), e = J ? J[2] : 0, nacht = 1 - clamp(((l.hell ?? 1) - 0.42) / 0.45), augen = blind(G), wand = draussen && G.akt === 'front' ? W.wandY(G) * T : null;
  setHimmel({ phase: L.wetter.phase, rain: G.akt === 'danach' ? 0 : Math.max(W.regenBei(G, y), wand != null && v?.cam && W.wandY(G) < y + 14 ? 1 : 0), level: L.wetter.pegel, dark: 0.22 * d * (1 - e), sun: G.akt === 'danach' ? ss(0.06, 0.16, G.q) * (1 - ss(0.45, 0.7, G.q)) * (1 - clamp(nacht * 2)) : 0, storm: 0, ohneBlitz: true, guss: G.akt === 'hoch' ? 1 : G.akt === 'front' ? 0.6 : 0, wand }, L.ms - (L.vor || 0));
  const g = ss(0.55, 1, d), F = misch(misch([1, 1, 1], TAG1, clamp(d / 0.55)), TAG2, g), N = misch([1, 1, 1], NACHT, d), aus = (1 - augen);
  const male = (c, k) => misch(c.map((q, i) => q * (F[i] * (1 - nacht) + N[i] * nacht) * k * aus), [1, 1, 1], clamp(e * 1.15));
  if (drin) {
    const strom = !L.ereignisse?.includes(STROM), dt = Z.blitz ? G.t - Z.blitz.b.t : 0, flackert = strom && Z.blitz?.b.kraft > 0.8 && !ruhig() ? 1 - 0.3 * ss(1150, 1230, dt) * (1 - ss(1400, 1950, dt)) : 1; // die Lampen sacken einmal ab, erst wenn der Blitz ausgezuckt hat: sonst mehr als drei Sprünge je Sekunde
    const D = misch([1, 1, 1], weltDef().gewitter?.drin || DRIN, d * (1 - nacht)), f = c => misch(misch(c.map((q, i) => q * D[i] * flackert), AUS, strom ? 0 : d * (1 - nacht) * 0.9), [0.94, 0.97, 1], clamp(e * (strom ? 0.55 : 0.8)));
    return merke({ ...l, sonne: f(l.sonne), schatten: f(l.schatten), dunkel: Math.max(l.dunkel, d * (1 - nacht) * (strom ? 0.6 : 0.9)), gewitter: G, blitz: e });
  }
  const lampen = l.ohneStrom ? 0 : Math.max(l.lampen, clamp((d - 0.4) * 1.5)) * (1 - 0.8 * e);
  const s = male(l.sonne, 1), sch = male(l.schatten, 0.86), grund = (l.sonne[1] + l.schatten[1]) / 2 * (F[1] * (1 - nacht) + N[1] * nacht) * 1.15; // grund: Tageslicht ohne den Blitz, für alles, was über der Lichtkarte liegt
  return merke({ ...l, sonne: s, schatten: sch, grund, himmelslicht: (l.sonne[2] + l.schatten[2]) / 2, lampen, dunkel: Math.max(l.dunkel, lampen), grau: Math.max(l.grau || 0, d), ...(l.fenster != null && !l.ohneStrom && { fenster: Math.max(l.fenster, clamp((d - 0.4) * 1.5)) * (1 - 0.6 * e) }) /* Fenster, die abends leuchten: nur eine zweite Welt */, himmel: (l.himmel || 0) * (1 - clamp(bank(G) * 2.5)) /* die Wolkenbank steht vor Sonne, Mond und Sternen */, gewitter: G, blitz: e });
}

// ---------- Vorrat: einmal gemalt, dann nur noch hingelegt ----------
const V = {}, einmal = (k, fn) => (k in V ? V[k] : (V[k] = fn()));
let palmen = { key: '', l: [] };
function palmBild(art, R, wind, i, hell) { // acht Phasen, drei Größen, drei Spielarten; Windrichtung, Stärke und Helligkeit gerundet, damit der Vorrat klein bleibt
  const r = R > 38 ? 42 : R > 32 ? 36 : 30, w = Math.round(Math.atan2(wind.y, wind.x) / (Math.PI / 4)), k = wind.st > 2 ? 1 : 0.55, h = Math.round(clamp(hell, 0.25, 1) * 5) / 5, key = `${w}:${k}:${h}`;
  if (palmen.key !== key) palmen = { key, l: [] };
  const n = ((art % 3) * 3 + (r - 30) / 6) * M.PHASEN + i;
  return (palmen.l[n] ||= M.palmbild(art % 3, r, [Math.cos(w * Math.PI / 4), Math.sin(w * Math.PI / 4)], k, i, false, h));
}
const drin = (v, x, y, r = 1) => x > v.x0 - r && x < v.x1 + r && y > v.y0 - r && y < v.y1 + r;
// Palmen, Kronen, Dachrinnen und Pfützen im Ausschnitt: neu gesucht, wenn die Kamera zwei Felder weiter ist oder eine Palme getroffen wurde
let ausschnitt = { x: 1e9 };
function imBild(v, F, K = F?.G) {
  const A = ausschnitt, n = Z.spur.l.length;
  if (Math.abs(A.x - v.x0) < 2 && Math.abs(A.y - v.y0) < 2 && Math.abs(A.b - v.x1 + v.x0) < 2 && A.n === n && A.F === F) return A;
  const da = (x, y) => drin(v, x, y, 4);
  let korn = null; const V0 = { ...v };
  return (ausschnitt = { korn: () => (korn ||= koernerListe(V0, K)), x: v.x0, y: v.y0, b: v.x1 - v.x0, n, F, palmen: palmenVon().map((p, i) => [...p, i]).filter(([x, y]) => da(x / T, y / T) && !getroffenePalme(x, y)).slice(0, 40), baeume: [...palmenVon(), ...kronenVon()].map(([x, y, R], i) => [x, y, R, i]).filter(([x, y]) => da(x / T, y / T)).slice(0, 30), rinnen: F ? F.rinnen.filter(([x, y]) => da(x, y)).slice(0, 16) : [], pf: F ? F.pf.filter(p => da(p.x, p.y)).slice(0, 60) : [] });
}
let feld = null; // einmal je Außenkarte: Pfützen (eine zweite Welt bäckt ihre, js/park/bild/lagen.js), Dachrinnen. Auf der großen Karte einer zweiten Welt nur um den Ausschnitt v
function felder(G, v) {
  const ganz = daheim(), F = feld; if (F?.G === G && (ganz || (v.x0 >= F.x0 && v.y0 >= F.y0 && v.x1 <= F.x1 && v.y1 <= F.y1))) return F;
  const N = 10, [x0, y0, x1, y1] = ganz ? [2, 2, G.w - 2, 166] : [Math.max(2, Math.floor(v.x0) - N), Math.max(2, Math.floor(v.y0) - N), Math.min(G.w - 2, Math.ceil(v.x1) + N), Math.min(G.h - 2, Math.ceil(v.y1) + N)];
  const pf = [], rinnen = [], haus = (x, y) => { let n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (G.rows[y + b]?.[x + a] === '#') n++; return n; };
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const c = G.rows[y][x];
    if (ganz && (c === '.' || c === '_' || c === ':' || c === ',') && G.frei(x, y)) { const z = rnd(x, y, H); if (z < (c === ',' ? 0.012 : 0.038) && G.frei(x + 1, y) && G.frei(x - 1, y)) { const b = 0.5 + 1.1 * rnd(x, y, H + 1), zeilen = [], n = 4 + Math.round(b * 3); for (let i = 0; i < n; i++) { const q = (i + 0.5) / n * 2 - 1, w = Math.sqrt(1 - q * q) * b * T * (0.82 + 0.3 * rnd(x + i, y, H + 2)); zeilen.push([Math.round(-w + (rnd(x, y + i, H + 3) - 0.5) * 8), Math.round(2 * w)]); } pf.push({ x: x + 0.5, y: y + 0.5, z: z / 0.038, b, zeilen, s: rnd(x, y, H + 4) }); } }
    else if (c === '#' && (y < 160 || !ganz) && G.frei(x, y + 1) && rnd(x, y, H + 5) < 0.35 && haus(x, y) >= 5) rinnen.push([x + 0.5, y + 1, rnd(x, y, H + 6)]);
  }
  return (feld = { G, pf, rinnen, ...(ganz ? {} : { x0: v.x0 - N, y0: v.y0 - N, x1: v.x1 + N, y1: v.y1 + N }) });
}

// ---------- Ein Blitz schlägt ein: vorbereiten, zünden ----------
const neben = b => { const N = NEBEN.jetzt; return N && N.key === Z.key && N.n === b.n ? N : null; };
const zielVon = (b, karte, v) => { const N = neben(b), E = weltDef().gewitter?.bei; if (E && !N) return E(b, v, karte, Z.saat); return N ? (N.karte === karte ? N : null) : karte === 'out' && b.ziel ? { at: b.ziel.at, hoch: b.ziel.hoch, art: b.ziel.art, palme: b.ziel.palme } : null; };
function lichtVon(b, wo) { if (wo) return { at: wo.at, frei: wo.palme ? wo.palme.R / T * 1.1 + 0.6 : 0.4 }; const dx = (b.x - 0.5) * 1.6, m = Math.hypot(dx, 1); return { dir: [dx / m, -1 / m], steil: 0.42 }; }
// Trifft es im Bild? Dann steht dort ein Bolzen vom oberen Bildrand bis auf die Stelle, vor der Wolkenbank; sonst zuckt er oben in der Bank (himmelsbild)
export const trifft = (v, wo) => !!wo && drin(v, ...wo.at, 1) && wo.at[1] - (wo.hoch || 0) > v.y0 + 2.5;
export const langeVon = (v, wo) => (trifft(v, wo) ? Math.round(clamp((wo.at[1] - (wo.hoch || 0) - v.y0) * T / M.BP + 6, 60, M.BH)) : M.BH);
const male = (b, wo, v) => M.bolzen(b.n * 97 + (Z.saat % 1e6), langeVon(v, wo));
function bereite(b, c) { // Bolzen und Schatten rechnen, bevor es kracht: verteilt auf die Bilder davor
  if (Z.vorrat?.b !== b) Z.vorrat = { b, wo: zielVon(b, c.karte, c.view), bild: null, schatten: null };
  const q = Z.vorrat, G0 = W.gewitterVon(c.L), G = oben(c) && c.W?.N?.G?.[haupt()];
  if (!q.bild) { q.bild = male(b, q.wo, c.view) || {}; return; }
  if (!G || b.kraft < 0.3 || ruhig() || (!daheim() && c.view.x1 - c.view.x0 > 80)) return; // von ganz weit oben sieht man keine Schatten
  if (!q.schatten) { q.schatten = M.schattenBild(M.ausblick(c.view, Z.zug, b.t - (G0?.t ?? b.t) + W.DAUER), lichtVon(b, q.wo)); M.hoehenkarte(G, q.schatten.sicht); return; }
  const ab = performance.now(); while (!M.schattenZeilen(q.schatten, M.hoehenkarte(G, q.schatten.sicht), q.schatten.zeile + 12) && performance.now() - ab < 2.5);
}
function zuende(b, c) {
  const q = Z.vorrat?.b === b ? Z.vorrat : null, wo = q && !daheim() ? q.wo : zielVon(b, c.karte, c.view), N = neben(b);
  Z.blitz = { b, wo, bild: q?.bild || male(b, wo, c.view), schatten: q?.schatten?.cv ? q.schatten : null, leute: [], echt: c.echt }; Z.letzter = c.echt;
  if (oben(c) && c.W && b.kraft > 0.3 && !ruhig()) { const v = c.view; let l = []; try { l = sichtbar(c.W, c.L, c.karte, v, { n: 1 }).slice(0, 26).map(({ p }) => [p.x, p.y + 0.35]); } catch { /* ohne Leute */ } for (const u of c.v?.st?.units || []) l.push([u.x, u.y + 0.45]); for (const s of c.v?.leute?.()?.nahe?.((v.x0 + v.x1) / 2, (v.y0 + v.y1) / 2, 13).slice(0, 16) || []) l.push([s.x / T, s.y / T]); Z.blitz.leute = l; }
  if (N) { NEBEN.jetzt = null; const k = c.kx(); getroffen(k, N); c.fertig(k); }
}
const hoert = c => { if (oben(c) && c.u) return [c.u.x, c.u.y]; const D = c.kx().env?.karten?.[haupt()]?.doors?.[c.karte]; return D ? [D[0], D[1]] : daheim() ? [80, 90] : [mitte(), mitte()]; };
function donner(b, c, G) {
  const wo = c.u && Z.blitz?.b === b ? Z.blitz.wo : null, m = wo ? Math.max(4, Math.hypot(wo.at[0] - c.u.x, wo.at[1] - c.u.y) * W.feldM()) : W.entfernung(b, ...hoert(c)), art = W.donnerArt(m), innen = !!c.hell?.drin, k = c.kx();
  if (!art) return;
  k.env?.ton?.({ donner: { art, kraft: clamp(1.15 - m / 9000, 0.2, 1), m, drin: innen } });
  if (art === 'nah') { c.effekt({ art: 'bebt', gruppe: true, ms: innen ? 260 : 620 }); if (!ruhig()) haptic(innen ? [20, 40, 40] : [60, 40, 160, 60, 90]); }
  else if (art === 'mittel' && m < 700 && !ruhig()) haptic([25]);
  if (c.echt > Z.tonAb && art !== 'fern') { const s = kommentar(k, art, innen); if (s) { Z.tonAb = c.echt + 16_000; const i = c.v?.st?.units?.findIndex(u => u.id === s.wer); if (i >= 0) c.v.sagt?.(i, s.text, 3000); } }
}

function takt(c) {
  const G = W.gewitterVon(c.L);
  if (!G) { if (Z.key) { c.kx().env?.ton?.({ klima: null }); Z = frisch(); } return; }
  const neuKey = Z.key !== G.key, dt = G.t - Z.t, echt = c.echt - (Z.echt ?? c.echt);
  if (neuKey) Z = { ...frisch(), key: G.key, saat: G.saat };
  Z.schnell = !neuKey && echt > 0 && (dt > echt * 3 + 40 || dt < -40); // Warten, Schlafen, gestellte Uhr
  const vor = neuKey || Z.schnell || dt > 3000 ? G.t : Z.t;
  Z.t = G.t; Z.echt = c.echt;
  if (Z.v && echt > 0) { const k = Math.min(1, echt / 160), neu = [c.view.x0 - Z.v[0], c.view.y0 - Z.v[1]]; Z.zug = Math.hypot(...neu) > 3 ? [0, 0] : Z.zug.map((q, i) => q + (neu[i] / echt - q) * k); } // so zieht die Kamera gerade (Felder je ms); ein Sprung zählt nicht
  if (c.view && (!Z.v || echt > 0)) Z.v = [c.view.x0, c.view.y0];
  if (!Z.schnell) {
    const J = gleichjetzt(G, c.echt);
    if (J && J[1] >= 0 && Z.blitz?.b !== J[0]) zuende(J[0], c);
    const n = W.naechsterBlitz(G); if (n && n.t - G.t < 900) bereite(n, c);
    for (const b of W.blitze(G)) { const wo = Z.blitz?.b === b ? Z.blitz.wo : null, m = wo && c.u ? Math.max(4, Math.hypot(wo.at[0] - c.u.x, wo.at[1] - c.u.y) * W.feldM()) : b.ziel ? null : b.m; if (b.t > G.t) break; if (G.t - b.t > 40_000) continue; const da = b.t + W.donnerNach(m ?? W.entfernung(b, ...hoert(c))); if (da > vor && da <= G.t) donner(b, c, G); }
  }
  if (c.echt >= Z.klimaAb) { // Dauerklänge: Regen aufs Dach, Hagel, die Wand, die näher kommt
    Z.klimaAb = c.echt + 400; const innen = !!c.hell?.drin, y = c.u && oben(c) ? c.u.y : mitte(100), tief = !!weltDef().gewitter?.still?.(c.karte), r = tief ? 0 : W.regenBei(G, y), p = { dach: innen ? r : 0, hagel: tief ? 0 : W.hagelt(G) * (innen ? 0.6 : 1), wand: innen || G.akt !== 'front' ? 0 : clamp(1 - Math.abs(W.wandY(G) - y) / 90) }, key = JSON.stringify(Object.values(p).map(x => Math.round(x * 12)));
    if (key !== Z.klima) { Z.klima = key; c.kx().env?.ton?.({ klima: p }); }
  }
}

// ---------- Boden: Tropfen, Pfützen, Hagelkörner, Brandflecken, Schatten der Leute ----------
const PF = { regen: ['#4E6470', '#7E99A6'], klar: ['#5FA9CC', '#8ED2F2'], nacht: ['#0E1836', '#182850'], abend: ['#7A5A70', '#E0A078'] }; // abend: nur in einer zweiten Welt, im Februar endet ein Gewitter oft im Abendrot
// Pfützen und Körner stehen als fertige Rechtecke in der Liste des Ausschnitts: Kleine Rechtecke kosten hier weniger als vorgemalte Stücke (gemessen)
function legeBoden(g, v, A, nass, korn, art) {
  const [rand, himmel] = PF[art], l = nass > 0.02 ? A.pf.filter(p => p.z <= nass && drin(v, p.x, p.y, 2)) : [];
  for (const [farbe, breit, dy] of [[rand, 2, -1], [himmel, 0, 1]]) { g.fillStyle = farbe; g.globalAlpha = 0.8; for (const p of l) { const k = Math.min(1, (nass - p.z) * 3 + 0.35), x = p.x * T, n = p.zeilen.length, y = Math.round(p.y * T - n * 2) + dy; for (let i = 0; i < n - (dy > 0 ? 1 : 0); i++) { const [a, b] = p.zeilen[i]; g.fillRect(Math.round(x + (a - breit) * k), y + i * 4, Math.round((b + 2 * breit) * k), 4); } } }
  g.globalAlpha = 1;
  if (korn > 0.02) { const x0 = v.x0 * T, x1 = v.x1 * T, y0 = v.y0 * T, y1 = v.y1 * T, K = A.korn(), da = q => q[3] < korn && q[0] > x0 && q[0] < x1 && q[1] > y0 && q[1] < y1; g.fillStyle = '#7F98A8'; for (const q of K) if (q[2] > 3 && da(q)) g.fillRect(q[0] + 1, q[1] + 1, q[2], q[2]); g.fillStyle = '#F6FBFF'; for (const q of K) if (da(q)) g.fillRect(q[0], q[1], q[2], q[2]); }
}
function koernerListe(v, K) { const l = []; for (let y = Math.max(0, Math.floor(v.y0) - 3); y < Math.min(K.h, v.y1 + 3); y++) for (let x = Math.max(0, Math.floor(v.x0) - 3); x < Math.min(K.w, v.x1 + 3); x++) for (let i = 0; i < 2; i++) { const z = rnd(x, y, H + 30 + i); if (z < (i ? 0.45 : 0.8) && K.frei(x, y)) l.push([Math.round((x + rnd(x + i * 7, y, H + 32) * 0.9) * T), Math.round((y + rnd(x, y + i * 7, H + 33) * 0.9) * T), 3 + Math.floor(rnd(x, y, H + 34 + i) * 3), z / (i ? 0.45 : 0.8)]); } return l; }
function boden(g, c) {
  const L = c.L; spuren(c); if (oben(c)) brandflecken(g, c);
  const G = W.gewitterVon(L), K = c.W?.N?.G?.[haupt()];
  if (!G || !oben(c) || !K) return;
  const v = c.view, t = c.t, weit = fern(g), F = felder(K, v), nass = W.nass(G), korn = W.koerner(G), J = gleichjetzt(G, null), e = J ? J[2] : 0;
  if (G.akt === 'aufzug' && G.q > 0.5 && !weit) { const k = ss(0.5, 1, G.q) * 0.5; g.fillStyle = '#2B3A44'; g.globalAlpha = 0.5; for (let y = Math.floor(v.y0); y <= v.y1; y++) for (let x = Math.floor(v.x0); x <= v.x1; x++) { const z = rnd(x, y, H + 20); if (z < k && K.frei(x, y)) { const a = Math.round((x + rnd(x, y, H + 21) * 0.8) * T), b = Math.round((y + rnd(x, y, H + 22) * 0.8) * T); g.fillRect(a, b, 7, 5); g.fillRect(a + 2, b - 2, 3, 9); } } g.globalAlpha = 1; }
  if (nass > 0.02 || korn > 0.02) {
    const nacht = clamp(1 - ((c.hell?.himmelslicht ?? 1) - 0.5) / 0.4), klar = G.akt === 'danach' ? ss(0, 0.12, G.q) : 0, art = klar > 0.5 ? (nacht > 0.5 ? (!daheim() && L.min < 1095 ? 'abend' : 'nacht') : 'klar') : 'regen';
    legeBoden(g, v, imBild(v, F, K), nass, weit ? 0 : korn, art);
    if (!weit && nass > 0.02) { // was sich in den Pfützen rührt: Wolken oder Sterne ziehen, Tropfen schlagen Ringe
      const regen = W.regenBei(G, (v.y0 + v.y1) / 2) > 0.3; g.fillStyle = art === 'regen' ? '#A9C0CA' : art === 'nacht' ? '#C9DBFF' : '#F4FBFF';
      for (const p of imBild(v, F).pf) { if (p.z > nass || !drin(v, p.x, p.y)) continue; const k = Math.min(1, (nass - p.z) * 3 + 0.35), x = Math.round(p.x * T), y = Math.round(p.y * T), n = p.zeilen.length, ph = Math.floor(t / 620 + p.s * 7), q = t / 620 + p.s * 7 - ph;
        if (art === 'nacht') { g.globalAlpha = 0.5 + 0.5 * Math.sin(t / 500 + p.s * 40); g.fillRect(x + Math.round((p.s - 0.5) * p.b * 40 * k), y - 2, 2, 2); g.fillRect(x - Math.round((p.s - 0.3) * p.b * 30 * k), y + 4, 2, 2); g.globalAlpha = 1; }
        else if (regen) { const rx = 3 + q * 12, ox = Math.round((mod(p.s * 91 + ph * 0.37, 1) - 0.5) * p.b * 34); g.globalAlpha = (1 - q) * 0.9; g.fillRect(x + ox - rx, y, 2, 2); g.fillRect(x + ox + rx, y, 2, 2); g.fillRect(x + ox - rx / 2, y - rx * 0.4, rx, 1); g.fillRect(x + ox - rx / 2, y + rx * 0.4 + 1, rx, 1); g.globalAlpha = 1; }
        else for (let i = 1; i < n - 1; i += 2) { const [a, b] = p.zeilen[i], z = mod(p.s * 3 + t / 9000 + i * 0.31, 1.5) - 0.2, l = b * 0.34; if (z < 0.85) g.fillRect(Math.round(x + (a + clamp(z) * (b - l)) * k), y + (i - n / 2) * 4 + 1, Math.round(l * k), 4); } }
      g.globalAlpha = 1;
    }
  }
  if (e > 0.12 && Z.blitz?.leute.length && !ruhig()) { // jeder wirft einen Schatten, so lang wie der Blitz flach steht
    const l = lichtVon(Z.blitz.b, Z.blitz.wo), im = einmal('schattenfigur', M.schattenfigur);
    for (const [x, y] of Z.blitz.leute) { let ux, uy, len; if (l.at) { const dx = x - l.at[0], dy = y - l.at[1], m = Math.hypot(dx, dy) || 1; ux = dx / m; uy = dy / m; len = clamp(m * 0.32, 0.8, 5.5); } else { ux = -l.dir[0]; uy = -l.dir[1]; len = 3.4; } g.save(); g.globalAlpha = 0.72 * clamp(e * 1.4); g.translate(x * T, y * T); g.rotate(Math.atan2(uy, ux)); g.imageSmoothingEnabled = false; if (im) g.drawImage(im, 0, -7 - len, len * T, 14 + 2 * len); g.restore(); }
    g.globalAlpha = 1;
  }
}
function spuren(c) { const m = Math.floor(c.L.min * 6) + c.L.tag * 1e5; if (Z.spur.ab !== m || Z.spur.L !== c.L.fest) Z.spur = { ab: m, L: c.L.fest, l: oben(c) ? W.spuren(c.L) : [] }; return Z.spur.l; }
function brandflecken(g, c) {
  for (const { ziel, seit } of Z.spur.l) { if (ziel.art === 'meer' || ziel.art === 'dach' || !drin(c.view, ...ziel.at, 3)) continue;
    const x = Math.round(ziel.at[0] * T), y = Math.round(ziel.at[1] * T), glut = clamp(1 - seit / 25_000);
    for (let i = 0; i < 13; i++) { const a = rnd(i, x, H + 40) * 6.283, l = (0.3 + rnd(i, y, H + 41)) * 34, n = Math.ceil(l / 6); for (let j = 0; j < n; j++) { const s = 7 - Math.floor(j / n * 5); g.globalAlpha = 0.75 - j / n * 0.4; g.fillStyle = glut > 0.1 && (i + j + Math.floor(c.t / 160)) % 5 === 0 ? '#F2994A' : '#17130F'; g.fillRect(Math.round(x + Math.cos(a + j * 0.09) * j * 6) - (s >> 1), Math.round(y + Math.sin(a + j * 0.09) * j * 4) - (s >> 1), s, s); } }
    g.globalAlpha = 0.8; g.fillStyle = '#120E0C'; g.fillRect(x - 9, y - 6, 18, 12); g.globalAlpha = 1;
    if (ziel.palme) { g.fillStyle = '#17130F'; g.fillRect(Math.round(ziel.palme.x * T) - 2, Math.round(ziel.palme.y * T), 5, 26); } }
}

// ---------- Über den Kronen ----------
function kronen(g, c) {
  const L = c.L, G = W.gewitterVon(L), v = c.view, t = c.t;
  if (oben(c)) verbrannt(g, c);
  if (!G || weltDef().gewitter?.still?.(c.karte)) { haare(g, c); return; }
  if (!oben(c)) { if (c.hell?.drin) fenster(g, c, G); else { einschlag(g, c, G); himmelsbild(g, c, G); strahl(g, c, G); } haare(g, c); return; }
  const K = c.W?.N?.G?.[haupt()], F = K && felder(K, v), A = imBild(v, F), weit = fern(g), wind = L.wind || { x: 0, y: -1, st: 0 }, kante = W.kanteY(G), wand = W.wandY(G);
  if (G.akt === 'aufzug' && kante - M.KANTE.h * 3 / T < v.y1) { // der Schatten der Wolke läuft über den Platz
    const im = einmal('kante', M.wolkenkante), B = M.KANTE.b * 3, h = M.KANTE.h * 3, y = Math.round(kante * T) - h, unten = Math.max(v.y0 * T, y + h); g.globalAlpha = 0.34 * (1 - ss(6, 22, c.v?.cam ? c.v.cam.y / T - kante : 0));
    if (im && y + h > v.y0 * T) { g.imageSmoothingEnabled = false; for (let x = Math.floor(v.x0 * T / B) * B; x < v.x1 * T; x += B) g.drawImage(im, x, y, B, h); }
    g.fillStyle = `rgb(${M.KANTE.farbe})`; g.fillRect(v.x0 * T, unten, (v.x1 - v.x0) * T, v.y1 * T - unten); g.globalAlpha = 1; }
  if (wind.st > 1 && G.akt !== 'aufzug') { for (const [px, py, R, art, i] of A.palmen) { if (!drin(v, px / T, py / T, 0.8) || py / T < v.y0 + 2.6) continue; /* oben steht die Wolkenbank */ const im = palmBild(art, R, wind, Math.floor(mod(t / (wind.st > 2 ? 70 : 120) + i * 2.7, M.PHASEN)), c.hell.grund ?? 1); if (im) g.drawImage(im, px - im.width / 2, py - im.height / 2); } }
  if (!weit) { const r = W.regenBei(G, (v.y0 + v.y1) / 2);
    if (r > 0.3 || G.akt === 'danach' && G.q < 0.25) { const s = G.akt === 'danach' ? 0.4 * (1 - G.q * 4) : Math.min(1, r); for (const [x, y, z] of A.rinnen) { if (!drin(v, x, y)) continue; const X = Math.round(x * T), Y = Math.round(y * T), w = Math.max(2, Math.round(5 * s)); g.fillStyle = '#6E98AC'; g.globalAlpha = 0.7; g.fillRect(X - (w >> 1), Y - 6, w, 28); g.fillStyle = '#F1FAFF'; g.globalAlpha = 0.95; for (let i = 0; i < 3; i++) g.fillRect(X - (w >> 1) + (i % 2), Y - 6 + mod(t / 9 + i * 10 + z * 40, 26), 2, 6); for (let i = 0; i < 3; i++) { const q = mod(t / 330 + i * 0.33 + z, 1); g.globalAlpha = 1 - q; g.fillRect(Math.round(X + (i - 1) * 11 * q), Math.round(Y + 22 - Math.sin(q * 3.1) * 8), 3, 3); } } g.globalAlpha = 1; }
    if (G.akt === 'danach' || G.akt === 'abzug') { const k = G.akt === 'abzug' ? 1 : 1 - ss(0.4, 0.9, G.q); if (k > 0) { g.fillStyle = '#DFF4FF'; const tr = (px, py, R, i) => { for (let j = 0; j < 2; j++) { const q = mod(t / 900 + rnd(i, j, H) * 5, 1.6); if (q > 1) continue; const a = rnd(i, j + Math.floor(t / 1440 + rnd(i, j, H) * 5 / 1.6), H + 50) * 6.28; g.globalAlpha = k; g.fillRect(Math.round(px + Math.cos(a) * R * 0.8), Math.round(py + Math.sin(a) * R * 0.7 + q * q * 34), 2, q > 0.92 ? 2 : 6); } }; for (const q of A.baeume) tr(...q); g.globalAlpha = 1; } }
    if (G.akt === 'danach') { const k = ss(0.02, 0.1, G.q) * (1 - ss(0.5, 0.85, G.q)), im = einmal('dampf', () => M.fleck(255, 255, 255)); if (k > 0 && im) { for (let i = 0; i < 10; i++) { const q = mod(t / 5200 + rnd(i, H, 60), 1), z = Math.floor(t / 5200 + rnd(i, H, 60)), x = v.x0 + rnd(i, z, H + 61) * (v.x1 - v.x0), y = v.y0 + rnd(i, z, H + 62) * (v.y1 - v.y0); if (y > 190 && daheim()) continue; const s = 30 + q * 50; g.globalAlpha = 0.42 * k * Math.sin(q * Math.PI); for (let j = 0; j < 2; j++) g.drawImage(im, Math.round(x * T + Math.sin(q * 6 + i + j * 1.3) * 11 - s * 0.35), Math.round((y - q * 2.4 - j * 0.55 * (0.4 + q)) * T - s / 2), s * (0.8 - j * 0.14), s * 1.15); } g.globalAlpha = 1; } }
  }
  const hagel = W.hagelt(G);
  if (hagel > 0.02) { g.fillStyle = '#FFFFFF'; const n = Math.round(54 * hagel), b = v.x1 - v.x0, h = v.y1 - v.y0; for (let i = 0; i < n; i++) { const len = 620, z = Math.floor(t / len + rnd(i, H, 70)), q = mod(t / len + rnd(i, H, 70), 1), x = (v.x0 + rnd(i, z, H + 71) * b) * T, y = (v.y0 + rnd(i, z, H + 72) * h) * T, s = weit ? 8 : 4 + (i % 3); if (q < 0.4) { const f = 1 - q / 0.4; g.globalAlpha = 0.9; g.fillRect(Math.round(x + f * 40), Math.round(y - f * 230), s, s + 7); } else { const f = (q - 0.4) / 0.6; g.globalAlpha = 1 - f * 0.4; g.fillRect(Math.round(x - f * 16 * (i % 2 ? 1 : -1)), Math.round(y - Math.abs(Math.sin(f * 6.28)) * 17 * (1 - f)), s, s); } } g.globalAlpha = 1; }
  if (G.akt === 'front' && wand > v.y0 - 4 && wand < v.y1 + 6) regenwand(g, c, wand, t);
  einschlag(g, c, G); himmelsbild(g, c, G); strahl(g, c, G); haare(g, c);
}
function regenwand(g, c, wand, t) { // die Kante selbst: Gischt voran, dahinter Strähnen; davor jagt Staub her
  const v = c.view, im = einmal('wand', M.regenwand), y = Math.round(wand * T);
  g.fillStyle = '#E9DCB8'; for (let i = 0; i < 26; i++) { const q = mod(t / 700 + rnd(i, H, 80), 1), x = (v.x0 + mod(rnd(i, H, 81) + Math.floor(t / 700 + rnd(i, H, 80)) * 0.37, 1) * (v.x1 - v.x0)) * T; g.globalAlpha = 0.5 * Math.sin(q * Math.PI); g.fillRect(Math.round(x), Math.round(y - 20 - q * 190), 3, 14 + 12 * rnd(i, H, 82)); }
  if (im) { g.globalAlpha = 1; for (let s = 0; s < 2; s++) { const B = 384, x0 = Math.floor(v.x0 * T / B) * B + mod(Math.round(t / (s ? 5 : 8)), B) - B; for (let x = x0; x < v.x1 * T; x += B) g.drawImage(im, x, y - 60 + s * 26 + Math.round(Math.sin(t / 90 + s * 2) * 4), B, 390); } }
  g.fillStyle = '#FFFFFF'; for (let i = 0; i < 44; i++) { const q = mod(t / 260 + rnd(i, H, 83), 1), x = (v.x0 + rnd(i, Math.floor(t / 260 + rnd(i, H, 83)), H + 84) * (v.x1 - v.x0)) * T; g.globalAlpha = 1 - q; g.fillRect(Math.round(x), Math.round(y + (rnd(i, H, 85) - 0.4) * 50 - Math.sin(q * 3.14) * 14), 4, 4); }
  g.globalAlpha = 1;
}
const getroffenePalme = (px, py) => Z.spur.l.some(({ ziel }) => ziel.palme && Math.abs(ziel.palme.x * T - px) < 1 && Math.abs(ziel.palme.y * T - py) < 1);
function verbrannt(g, c) { // getroffene Palme: Kohle statt Krone, erst glimmt sie, dann raucht sie nur noch
  for (const { ziel, seit } of spuren(c)) { if (!ziel.palme || !drin(c.view, ziel.palme.x, ziel.palme.y, 2.5)) continue;
    const P = ziel.palme, x = Math.round(P.x * T), y = Math.round(P.y * T), im = einmal(`kohle${P.art % 3}`, () => M.palmbild(P.art % 3, 40, [0, -1], 0.25, 0, true)), grund = einmal('kohlgrund', () => M.wolkchen('#1A1512'));
    if (grund) { g.drawImage(grund, x - 44, y - 46, 88, 88); g.drawImage(grund, x - 36, y - 30, 76, 76); } if (im) g.drawImage(im, x - im.width / 2, y - im.height / 2);
    const glut = clamp(1 - seit / 110_000); if (glut > 0) { for (let i = 0; i < 22; i++) { const a = rnd(i, x, H + 90) * 6.283, r = 6 + rnd(i, y, H + 91) * 34, an = Math.sin(c.t / (140 + i * 9) + i) > -0.2; if (an && rnd(i, H, 92) < glut) { g.fillStyle = i % 3 ? '#F2994A' : '#FFE08A'; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 3, 3); } } }
    if (seit < 40_000 && c.hell) { const f = einmal('feuer', () => M.fleck(255, 150, 50)); if (f) { g.globalAlpha = 0.45 * clamp(1 - seit / 40_000) * (0.8 + 0.2 * Math.sin(c.t / 70)); g.drawImage(f, x - 80, y - 80, 160, 160); g.globalAlpha = 1; } }
    rauch(g, c.t, x, y - 10, clamp(1 - seit / 240_000), 7); }
}
function rauch(g, t, x, y, k, n) { const im = einmal('rauch', () => M.wolkchen('#4A4A50')); if (!im || k <= 0) return; for (let i = 0; i < n; i++) { const q = mod(t / 3600 + i / n, 1), s = 18 + q * 54; g.globalAlpha = 0.6 * k * (1 - q) * Math.min(1, q * 6); g.drawImage(im, Math.round(x + Math.sin(q * 4 + i * 2) * 14 - s / 2 + q * 18), Math.round(y - q * 120 - s / 2), s, s); } g.globalAlpha = 1; }
function einschlag(g, c, G) { // der Platz taghell mit harten Schatten, Funken, Rauch oder Wasser; der Bolzen selbst: strahl
  const B = Z.blitz, J = gleichjetzt(G, null), v = c.view;
  if (!B || Z.schnell) return;
  const dt = G.t - B.b.t, e = J && J[0] === B.b ? J[2] : 0;
  if (e > 0.02) {
    if (B.schatten?.cv && !ruhig()) { const S = B.schatten, pixel = g.imageSmoothingEnabled; if (!daheim()) g.imageSmoothingEnabled = true; /* genaue Höhenkarte, weiche Kante */ g.globalAlpha = clamp(e * 1.1); g.drawImage(S.cv, S.x0 * T, S.y0 * T, S.w / S.r * T, S.h / S.r * T); g.imageSmoothingEnabled = pixel; rest(g, v, S); }
    else { g.globalAlpha = (ruhig() ? 0.5 : 0.42) * e; g.fillStyle = '#E4ECFF'; g.fillRect(v.x0 * T, v.y0 * T, (v.x1 - v.x0) * T, (v.y1 - v.y0) * T); }
    g.globalAlpha = 1;
  }
  if (!B.wo || dt < 0) return;
  const [x, y] = B.wo.at, X = x * T, Y = (y - (B.wo.hoch || 0)) * T, da = drin(v, x, y, 6);
  if (!da) return;
  const hof = einmal('hof', () => M.fleck(214, 226, 255)), glut = einmal('feuer', () => M.fleck(255, 150, 50));
  if (hof && dt < 1100 && !ruhig()) { const s = (3 + 3 * e) * T; g.globalAlpha = clamp(e * 0.8); g.drawImage(hof, X - s, Y - s, 2 * s, 2 * s); g.globalAlpha = 1; }
  if (B.wo.art === 'meer') { if (dt < 1500) { const q = dt / 1500; for (let i = 0; i < 34; i++) { const a = rnd(i, B.b.n, H + 100) * 6.283, r = q * (1 + 2.4 * rnd(i, B.b.n, H + 101)) * T, h = Math.sin(Math.PI * Math.min(1, q * 1.15)) * (40 + 120 * rnd(i, B.b.n, H + 102)); g.globalAlpha = 1 - q; g.fillStyle = i % 3 ? '#E9FBFF' : '#8FE4F2'; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * 0.5 - h), 6, 6); } for (let i = 0; i < 3; i++) { const r = (q * 5 + i * 0.7) * T, n = 26; g.globalAlpha = (1 - q) * 0.7; g.fillStyle = '#D9FAFF'; for (let j = 0; j < n; j++) g.fillRect(Math.round(X + Math.cos(j / n * 6.283) * r), Math.round(Y + Math.sin(j / n * 6.283) * r * 0.55), 9, 3); } g.globalAlpha = 1; } return; }
  if (dt < 1500) { const q = dt / 1500; for (let i = 0; i < 46; i++) { const a = rnd(i, B.b.n, H + 110) * 6.283, z = rnd(i, B.b.n, H + 111), r = Math.sqrt(q) * (0.8 + 4.2 * z) * T, h = Math.sin(Math.PI * Math.min(1, q * 1.3)) * (18 + 90 * rnd(i, B.b.n, H + 112)); if (q > 0.45 + 0.55 * z) continue; const s = q < 0.3 ? 5 : 3; g.fillStyle = q < 0.25 ? '#FFFFFF' : i % 3 ? '#FFD36A' : '#F2784A'; g.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r * 0.6 - h + q * q * 60), s, s + 2); } }
  if (dt < 9000 && glut) { g.globalAlpha = 0.6 * (1 - dt / 9000) * (0.85 + 0.15 * Math.sin(c.t / 60)); g.drawImage(glut, X - 64, Y - 64, 128, 128); g.globalAlpha = 1; }
  if (!B.wo.palme && dt > 200) rauch(g, c.t, X, Y, clamp(1 - dt / 26_000), 6);
}
// Läuft die Gruppe los, während das Schattenbild schon rechnet, fehlt ihm am Rand ein Streifen: Der bekommt dasselbe Licht ohne Schatten
function rest(g, v, S) {
  const x1 = S.x0 + S.w / S.r, y1 = S.y0 + S.h / S.r;
  for (const [a, b, c, d] of [[v.x0, v.y0, v.x1, S.y0], [v.x0, y1, v.x1, v.y1], [v.x0, Math.max(v.y0, S.y0), S.x0, Math.min(v.y1, y1)], [x1, Math.max(v.y0, S.y0), v.x1, Math.min(v.y1, y1)]]) if (c > a && d > b) { g.fillStyle = M.lichtBei(S.licht, (a + c) / 2, (b + d) / 2); g.fillRect(a * T, b * T, (c - a) * T, (d - b) * T); }
}
function strahl(g, c, G) { // der Bolzen, zuletzt gemalt: Vor der Wolkenbank und dem Lichthof, sonst ist bei einem Ziel oben im Bild nichts von ihm zu sehen
  if (Z.schnell || ruhig()) return;
  const B = Z.blitz, v = c.view, vor = Z.vorrat, J = gleichjetzt(G, null);
  if (vor?.bild?.hell && G.t >= vor.b.t - W.LEIT && G.t < vor.b.t && trifft(v, vor.wo)) bolzen(g, vor.bild.hell, vor.wo, 0.55, (G.t - vor.b.t + W.LEIT) / W.LEIT, v); // der Leitblitz tastet sich herunter
  if (!B || !trifft(v, B.wo)) return;
  const dt = G.t - B.b.t, e = J && J[0] === B.b ? J[2] : 0;
  if (dt < 0 || dt >= 1600) return;
  if (e > 0.05 && B.bild?.hell) bolzen(g, B.bild.hell, B.wo, clamp(e * 1.6), 1, v);
  if (B.bild?.nach && dt > 260) bolzen(g, B.bild.nach, B.wo, 0.55 * ss(260, 620, dt) * (1 - ss(700, 1600, dt)), 1, v);
}
function bolzen(g, im, wo, a, k, v) { // k: so weit ist er vom oberen Bildrand herunter. Reicht das Bild nicht bis zum Rand (weite Ansicht, die Gruppe läuft), wird es gestreckt
  const [x, y, P] = platziert(im, wo, v), ab = clamp((v.y0 * T - y) / (im.height * P)), z = Math.max(1, Math.round(im.height * (ab + (1 - ab) * k)));
  g.globalAlpha = a; g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, im.width, z, Math.round(x), Math.round(y), im.width * P, z * P); g.globalAlpha = 1;
}
export function platziert(im, wo, v) { const Y = (wo.at[1] - (wo.hoch || 0)) * T, P = M.BP * Math.max(1, (Y - v.y0 * T) / (im.height * M.BP)); return [wo.at[0] * T - im.width * P / 2, Y - im.height * P, P]; } // → links, oben (Weltpunkte), Punktgröße: Der Fuß steht auf der Stelle, das obere Ende nie unter dem Bildrand

// ---------- Himmel am oberen Rand: die Wolkenbank, in ihr zuckt es (Bildschirmmaß) ----------
const bank = G => (G.akt === 'aufzug' ? ss(0.05, 0.6, G.q) : G.akt === 'abzug' ? 1 - 0.55 * ss(0.4, 1, G.q) : G.akt === 'danach' ? 0.45 * (1 - ss(0, 0.14, G.q)) : 1); // so weit ist sie da
function himmelsbild(g, c, G) {
  const v = c.view, zoom = c.v?.zoom, m = g.getTransform?.(); if (!zoom || !m?.a) return;
  const wo = einmal('wolken', M.wolken); if (!wo) return;
  const dpr = m.a / zoom, vw = (v.x1 - v.x0 - 2) * T * zoom, vh = (v.y1 - v.y0 - 2) * T * zoom, da = bank(G);
  if (da < 0.02) return;
  const P = 2.5, hoch = Math.min(M.WH * P, vh * 0.23), y0 = -hoch * (1 - da), ox = mod(c.t / 130, M.WB), J = gleichjetzt(G, null), e = J ? J[2] : 0, b = J?.[0];
  g.save(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
  const lege = (im, a) => { g.globalAlpha = a; for (let x = -ox; x < vw / P; x += M.WB) g.drawImage(im, Math.round(x * P), Math.round(y0), M.WB * P, hoch); };
  lege(wo.dunkel, 1);
  if (e > 0.02 && b) { // von innen beleuchtet, am hellsten dort, wo es zuckt
    const f = oben(c) && b.ziel ? clamp((b.ziel.at[0] - v.x0) / (v.x1 - v.x0), 0.04, 0.96) : b.x, gl = einmal('hof', () => M.fleck(214, 226, 255)), s = (b.kraft > 0.6 ? 0.9 : 0.55) * vw;
    lege(wo.hell, clamp(e * (b.art === 'leuchten' ? 1.5 : 1)) * (b.kraft > 0.6 ? 0.95 : 0.55)); if (gl) { g.globalAlpha = clamp(e * 1.3); g.drawImage(gl, f * vw - s / 2, y0 + hoch * 0.45 - s * 0.32, s, s * 0.64); }
    const im = Z.blitz?.b === b ? Z.blitz.bild?.hell : null; if (im && b.art !== 'leuchten' && !ruhig() && !trifft(v, Z.blitz.wo)) { const h = hoch * (0.5 + 0.42 * b.kraft), w = h * M.BB / M.BH * 1.3; g.globalAlpha = clamp(e * 1.7); g.imageSmoothingEnabled = true; g.drawImage(im, f * vw - w / 2, y0 + hoch * 0.2, w, h); }
  }
  g.restore(); g.globalAlpha = 1;
}

// ---------- Drinnen: Der Blitz fällt durch die Fenster, an den Scheiben läuft das Wasser ----------
function fenster(g, c, G) {
  const l = FENSTER[c.karte], v = c.view, t = c.t, J = gleichjetzt(G, null), e = J ? J[2] : 0, d = W.dunkelBei(G, mitte(110)), r = W.regenBei(G, mitte(110));
  if (!l) return;
  for (const [i, [x0, y0, x1, y1, fuss]] of l.entries()) {
    if (x1 < v.x0 * T || x0 > v.x1 * T || fuss + 200 < v.y0 * T || y0 > v.y1 * T) continue;
    const w = x1 - x0 - 2, h = y1 - y0 - 2;
    g.globalAlpha = 0.86 * clamp(d * 1.3); g.fillStyle = e > 0.3 ? '#F3F7FF' : '#1B2A33'; g.fillRect(x0 + 1, y0 + 1, w, h);
    if (d > 0.3) { g.globalAlpha = clamp(d); g.fillStyle = e > 0.3 ? '#C9D6F6' : '#2C424C'; for (let q = 0; q < 5; q++) g.fillRect(x0 + 1, y0 + 1 + Math.round(h * (0.1 + 0.13 * q)), Math.round(w * (0.35 + 0.6 * rnd(i, q, H + 120))), 2); const im = Z.blitz?.b === J?.[0] && e > 0.15 && J[0].art !== 'leuchten' && !ruhig() ? Z.blitz.bild?.hell : null; if (im) { g.globalAlpha = 1; g.drawImage(im, 40, 60, 110, 200, x0 + 1 + (w - 26) * J[0].x, y0 + 1, 26, h); } g.globalAlpha = clamp(d); g.fillStyle = '#FAFAF8'; for (let q = 1, n = Math.max(1, Math.round(w / 30)); q < n; q++) g.fillRect(x0 + Math.round(w * q / n), y0, 2, h + 2); g.fillRect(x0, Math.round((y0 + y1) / 2), w + 2, 1); }
    if (r > 0.05) { g.fillStyle = '#CFE6F2'; for (let q = 0, n = Math.round(w / 5 * r); q < n; q++) { const s = 0.5 + rnd(i, q, H + 121), k = mod(t / 900 * s + rnd(i, q, H + 122), 1); g.globalAlpha = 0.75; g.fillRect(Math.round(x0 + 2 + rnd(q, i, H + 123) * (w - 4) + Math.sin(k * 9 + q) * 1.5), Math.round(y0 + 1 + k * (h - 5)), 1, 5); } }
    if (e > 0.03) { const len = 176, n = 11, neig = (J[0].x - 0.5) * -90; g.fillStyle = '#EAF1FF'; for (const [a, b] of [[0.04, 0.48], [0.53, 0.96]]) for (let q = 0; q < n; q++) { const k = q / n, s = neig * k, br = (b - a) * w * (1 + k * 0.35); g.globalAlpha = 0.8 * e * (1 - k * 0.72); g.fillRect(Math.round(x0 + a * w + s - k * 8), fuss + Math.round(q * len / n), Math.round(br), Math.ceil(len / n)); } }
  }
  g.globalAlpha = 1;
}
function haare(g, c) { // wer neben einem Einschlag stand: Haare zu Berge, kleine Funken
  if (c.echt >= Z.haar.ab) { let l = []; try { l = (c.v?.st?.units || []).filter(u => aktivVon(c.s, u.id).includes(HAAR)).map(u => u.i); } catch { /* Stand ohne Körper */ } Z.haar = { ab: c.echt + 1000, l }; }
  if (!Z.haar.l.length) return;
  for (const u of c.v.st.units) { if (!Z.haar.l.includes(u.i)) continue; const p = c.v.upos(u), x = Math.round(p.x * T), y = Math.round(p.y * T) - 17 * c.US;
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.26 + Math.sin(c.t / 90 + i * 2) * 0.05, l = (11 + 5 * rnd(i, H, 130)) * c.US; for (let j = 0; j < 6; j++) { const k = j / 5; g.fillStyle = j > 3 ? '#7A5A3A' : '#241C17'; g.fillRect(Math.round(x + (i - 4) * 3 + Math.sin(a) * l * k), Math.round(y + 4 - Math.cos(a) * l * k), 3, 4); } }
    if (Math.floor(c.t / 260 + u.i) % 3 === 0) { g.fillStyle = '#FFE97A'; for (let i = 0; i < 4; i++) { const z = Math.floor(c.t / 90); g.fillRect(Math.round(x + (rnd(i, z, H) - 0.5) * 44), Math.round(y - rnd(z, i, H) * 26), 3, 3); } } }
}

export default {
  id: 'gewitter', takt, boden, kronen, hell: licht,
  geht() { Z = frisch(); gemerkt = {}; },
  licht(c) { // Kerze in der Hand, glimmende Palmen
    const out = []; if (c.s?.an?.hand === 'chaos-kerze' && c.u) out.push([c.u.x, c.u.y, 5, [1, 0.72, 0.36], 0.75 + 0.1 * Math.sin(c.t / 130)]);
    if (oben(c)) for (const { ziel, seit } of Z.spur.l) if (ziel.palme && seit < 110_000) out.push([ziel.palme.x, ziel.palme.y, 5, [1, 0.5, 0.2], 0.8 * (1 - seit / 110_000)]);
    return out;
  },
};
export const stand = () => Z; // Prüfung
