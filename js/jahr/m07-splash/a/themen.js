// Hagener Summer Splash: Schauplätze. Vier Sommer-Themen aus einer Palette, dazu eigene Kachelmaler (paint), weil die vorhandenen
// Böden Schneereste tragen. Die Karten benutzen die Bodenzeichen der Engine als Beläge:
//   .  Grundbelag des Themas (base)     ,  Rasen     :  Gehwegplatten     _  Asphalt     +  Sand/Kies
//   =  Belag „deck“ des Themas: die blaue Plane der Rutsche (plane) oder die Bohlen eines Stegs (holz)
// Objekte, Plattform, Ziel und Türen bekommen den Belag der Nachbarkachel. Bäume und Hecken (T) malt das Thema wie sonst (auf Rasen),
// Wände als Häuser mit Dach, der Kartenrand als Hecke (edge), Wasser wie an der Mosel.
const INK = '#163a2c', GOLD = '#F2C94C';
const BELAG = new Set(',:=_+.');
const zeichen = (st, x, y) => (x < 0 || y < 0 || x >= st.w || y >= st.h ? '#' : st.tiles[y * st.w + x]);
// Belag einer Kachel: ihr eigenes Zeichen, sonst das der ersten Nachbarkachel mit Belag
function belag(st, x, y) {
  const c = zeichen(st, x, y);
  if (BELAG.has(c)) return c;
  for (const [dx, dy] of [[0, 1], [0, -1], [-1, 0], [1, 0]]) { const n = zeichen(st, x + dx, y + dy); if (BELAG.has(n) && n !== '=') return n; }
  return '.';
}

const MALER = {
  asphalt(g, t, x, y, K) {
    K.px(g, '#565b63', 0, 0, 16, 16);
    for (let k = 0; k < 9; k++) K.px(g, K.hash(x, y, k) < 0.5 ? '#60656d' : '#484d55', Math.floor(K.hash(x, y, k + 9) * 16), Math.floor(K.hash(x, y, k + 18) * 16));
    if (K.hash(x, y, 30) < 0.08) { K.px(g, '#484d55', 4, 6, 7, 1); K.px(g, '#484d55', 8, 7, 4, 1); }   // Flickstelle
  },
  platten(g, t, x, y, K) {
    K.px(g, '#b9b4a6', 0, 0, 16, 16);
    K.px(g, '#c6c1b3', 1, 1, 7, 7); K.px(g, '#c6c1b3', 9, 9, 6, 6);
    K.px(g, '#9a9588', 0, 0, 16, 1); K.px(g, '#9a9588', 0, 8, 16, 1); K.px(g, '#9a9588', 0, 0, 1, 16); K.px(g, '#9a9588', 8, 0, 1, 16);
    if (K.hash(x, y, 3) < 0.15) K.px(g, '#6aa845', 7, 7, 2, 2);   // Löwenzahn in der Fuge
  },
  pflaster(g, t, x, y, K) {
    K.px(g, '#8d8676', 0, 0, 16, 16);
    for (let r = 0; r < 4; r++) for (let c = -1; c < 4; c++) {
      const ox = c * 4 + (r % 2) * 2, x0 = Math.max(0, ox), w = Math.min(3, 16 - x0, ox + 3);
      if (w > 0) K.px(g, K.hash(x * 4 + c, y * 4 + r, 5) < 0.5 ? '#b5ad9a' : '#a69e8b', x0, r * 4, w, 3);
    }
  },
  rasen(g, t, x, y, K) {
    K.px(g, (x + y) % 2 ? '#7fb552' : '#78ad4c', 0, 0, 16, 16);
    for (let k = 0; k < 5; k++) K.px(g, K.hash(x, y, k) < 0.5 ? '#8fc462' : '#5f9a3c', Math.floor(K.hash(x, y, k + 5) * 15), Math.floor(K.hash(x, y, k + 10) * 14), 1, 2);
    if (K.hash(x, y, 20) < 0.12) { const fx = 3 + Math.floor(K.hash(x, y, 21) * 9), fy = 3 + Math.floor(K.hash(x, y, 22) * 9); K.px(g, '#ffffff', fx, fy, 2, 2); K.px(g, GOLD, fx, fy + 1); } // Gänseblümchen
  },
  sand(g, t, x, y, K) {
    K.px(g, '#e2cf98', 0, 0, 16, 16);
    for (let k = 0; k < 7; k++) K.px(g, K.hash(x, y, k) < 0.5 ? '#cdb87e' : '#efe0b0', Math.floor(K.hash(x, y, k + 7) * 15), Math.floor(K.hash(x, y, k + 14) * 15), 2, 1);
  },
  // Die Plane der Rutsche: blau, nass, mit gelbem Saum und Ösen an jeder offenen Kante
  plane(g, t, x, y, K, st) {
    const P = (dx, dy) => zeichen(st, x + dx, y + dy) === '=';
    K.px(g, (y % 2) ? '#2f8fd6' : '#2a86cb', 0, 0, 16, 16);
    for (let k = 0; k < 3; k++) { const wx = Math.floor(K.hash(x, y, k) * 11), wy = 1 + Math.floor(K.hash(x, y, k + 3) * 13); K.px(g, '#7cc4f2', wx, wy, 4, 1); K.px(g, '#1f6fae', wx + 1, wy + 1, 4, 1); }
    if (K.hash(x, y, 9) < 0.25) K.px(g, '#d9f1ff', 3 + Math.floor(K.hash(x, y, 10) * 9), 3 + Math.floor(K.hash(x, y, 11) * 9), 2, 1); // Glitzern
    if (!P(-1, 0)) { K.px(g, GOLD, 0, 0, 2, 16); K.px(g, INK, 0, 7, 2, 2); }
    if (!P(1, 0)) { K.px(g, GOLD, 14, 0, 2, 16); K.px(g, INK, 14, 7, 2, 2); }
    if (!P(0, -1)) K.px(g, GOLD, 0, 0, 16, 2);
    if (!P(0, 1)) K.px(g, GOLD, 0, 14, 16, 2);
  },
  // Steg: Bohlen quer zur Laufrichtung, dunkle Fugen
  holz(g, t, x, y, K, st) {
    const quer = zeichen(st, x - 1, y) === '=' || zeichen(st, x + 1, y) === '=';
    K.px(g, '#7d5530', 0, 0, 16, 16);
    for (let k = 0; k < 4; k++) { if (quer) K.px(g, '#b08250', k * 4, 0, 3, 16); else K.px(g, '#b08250', 0, k * 4, 16, 3); }
    for (let k = 0; k < 4; k++) { if (quer) { K.px(g, '#7d5530', k * 4 + 1, 2); K.px(g, '#7d5530', k * 4 + 1, 13); } else { K.px(g, '#7d5530', 2, k * 4 + 1); K.px(g, '#7d5530', 13, k * 4 + 1); } }
  },
};
const ART = { ',': 'rasen', ':': 'platten', _: 'asphalt', '+': 'sand' };
// Wasser unter Objekten, die im See liegen (Boote, Bojen, Algen): gleiche Farben und Wellen wie die Wasserkacheln des Themas
function wasser(g, t, x, y, K) {
  K.px(g, t.q2, 0, 0, 16, 16);
  for (let k = 0; k < 3; k++) { const wx = Math.floor(K.hash(x, y, k) * 12), wy = 2 + Math.floor(K.hash(x, y, k + 3) * 12); K.px(g, t.q3, wx, wy, 3, 1); K.px(g, t.q1, wx + 1, wy + 1, 3, 1); }
}
function grund(g, t, st, x, y, K) {
  if (!BELAG.has(zeichen(st, x, y)) && [[0, 1], [0, -1], [-1, 0], [1, 0]].filter(([dx, dy]) => zeichen(st, x + dx, y + dy) === 'W').length >= 2) return wasser(g, t, x, y, K);
  const c = belag(st, x, y);
  MALER[c === '=' ? t.deck : c === '.' ? t.base : ART[c]](g, t, x, y, K, st);
}
// Zielbereich: goldener Strichrand wie im Grundspiel, über dem eigenen Belag
function zielrand(g, st, x, y, K) {
  const Z = (dx, dy) => zeichen(st, x + dx, y + dy) === 'Z';
  g.fillStyle = 'rgba(242,201,76,.26)'; g.fillRect(0, 0, 16 * K.P, 16 * K.P);
  for (let k = 0; k < 16; k += 4) {
    if (!Z(0, -1)) { K.px(g, INK, k, 0, 3, 2); K.px(g, GOLD, k, 0, 2, 1); }
    if (!Z(0, 1)) { K.px(g, INK, k + 1, 14, 3, 2); K.px(g, GOLD, k + 2, 15, 2, 1); }
    if (!Z(-1, 0)) { K.px(g, INK, 0, k, 2, 3); K.px(g, GOLD, 0, k, 1, 2); }
    if (!Z(1, 0)) { K.px(g, INK, 14, k + 1, 2, 3); K.px(g, GOLD, 15, k + 2, 1, 2); }
  }
}
function boden(g, t, st, x, y, K) {
  grund(g, t, st, x, y, K);
  if (zeichen(st, x, y) === 'Z') zielrand(g, st, x, y, K);
  return true;
}

// Deckung: zwei ~ nebeneinander = ein parkendes Auto (ohne Schnee), einzeln je nach Thema Mülltonne, Marktschirm, Strandmuschel oder Bierkästen
const AUTOS = ['#B03B2B', '#2F6B4F', '#3F8EF5', '#E0A52B', '#d9d4c8', '#6b3a7a'];
function auto(g, st, x, y, K) {
  let run = 0; while (zeichen(st, x - run - 1, y) === '~') run++;
  const rechts = run % 2 === 1, c = AUTOS[Math.floor(K.hash(x - (rechts ? 1 : 0), y, 540) * AUTOS.length)];
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(2 * K.P, 13 * K.P, 14 * K.P, 2 * K.P);
  K.px(g, INK, rechts ? 0 : 1, 3, 15, 11); K.px(g, c, rechts ? 0 : 2, 4, 14, 9);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect((rechts ? 0 : 2) * K.P, 4 * K.P, 14 * K.P, 2 * K.P);
  if (rechts) { K.px(g, INK, 0, 5, 6, 7); K.px(g, '#9fd0ea', 0, 6, 5, 5); K.px(g, '#E0634C', 13, 5, 1, 2); K.px(g, '#E0634C', 13, 10, 1, 2); K.px(g, INK, 8, 2, 4, 2); K.px(g, INK, 8, 13, 4, 2); }
  else { K.px(g, INK, 10, 5, 6, 7); K.px(g, '#9fd0ea', 11, 6, 5, 5); K.px(g, GOLD, 2, 5, 1, 2); K.px(g, GOLD, 2, 10, 1, 2); K.px(g, INK, 4, 2, 4, 2); K.px(g, INK, 4, 13, 4, 2); }
}
const EINZEL = {
  tonne(g, x, y, K) {   // Mülltonne, jede dritte gelb
    const c = K.hash(x, y, 60) < 0.34 ? '#E0A52B' : K.hash(x, y, 60) < 0.67 ? '#3d6a8a' : '#4a4f57';
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(4 * K.P, 13 * K.P, 9 * K.P, 2 * K.P);
    K.px(g, INK, 3, 3, 10, 11); K.px(g, c, 4, 5, 8, 8); K.px(g, INK, 3, 2, 10, 3); K.px(g, c, 4, 3, 8, 1);
    g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(5 * K.P, 6 * K.P, 2 * K.P, 6 * K.P);
    K.px(g, INK, 4, 14, 2, 1); K.px(g, INK, 10, 14, 2, 1);
  },
  schirm(g, x, y, K) {   // Marktstand unter gestreiftem Schirm
    const c = K.hash(x, y, 61) < 0.5 ? '#B03B2B' : '#3F8EF5';
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(1 * K.P, 13 * K.P, 14 * K.P, 2 * K.P);
    K.px(g, INK, 7, 6, 2, 8); K.px(g, INK, 2, 10, 12, 4); K.px(g, '#b08250', 3, 11, 10, 2);
    K.px(g, INK, 0, 1, 16, 6); for (let k = 0; k < 4; k++) K.px(g, k % 2 ? '#f4e8c8' : c, 1 + k * 4 - (k ? 1 : 0), 2, k ? 4 : 3, 4);
    K.px(g, GOLD, 4, 10, 2, 1); K.px(g, '#B03B2B', 9, 10, 2, 1);
  },
  muschel(g, x, y, K) {   // Handtuch mit Sonnenschirm am Ufer
    const c = K.hash(x, y, 62) < 0.5 ? '#E0634C' : '#3FC1B0';
    K.px(g, INK, 1, 8, 14, 7); K.px(g, '#f4e8c8', 2, 9, 12, 5); for (let k = 0; k < 3; k++) K.px(g, c, 3 + k * 4, 9, 2, 5);
    K.px(g, INK, 8, 2, 1, 8); K.px(g, INK, 3, 0, 11, 4); K.px(g, c, 4, 1, 9, 2); K.px(g, '#ffffff', 6, 1, 2, 1);
  },
  kasten(g, x, y, K) {   // zwei Bierkästen übereinander
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(2 * K.P, 13 * K.P, 12 * K.P, 2 * K.P);
    K.px(g, INK, 2, 2, 12, 12); K.px(g, '#B03B2B', 3, 3, 10, 5); K.px(g, '#8a2f2a', 3, 9, 10, 4); K.px(g, INK, 2, 8, 12, 1);
    for (let k = 0; k < 3; k++) { K.px(g, '#7d5530', 4 + k * 3, 2, 2, 2); K.px(g, GOLD, 4 + k * 3, 4, 2, 1); K.px(g, GOLD, 4 + k * 3, 10, 2, 1); }
  },
};
function deckung(g, t, st, x, y, K) {
  grund(g, t, st, x, y, K);
  if (t.autos) {   // waagrechte Reihe von links in Paaren: ungerade Reihen lassen das letzte ~ allein stehen
    let run = 0, len = 1; while (zeichen(st, x - run - 1, y) === '~') run++;
    while (zeichen(st, x - run + len, y) === '~') len++;
    if (run % 2 === 1 || run + 1 < len) { auto(g, st, x, y, K); return true; }
  }
  EINZEL[t.einzel](g, x, y, K);
  return true;
}

// Gemeinsame Palette (Häuser, Hecken, Bäume, Wasser wie an der Mosel, ohne Winter)
const SOMMER = { floor: 'grass', wall: 'brick', edge: true, cone: '#F4E8C8', coneK: 1.6,
  f1: '#7fb552', f2: '#78ad4c', fd: '#5f8f3a', fl: '#F4E8C8', w1: '#a4513a', w2: '#e8dcc0', w3: '#7e3426', wl: '#d98366', wf: '#bfae8c',
  v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9a8a70', d2: '#5e5240', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5',
  k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423',
  h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8',
  paint: { floor: boden, cover: deckung } };

export const THEMEN = {
  // Hüttenbergstraße: Asphalt, Gehwege, Vorgärten, parkende Autos; = ist die Plane
  'm07-strasse': { ...SOMMER, bg: '#1b2e1c', base: 'asphalt', deck: 'plane', autos: true, einzel: 'tonne' },
  // Hagener Innenstadt: Pflaster in der Fußgängerzone, Asphalt (_) auf den Fahrbahnen, Marktschirme
  'm07-stadt': { ...SOMMER, bg: '#22262b', base: 'pflaster', deck: 'plane', autos: true, einzel: 'schirm', w1: '#5d6676', w3: '#434b58', wl: '#8a94a6' },   // Schieferdächer
  // Hildegards Hof und Garten: Rasen, Plattenwege, Bierkästen als Deckung
  'm07-garten': { ...SOMMER, bg: '#1b2e1c', base: 'rasen', deck: 'holz', autos: false, einzel: 'kasten' },
  // Hengsteysee: Liegewiese, Sand am Ufer, Stege (=), Handtücher mit Sonnenschirm
  'm07-see': { ...SOMMER, bg: '#143a56', base: 'rasen', deck: 'holz', autos: false, einzel: 'muschel', q1: '#1f6fa8', q2: '#2a86c4', q3: '#5fb2e0', ql: '#d2f0ff' },
};
export const KULISSEN = {
  'm07-strasse': 'art/jahr/m07-splash/a/bg-rutsche.png', 'm07-stadt': 'art/jahr/m07-splash/a/bg-stadt.png',
  'm07-garten': 'art/jahr/m07-splash/a/bg-garten.png', 'm07-see': 'art/jahr/m07-splash/a/bg-see.png',
};
