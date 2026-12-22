// Rabino Expo, Agent A: die Schauplätze der Missionen. Farbpaletten aus vorhandenen Kachelarten (js/quest/draw.js THEMES),
// dazu eigene Kachelmaler: paint.<art>(g, t, st, x, y, K) malt 16×16 Kunst-Pixel über K.px(g, farbe, x, y, w, h); K.hash(x, y, k) = fester Zufall.
const INK = '#1E2A22', GOLD = '#F2C94C', BRICK = '#B03B2B', TEAL = '#3FC1B0', PAPER = '#F4E8C8';
const at = (st, x, y) => (x < 0 || y < 0 || x >= st.w || y >= st.h ? '#' : st.tiles[y * st.w + x]);
const pick = (K, x, y, k, list) => list[Math.floor(K.hash(x, y, k) * list.length) % list.length];

// ----- Messe: Standwand mit farbiger Blende und Plakat, Roll-up-Banner, Stuhlreihe -----
function standwand(g, t, st, x, y, K) {
  const front = at(st, x, y + 1) !== '#', c = pick(K, x >> 2, y >> 2, 11, [BRICK, TEAL, GOLD, '#3F8EF5']);
  K.px(g, INK, 0, 0, 16, 16); K.px(g, '#f4f2ec', 1, 1, 14, 14); K.px(g, c, 1, 1, 14, 3);
  if (!front) return;
  K.px(g, '#d9d4c6', 1, 12, 14, 3);
  if (K.hash(x, y, 12) < 0.45) { K.px(g, INK, 4, 5, 8, 7); K.px(g, c, 5, 6, 6, 5); K.px(g, PAPER, 6, 7, 4, 1); K.px(g, PAPER, 6, 9, 3, 1); }
}
// Roll-up: „In 4 Wochen zum Millionär“ als Balken und Pfeil nach oben, ohne Schrift
function rollup(g, t, st, x, y, K) {
  const c = pick(K, x, y, 13, [BRICK, '#2F6B4F', '#3F8EF5']);
  g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(4, 27, 24, 4);
  K.px(g, INK, 3, 0, 10, 14); K.px(g, PAPER, 4, 1, 8, 12); K.px(g, c, 4, 1, 8, 3);
  K.px(g, c, 5, 10, 1, 2); K.px(g, c, 7, 8, 1, 4); K.px(g, c, 9, 6, 1, 6); K.px(g, GOLD, 10, 5, 1, 1);
  K.px(g, INK, 2, 14, 12, 2); K.px(g, '#8b939c', 3, 14, 10, 1);
}
function stuhlreihe(g, t, st, x, y, K) {
  g.fillStyle = 'rgba(30,42,34,.22)'; g.fillRect(2, 26, 28, 4);
  for (const ox of [1, 9]) { K.px(g, INK, ox, 3, 6, 11); K.px(g, '#3d4856', ox + 1, 4, 4, 5); K.px(g, K.hash(x + ox, y, 14) < 0.2 ? GOLD : '#5f6f86', ox + 1, 9, 4, 3); K.px(g, INK, ox, 14, 1, 2); K.px(g, INK, ox + 5, 14, 1, 2); }
}
const MESSE = { bg: '#10161f', floor: 'carpet', wall: 'glass', cover: 'stehtisch', cone: '#F2C94C', coneK: 1.4, f1: '#5f7186', f2: '#586a7e', fd: '#48586a', w1: '#3d4856', w2: '#7fa3bd', w3: '#262f3a', wl: '#cfe6f3', wf: '#a9cfe6',
  v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f', r1: '#8a2f2a', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530' };

// ----- Serverraum: Schrankwand mit Lämpchen, Lamellenvorhang am Kaltgang (begehbar, blickdicht), Klimagerät -----
function schrank(g, t, st, x, y, K) {
  K.px(g, INK, 0, 0, 16, 16); K.px(g, '#1d2430', 1, 1, 14, 14);
  if (at(st, x, y + 1) === '#') { K.px(g, '#2a3442', 2, 2, 12, 12); return; }
  for (let k = 0; k < 4; k++) {
    K.px(g, '#34404f', 2, 2 + k * 3, 12, 2);
    K.px(g, K.hash(x, y, 20 + k) < 0.85 ? '#5BB55A' : BRICK, 3, 2 + k * 3, 1, 1); K.px(g, K.hash(x, y, 30 + k) < 0.5 ? TEAL : '#34404f', 5, 2 + k * 3, 1, 1); K.px(g, '#566274', 9, 3 + k * 3, 4, 1);
  }
}
function lamellen(g, t, st, x, y, K) {
  K.px(g, INK, 0, 0, 16, 2); K.px(g, '#8b939c', 0, 0, 16, 1);
  for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? 'rgba(170,220,235,.62)' : 'rgba(120,190,215,.62)'; g.fillRect(k * 6 + 1, 4, 5, 26); g.fillStyle = 'rgba(240,250,255,.7)'; g.fillRect(k * 6 + 1, 4, 1, 26); }
}
function klima(g, t, st, x, y, K) {
  g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(4, 27, 24, 4);
  K.px(g, INK, 2, 1, 12, 14); K.px(g, '#cfd6dc', 3, 2, 10, 12); K.px(g, '#8b939c', 3, 2, 10, 2);
  for (let k = 0; k < 4; k++) K.px(g, '#5f676f', 4, 5 + k * 2, 8, 1);
  K.px(g, K.hash(x, y, 40) < 0.5 ? '#5BB55A' : TEAL, 11, 3, 1, 1);
}

// ----- VIP-Lounge: goldener Pfosten mit roter Kordel (einzeln: Sektkühler auf Säule) -----
function kordel(g, t, st, x, y, K) {
  g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(8, 27, 16, 4);
  const l = at(st, x - 1, y) === 'T', r = at(st, x + 1, y) === 'T';
  if (!l && !r && at(st, x, y - 1) !== 'T' && at(st, x, y + 1) !== 'T') { // Sektkühler
    K.px(g, INK, 4, 6, 8, 9); K.px(g, '#cfd6dc', 5, 7, 6, 7); K.px(g, '#8b939c', 5, 12, 6, 2); K.px(g, INK, 6, 1, 3, 6); K.px(g, '#2F6B4F', 7, 2, 1, 5); K.px(g, GOLD, 7, 1, 1, 1); K.px(g, '#dff1fb', 9, 8, 1, 2);
    return;
  }
  if (l) K.px(g, BRICK, 0, 6, 7, 1); if (r) K.px(g, BRICK, 9, 6, 7, 1);
  if (l) K.px(g, '#7e2a20', 0, 7, 6, 1); if (r) K.px(g, '#7e2a20', 10, 7, 6, 1);
  K.px(g, INK, 6, 2, 4, 13); K.px(g, GOLD, 7, 3, 2, 11); K.px(g, '#fff0a8', 7, 3, 1, 4); K.px(g, INK, 5, 14, 6, 2); K.px(g, '#c9a24a', 6, 14, 4, 1);
}

// ----- Moshes Studio: die Dubai-Kulisse (Himmel, weiße Villa, Palme), von hinten nur Latten -----
function kulisse(g, t, st, x, y, K) {
  const row = at(st, x - 1, y) === 'T' || at(st, x + 1, y) === 'T';
  if (!row) { // einzeln: Scheinwerfer auf Stativ
    g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(8, 27, 16, 4);
    K.px(g, INK, 4, 1, 8, 6); K.px(g, '#22262b', 5, 2, 6, 4); K.px(g, '#fff0a8', 6, 3, 4, 2); K.px(g, INK, 7, 7, 2, 7); K.px(g, INK, 4, 14, 8, 1);
    return;
  }
  K.px(g, INK, 0, 0, 16, 16); K.px(g, '#7cc4ea', 1, 1, 14, 8); K.px(g, '#e9d9a6', 1, 9, 14, 6);
  const k = (x * 7 + y) % 3;
  if (k === 0) { K.px(g, '#f7f5ef', 3, 4, 10, 8); K.px(g, '#d8d2c4', 3, 11, 10, 1); K.px(g, '#3F8EF5', 5, 6, 2, 3); K.px(g, '#3F8EF5', 9, 6, 2, 3); K.px(g, '#c9a24a', 7, 9, 2, 3); }
  else if (k === 1) { K.px(g, '#7d5530', 7, 5, 2, 9); K.px(g, '#2f8a3f', 3, 2, 10, 2); K.px(g, '#2f8a3f', 5, 4, 6, 1); K.px(g, '#5cc06a', 4, 1, 3, 1); K.px(g, '#5cc06a', 9, 1, 3, 1); }
  else { K.px(g, '#f7f5ef', 2, 6, 12, 6); K.px(g, '#3FC1B0', 3, 12, 10, 2); K.px(g, '#dff1fb', 4, 12, 3, 1); K.px(g, GOLD, 11, 2, 3, 3); }
  K.px(g, '#b08250', 0, 15, 16, 1);
}

const LAGER = { bg: '#14171c', floor: 'concrete', wall: 'shelf', cover: 'box', belt: true, cone: '#3F8EF5', coneK: 1.3, f1: '#b7b0a2', f2: '#aca596', fd: '#8d8778', w1: '#4a6076', w2: '#2f4052', w3: '#1d2a38', wl: '#7f9ab4',
  v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#8b939c', d2: '#565e67' };

export const THEMEN = {
  // Messehalle der Rabino Expo: Teppich, Standwände, Stehtische, Roll-ups (T)
  'm03-messe': { ...MESSE, paint: { wall: standwand, deco: rollup } },
  // Seminarsaal des Finales: wie die Messe, Deckung = Stuhlreihen
  'm03-finale': { ...MESSE, bg: '#0d1118', paint: { wall: standwand, deco: rollup, cover: stuhlreihe } },
  // Lagerhalle in Zypern: sonniger Beton, Regale mit Kartons, Kartonstapel, Förderband (T)
  'm03-lager': { ...LAGER },
  // Serverraum des Trading-Bots: dunkler Boden, Schrankwände, Lamellenvorhang (~), Klimagerät (T)
  'm03-server': { bg: '#080c12', floor: 'lino', wall: 'steel', cover: 'crate', cone: '#3FC1B0', coneK: 1.5, f1: '#3a4452', f2: '#343e4b', fd: '#28313c', w1: '#6a7380', w2: '#3d4550', w3: '#262c34', wl: '#8e98a5',
    v1: '#b07a3e', v2: '#8a5a2b', v3: '#4e3218', d1: '#8b939c', d2: '#565e67', paint: { wall: schrank, cover: lamellen, deco: klima } },
  // VIP-Lounge: lila Teppich, Glaswände, Sofas, Kordeln und Sektkühler (T)
  'm03-lounge': { bg: '#140e1c', floor: 'carpet', wall: 'glass', cover: 'moebel', cone: '#F2C94C', coneK: 1.4, f1: '#5a4672', f2: '#524068', fd: '#403254', w1: '#3d3550', w2: '#8f7fb0', w3: '#262034', wl: '#e2d6f3', wf: '#c0a9e6',
    v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428', r1: '#7a2f5a', r2: '#c9a24a', paint: { deco: kordel } },
  // Moshes Studio: steht mitten in der Lagerhalle. T-Reihe = Dubai-Kulisse, T einzeln = Scheinwerfer
  'm03-studio': { ...LAGER, belt: false, f1: '#8f949a', f2: '#868b91', fd: '#6c7177', paint: { deco: kulisse } },
};
// Kulissen fürs Ergebnis. Das Finale zeigt bei Erfolg den Flughafen (css/jahr/m03-expo-a.css tauscht das Bild)
const B = 'art/jahr/m03-expo/a/';
export const KULISSEN = {
  'm03-messe': `${B}bg-expo.png`, 'm03-finale': `${B}bg-finale.png`, 'm03-lager': 'art/bg-lager.png', 'm03-server': 'art/bg-keller.png',
  'm03-lounge': 'art/bg-bank.png', 'm03-studio': 'art/bg-video.png',
};
