// Rüther GO × Wall Street, Agent A: Schauplätze. Farbpaletten aus vorhandenen Kachelarten (js/quest/draw.js THEMES), dazu eigene
// Kachelmaler (paint) für das, was New York ausmacht: Deo-Spender, gelbe Taxis, Ladenfronten, Klimaanlagen, Wassertanks, die Zelte von
// Stefans Camp und grauer Matsch vor der Tür. Maler: 16×16 Kunst-Pixel je Kachel über K.px(g, farbe, x, y, w, h); false = das Thema malt.
// Draußen ist, was die Karte unter layout.outdoor als Rechtecke [x0, y0, x1, y1] nennt (out: 'rects': dort schneit es auch).
const INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C';

const draussen = (st, x, y) => (st.layout?.outdoor || []).some(([x0, y0, x1, y1]) => { const a = st.mirror ? st.w - 1 - x1 : x0, b = st.mirror ? st.w - 1 - x0 : x1; return x >= a && x <= b && y >= y0 && y <= y1; });

// Pflaster mit grauem Matsch und Schneeresten (New-York-Winter)
function matsch(g, x, y, K) {
  const r = k => K.hash(x, y, k + 700);
  K.px(g, (x + y) % 2 ? '#6f747c' : '#686d75', 0, 0, 16, 16);
  K.px(g, '#565b63', 0, 0, 16, 1); K.px(g, '#565b63', 0, 0, 1, 16);
  for (let k = 0; k < 3; k++) if (r(k) < 0.6) K.px(g, '#8d939b', 1 + Math.floor(r(k + 3) * 12), 1 + Math.floor(r(k + 6) * 13), 2 + Math.floor(r(k + 9) * 2), 1);
  if (r(12) < 0.25) { const sx = 2 + Math.floor(r(13) * 9), sy = 2 + Math.floor(r(14) * 10); K.px(g, '#dde7ef', sx, sy, 4, 2); K.px(g, '#f4f8fb', sx + 1, sy, 2, 1); }
}
// Zelt von vorn (Stefans Camp)
const ZELTE = ['#5BB55A', '#E0A52B', '#3F8EF5', '#B03B2B', '#3FC1B0'];
function zelt(g, x, y, K) {
  const c = ZELTE[Math.floor(K.hash(x, y, 71) * ZELTE.length) % ZELTE.length];
  for (let i = 0; i <= 10; i++) {
    const h = Math.round(i * 0.7);
    K.px(g, INK, 7 - h, 3 + i, 2 * h + 2, 1);
    if (h) K.px(g, c, 8 - h, 3 + i, 2 * h, 1);
    if (i >= 5) { const d = Math.round((i - 5) * 0.45); K.px(g, '#3a2c18', 7 - d, 3 + i, 2 + 2 * d, 1); }
  }
  K.px(g, INK, 0, 14, 16, 1); K.px(g, PAPER, 7, 2, 2, 1);
  K.px(g, '#f4f8fb', 6, 4, 1, 1); K.px(g, '#f4f8fb', 10, 7, 1, 1); // Schnee auf der Plane
}
// gelbes Taxi von vorn
function taxi(g, K) {
  K.px(g, INK, 1, 5, 14, 9); K.px(g, GOLD, 2, 6, 12, 7); K.px(g, '#E0A52B', 2, 11, 12, 2);
  K.px(g, INK, 3, 2, 10, 4); K.px(g, GOLD, 4, 3, 8, 3); K.px(g, '#96d2eb', 5, 4, 6, 2);
  K.px(g, INK, 6, 0, 4, 3); K.px(g, '#fafaf5', 7, 1, 2, 1);
  for (let k = 0; k < 6; k++) K.px(g, INK, 2 + k * 2, 10, 1, 1);
  K.px(g, '#fafaf5', 2, 8, 2, 1); K.px(g, '#fafaf5', 12, 8, 2, 1); K.px(g, INK, 6, 8, 4, 2); K.px(g, '#9aa3ab', 7, 8, 2, 1);
  K.px(g, INK, 2, 13, 3, 2); K.px(g, INK, 11, 13, 3, 2);
}
// Vor der Börse: Matsch; Deckung rund ums Camp (Mittelpunkt = Takt der Mission, der Sprechchor) sind Zelte, weiter weg parkende Taxis
const platz = {
  floor(g, t, st, x, y, K) { if (!draussen(st, x, y)) return false; matsch(g, x, y, K); },
  cover(g, t, st, x, y, K) {
    if (!draussen(st, x, y)) return false;
    const c = st.taktAt;
    if (!c || Math.hypot(x + 0.5 - c.x, y + 0.5 - c.y) <= 6) zelt(g, x, y, K); else taxi(g, K);
  },
};

export const THEMES = {
  // Hoteldach im Winter: Beton, Blechaufbauten, es schneit (out: 'all'). Deckung = Klimaanlage, T = Wassertank auf Stelzen
  'm01-dach': { bg: '#0d1118', floor: 'concrete', wall: 'steel', cover: 'crate', out: 'all', cone: '#F4E8C8', coneK: 1.5, f1: '#7d838b', f2: '#747a82', fd: '#5a6068', w1: '#5d6672', w2: '#39414c', w3: '#242a32', wl: '#8b95a2', v1: '#c9ced4', v2: '#9aa3ab', v3: '#4a525c', d1: '#8b939c', d2: '#565e67',
    paint: {
      cover(g, t, st, x, y, K) {
        K.px(g, INK, 1, 3, 14, 12); K.px(g, t.v1, 2, 4, 12, 10); K.px(g, t.v2, 2, 12, 12, 2);
        K.px(g, INK, 3, 5, 7, 7); K.px(g, t.v3, 4, 6, 5, 5); K.px(g, t.v2, 5, 7, 3, 3); K.px(g, INK, 6, 8, 1, 1);
        for (let k = 0; k < 3; k++) K.px(g, t.v3, 11, 6 + k * 2, 2, 1);
        K.px(g, '#f4f8fb', 2, 3, 12, 1); K.px(g, '#f4f8fb', 3, 2, 5, 1);
      },
      deco(g, t, st, x, y, K) {
        K.px(g, INK, 3, 12, 2, 4); K.px(g, INK, 11, 12, 2, 4); K.px(g, INK, 4, 13, 8, 1);
        K.px(g, INK, 2, 2, 12, 11); K.px(g, '#8a5d36', 3, 3, 10, 9); K.px(g, '#6b4526', 3, 6, 10, 1); K.px(g, '#6b4526', 3, 9, 10, 1);
        for (let k = 0; k < 5; k++) K.px(g, '#b0824e', 3 + k * 2, 3, 1, 9);
        K.px(g, INK, 4, 0, 8, 2); K.px(g, '#f4f8fb', 5, 0, 6, 1); K.px(g, '#5a6068', 5, 1, 6, 1);
      },
    } },
  // Fifth Avenue: Gehwegplatten, Ladenfronten mit Markise, gelbe Taxis als Deckung, Laternen (T). Im Kaufhaus (ohne outdoor): Kleiderständer
  'm01-avenue': { bg: '#10131a', floor: 'lino', wall: 'brick', cover: 'crate', lamp: true, out: 'rects', cone: '#3F8EF5', coneK: 1.3, f1: '#d9d2c4', f2: '#cfc8ba', fd: '#b0a898', w1: '#6b4a3a', w2: '#8a5a44', w3: '#3d2a20', wl: '#b0806a', v1: '#F2C94C', v2: '#E0A52B', v3: '#3a3020', d1: '#9aa3ab', d2: '#5f676f', h1: '#5a6068', h2: '#4a5058', h3: '#33383f', hl: '#8b939c',
    paint: {
      floor(g, t, st, x, y, K) { if (!draussen(st, x, y)) return false; matsch(g, x, y, K); },
      wall(g, t, st, x, y, K) {
        if (!(st.layout?.outdoor || []).length) return false; // Kaufhaus: alles innen, das Thema malt (Ziegel)
        const front = y + 1 < st.h && st.tiles[(y + 1) * st.w + x] !== '#', r = k => K.hash(x, y, k + 720);
        if (!front) { // Dach von oben: Teerpappe mit Kies
          K.px(g, '#3a3f48', 0, 0, 16, 16); K.px(g, '#454a52', 0, 0, 16, 1); K.px(g, '#2c3037', 0, 15, 16, 1);
          if (r(1) < 0.5) K.px(g, '#565b63', 2 + Math.floor(r(2) * 11), 3 + Math.floor(r(3) * 10), 2, 1);
          if (r(4) < 0.12) { K.px(g, INK, 5, 5, 6, 6); K.px(g, '#9aa3ab', 6, 6, 4, 4); K.px(g, '#565e67', 7, 7, 2, 2); } // Lüfter
          return;
        }
        if (!draussen(st, x, y + 1)) return false; // Wand im Laden: malt das Thema (Ziegel)
        const c = ['#B03B2B', '#2F6B4F', '#22305A', '#E0A52B'][Math.floor(K.hash(Math.floor(x / 10), Math.floor(y / 6), 3) * 4) % 4];
        K.px(g, t.w2, 0, 0, 16, 2); K.px(g, t.w3, 0, 1, 16, 1);
        K.px(g, INK, 0, 2, 16, 6); for (let k = 0; k < 4; k++) K.px(g, k % 2 ? PAPER : c, k * 4, 3, 4, 4); // Markise
        K.px(g, INK, 0, 8, 16, 8); K.px(g, '#96d2eb', 1, 9, 14, 6); K.px(g, '#c8ebfa', 1, 9, 14, 1);
        const kind = Math.floor(r(5) * 3); // Auslage
        if (kind === 0) { K.px(g, GOLD, 6, 11, 4, 3); K.px(g, INK, 7, 10, 2, 1); } else if (kind === 1) { K.px(g, '#B03B2B', 4, 11, 3, 4); K.px(g, '#3FC1B0', 9, 12, 3, 3); } else K.px(g, PAPER, 5, 11, 6, 2);
      },
      cover(g, t, st, x, y, K) {
        if (!draussen(st, x, y)) { // Kleiderständer
          K.px(g, INK, 2, 3, 12, 1); K.px(g, INK, 2, 3, 1, 12); K.px(g, INK, 13, 3, 1, 12); K.px(g, INK, 1, 14, 3, 1); K.px(g, INK, 12, 14, 3, 1);
          ['#B03B2B', '#3F8EF5', GOLD, '#2F6B4F', '#3FC1B0'].forEach((c, k) => { K.px(g, INK, 3 + k * 2, 4, 2, 8); K.px(g, c, 3 + k * 2, 5, 2, 6); });
          return;
        }
        taxi(g, K);
      },
    } },
  // Deutsche Bank New York: blauer Teppich, Glaswände, Schreibtische
  'm01-bank': { bg: '#0c1220', floor: 'carpet', wall: 'glass', cover: 'buero', cone: '#F2C94C', coneK: 1.4, f1: '#3f5f8a', f2: '#3a5880', fd: '#2c4566', w1: '#3d4856', w2: '#7fa3bd', w3: '#262f3a', wl: '#cfe6f3', wf: '#a9cfe6', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f', r1: '#22305A', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530' },
  // Hedgefonds-Turm: dunkler Teppich, Glas, viele Bildschirme
  'm01-turm': { bg: '#0a0d12', floor: 'carpet', wall: 'glass', cover: 'desk', cone: '#3FC1B0', coneK: 1.4, f1: '#4a4f57', f2: '#454a52', fd: '#33383f', w1: '#2c3138', w2: '#5f8f9a', w3: '#1c2026', wl: '#bfe9ee', wf: '#8fd0d8', v1: '#6f7783', v2: '#4d545e', v3: '#2c3138', d1: '#9aa3ab', d2: '#5f676f', r1: '#3FC1B0', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530' },
  // Sicherheitskontrolle der Börse: Marmor, helle Wände, Röntgenband (T-Reihe, belt), Deckung = Deo-Spender im eigenen Nebel
  'm01-kontrolle': { bg: '#12141a', floor: 'lino', wall: 'office', cover: 'box', belt: true, cone: '#B03B2B', coneK: 1.2, f1: '#e6e2d8', f2: '#dcd7cb', fd: '#bdb7a8', w1: '#efe9dc', w2: '#d9d1bf', w3: '#a69d88', wl: '#ffffff', wf: '#c9a24a', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f',
    paint: {
      cover(g, t, st, x, y, K) {
        const r = k => K.hash(x, y, k + 740);
        for (let k = 0; k < 9; k++) K.px(g, k % 3 ? '#d3f3ee' : '#9fe3d8', Math.floor(r(k) * 13), 1 + Math.floor(r(k + 9) * 12), 2 + Math.floor(r(k + 18) * 3), 2); // Nebel
        K.px(g, INK, 5, 14, 6, 2); K.px(g, '#9aa3ab', 6, 14, 4, 1);
        K.px(g, INK, 5, 2, 6, 12); K.px(g, '#f4f8fb', 6, 3, 4, 10); K.px(g, '#3FC1B0', 6, 4, 4, 4); K.px(g, '#f4f8fb', 7, 5, 2, 2); K.px(g, '#B03B2B', 7, 10, 2, 2);
        K.px(g, INK, 7, 0, 2, 2); K.px(g, '#e4f6f3', 3, 1, 2, 1); K.px(g, '#e4f6f3', 11, 0, 2, 1); K.px(g, '#e4f6f3', 12, 3, 2, 1); // Sprühstoß
      },
    } },
  // Börsenparkett: grüner Teppich, Holzwände, Handelsstände. Vor der Tür (layout.outdoor): Matsch und Stefans Zelte
  'm01-parkett': { bg: '#0f1510', floor: 'carpet', wall: 'wood', cover: 'buero', out: 'rects', cone: '#F2C94C', coneK: 1.4, f1: '#2f6b4f', f2: '#2b6249', fd: '#214c38', w1: '#5e4a2a', w2: '#8a5d36', w3: '#3a2c18', wl: '#b0824e', wf: '#c9a24a', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9a7a50', d2: '#5e4428', r1: '#8a2f2a', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530', paint: platz },
  // Hotel: Dielen und Teppich, Tapete, Möbel
  'm01-hotel': { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', cone: '#3F8EF5', coneK: 1.3, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#4a2f3a', w2: '#d9c0a8', w3: '#6b3f4a', wl: '#efdcc8', wf: '#c9a24a', v1: '#8a2f3a', v2: '#6b2530', v3: '#3d1620', d1: '#9a7a50', d2: '#5e4428', r1: '#8a2f2a', r2: '#c9a24a' },
  // Wall Street: Steinboden in der Börse, Sandsteinmauern, Kisten. Vor der Tür (layout.outdoor): Matsch und Stefans Zelte
  'm01-wallstreet': { bg: '#10131a', floor: 'stone', wall: 'brick', cover: 'crate', out: 'rects', cone: '#3F8EF5', coneK: 1.3, f1: '#a8a294', f2: '#9d9789', fd: '#787266', w1: '#b5a88e', w2: '#d6cab0', w3: '#7d725c', wl: '#efe6d0', v1: '#b07a3e', v2: '#8a5a2b', v3: '#4e3218', d1: '#9a7a50', d2: '#5e4428', paint: platz },
};

// Kulisse fürs Ergebnis
export const THEME_BG = Object.fromEntries(Object.keys(THEMES).map(t => [t, `art/jahr/m01-wallstreet/a/bg-${['m01-parkett', 'm01-wallstreet', 'm01-kontrolle'].includes(t) ? 'boerse' : 'newyork'}.png`]));
