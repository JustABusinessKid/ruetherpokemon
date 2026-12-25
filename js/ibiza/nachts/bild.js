// Ibiza-Welt, Paket „nachts“, Bildschicht: was die Nacht draußen anders aussehen lässt. Leuchtmeer bei Neumond, Mondbahn bei Vollmond, das Boot ohne
// Licht, der Nachtbus, das Flutlicht am Tennisplatz, die Party hinter der Personaltür, Schrift im Sand, Enten im Kinderpool. Schnittstelle: ../bild/index.js
import { WT, rnd, hashStr, stellen } from '../kern.js';
import { N, mond, DUNKEL, VOLL, KISTEN, SPRENGER } from './nacht.js';

const an = (L, id) => !!L.ereignisse?.includes(N(id)), tief = L => L.phase === 'tief';
const BOOT = { di: [211, 194.4], do: [43, 203], so: [121, 192.8] }, BUS = [131.6, 107.4], TUER = [67, 41], RAUM = [31.5, 5.5]; // Boot im ersten tiefen Wasser neben den Kisten
const FARBEN = [[1, 0.35, 0.6], [0.4, 0.7, 1], [1, 0.85, 0.3], [0.5, 1, 0.6]];
const busDa = L => L.min >= 1575 && L.min < 1605, AUTO = () => stellen('parkplatz-kinderwelt', 'liege')[0];
const S = hashStr(N('meer')) | 0;

// Party im Personalraum: Licht aus, vier wandernde Farbkreise auf dem Boden, Discokugel, Lichterkette vor den Spinden (alles unter den Figuren)
function party(g, { TILE: T, t }) {
  const x0 = 28 * T, y0 = 4.4 * T, w = 8 * T, h = 4.6 * T, R = (f, x, y, b, z) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), b, z); };
  R('rgba(26,14,64,.62)', x0, 3 * T, w, h + 1.4 * T);
  for (let i = 0; i < 4; i++) { // Kreise aus Streifen: bleibt bei Kästchen
    const [r, gr, b] = FARBEN[i], cx = x0 + w / 2 + Math.cos(t / 1100 + i * 1.6) * w * 0.32, cy = y0 + h / 2 + Math.sin(t / 800 + i * 2.1) * h * 0.26, ra = T * 1.25;
    for (let y = -ra; y < ra; y += 4) { const b2 = Math.round(Math.sqrt(ra * ra - y * y) / 4) * 4; if (cy + y > y0 && cy + y < y0 + h) R(`rgba(${r * 255},${gr * 255},${b * 255},.34)`, Math.max(x0, cx - b2), cy + y, Math.min(x0 + w, cx + b2) - Math.max(x0, cx - b2), 4); }
  }
  for (let i = 0; i < 26; i++) { const a = t / 1500 + i * 0.9, d = 0.7 + (i % 5) * 0.62; R('rgba(255,255,255,.75)', Math.min(x0 + w - 4, Math.max(x0, x0 + w / 2 + Math.cos(a) * d * T * 1.4)), y0 + h / 2 + Math.sin(a) * d * T * 0.8, 3, 3); }
  for (let i = 0; i < 17; i++) { const [r, gr, b] = FARBEN[(i + Math.floor(t / 420)) % 4]; R(`rgb(${r * 255},${gr * 255},${b * 255})`, x0 + 8 + i * 15, 3.15 * T + Math.sin(i / 16 * Math.PI * 3) ** 2 * 9, 5, 6); }
  const kx = x0 + w / 2, ky = y0 - 6; R('#16241E', kx - 1, 3 * T, 2, ky - 3 * T); R('#16241E', kx - 9, ky, 18, 16); for (let i = 0; i < 12; i++) R((i + Math.floor(t / 160)) % 3 ? '#B8C4D8' : '#FFFFFF', kx - 7 + i % 4 * 4, ky + 2 + Math.floor(i / 4) * 4, 3, 3);
}

export default {
  id: 'nachts', karten: ['out', 'personal'],
  boden(g, c) {
    if (c.karte !== 'out') { if (an(c.L, 'party')) party(g, c); return; }
    const { L, TILE: T, view: V, s } = c, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); }, nah = ([x, y], r = 6) => x > V.x0 - r && x < V.x1 + r && y > V.y0 - r && y < V.y1 + r;
    if (tief(L) && V.y1 > 186 && !L.wetter.nass) { // Meer: je Feld höchstens ein Funke, aus dem Zufall der Nacht
      const m = mond(L.tag), dunkel = DUNKEL.includes(m), voll = VOLL.includes(m), G = c.W?.N?.G?.out;
      if (G && (dunkel || voll)) for (let y = Math.max(186, Math.floor(V.y0)); y <= Math.min(223, V.y1); y++) for (let x = Math.max(0, Math.floor(V.x0)); x <= Math.min(223, V.x1); x++) {
        const z = rnd(x, y, S), puls = Math.sin(c.t / 700 + z * 40);
        if (z > (dunkel ? 0.3 : 0.22) || puls < 0 || (voll && Math.abs(x - 125) > 26) || !G.wasser(x, y)) continue; // Vollmond: eine Bahn vor dem Rettungsturm
        const w = 2 + Math.round(puls * 5); R(dunkel ? `rgba(110,255,190,${0.25 + puls * 0.45})` : `rgba(235,242,255,${0.2 + puls * 0.4})`, x * T + z * 40, y * T + (z * 977 % 1) * T, w, dunkel ? 2 : 1);
      }
    }
    if (tief(L) && nah(SPRENGER)) { const a = c.t / 900, x = SPRENGER[0] * T, y = SPRENGER[1] * T; R('#16241E', x - 3, y - 6, 6, 8); for (let i = 1; i < 16; i++) R(`rgba(190,225,255,${0.75 - i * 0.04})`, x + Math.cos(a) * i * 6, y - 6 + Math.sin(a) * i * 4 - Math.sin(i / 16 * Math.PI) * 14, 2, 2); } // ein Strahl, der sich dreht
    const tag = WT[L.wt], b = an(L, 'schmuggel') && BOOT[tag];
    if (b && nah(b)) { // Rumpf, Bordkante, Kisten an Bord, kein Licht
      const x = b[0] * T, y = b[1] * T + Math.sin(c.t / 900) * 1.5;
      R('#0E1A24', x - 34, y - 6, 68, 16); R('#0E1A24', x - 28, y + 10, 56, 4); R('#26384A', x - 32, y - 4, 64, 5); R('#3A5268', x - 32, y - 6, 64, 2); R('#6B4F33', x - 14, y - 14, 12, 9); R('#7E5E3E', x, y - 12, 12, 7); R('#0E1A24', x + 28, y - 12, 6, 8);
      const [kx, ky] = KISTEN[tag]; for (const [dx, dy] of [[-22, 4], [-22, -8], [20, 2], [32, 6]]) { R('#16241E', kx * T + dx - 1, ky * T + dy - 1, 14, 11); R('#8A6A45', kx * T + dx, ky * T + dy, 12, 9); R('#5E452B', kx * T + dx, ky * T + dy + 4, 12, 1); }
    }
    if (busDa(L) && nah(BUS)) { const x = BUS[0] * T - 60, y = BUS[1] * T - 40; R('#16241E', x - 2, y - 2, 92, 42); R('#E9E4D2', x, y, 88, 30); R('#F2994A', x, y + 20, 88, 6); for (let i = 0; i < 5; i++) R('#FFE9A8', x + 6 + i * 16, y + 5, 12, 11); R('#16241E', x + 12, y + 30, 14, 8); R('#16241E', x + 62, y + 30, 14, 8); R('#111', x + 36, y - 6, 16, 8); R('#FFC94A', x + 41, y - 5, 6, 6); R('#111', x + 43, y - 3, 2, 2); } // Linie 0
    const wort = s?.einmal?.[N('sand')] >= L.tag - 1 && (tief(L) || L.min < 840) && stellen('strand-nassau', 'verkauf')[0];
    if (wort && nah(wort, 9)) for (let i = 0; i < 26; i++) R('rgba(120,88,48,.55)', wort[0] * T - 78 + i * 6, wort[1] * T - 34 + Math.round(rnd(i, S) * 10), 2 + Math.round(rnd(i, S, 2) * 3), 8 - Math.round(rnd(i, S, 3) * 5));
    if (s?.flags?.[N('enten')] && nah([75, 135])) for (let i = 0; i < 40; i++) { const x = (73 + rnd(i, S, 5) * 4.6) * T + Math.sin(c.t / 1300 + i) * 5, y = (134 + rnd(i, S, 6) * 2.6) * T + Math.cos(c.t / 1700 + i * 2) * 3; R('#F2C94C', x, y, 6, 4); R('#F2C94C', x + 3, y - 3, 4, 4); R('#F2994A', x + 7, y - 1, 2, 1); }
  },
  licht(c) {
    const { L } = c, out = [], puls = 0.5 + 0.5 * Math.sin(c.t / 180);
    if (an(L, 'party')) { const f = FARBEN[Math.floor(c.t / 480) % 4]; if (c.karte === 'personal') out.push([...RAUM, 5, f, 0.8], [RAUM[0] - 2 + puls * 4, RAUM[1] + 1, 2.4, FARBEN[(Math.floor(c.t / 480) + 2) % 4], 0.7]); else out.push([...TUER, 3 + puls, f, 0.55]); } // unter der Hoftür flackert es bunt
    if (c.karte !== 'out') return out;
    if (an(L, 'flutlicht')) for (const [x, y] of stellen('tennis-nord', 'feld')) for (const d of [-3.5, 3.5]) out.push([x + d, y, 8, [0.95, 0.98, 1], 0.9]);
    if (busDa(L)) out.push([BUS[0] - 0.5, BUS[1] - 0.6, 4, [1, 0.88, 0.6], 0.75]);
    if (tief(L)) {
      if (c.s?.einmal?.[N('auto')] !== L.tag) { const a = AUTO(); if (a) out.push([a[0] + 1.5, a[1], 3, [1, 0.95, 0.75], 0.8]); }
      if (c.s?.einmal?.[N('pilz')] === L.tag) out.push([130, 67, 4, [0.5, 0.85, 1], 0.5]);
    }
    return out;
  },
};
