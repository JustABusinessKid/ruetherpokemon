// Ibiza-Welt, Paket „hafen“, Bildschicht auf der Karte stadt: was im Becken kommt und geht. Die Fähre am Pierkopf (legt nach Fahrplan an und ab), der Bug des
// Kreuzfahrtschiffs am Pier (hafen-kreuzfahrt), das Rundfahrtboot am Westkai, Lichterkette und Scheinwerfer der Gran Dividendo beim Fest, das Leuchtfeuer der Mole.
// Nur kleine Rechtecke im Ausschnitt; ohne Ansicht (Tests) wirft nichts. Schnittstelle: ../bild/index.js. Liegeplätze, Kai und Stege malt die gebackene Karte.
import { minuten } from '../kern.js';
import { FEST, KREUZ, FAEHRE } from './hilfe.js';
import { FAHRPLAN, LIEGEZEIT } from './faehre.js';

const an = (L, id) => !!L.ereignisse?.includes(id);
const PIER = [226, 361], BUG = [200, 322], BOOT = [273.5, 298.2], YACHT = [302, 337], FEUER = [16, 375.5];
const FARBEN = [[1, 0.35, 0.6], [0.4, 0.7, 1], [1, 0.85, 0.3], [0.5, 1, 0.6]];
// 0..1: wie weit die Fähre am Pier ist (fährt drei Minuten ein, liegt, fährt drei Minuten aus)
export function faehreDa(L) { const z = FAHRPLAN.map(minuten).find(m => L.min >= m && L.min < m + LIEGEZEIT); if (z == null) return 0; const t = L.min - z; return Math.max(0, Math.min(1, t / 3, (LIEGEZEIT - t) / 3)); }
export const blinkt = t => { const p = (t % 6000) / 1000; return p < 0.4 || (p > 0.9 && p < 1.3) || (p > 1.8 && p < 2.2) || (p > 3 && p < 4.4); }; // drei kurz, eins lang
const nachts = L => L.min >= 1215 || L.min < 380;

function schiff(g, T, x, y, w, h, { rumpf = '#F4F4F0', streif = '#1F3A5F', decks = 2, schlot = '#EB5757' } = {}) { // von oben: Rumpf mit Bug links, Aufbauten, Fensterreihen
  const R = (f, a, b, c, d) => { g.fillStyle = f; g.fillRect(Math.round(a * T), Math.round(b * T), Math.round(c * T), Math.round(d * T)); };
  R('rgba(20,60,90,.28)', x + 0.4, y + 0.5, w, h);                                   // Schatten im Wasser
  for (let i = 0; i < 4; i++) R(rumpf, x + i * 0.6, y + (4 - i) * h * 0.11, w - i * 0.6, h - (4 - i) * h * 0.22); // Bug in vier Stufen
  R(streif, x + 2.4, y + h - 0.5, w - 2.4, 0.5); R(streif, x + 2.4, y, w - 2.4, 0.4);
  for (let d = 0; d < decks; d++) { const a = x + 4 + d * 1.5, b = y + 1 + d * 0.8, c = w - 6 - d * 3, e = h - 2 - d * 1.6; R(d % 2 ? '#E2E6EA' : '#FFFFFF', a, b, c, e); for (let i = 0; i < c - 1; i += 1.5) { R('#3F6FA8', a + 0.5 + i, b + 0.15, 0.8, 0.3); R('#3F6FA8', a + 0.5 + i, b + e - 0.45, 0.8, 0.3); } }
  R(schlot, x + w - 6, y + h / 2 - 1, 2.4, 2); R('#28282F', x + w - 5.6, y + h / 2 - 0.6, 1.6, 1.2);
}

export default {
  id: 'hafen', karten: ['stadt'],
  boden(g, { L, TILE: T, view: V, t }) {
    const nah = ([x, y], r) => x > V.x0 - r && x < V.x1 + r && y > V.y0 - r && y < V.y1 + r, R = (f, a, b, c, d) => { g.fillStyle = f; g.fillRect(Math.round(a), Math.round(b), c, d); };
    const f = faehreDa(L);
    if (f > 0 && nah(PIER, 46)) schiff(g, T, PIER[0] - 16 + (1 - f) * 44, PIER[1], 34, 9);                     // Fähre: schiebt sich von rechts an den Pierkopf
    if (an(L, KREUZ) && nah([BUG[0], BUG[1] + 30], 50)) { // Kreuzfahrtschiff: nur der Bug ragt ins Bild, der Rest liegt unterhalb der Karte
      const x = BUG[0] - 13, y = BUG[1];
      for (let i = 0; i < 10; i++) R(i > 7 ? '#1F3A5F' : '#F7F7F4', (x + 13 - i * 1.3) * T, (y + i * 2.2) * T, Math.round(i * 2.6 * T), Math.ceil(2.2 * T) + 1); // Spitze nach oben
      R('#F7F7F4', x * T, (y + 22) * T, 26 * T, 46 * T); R('#1F3A5F', x * T, (y + 22) * T, Math.round(0.6 * T), 46 * T); R('#1F3A5F', (x + 25.4) * T, (y + 22) * T, Math.round(0.6 * T), 46 * T);
      for (let d = 0; d < 5; d++) { R(d % 2 ? '#E2E6EA' : '#FFFFFF', (x + 3 + d) * T, (y + 16 + d * 4) * T, Math.round((20 - d * 2) * T), 60 * T); for (let j = 0; j < 14; j++) R('#3F6FA8', (x + 3.4 + d) * T, (y + 17 + d * 4 + j * 3) * T, Math.round(0.5 * T), T); }
      R('#F2994A', (x + 9) * T, (y + 40) * T, 8 * T, 5 * T); R('#28282F', (x + 10.5) * T, (y + 41) * T, 5 * T, 3 * T);
    }
    if (nah(BOOT, 12) && !L.wetter?.nass && L.min >= 600 && L.min < 1140) schiff(g, T, BOOT[0], BOOT[1] + Math.sin(t / 900) * 0.06, 7, 2.4, { rumpf: '#3F8EF5', streif: '#F2C94C', decks: 1, schlot: '#F2C94C' }); // „Sirena de Hierro“
    if (an(L, FEST) && nah(YACHT, 14)) for (let i = 0; i < 22; i++) { const [r, gr, b] = FARBEN[(i + Math.floor(t / 380)) % 4]; R(`rgb(${r * 255},${gr * 255},${b * 255})`, (YACHT[0] - 1.6 + i * 0.34) * T, (YACHT[1] - 0.5 + Math.sin(i / 21 * Math.PI) * 0.5) * T, 5, 5); } // Lichterkette über dem Heck
  },
  kronen(g, { L, TILE: T, view: V, t }) {
    if (!nachts(L) || FEUER[0] < V.x0 - 4 || FEUER[0] > V.x1 + 4 || FEUER[1] < V.y0 - 4 || FEUER[1] > V.y1 + 4 || !blinkt(t)) return;
    g.fillStyle = 'rgba(120,255,170,.9)'; g.fillRect(Math.round(FEUER[0] * T) - 4, Math.round((FEUER[1] - 1.2) * T) - 4, 8, 8);
  },
  licht({ L, t }) {
    const out = [];
    if (nachts(L) && blinkt(t)) out.push([FEUER[0], FEUER[1] - 1, 7, [0.4, 1, 0.6], 0.8]);
    if (an(L, FEST)) { const [r, gr, b] = FARBEN[Math.floor(t / 600) % 4]; out.push([YACHT[0] + 1.5, YACHT[1] + 1.5, 9, [r, gr, b], 0.7], [YACHT[0] + 1.5, YACHT[1] - 1, 5, [1, 0.9, 0.7], 0.6]); }
    if (faehreDa(L) > 0.9 && nachts(L)) out.push([PIER[0], PIER[1] + 4, 12, [1, 0.95, 0.8], 0.6]);
    return out;
  },
};
