// Ibiza-Welt, Paket „tunnel“, Bildschicht: Dunkelheit und das Wasser im gefluteten Abschnitt. Schnittstelle: ../bild/index.js
// Dunkel ist es überall, wo im Abschnitt kein Licht brennt (hilfe.js hell). Hell bleibt es um die Gruppe (Handlampe weit, Michas Handy mittel, sonst eine Armlänge)
// und als grüner Schimmer an jedem Ausgang (Notleuchte). Gemalt in halben Feldern mit festen Stufen, damit es bei Kästchen bleibt.
import { ZONEN, ROWS, BREIT, HOCH, LAMPE, hell, frei } from './hilfe.js';
import { AUSGAENGE } from './ausgaenge.js';

const FARBEN = ['', ...new Set(ZONEN.map(z => z.farbe))];
// je Feld der Abschnitt (0 = Erdreich). Wände zählen zu dem Raum, der bis zu drei Felder südlich oder ein Feld daneben liegt.
const GITTER = new Uint8Array(BREIT * HOCH);
{
  const von = (x, y) => { let best = 0, fl = Infinity; for (const Z of ZONEN) { const [a, b, c, d] = Z.rect, f = (c - a + 1) * (d - b + 1); if (x >= a && x <= c && y >= b && y <= d && f < fl) { best = FARBEN.indexOf(Z.farbe); fl = f; } } return best; };
  for (let y = 0; y < HOCH; y++) for (let x = 0; x < BREIT; x++) if (ROWS[y][x] !== '#') GITTER[y * BREIT + x] = von(x, y);
  for (let y = 0; y < HOCH; y++) for (let x = 0; x < BREIT; x++) if (ROWS[y][x] === '#') for (const [dx, dy] of [[0, 1], [0, 2], [0, 3], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]]) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < BREIT && Y < HOCH && ROWS[Y][X] !== '#' && GITTER[Y * BREIT + X]) { GITTER[y * BREIT + x] = GITTER[Y * BREIT + X]; break; } }
}
const FLUT = ZONEN.find(z => z.id === 'tunnel.flut').rect;
// 0 = hell … 1 = finster, für ein Feld (auch für Tests): licht = [[x, y, r], …] um die Gruppe
export function dunkel(x, y, an, licht) {
  const f = GITTER[Math.floor(y) * BREIT + Math.floor(x)];
  let h = f && an[f] ? 0.94 : 0;
  for (const [lx, ly, r] of licht) { const d = Math.hypot(x - lx, y - ly); if (d < r) h = Math.max(h, d < r * 0.45 ? 1 : d < r * 0.75 ? 0.72 : 0.42); }
  return 1 - h;
}
export default {
  id: 'tunnel', karten: ['tunnel'],
  boden(g, c) { // Wasser, solange heute nicht gelenzt ist
    const { TILE: T, view: V, s, L, t } = c;
    if (!s || s.einmal?.['tunnel-gelenzt'] === L.tag || V.x1 < FLUT[0] || V.x0 > FLUT[2] + 1 || V.y1 < FLUT[1] || V.y0 > FLUT[3] + 1) return;
    for (let y = Math.max(FLUT[1], Math.floor(V.y0)); y <= Math.min(FLUT[3], V.y1); y++) for (let x = Math.max(FLUT[0], Math.floor(V.x0)); x <= Math.min(FLUT[2], V.x1); x++) {
      if (!frei(x, y)) continue;
      g.fillStyle = 'rgba(36,104,120,.62)'; g.fillRect(x * T, y * T, T, T);
      const w = Math.sin(t / 700 + x * 1.7 + y * 2.3); g.fillStyle = `rgba(190,235,240,${0.18 + w * 0.12})`; g.fillRect(x * T + 6 + Math.round(w * 4), y * T + 8 + ((x * 7 + y * 3) % 12), 12, 2); g.fillRect(x * T + 16 - Math.round(w * 3), y * T + 22 - ((x * 5 + y) % 6), 8, 2);
    }
  },
  kronen(g, c) {
    const { TILE: T, view: V, s, L } = c;
    if (!s || !L) return;
    const an = FARBEN.map(f => !!f && hell(s, L, f)), us = c.v?.st?.units || [], r = s.tasche?.[LAMPE] ? 5.6 : us.some(u => u.id === 'micha') ? 3.2 : 1.8;
    const licht = us.map(u => { const p = c.v.upos(u); return [p.x, p.y, r]; });
    for (const A of AUSGAENGE) licht.push([A.unten.at[0] + 0.5, A.unten.at[1] + 0.2, 1.5]);
    const H = T / 2, x0 = Math.max(0, Math.floor(V.x0 * 2)), x1 = Math.min(BREIT * 2 - 1, Math.ceil(V.x1 * 2)), y0 = Math.max(0, Math.floor(V.y0 * 2)), y1 = Math.min(HOCH * 2 - 1, Math.ceil(V.y1 * 2));
    for (let by = y0; by <= y1; by++) {
      let start = x0, alt = -1;
      for (let bx = x0; bx <= x1 + 1; bx++) {
        const d = bx > x1 ? -2 : Math.round(dunkel(bx / 2 + 0.25, by / 2 + 0.25, an, licht) * 6);
        if (d !== alt) { if (alt > 0) { g.fillStyle = `rgba(7,9,15,${(alt / 6 * 0.9).toFixed(2)})`; g.fillRect(start * H, by * H, (bx - start) * H, H); } start = bx; alt = d; }
      }
    }
  },
  licht(c) { return c.s && c.L && hell(c.s, c.L, 'rot') ? [] : []; }, // die Lichtkarte des Rahmens bleibt im Tunnel aus (orte.tunnel.licht = 0): Dunkel malt diese Schicht
};
