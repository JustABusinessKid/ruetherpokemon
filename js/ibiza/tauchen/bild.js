// Ibiza-Welt, Paket „tauchen“, Bildschicht: Bewegung und Licht unter Wasser (Karte „meer“) und die Bojenleine oben (Karte „out“). Schnittstelle: ../bild/index.js
// Unten: Lichtflecken der Sonne, Fischschwärme, Krake, Quallen, Beine der Schwimmer, Blasen und Luftbalken der Gruppe, nachts Dunkel mit Lampenkegel und
// Meeresleuchten. Alles kleine fillRect im Ausschnitt; was beide Spieler sehen, kommt aus Uhr und rnd(). takt() lässt die Luft knapp werden (tauchen.js atme).
import { rnd, hashStr, hat, gilt, wirke, REG } from '../kern.js';
import { LAGE } from './lage.gen.js';
import { T, LAMPE, SCHWIMMEN, atme, luft, unten, inLuft, gewaesser, JAPST } from './tauchen.js';

const S = hashStr(T('bild')) | 0, NASS = new Set(['.', ',', ':', '=']);
const nachts = L => L.min >= 1260 || L.min < 360, daemmer = L => (L.min >= 1200 && L.min < 1260) || (L.min >= 360 && L.min < 400);
const BECKEN = ['palace', 'ovalada', 'insel'];
// Schwärme: [Heimat x, y, Radius, Anzahl, Farbe, Tempo]; Heimat in Feldern. Feste Liste aus dem Zufall der Karte
const SCHWARM = Array.from({ length: 22 }, (_, i) => [8 + rnd(i, S, 1) * 208, 192 + rnd(i, S, 2) * 44, 2.5 + rnd(i, S, 3) * 3, 9 + Math.floor(rnd(i, S, 4) * 14), ['#DCE8F0', '#F2C94C', '#8FD3F4', '#F2994A', '#B8C4D8'][i % 5], 0.6 + rnd(i, S, 5) * 0.8]);
const QUALLEN = Array.from({ length: 9 }, (_, i) => [12 + rnd(i, S, 11) * 200, 205 + rnd(i, S, 12) * 26]);
export const quallenJetzt = (t, viele) => QUALLEN.slice(0, viele ? 9 : 4).map(([x, y], i) => [x + Math.sin(t / 9000 + i * 2.3) * 3, y + Math.cos(t / 12000 + i * 1.7) * 2 - (viele ? 8 : 0)]);
const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
const feld = (c, x, y) => { const st = c.v?.st; return st && x >= 0 && y >= 0 && x < st.w && y < st.h ? st.tiles[y * st.w + x] : '#'; };
const einheiten = c => c.v?.st?.units || [];

function flecken(g, c) { // Lichtflecken der Sonne: je Feld zwei schmale helle Striche, die wandern und atmen
  const { view: V, TILE: Tl, t } = c, y1 = Math.min(LAGE.kante + 3, Math.ceil(V.y1));
  for (let y = Math.max(0, Math.floor(V.y0)); y <= y1; y++) for (let x = Math.max(0, Math.floor(V.x0)); x <= Math.ceil(V.x1); x++) {
    if (!NASS.has(feld(c, x, y))) continue;
    const z = rnd(x, y, S), p = Math.sin(t / 1300 + z * 30 + x * 0.7);
    if (p < 0.1) continue;
    const a = (0.08 + p * 0.14) * (y > LAGE.kante ? 0.4 : 1), ox = (z * 53 % 1) * Tl + Math.sin(t / 2100 + y) * 5, oy = (z * 91 % 1) * Tl;
    R(g, `rgba(226,250,255,${a.toFixed(3)})`, x * Tl + ox, y * Tl + oy, 9 + Math.round(p * 7), 2); R(g, `rgba(226,250,255,${(a * 0.7).toFixed(3)})`, x * Tl + ox + 4, y * Tl + oy + 3, 5, 1);
  }
}
function fische(g, c) {
  const { view: V, TILE: Tl, t } = c;
  for (let i = 0; i < SCHWARM.length; i++) {
    const [hx, hy, r, n, farbe, tempo] = SCHWARM[i];
    if (hx < V.x0 - r - 3 || hx > V.x1 + r + 3 || hy < V.y0 - r - 3 || hy > V.y1 + r + 3) continue;
    const a = t / 5200 * tempo + i, mx = hx + Math.cos(a) * r, my = hy + Math.sin(a * 1.3) * r * 0.5, dir = -Math.sin(a) >= 0 ? 1 : -1;
    for (let j = 0; j < n; j++) {
      const fx = (mx + (rnd(i, j, S) - 0.5) * 2.2 + Math.sin(t / 700 + j) * 0.08) * Tl, fy = (my + (rnd(j, i, S) - 0.5) * 1.3 + Math.cos(t / 900 + j * 2) * 0.06) * Tl;
      R(g, 'rgba(8,24,40,.25)', fx + 2, fy + 5, 6, 2); R(g, farbe, fx, fy, 6, 3); R(g, farbe, fx - dir * 3 + (dir < 0 ? 3 : 0), fy - 1 + (Math.sin(t / 120 + j) > 0 ? 1 : 0), 2, 4); R(g, '#16241E', fx + (dir > 0 ? 4 : 1), fy + 1, 1, 1);
    }
  }
}
function krake(g, c) { // einer wohnt am Wrack und läuft seine Runde: Kopf, acht Arme, zwei Augen
  const { view: V, TILE: Tl, t } = c, a = t / 9000, x = (LAGE.wrack[0] + Math.cos(a) * 6) * Tl, y = (LAGE.wrack[1] - 1 + Math.sin(a * 2) * 2.4) * Tl;
  if (x / Tl < V.x0 - 2 || x / Tl > V.x1 + 2 || y / Tl < V.y0 - 2 || y / Tl > V.y1 + 2) return;
  const puls = Math.sin(t / 380);
  for (let i = 0; i < 8; i++) { const w = i / 8 * Math.PI * 2 + puls * 0.25; for (let s = 1; s <= 4; s++) R(g, s < 4 ? '#B5527A' : '#D98AA6', x + Math.cos(w) * (5 + s * (4 + puls)), y + 4 + Math.sin(w) * (3 + s * (3 + puls * 0.6)), 3, 3); }
  R(g, '#16241E', x - 9, y - 12, 18, 16); R(g, '#C4628A', x - 8, y - 11, 16, 14); R(g, '#D98AA6', x - 6, y - 10, 6, 3); R(g, '#FFFFFF', x - 5, y - 3, 3, 3); R(g, '#FFFFFF', x + 2, y - 3, 3, 3); R(g, '#16241E', x - 4, y - 2, 1, 2); R(g, '#16241E', x + 3, y - 2, 1, 2);
}
function quallen(g, c) {
  const { view: V, TILE: Tl, t, L } = c;
  quallenJetzt(t, L.ereignisse?.includes('strand-quallen')).forEach(([qx, qy], i) => {
    if (qx < V.x0 - 2 || qx > V.x1 + 2 || qy < V.y0 - 2 || qy > V.y1 + 2) return;
    const x = qx * Tl, y = qy * Tl, p = Math.sin(t / 600 + i * 1.9), b = 9 + Math.round(p * 2);
    R(g, 'rgba(214,150,230,.55)', x - b, y - 6, b * 2, 9); R(g, 'rgba(240,200,250,.75)', x - b + 2, y - 8, b * 2 - 4, 3); R(g, 'rgba(255,255,255,.6)', x - b + 3, y - 6, 4, 2);
    for (let k = -2; k <= 2; k++) R(g, 'rgba(214,150,230,.5)', x + k * 4 + Math.sin(t / 400 + k + i) * 2, y + 3, 1, 9 + ((k + i) & 1) * 5);
  });
}
function beine(g, c) { // tagsüber wird oben geschwommen: Beine, Schwimmreifen als Schatten
  const { view: V, TILE: Tl, t, L } = c;
  if (!gilt({ zeit: ['10:00', '18:30'], nicht: { wetter: ['regen', 'flut'] } }, c.kx())) return;
  for (const b of BECKEN) { const B = LAGE[b]; if (L.ereignisse?.some(e => e === T('truebe') && b === 'ovalada')) continue;
    [B.mitte, B.nord, B.sued, B.west, B.ost].forEach(([bx, by], i) => {
      const x = (bx + 0.5 + Math.sin(t / 4000 + i * 2) * 0.8 + (i ? (rnd(i, S, 21) - 0.5) : 0)) * Tl, y = (by + 0.5 + Math.cos(t / 5000 + i) * 0.5) * Tl;
      if (x / Tl < V.x0 - 2 || x / Tl > V.x1 + 2 || y / Tl < V.y0 - 2 || y / Tl > V.y1 + 2) return;
      const k = Math.sin(t / 230 + i * 2) * 4, haut = ['#F2C9A0', '#E8B58A', '#F7D9B8', '#D9A074', '#F2C9A0'][i];
      if (i % 2) { R(g, 'rgba(10,30,60,.35)', x - 14, y - 16, 28, 7); R(g, ['#F2994A', '#EB5757', '#F2C94C'][i % 3], x - 13, y - 17, 26, 5); } // Schwimmreifen von unten
      R(g, ['#EB5757', '#2D9CDB', '#F2C94C', '#27AE60', '#9B51E0'][i], x - 6, y - 12, 12, 6); R(g, haut, x - 5, y - 6, 4, 12 + k); R(g, haut, x + 1, y - 6, 4, 12 - k); R(g, haut, x - 6, y + 6 + k, 5, 3); R(g, haut, x + 1, y + 6 - k, 5, 3);
    }); }
}
function blasenUndLuft(g, c) { // über jedem, der unten ist: Blasen und der Luftbalken
  const { TILE: Tl, t } = c, k = c.kx();
  for (const u of einheiten(c)) {
    if (inLuft([u.x, u.y])) continue;
    const x = u.x * Tl, y = u.y * Tl;
    for (let i = 0; i < 3; i++) { const ph = ((t / 1400 + i / 3 + rnd(u.i | 0, i, S)) % 1), bx = x + 6 + Math.sin(ph * 9 + i) * 4, by = y - 16 - ph * 34, s = 2 + i; R(g, `rgba(226,250,255,${(0.75 - ph * 0.6).toFixed(2)})`, bx, by, s, s); R(g, 'rgba(255,255,255,.8)', bx, by, 1, 1); }
    const l = luft(k, u.id) / 100, b = 26;
    R(g, '#16241E', x - b / 2 - 1, y - 30, b + 2, 6); R(g, '#0F3040', x - b / 2, y - 29, b, 4); R(g, l > 0.5 ? '#6FE3F2' : l > 0.25 ? '#F2C94C' : (Math.floor(t / 180) % 2 ? '#EB5757' : '#F2994A'), x - b / 2, y - 29, Math.round(b * l), 4);
  }
}
function lichter(c) { // was nachts unten leuchtet: [x, y, Radius] in Feldern
  const out = [], G = LAGE.grotte;
  for (const b of BECKEN) for (const [x, y] of LAGE[b].lampen) out.push([x + 0.5, y + 0.5, 3.2]);
  out.push([G.lampe[0] + 0.5, G.lampe[1] + 0.5, 6]);
  if (hat(c.s, LAMPE)) for (const u of einheiten(c)) out.push([u.x, u.y, 4.6]); else for (const u of einheiten(c)) out.push([u.x, u.y, 1.1]);
  return out;
}
function dunkel(g, c, staerke) { // Nacht: je halbes Feld ein dunkles Kästchen, heller, wo etwas leuchtet
  const { view: V, TILE: Tl, t } = c, Ls = lichter(c).filter(([x, y, r]) => x > V.x0 - r && x < V.x1 + r && y > V.y0 - r && y < V.y1 + r), h = Tl / 2;
  for (let y = Math.floor(V.y0) - 0; y <= Math.ceil(V.y1); y++) for (let x = Math.floor(V.x0); x <= Math.ceil(V.x1); x++) {
    let nah = false; for (const [lx, ly, r] of Ls) if (Math.abs(lx - x - 0.5) < r + 1 && Math.abs(ly - y - 0.5) < r + 1) { nah = true; break; }
    if (!nah) { R(g, `rgba(4,10,24,${staerke})`, x * Tl, y * Tl, Tl, Tl); continue; }
    for (let q = 0; q < 4; q++) { const px = x + (q & 1) * 0.5 + 0.25, py = y + (q >> 1) * 0.5 + 0.25; let hell = 0; for (const [lx, ly, r] of Ls) hell = Math.max(hell, 1 - Math.hypot(lx - px, ly - py) / r); const a = staerke * (1 - Math.min(1, Math.max(0, hell) * 1.5)); if (a > 0.02) R(g, `rgba(4,10,24,${(Math.round(a * 8) / 8).toFixed(3)})`, (px - 0.25) * Tl, (py - 0.25) * Tl, h, h); }
  }
  // Meeresleuchten: grüne Funken, wo es ganz dunkel ist
  for (let y = Math.max(186, Math.floor(V.y0)); y <= Math.ceil(V.y1); y++) for (let x = Math.floor(V.x0); x <= Math.ceil(V.x1); x++) { const z = rnd(x, y, S + 7), p = Math.sin(t / 800 + z * 50); if (z < 0.16 && p > 0.2 && NASS.has(feld(c, x, y))) R(g, `rgba(120,255,200,${(p * 0.7).toFixed(2)})`, x * Tl + (z * 311 % 1) * Tl, y * Tl + (z * 173 % 1) * Tl, 2, 2); }
}
function leine(g, c) { // oben: die Bojenleine der Badezone und die Bootsgasse beim Wassersport (schwimmen an Ort und Stelle, wippen)
  const { view: V, TILE: Tl, t } = c, y = LAGE.leine;
  if (V.y1 < 192 || V.y0 > y + 1) return;
  const G = c.W?.N?.G?.out, nass = (x, yy) => !G || G.wasser(Math.floor(x), Math.floor(yy));
  if (V.y1 > y - 1) for (let x = Math.max(8, Math.floor(V.x0 / 2) * 2); x <= Math.min(216, V.x1 + 1); x += 0.5) {
    const px = x * Tl, py = y * Tl + Math.sin(t / 700 + x) * 1.5;
    if (x % 2) { R(g, 'rgba(240,244,248,.7)', px, py + 1, 8, 1); continue; }
    R(g, 'rgba(8,40,60,.35)', px - 2, py + 2, 8, 4); R(g, '#16241E', px - 4, py - 4, 8, 8); R(g, x % 4 ? '#F2994A' : '#F4F1E6', px - 3, py - 3, 6, 6); R(g, '#FFFFFF', px - 2, py - 3, 2, 1);
  }
  for (const gx of LAGE.gasse) if (gx > V.x0 - 1 && gx < V.x1 + 1) for (let yy = 190; yy < y; yy += 1.5) { if (!nass(gx, yy)) continue; const px = gx * Tl, py = yy * Tl + Math.sin(t / 700 + yy) * 1.5; R(g, '#16241E', px - 3, py - 3, 6, 6); R(g, '#F2C94C', px - 2, py - 2, 4, 4); }
}
function trennleine(g, c) { // oben: die Trennleine im Pool White Island, dahinter der Teil für goldene Bändchen
  const { view: V, TILE: Tl, t } = c, y = TRENN, G = c.W?.N?.G?.out;
  if (!G || V.y1 < y - 1 || V.y0 > y + 1 || V.x1 < 156 || V.x0 > 174) return;
  for (let x = 156; x <= 174; x += 0.5) { if (!G.wasser(Math.floor(x), Math.floor(y - 0.6)) || !G.wasser(Math.floor(x), Math.floor(y))) continue; const px = x * Tl, py = y * Tl + Math.sin(t / 800 + x) * 1;
    if (x % 1) R(g, 'rgba(240,244,248,.75)', px - 8, py, 16, 1); else { R(g, '#16241E', px - 3, py - 3, 6, 6); R(g, x % 2 ? '#F2C94C' : '#F4F1E6', px - 2, py - 2, 4, 4); } }
}
// Oben halten die Leinen Schwimmer auf: hinaus aus der Badezone und hinüber in den goldenen Teil des Pools kommt nur, wer darunter durchtaucht. Zurück geht es
// immer (keiner sitzt draußen fest), Boote fahren durch die Gasse. Gemessen wird der Schritt von einem Bild zum nächsten: Wer versetzt wird oder jenseits auftaucht, bleibt.
const TRENN = LAGE.insel.leine + 0.5;
const LEINEN = [
  { y: LAGE.leine, wo: 'meer', sagt: 'Die Bojenleine. Oben drüber lässt der Retter keinen. Unten durch sieht es keiner: „Abtauchen“.' },
  { y: TRENN, wo: 'insel', sagt: 'Die Trennleine. Dahinter schwimmt, wer ein goldenes Bändchen hat. Unten durch fragt keiner danach: „Abtauchen“.' }];
const vorher = new WeakMap(), SPRUNG = 3, MAHNT = 8000, gemahnt = new Map(); // SPRUNG: mehr Felder in einem Takt schwimmt keiner, auch wenn das Bild eine Sekunde hängt; das war dann versetzt
function halte(c, k) {
  const schwimmt = k.s.in === SCHWIMMEN, us = einheiten(c); let stop = null;
  for (const u of us) { const y0 = vorher.get(u); vorher.set(u, u.y); if (!schwimmt || y0 == null || u.y - y0 >= SPRUNG) continue;
    for (const L of LEINEN) if (y0 < L.y && u.y >= L.y && gewaesser(Math.floor(u.x), Math.floor(u.y)) === L.wo && (L.wo !== 'meer' || (u.x >= 8 && u.x <= 216))) stop = L; }
  if (!stop) return;
  for (const u of us) { if (u.y > stop.y - 0.6 && u.y < stop.y + SPRUNG) u.y = stop.y - 0.6; u.path = []; u.goal = null; u.intent = null; vorher.set(u, u.y); } // wie setzeGruppe (welt.js): Weg und Ziel sind weg, sonst läuft die Gruppe wieder an
  const bis = gemahnt.get(stop) ?? 0; if (c.echt >= bis || c.echt < bis - MAHNT) { gemahnt.set(stop, c.echt + MAHNT); wirke({ sagt: stop.sagt }, k); } // je Leine höchstens alle acht Sekunden; läuft die Uhr rückwärts, ist es eine neue Welt
}
let stich = 0;
export default {
  id: 'tauchen', karten: ['out', 'meer'],
  takt(c, dt) {
    const k = c.kx(), r = atme(k, dt);
    if (c.karte === 'out') halte(c, k);
    if (r?.knapp) { const u = einheiten(c).find(u => u.id === r.knapp); if (u) c.blase({ x: u.x, y: u.y }, JAPST[r.knapp] || 'Blubb!'); }
    if (c.karte === 'meer' && unten(k) && c.u && c.echt > stich) { // Qualle gestreift: Es brennt (Zustand des Pakets strand, wenn es ihn gibt)
      const q = quallenJetzt(c.t, c.L.ereignisse?.includes('strand-quallen')).find(([x, y]) => Math.hypot(x - c.u.x, y - c.u.y) < 0.8);
      if (q) { stich = c.echt + 20000; c.effekt?.({ art: 'ruft', gruppe: true, text: 'Au!' }); stechen(k); }
    }
    if (k.meld?.length) c.fertig(k);
    if (typeof r?.nach === 'function') r.nach(c.kx()); // oben schwimmt man weiter (tauchen.js hoch)
  },
  boden(g, c) { if (c.karte === 'out') { leine(g, c); return trennleine(g, c); } if (!nachts(c.L)) flecken(g, c); },
  figuren(g, c) { if (c.karte !== 'meer') return; fische(g, c); krake(g, c); quallen(g, c); },
  kronen(g, c) {
    if (c.karte !== 'meer') return;
    beine(g, c);
    if (nachts(c.L)) dunkel(g, c, 0.9); else if (daemmer(c.L)) dunkel(g, c, 0.45);
    blasenUndLuft(g, c);
  },
};
function stechen(k) { wirke({ zustand: { [REG.zustaende.has('strand-verbrannt') ? 'strand-verbrannt' : T('gebrannt')]: 45 }, laune: -4, zaehle: T('qualle'), sagt: k.team.includes('viktor') ? 'Eine Qualle. Viktor sagt unter Wasser etwas, das oben ein Satz wäre: Die hat angefangen.' : 'Eine Qualle gestreift. Es brennt lila. Sie schwimmt weiter, als wäre nichts gewesen.' }, k); }
export const zustaende = { [T('gebrannt')]: { name: 'Quallenkuss', art: 'schlecht', wirkt: { laune: -6 }, tempo: 0.9, erklaert: 'Eine Qualle gestreift. Brennt eine Weile.' } };
