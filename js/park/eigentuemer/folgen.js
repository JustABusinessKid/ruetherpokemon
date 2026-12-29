// Park-Welt, Paket „eigentuemer“: Was Christian an den Preisen dreht, sieht man draußen. Die Simulation rechnet (js/park/sim/leitung, gaeste), hier wird nur gezeigt:
// Preistafel an den Kassen, Gesichter über den Gästen, „Frei“ auf den leeren Tischen teurer Lokale, der Name am Tor.
import * as F from '../../ibiza/figuren.js';
import { rnd, hashStr } from '../../ibiza/kern.js';
import { park, dichte } from '../simwelt.js';
import { ZUSATZ_ORTE as ORTE } from '../orte/index.js';
import { parkname } from './klemm.js';

export const TEUER = 1.25, BILLIG = 0.75;
const lage = (k, m) => park(k)?.lies(m) ?? null, klemme = (x, a, b) => Math.min(b, Math.max(a, x));
export const eintritt = l => l.preise.erwachsene / l.listenpreise.erwachsene; // 1 = wie im Prospekt

// Miene eines Gasts: 'froh' | 'teuer' | 'wartet' | 'sauer' | null. nr = irgendeine feste Zahl des Gasts. Je unzufriedener der Park, desto mehr Gesichter sprechen; was sie sagen, ist der größte Abzug
export function miene(l, nr, tag = 1) {
  if (!l) return null; const w = rnd(nr, tag, 77), z = l.zufriedenheit, d = z.abzuege, arg = klemme((78 - z.jetzt) / 45 + (l.preisindex - 1) * 0.8, 0, 0.75);
  if (w < arg) { const q = rnd(nr, tag, 78) * ((l.preisindex - 1) * 40 + d.warten + d.kasse + 6); return q < (l.preisindex - 1) * 40 ? 'teuer' : q < (l.preisindex - 1) * 40 + d.warten + d.kasse ? 'wartet' : 'sauer'; }
  return z.jetzt >= 74 && l.preisindex < 1.15 && w > 0.82 ? 'froh' : null;
}
// Leere Tische eines teuren Lokals: Anteil 0..1 (0 = nichts zu zeigen). Ein Lokal hat innen mehrere Karten, alle zählen als ein Haus
export function leereTische(k, karte) {
  const haus = `park.${karte.replace(/^park-/, '').replace(/-(og|ug)\d*$/, '')}`, l = lage(k, 'leitung'), b = l && ORTE[haus] && Object.values(l.betriebe).find(x => x.name === ORTE[haus].name);
  if (!b || b.faktor < TEUER || !b.offen) return 0; const D = dichte(k, haus); return D?.frei != null ? klemme(D.frei / Math.max(1, D.frei + D.personen), 0, 1) : 0;
}

// ---------- Bild ----------
const BILD = { // 9 x 9 Punkte: # Tinte, o Gesicht, x Akzent
  froh: ['..ooooo..', '.ooooooo.', 'oo#ooo#oo', 'oo#ooo#oo', 'ooooooooo', 'o#ooooo#o', 'oo#####oo', '.ooooooo.', '..ooooo..'], sauer: ['..ooooo..', '.ooooooo.', 'o##ooo##o', 'oo#ooo#oo', 'ooooooooo', 'ooo###ooo', 'oo#ooo#oo', '.ooooooo.', '..ooooo..'],
  wartet: ['..#####..', '.#ooooo#.', '#ooo#ooo#', '#ooo#ooo#', '#ooo###o#', '#ooooooo#', '#ooooooo#', '.#ooooo#.', '..#####..'], teuer: ['..ooooo..', '.oo###oo.', 'oo#ooo#oo', 'o####oooo', 'oo#oooooo', 'o####oooo', 'oo#ooo#oo', '.oo###oo.', '..ooooo..'] };
const FARBE = { froh: '#8FD694', sauer: '#F08A5D', wartet: '#FFFFFF', teuer: '#F2C94C' }, INK = '#1E2A22';
function male(g, was, x, y) { // Sprechblase mit Zeichen, Unterkante bei y
  g.fillStyle = INK; g.fillRect(x - 13, y - 27, 26, 22); g.fillRect(x - 3, y - 5, 6, 3); g.fillStyle = '#FFFDF2'; g.fillRect(x - 11, y - 25, 22, 18); g.fillRect(x - 1, y - 7, 3, 3);
  BILD[was].forEach((z, j) => { for (let i = 0; i < 9; i++) if (z[i] !== '.') { g.fillStyle = z[i] === '#' ? INK : FARBE[was]; g.fillRect(x - 9 + i * 2, y - 25 + j * 2, 2, 2); } });
}
const text = (g, t, x, y, gr, farbe, wo = 'center') => { g.font = `800 ${gr}px sans-serif`; g.textAlign = wo; g.textBaseline = 'middle'; g.fillStyle = farbe; g.fillText?.(t, x, y); };
const TAFEL = [256.9, 386.4, 6, 3.7], SCHILD = [280.5, 380.7, 9.4]; // Felder auf der Karte park: Preistafel neben den Kassen, Name über dem Stahltor
const drin = (v, x, y, b, h) => x + b > v.x0 && x < v.x1 && y + h > v.y0 && y < v.y1, GAST = f => !f.tags?.some(t => ['personal', 'familie', 'security', 'tier'].includes(t)) && !f.gesicht;
let liste = [], ab = 0, tische = { karte: '', um: 0, l: [] }, preise = null;

// Der Name am Tor, mit Glühbirnen. Liegt über den Stahlträgern des Tors, die über allen Figuren gemalt sind
function schild(g, c, T) {
  const [sx, sy, sb] = SCHILD; if (!drin(c.view, sx - sb / 2, sy, sb, 2)) return;
  const X = Math.round((sx - sb / 2) * T), Y = Math.round(sy * T), B = sb * T, H = 1.5 * T, n = parkname({ s: c.s });
  g.fillStyle = INK; g.fillRect(X, Y, B, H); g.fillStyle = n === 'Rütherland' ? '#8A2B1F' : '#2B4C5E'; g.fillRect(X + 3, Y + 3, B - 6, H - 6); g.fillStyle = '#F2C94C'; g.fillRect(X + 6, Y + 6, B - 12, 2); g.fillRect(X + 6, Y + H - 8, B - 12, 2); text(g, n.toUpperCase(), X + B / 2, Y + H / 2 + 1, 27, '#FFE9A8');
  for (let i = 0; i < 12; i++) { g.fillStyle = (Math.floor(c.t / 420) + i) % 3 ? '#FFD978' : '#8C6A2A'; g.fillRect(X + 10 + i * (B - 24) / 11, Y - 2, 4, 4); }
}

export function freie(karte, anteil, tag) { // die Tische mit der Karte „FREI“: so viele, wie der Anteil sagt (mindestens einer), jeden Tag andere
  const l = anteil > 0 ? Object.entries(ORTE).filter(([, o]) => o.map === karte && o.spots.tisch).flatMap(([id, o]) => o.spots.tisch.map((t, i) => ({ t, w: rnd(hashStr(id), i, tag) }))) : [];
  return l.sort((a, b) => a.w - b.w).slice(0, Math.ceil(l.length * anteil)).map(q => q.t);
}

export const folgen = {
  id: 'eigentuemer-folgen',
  geht() { liste = []; ab = 0; tische = { karte: '', um: 0, l: [] }; },
  takt(c) { // einmal je Sekunde: wer im Bild ist und wie er guckt
    if (!c.W || c.echt < ab) return; ab = c.echt + 1000; const k = c.kx(), l = lage(k, 'leitung'); preise = l;
    liste = l ? F.sichtbar(c.W, c.L, c.karte, c.view, { n: 0 }).filter(o => GAST(o.fig.def)).map(({ fig }) => ({ fig, was: miene(l, fig.seed ?? hashStr(fig.id), c.L.tag) })).filter(o => o.was) : [];
    if (tische.karte !== c.karte || tische.um !== Math.floor(c.L.min)) { const frei = c.karte.startsWith('park-') ? leereTische(k, c.karte) : 0;
      tische = { karte: c.karte, um: Math.floor(c.L.min), l: freie(c.karte, frei, c.L.tag) }; }
  },
  figuren(g, c) {
    const T = c.TILE; for (const [x, y] of tische.l) if (drin(c.view, x - 1, y - 1, 2, 2)) { const a = Math.round(x * T), b = Math.round(y * T); g.fillStyle = 'rgba(20,20,30,.35)'; g.fillRect(a - 12, b + 5, 25, 3); g.fillStyle = INK; g.fillRect(a - 13, b - 9, 26, 15); g.fillStyle = '#FFFDF2'; g.fillRect(a - 12, b - 8, 24, 13); text(g, 'FREI', a, b - 1, 9, '#B03B2B'); }
    if (c.karte !== 'park') return;
    const [x, y, b, h] = TAFEL; if (preise && drin(c.view, x, y, b, h + 1)) { const X = Math.round(x * T), Y = Math.round(y * T), B = b * T, H = h * T, teuer = preise.preisindex >= TEUER;
      g.fillStyle = 'rgba(20,20,30,.3)'; g.fillRect(X + 6, Y + H + 10, B - 4, 6); g.fillStyle = '#5A3A24'; g.fillRect(X + 10, Y + H - 2, 8, 16); g.fillRect(X + B - 18, Y + H - 2, 8, 16); g.fillStyle = INK; g.fillRect(X, Y, B, H); g.fillStyle = '#7A4F2E'; g.fillRect(X + 3, Y + 3, B - 6, H - 6); g.fillStyle = '#20302B'; g.fillRect(X + 7, Y + 7, B - 14, H - 14);
      text(g, 'EINTRITT HEUTE', X + B / 2, Y + 18, 13, '#F4E8C8'); [['Erwachsene', 'erwachsene'], ['Kinder', 'kinder'], ['Familie', 'familie'], ['Parken', 'parken']].forEach(([n, id], i) => { const yy = Y + 38 + i * 19, p = preise.preise[id]; text(g, n, X + 15, yy, 12, '#E9DFC2', 'left'); text(g, `${p.toLocaleString('de-DE', { minimumFractionDigits: p % 1 ? 2 : 0 })} €`, X + B - 15, yy, 14, p > preise.listenpreise[id] * 1.005 ? '#FF9A7A' : p < preise.listenpreise[id] * 0.995 ? '#9CE09A' : '#F2C94C', 'right'); });
      if (teuer) { g.fillStyle = INK; g.fillRect(X + B - 46, Y - 12, 58, 24); g.fillStyle = '#D23B32'; g.fillRect(X + B - 44, Y - 10, 54, 20); text(g, `+${Math.round((preise.preisindex - 1) * 100)} %`, X + B - 17, Y + 1, 14, '#FFFFFF'); } }
  },
  kronen(g, c) {
    const T = c.TILE; if (c.karte === 'park') schild(g, c, T);
    for (const { fig, was } of liste) { if ((Math.floor(c.t / 1500) + (fig.seed ?? 0)) % 5 > 2) continue; const p = F.stand(c.W, fig, c.L, { n: 0 }); if (p?.karte === c.karte && drin(c.view, p.x - 1, p.y - 2, 2, 3)) male(g, was, Math.round(p.x * T), Math.round((p.y - 1.05) * T)); }
  },
};
