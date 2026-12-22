// Uptober und Halloween, Agent A: Schauplätze. Farbpaletten aus vorhandenen Kachelarten (js/quest/draw.js THEMES), dazu eigene
// Kachelmaler (paint), wo der Oktober anders aussieht als Weihnachten: kein Schnee, kein Tannenbaum, dafür Laub und Kürbisse.
// Kachelmaler malen 16×16 Kunst-Pixel über K.px(g, farbe, x, y, w, h); false = das Thema malt wie sonst.
const INK = '#1E2A22';
const imHof = (st, x, y) => (st.layout?.outdoor || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1);
const LAUB = ['#c8702a', '#E0A52B', '#8a3f1e'];

// Kürbis mit Gesicht (Kürbislaterne), sitzt unten in der Kachel
export function kuerbis(g, K, glut = '#F2C94C') {
  K.px(g, INK, 3, 5, 10, 10); K.px(g, INK, 2, 7, 12, 6);
  K.px(g, '#E07B1F', 4, 6, 8, 8); K.px(g, '#E07B1F', 3, 8, 10, 4);
  K.px(g, '#F29A3A', 5, 7, 2, 6); K.px(g, '#B85A12', 10, 7, 1, 6);
  K.px(g, INK, 7, 3, 2, 3); K.px(g, '#3f7a34', 7, 4, 2, 2);
  K.px(g, glut, 5, 9, 2, 1); K.px(g, glut, 9, 9, 2, 1); K.px(g, glut, 5, 11, 6, 1); K.px(g, INK, 7, 11, 1, 1);
}
// Laubhaufen: Deckung auf der Straße
function laubhaufen(g, t, st, x, y, K) {
  const r = k => K.hash(x, y, k + 800);
  K.px(g, INK, 2, 6, 12, 9); K.px(g, INK, 4, 4, 8, 2);
  K.px(g, LAUB[0], 3, 7, 10, 7); K.px(g, LAUB[0], 5, 5, 6, 2);
  for (let k = 0; k < 9; k++) K.px(g, LAUB[1 + (k % 2)], 3 + Math.floor(r(k) * 9), 6 + Math.floor(r(k + 9) * 7), 2, 1);
}
// Laub auf dem Boden (über den fertigen Boden gestreut)
function laub(g, x, y, K, n = 3) {
  const r = k => K.hash(x, y, k + 840);
  for (let k = 0; k < n; k++) if (r(k) < 0.5) K.px(g, LAUB[k % 3], Math.floor(r(k + 5) * 14), Math.floor(r(k + 10) * 14), 2, 1);
}
// Hof: graue Platten mit Fugen und Laub
function platten(g, t, st, x, y, K) {
  if (!imHof(st, x, y)) return false;
  K.px(g, '#9a968a', 0, 0, 16, 16);
  K.px(g, '#7f7b70', 0, 0, 16, 1); K.px(g, '#7f7b70', 0, 8, 16, 1); K.px(g, '#7f7b70', (y % 2) * 4, 0, 1, 8); K.px(g, '#7f7b70', 8 + (y % 2) * 4, 8, 1, 8);
  if (K.hash(x, y, 860) < 0.2) K.px(g, '#8a867a', 4, 3, 5, 2);
  laub(g, x, y, K);
  return true;
}
// T im Haus: Schrank mit zwei Türen; im Hof: Buchsbaumhecke
function schrank(g, t, st, x, y, K) {
  if (imHof(st, x, y)) {
    const r = k => K.hash(x, y, k + 880);
    K.px(g, INK, 0, 1, 16, 15); K.px(g, '#2f5a36', 1, 2, 14, 13);
    for (let k = 0; k < 7; k++) K.px(g, r(k) < 0.5 ? '#24492c' : '#467a50', 1 + Math.floor(r(k + 7) * 12), 2 + Math.floor(r(k + 14) * 11), 3, 2);
    for (let k = 0; k < 2; k++) K.px(g, LAUB[k], 2 + Math.floor(r(k + 30) * 11), 3 + Math.floor(r(k + 33) * 9), 2, 1);
    return true;
  }
  K.px(g, INK, 1, 0, 14, 16); K.px(g, '#7d5530', 2, 1, 12, 14); K.px(g, '#a97a48', 2, 1, 12, 2);
  K.px(g, INK, 8, 3, 1, 12); K.px(g, '#5a3a24', 3, 4, 4, 10); K.px(g, '#5a3a24', 10, 4, 4, 10);
  K.px(g, '#F2C94C', 6, 8, 1, 2); K.px(g, '#F2C94C', 10, 8, 1, 2);
  return true;
}
// ~ im Hof: Gartenstuhl mit Laub; im Haus malt das Thema seine Möbel
function gartenstuhl(g, t, st, x, y, K) {
  if (!imHof(st, x, y)) return false;
  platten(g, t, st, x, y, K);
  K.px(g, INK, 3, 3, 10, 11); K.px(g, '#f1ece0', 4, 4, 8, 4); K.px(g, '#cfc8b6', 4, 8, 8, 3);
  K.px(g, INK, 4, 11, 2, 4); K.px(g, INK, 10, 11, 2, 4); K.px(g, LAUB[1], 6, 8, 2, 1);
  return true;
}
// T im Hexenhaus: Kürbislaterne auf dem Boden; im Hof bleibt die Hecke
function kuerbisDeko(g, t, st, x, y, K) {
  if (imHof(st, x, y)) return schrank(g, t, st, x, y, K);
  kuerbis(g, K);
  return true;
}

// Hildegards Haus ohne Weihnachten: Dielen und Teppich, Tapete, Möbel. Der Hof ist gepflastert (layout.outdoor).
const HAUS = { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', cone: '#F4E8C8', coneK: 1.5, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530',
  w1: '#5a3a24', w2: '#d9c9a0', w3: '#6b4a2a', wl: '#efe2bd', wf: '#b9a070', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428',
  r1: '#8a2f2a', r2: '#c9a24a', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' };
// Worringen im Herbst: Kopfsteinpflaster (die Schneereste der Kachelart sind über die Farben n1/n2 Herbstlaub), Backsteinhäuser (edge: innere #-Blöcke sind Häuser, der Kartenrand eine Hecke), Bäume mit Herbstlaub
const WORRINGEN = { bg: '#1c1a14', floor: 'cobble', wall: 'brick', cover: 'crate', edge: true, cone: '#F4E8C8', coneK: 1.7, f1: '#8b8478', f2: '#7d766a', fd: '#5d574d',
  n1: '#E0A52B', n2: '#c8702a', n3: '#8a3f1e', w1: '#9a4a34', w2: '#d9c9a0', w3: '#6b2f20', wl: '#efe2bd', wf: '#b9a070', v1: '#c8702a', v2: '#E0A52B', v3: '#8a3f1e',
  d1: '#9a7a50', d2: '#5e4428', k1: '#8b8478', k2: '#7d766a', k3: '#5d574d', t1: '#c8902f', t2: '#a8641f', t3: '#6b3a14', ta: '#B03B2B', tr: '#5a3a1e',
  h1: '#3f6a30', h2: '#2f5526', h3: '#1d3d1a', hl: '#6a8a3a' };

export const THEMEN = {
  'm10-haus': { ...HAUS, paint: { floor: platten, deco: schrank, cover: gartenstuhl } },
  // Halloween bei Hildegard: dunklere Tapete in Lila, orange Teppiche, Kürbislaternen statt Schränken
  'm10-hexenhaus': { ...HAUS, bg: '#150f1c', w1: '#3a2848', w2: '#cdb9d6', w3: '#4a335c', wl: '#e6d8ee', wf: '#8a6aa0', r1: '#c8702a', r2: '#3a2848', cone: '#E07B1F',
    paint: { floor: platten, deco: kuerbisDeko, cover: gartenstuhl } },
  'm10-worringen': { ...WORRINGEN, paint: { cover: laubhaufen } },
  // Halloween-Abend in Worringen: dunkleres Pflaster, an jeder Ecke Kürbisse statt Laubhaufen
  'm10-spuk': { ...WORRINGEN, bg: '#120e1a', f1: '#6a6470', f2: '#5e5864', fd: '#443f4c', w1: '#6b3a4a', w3: '#4a2433', cone: '#E07B1F',
    paint: { cover(g, t, st, x, y, K) { kuerbis(g, K, K.hash(x, y, 900) < 0.5 ? '#F2C94C' : '#A24FE0'); } } },
  // Rütherschanze bei Nacht: Wiese, Holzhütte, Laternen (lamp), Stehtische; im Dunkeln (dark) bleiben die Laternen hell
  'm10-schanze': { bg: '#0d1410', floor: 'grass', wall: 'wood', cover: 'stehtisch', edge: true, lamp: true, cone: '#E07B1F', coneK: 1.8, f1: '#3f6a34', f2: '#386030', fd: '#284a24', fl: '#E07B1F',
    w1: '#5e4a2a', w2: '#8a5d36', w3: '#3a2c18', wl: '#7d6640', wf: '#5a3a1e', v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8a6a44', d2: '#5a4128',
    k1: '#6a6a58', k2: '#5c5c4c', k3: '#44443a', h1: '#2f5a26', h2: '#24491f', h3: '#163316', hl: '#467a30' },
};
// Kulissen fürs Ergebnis (art/jahr/m10-uptober/a/kulissen.py)
export const KULISSEN = {
  'm10-haus': 'art/jahr/m10-uptober/a/bg-haus.png', 'm10-hexenhaus': 'art/jahr/m10-uptober/a/bg-hexenhaus.png',
  'm10-worringen': 'art/jahr/m10-uptober/a/bg-worringen.png', 'm10-spuk': 'art/jahr/m10-uptober/a/bg-spuk.png', 'm10-schanze': 'art/jahr/m10-uptober/a/bg-schanze.png',
};
