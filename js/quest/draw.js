// Haunebu-Quests: Zeichen-Bausteine für view.js. Kacheln prozedural im Pixel-Stil (16×16-Raster je 32-px-Kachel),
// einmal pro Start in ein Offscreen-Canvas gemalt; Türen, Objekte, Figuren und Effekte zeichnet view.js pro Bild darüber.
// Bilder: Cache mit Promise, Tönungen/Graustufen einmal pro Bild vorberechnet. Keine Symbole, nur Eis, Beton, Regale, Ziegel.
import { tileAt } from './engine.js';

export const TILE = 32;
const P = 2; // ein Kunst-Pixel = 2 px
export const INK = '#1E2A22', PAPER = '#F4E8C8', GOLD = '#F2C94C';
export const RARITY_COLOR = { normal: '#9AA0A6', selten: '#3F8EF5', episch: '#A24FE0', legendaer: '#F2C94C' };

// Paletten je Handlungsort (Spec §5.5): f Boden, w Wand (oben, Front, dunkel, Licht), v Deckung, d Tür
export const THEMES = {
  neuschwabenland: { bg: '#14223a', floor: 'snow', wall: 'ice', cover: 'ice', f1: '#dfe9f1', f2: '#d1dee9', fd: '#adc2d6', w1: '#86afd6', w2: '#4f7aa6', w3: '#2d4b70', wl: '#c3e0f6', v1: '#c4ebf7', v2: '#86cbe4', v3: '#3f86ad', d1: '#7b8794', d2: '#4a545e' },
  hangar: { bg: '#15181d', floor: 'concrete', wall: 'steel', cover: 'crate', f1: '#8f949a', f2: '#868b91', fd: '#6c7177', w1: '#6a7380', w2: '#3d4550', w3: '#262c34', wl: '#8e98a5', v1: '#b07a3e', v2: '#8a5a2b', v3: '#4e3218', d1: '#8b939c', d2: '#565e67' },
  pcsale: { bg: '#2a2218', floor: 'lino', wall: 'shelf', cover: 'box', f1: '#d8c9a3', f2: '#cbb991', fd: '#ad9d77', w1: '#8a5d36', w2: '#5a3a1e', w3: '#3d2612', wl: '#a87a4c', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f' },
  keller: { bg: '#1c1512', floor: 'stone', wall: 'brick', cover: 'crate', f1: '#7a6d60', f2: '#6c6055', fd: '#4f453d', w1: '#5e3a2c', w2: '#8a4832', w3: '#4a2418', wl: '#b0664a', v1: '#8d6a44', v2: '#6b4e30', v3: '#3a2817', d1: '#7d7468', d2: '#4d463e' },
  // v9 §5: edge = Kartenrand als Hecke/Wald; cone/coneK = Farbe und Stärke ruhiger Kegel (grün auf Gras wäre unsichtbar); fl Blüten/Laub, q Wasser, k Kies, s Ufer, t Baumkrone (ta Herbst), h Hecke, p Holzsteg, c Wohnwagen
  mosel: { bg: '#1b2e1c', floor: 'grass', wall: 'camp', cover: 'tent', edge: true, cone: '#F4E8C8', coneK: 1.8, f1: '#86b552', f2: '#7aa94a', fd: '#5f8f3a', fl: '#F4E8C8', w1: '#b8573d', w2: '#e8dcc0', w3: '#7e3426', wl: '#d98366', wf: '#bfae8c', v1: '#4e8a35', v2: '#b07a20', v3: '#6b3a7a', d1: '#9a8a70', d2: '#5e5240', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5', k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423', h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', c1: '#f1ece0', c2: '#cfc8b6', c3: '#9a9384' },
  // v12 §4: Zypern (Rabino Empire HQ): helle Fliesen (lino-Muster), weiße Bürowände mit Fenstern und Plakaten (office), Schreibtische als Deckung (desk),
  // Palmen (palm) und Meer am Rand; Kegel blau, grün ginge auf den hellen Fliesen unter
  zypern: { bg: '#10304a', floor: 'lino', wall: 'office', cover: 'desk', edge: true, palm: true, cone: '#3F8EF5', coneK: 1.3, f1: '#eef0ea', f2: '#e3e6df', fd: '#c6ccc4', w1: '#f4f2ec', w2: '#e4dfd4', w3: '#b5afa2', wl: '#ffffff', wf: '#6fb6e6', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f', q1: '#1f6fa8', q2: '#2a86c4', q3: '#5fb2e0', ql: '#d2f0ff', k1: '#e8e2d2', k2: '#d6cfbd', k3: '#b8b09e', s1: '#e9dba9', s2: '#d6c590', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#9a7a48', h1: '#3f9a4a', h2: '#2e7a3a', h3: '#1e5a2a', hl: '#7fd28a', p1: '#b08250', p2: '#7d5530' },
  bruch: { bg: '#141f17', floor: 'moss', wall: 'wood', cover: 'reed', edge: true, cone: '#F4E8C8', coneK: 1.8, f1: '#5f8a45', f2: '#567f3f', fd: '#3f6630', fl: '#c8902f', w1: '#5e4a2a', w2: '#8a5d36', w3: '#3a2c18', wl: '#7d6640', wf: '#5a3a1e', v1: '#a8b85a', v2: '#6f8f3a', v3: '#8a7a3a', d1: '#8a6a44', d2: '#5a4128', q1: '#1f4a48', q2: '#2a5c58', q3: '#3d7a70', ql: '#9ccfb8', lily: '#5BB55A', k1: '#8a7a58', k2: '#76684a', k3: '#5a4f38', s1: '#6b5a3a', s2: '#574a30', t1: '#7ab04a', t2: '#467a30', t3: '#264a1c', ta: '#c8902f', tr: '#5a3a1e', h1: '#2f5a26', h2: '#24491f', h3: '#163316', hl: '#467a30', p1: '#9a7046', p2: '#6b4a2a' },
  // v18 §3.4: vier neue Schauplätze. out: 'all' = alles draußen (Schnee fällt überall), 'rects' = draußen sind die Rechtecke layout.outdoor
  // (Garten); lights: Lichterketten an den Wandfronten; n1–n3 Schnee, r1/r2 Dachstreifen bzw. Teppich, g1 Glas
  // Weihnachtsmarkt: Pflaster mit Schnee, Buden mit gestreiften Dächern (stall), Stehtische mit Glühwein (stehtisch), Tannen
  markt: { bg: '#0f1830', floor: 'cobble', wall: 'stall', cover: 'stehtisch', edge: true, fir: true, out: 'all', lights: true, cone: '#F4E8C8', coneK: 1.6, f1: '#7f8894', f2: '#8b94a0', fd: '#5d6570', w1: '#8a5d36', w2: '#6b4526', w3: '#3d2612', wl: '#b0824e', wf: '#F4E8C8', v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8a6a44', d2: '#5a4128', n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8', r1: '#B03B2B', r2: '#2F6B4F', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' },
  // Hildegards Haus: Dielen und Teppich, Tapetenwände, Möbel als Deckung; draußen Garten im Schnee mit Hecken und Schneemännern
  haus: { bg: '#1a1410', floor: 'plank', wall: 'tapete', cover: 'moebel', fir: true, out: 'rects', lights: true, cone: '#F4E8C8', coneK: 1.5, f1: '#b98a56', f2: '#a97a48', fd: '#7d5530', w1: '#5a3a24', w2: '#d9c9a0', w3: '#6b4a2a', wl: '#efe2bd', wf: '#b9a070', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428', n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8', r1: '#8a2f2a', r2: '#c9a24a', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' },
  // v25: Viktors Schule (Tür 20): Linoleum, hell gestrichene Wände, Tische als Deckung, T-Reihen im Flur = Spinde
  schule: { bg: '#1a1410', floor: 'lino', wall: 'tapete', cover: 'desk', locker: true, lights: true, cone: '#F4E8C8', coneK: 1.5, f1: '#cfd6c4', f2: '#c3cbb7', fd: '#9ea791', w1: '#5a3a24', w2: '#d6dfc8', w3: '#6b4a2a', wl: '#eef3e2', wf: '#b9a070', v1: '#8a4a3a', v2: '#6b3528', v3: '#3d1f16', d1: '#9a7a50', d2: '#5e4428', n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8', r1: '#8a2f2a', r2: '#c9a24a', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' },
  // Termin mit Krämers: vier Schauplätze aus vorhandenen Kachelarten, nur neu eingefärbt.
  // Apotheke: helle Fliesen, Regalwände (shelf), Kartons, T-Reihe = Kommissionierautomat (belt)
  apotheke: { bg: '#10201a', floor: 'lino', wall: 'shelf', cover: 'box', belt: true, cone: '#3F8EF5', coneK: 1.3, f1: '#eef2ee', f2: '#e2e8e2', fd: '#c2ccc4', w1: '#f4f4f0', w2: '#cfd8d0', w3: '#8fa096', wl: '#ffffff', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#9aa3ab', d2: '#5f676f' },
  // Praxis: helle Fliesen, weiße Bürowände, Möbel als Deckung, T-Reihe = Spinde, T einzeln = Wasserspender
  praxis: { bg: '#1a1a22', floor: 'lino', wall: 'office', cover: 'moebel', locker: true, cone: '#3F8EF5', coneK: 1.3, f1: '#f3eef0', f2: '#e9e2e6', fd: '#cdc3c9', w1: '#f6f2f4', w2: '#e6dde2', w3: '#b7aab2', wl: '#ffffff', wf: '#e9a6bd', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f' },
  // Resort: Terrakotta-Fliesen, weiße Gebäude, Pool (W), Palmen, Liegen mit Handtuch (liege)
  resort: { bg: '#10304a', floor: 'lino', wall: 'office', cover: 'liege', edge: true, palm: true, cone: '#3F8EF5', coneK: 1.3, f1: '#ecd9b8', f2: '#e2cda8', fd: '#c4ad86', w1: '#f4f2ec', w2: '#e4dfd4', w3: '#b5afa2', wl: '#ffffff', wf: '#6fb6e6', v1: '#f4e8c8', v2: '#3FC1B0', v3: '#B03B2B', d1: '#9aa3ab', d2: '#5f676f', q1: '#1f86b8', q2: '#2f9fd0', q3: '#6fc6ea', ql: '#d9f6ff', k1: '#e8e2d2', k2: '#d6cfbd', k3: '#b8b09e', s1: '#e9dba9', s2: '#d6c590', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#9a7a48', h1: '#3f9a4a', h2: '#2e7a3a', h3: '#1e5a2a', hl: '#7fd28a', p1: '#b08250', p2: '#7d5530' },
  // Krämers Haus: helles Parkett, grau-weiße Wände, Designermöbel
  villa: { bg: '#14161a', floor: 'plank', wall: 'tapete', cover: 'moebel', cone: '#3F8EF5', coneK: 1.3, f1: '#d8c7a8', f2: '#cdbb9a', fd: '#a8966f', w1: '#4a4f57', w2: '#e8e6e0', w3: '#6a6f77', wl: '#f7f5ef', wf: '#b9b3a6', v1: '#6f7783', v2: '#4d545e', v3: '#2c3138', d1: '#9aa3ab', d2: '#5f676f', r1: '#cfc6b4', r2: '#a8966f', t1: '#3f8a4a', t2: '#2a6a3a', t3: '#1b4a2a', tr: '#5a3a1e', h1: '#2f5a36', h2: '#24492c', h3: '#16331f', hl: '#467a50' },
  // Betriebsfeier: Teppichboden, Glaswände, Schreibtische und Buffet als Deckung, Bühne = Zielbereich oder Deko
  bank: { bg: '#10161f', floor: 'carpet', wall: 'glass', cover: 'buero', lights: true, cone: '#F2C94C', coneK: 1.4, f1: '#5f7186', f2: '#586a7e', fd: '#48586a', w1: '#3d4856', w2: '#7fa3bd', w3: '#262f3a', wl: '#cfe6f3', wf: '#a9cfe6', v1: '#dcc8a4', v2: '#ab8d5f', v3: '#5a4630', d1: '#9aa3ab', d2: '#5f676f', r1: '#8a2f2a', r2: '#c9a24a', t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#7d5530' },
  // Rabino-Versandlager: Beton, Regale mit Kartons, Kartonstapel als Deckung, Förderband (T) als Deko
  lager: { bg: '#14171c', floor: 'concrete', wall: 'shelf', cover: 'box', belt: true, cone: '#3F8EF5', coneK: 1.3, f1: '#9a9ea3', f2: '#8f9398', fd: '#74787d', w1: '#4a6076', w2: '#2f4052', w3: '#1d2a38', wl: '#7f9ab4', v1: '#c99f68', v2: '#a47b48', v3: '#5e4426', d1: '#8b939c', d2: '#565e67' },
  // v19: Böllerverkauf bei Nacht. Asphalt mit Parkbuchten und Schneeresten; innere #-Blöcke bis 8 Kacheln = Container, größere = Verkaufszelt,
  // Kartenrand = Bauzaun; ~~ = parkendes Auto, ~ einzeln = Einkaufswagen; T einzeln = Laterne (Lichtkegel in der Ansicht), T-Reihe = Absperrgitter
  parkplatz: { bg: '#0a0d14', floor: 'asphalt', wall: 'park', cover: 'auto', edge: true, lamp: true, out: 'all', cone: '#F4E8C8', coneK: 1.6, f1: '#3d424a', f2: '#454a52', fd: '#2c3037', w1: '#8a5d36', w2: '#6b4526', w3: '#3d2612', wl: '#b0824e', wf: '#F4E8C8', v1: '#b08250', v2: '#8a5d36', v3: '#4e3218', d1: '#8b939c', d2: '#565e67', n1: '#e9eef3', n2: '#c9d3dd', n3: '#9aa8b6', h1: '#5a6068', h2: '#4a5058', h3: '#33383f', hl: '#8b939c' },
  // v19: Kieser-Studio. Heller Hallenboden mit Linien, weiße Wände mit blauem Streifen, Bänke als Deckung, T-Reihe = Spinde, T einzeln = Wasserspender.
  // Geräte und Tresen sind Objekte aus der Legende. Kein Spiegel.
  kieser: { bg: '#141a22', floor: 'halle', wall: 'gym', cover: 'geraet', locker: true, cone: '#3F8EF5', coneK: 1.3, f1: '#e3d3ae', f2: '#d9c79e', fd: '#bca97f', w1: '#f1efe9', w2: '#e4e0d6', w3: '#a9a598', wl: '#ffffff', wf: '#2f6fb5', v1: '#3a3f46', v2: '#8b939c', v3: '#22262b', d1: '#9aa3ab', d2: '#5f676f' },
  // v22: Ibiza-Welt, gebacken (tools/ibiza/export.py): Bildstücke statt gemalter Kacheln, siehe bakedMap. Die Farben gelten nur noch der Übersicht.
  ibiza: { bg: '#176a84', resort: true, baked: true, palm: true, edge: false, cone: '#F4E8C8', coneK: 1.4, f1: '#eadcbf', f2: '#eadcbf', fd: '#c2ae88',
    g1: '#73b24e', g2: '#73b24e', g3: '#5c9a40', y1: '#f2e2b6', y2: '#f2e2b6', y3: '#d1bb88', a1: '#5b6067', a2: '#5b6067',
    o1: '#6fd9ee', o2: '#45c3e2', o3: '#a6ecf6', oc: '#faf7ee', k1: '#c4704a', k2: '#b4633f', d1: '#b0824e', d2: '#8a5d36',
    w1: '#f3efe6', w2: '#ddd7ca', w3: '#b9b2a2', wl: '#ffffff', wf: '#7fb6d8', q1: '#1f869c', q2: '#2fa9b4', q3: '#58cdc6', ql: '#d9f6ee',
    t1: '#57ac47', t2: '#3a8b3c', t3: '#276b32', tr: '#8e6a42', h1: '#3a8b3c', h2: '#276b32', h3: '#184a27', hl: '#57ac47',
    v1: '#f7f5ef', v2: '#d8d2c4', v3: '#5f676f' },
  // Innenräume der Ibiza-Welt (ebenfalls gebacken, 1 Feld = 1,25 m)
  ibizain: { bg: '#2a241e', resort: true, baked: true, indoor: true, cone: '#3F8EF5', coneK: 1.3, f1: '#eee5d0', f2: '#eee5d0', fd: '#c7bea9',
    g1: '#8a3f3a', g2: '#7f3935', g3: '#6b2e2b', y1: '#d8cbb0', y2: '#cfc1a4', y3: '#b5a688', a1: '#55575d', a2: '#525459',
    o1: '#6fd9ee', o2: '#45c3e2', o3: '#a6ecf6', oc: '#f4f1ea', k1: '#c4704a', k2: '#b4633f', d1: '#b8834c', d2: '#966638',
    w1: '#4a423a', w2: '#4a423a', w3: '#4a423a', wl: '#ffffff', wf: '#c9a24a', q1: '#45c3e2', q2: '#6fd9ee', q3: '#a6ecf6', ql: '#e9fbff',
    t1: '#5cc06a', t2: '#2f8a3f', t3: '#1f5f2c', tr: '#9a7a48', h1: '#8a5d36', h2: '#8a5d36', h3: '#6b4526', hl: '#b0824e', v1: '#f7f5ef', v2: '#d8d2c4', v3: '#5f676f' },
};
// Rückfall für neue Kacheln (W, T) in alten Paletten
const T0 = { n1: '#f4f8fb', n2: '#dde7ef', n3: '#b9c9d8', r1: '#B03B2B', r2: '#2F6B4F', fl: '#F4E8C8', q1: '#2f6f9f', q2: '#3a7fb2', q3: '#5c9fcf', ql: '#bfe3f5', k1: '#cfc4a6', k2: '#b8ab8a', k3: '#8f8468', s1: '#e2cf98', s2: '#cdb87e', t1: '#6aa845', t2: '#3f7a34', t3: '#25521f', tr: '#6b4423', h1: '#3f7a34', h2: '#2f6128', h3: '#1d461b', hl: '#5c9a45', p1: '#b08250', p2: '#7d5530', c1: '#f1ece0', c2: '#cfc8b6', c3: '#9a9384' };
const BOXES = ['#B03B2B', '#3F8EF5', '#2F6B4F', '#E0A52B', '#3FC1B0', '#F4E8C8'];
const TENTS = ['#E0A52B', '#3F8EF5', '#B03B2B', '#5BB55A', '#3FC1B0', '#F2C94C'];
const STRIPES = ['#3FC1B0', '#E0A52B', '#B03B2B', '#3F8EF5'];

// deterministisches Rauschen je Kachel
export const hash = (x, y, k = 0) => {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 7, 668265263) ^ Math.imul(k + 3, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

// ---------- Bilder ----------
const imgs = new Map();
export function loadImg(src) {
  if (!imgs.has(src)) {
    const im = new Image();
    im.decoding = 'async';
    const p = new Promise(res => { im.onload = () => res(im); im.onerror = () => res(null); });
    im.src = src;
    imgs.set(src, { im, p });
  }
  return imgs.get(src).p;
}
// geladenes Bild oder null (noch nicht da / fehlt)
export const img = src => { const e = imgs.get(src); return e && e.im.complete && e.im.naturalWidth ? e.im : null; };

// Getönte bzw. graue Kopie (einmal je Bild und Art): 'grey' Graustufen, sonst Farbe mit Deckkraft über den Pixeln
const variants = new Map();
export function variant(src, kind, color = '#5BB55A', alpha = 0.45) {
  const key = `${src}|${kind}|${color}|${alpha}`;
  if (variants.has(key)) return variants.get(key);
  const im = img(src);
  if (!im) return null;
  const s = Math.min(128, im.naturalWidth), c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  g.drawImage(im, 0, 0, s, s);
  if (kind === 'grey') {
    const d = g.getImageData(0, 0, s, s), a = d.data;
    for (let i = 0; i < a.length; i += 4) { const l = (a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11) * 0.8 + 30; a[i] = a[i + 1] = a[i + 2] = l; }
    g.putImageData(d, 0, 0);
  } else {
    g.globalCompositeOperation = 'source-atop';
    g.globalAlpha = alpha; g.fillStyle = color; g.fillRect(0, 0, s, s);
  }
  variants.set(key, c);
  return c;
}

// ---------- Karte ----------
const px = (g, c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x * P, y * P, w * P, h * P); };

function floor(g, t, st, x, y) {
  const r = (k) => hash(x, y, k);
  if (t.floor === 'grass' || t.floor === 'moss') return ground(g, t, st, x, y);
  if (t.floor === 'cobble') return cobble(g, t, x, y);
  if (t.floor === 'plank') return outside(st, t, x, y) ? snowGround(g, t, x, y) : plank(g, t, st, x, y);
  if (t.floor === 'carpet') return carpet(g, t, x, y);
  if (t.floor === 'asphalt') return asphalt(g, t, x, y);
  if (t.floor === 'halle') return halle(g, t, x, y);
  if (t.floor === 'lino') {
    px(g, (x + y) % 2 ? t.f1 : t.f2, 0, 0, 16, 16);
    px(g, t.fd, 0, 0, 16, 1); px(g, t.fd, 0, 0, 1, 16);
    if (r(1) < 0.15) px(g, t.fd, 4 + Math.floor(r(2) * 8), 4 + Math.floor(r(3) * 8), 2, 1); // Schuhabdruck
    return;
  }
  if (t.floor === 'stone') {
    for (let k = 0; k < 4; k++) px(g, r(k) < 0.5 ? t.f1 : t.f2, (k % 2) * 8, (k >> 1) * 8, 8, 8);
    px(g, t.fd, 0, 0, 16, 1); px(g, t.fd, 0, 8, 16, 1); px(g, t.fd, (y % 2) * 4, 0, 1, 8); px(g, t.fd, 8 + (y % 2) * 4, 8, 1, 8);
    if (r(5) < 0.2) px(g, t.fd, 3 + Math.floor(r(6) * 10), 3 + Math.floor(r(7) * 10), 1, 1);
    return;
  }
  px(g, t.f1, 0, 0, 16, 16);
  if (t.floor === 'concrete') {
    if (x % 3 === 0) px(g, t.fd, 0, 0, 1, 16);
    if (y % 3 === 0) px(g, t.fd, 0, 0, 16, 1);
    if (r(1) < 0.12) { px(g, t.f2, 5, 6, 5, 3); px(g, t.fd, 6, 7, 3, 1); } // Ölfleck
    for (let k = 0; k < 3; k++) px(g, t.f2, Math.floor(r(k + 2) * 16), Math.floor(r(k + 5) * 16));
    return;
  }
  // Schnee: Flocken und kleine Verwehungen
  for (let k = 0; k < 5; k++) px(g, r(k + 9) < 0.5 ? t.f2 : t.fd, Math.floor(r(k) * 16), Math.floor(r(k + 20) * 16));
  if (r(40) < 0.18) px(g, t.f2, 2 + Math.floor(r(41) * 9), 3 + Math.floor(r(42) * 9), 5, 1);
}

// ---------- v9: Mosel und Bruch ----------
const inner = (st, x, y) => x > 0 && y > 0 && x < st.w - 1 && y < st.h - 1; // Rand-# = Hecke/Wald, innen = Gebäude
const near4 = (st, x, y, f) => f(tileAt(st, x - 1, y), x - 1, y) || f(tileAt(st, x + 1, y), x + 1, y) || f(tileAt(st, x, y - 1), x, y - 1) || f(tileAt(st, x, y + 1), x, y + 1);
// Steg: Boden zwischen zwei Wasserkanten, höchstens 2 Kacheln breit. 'v' = Steg läuft senkrecht, 'h' = waagrecht, '' = kein Steg
function steg(st, x, y) {
  const run = (dx, dy) => {
    let a = 0, b = 0;
    while (a < 2 && tileAt(st, x - dx * (a + 1), y - dy * (a + 1)) === '.') a++;
    while (b < 2 && tileAt(st, x + dx * (b + 1), y + dy * (b + 1)) === '.') b++;
    return a + b < 2 && tileAt(st, x - dx * (a + 1), y - dy * (a + 1)) === 'W' && tileAt(st, x + dx * (b + 1), y + dy * (b + 1)) === 'W';
  };
  return run(1, 0) ? 'v' : run(0, 1) ? 'h' : '';
}

// Gras (Mosel) bzw. Moos (Bruch); am Wasser Sand/Matsch, an Gebäuden Kies, zwischen Wasser ein Holzsteg
function ground(g, t, st, x, y) {
  const r = k => hash(x, y, k), s = steg(st, x, y);
  if (s) {
    px(g, t.p2, 0, 0, 16, 16);
    for (let k = 0; k < 4; k++) { if (s === 'v') px(g, t.p1, 0, k * 4, 16, 3); else px(g, t.p1, k * 4, 0, 3, 16); }
    for (let k = 0; k < 4; k++) if (s === 'v') { px(g, t.p2, 2, k * 4 + 1); px(g, t.p2, 13, k * 4 + 1); } else { px(g, t.p2, k * 4 + 1, 2); px(g, t.p2, k * 4 + 1, 13); }
    if (tileAt(st, x - 1, y) === 'W') px(g, INK, 0, 0, 1, 16);
    if (tileAt(st, x + 1, y) === 'W') px(g, INK, 15, 0, 1, 16);
    if (tileAt(st, x, y + 1) === 'W') px(g, INK, 0, 15, 16, 1);
    return;
  }
  if (near4(st, x, y, c => c === 'W')) {
    px(g, t.s1, 0, 0, 16, 16);
    for (let k = 0; k < 6; k++) px(g, t.s2, Math.floor(r(k) * 15), Math.floor(r(k + 9) * 15), 2, 1);
    return;
  }
  if (near4(st, x, y, (c, nx, ny) => c === 'D' || c === 'L' || (c === '#' && inner(st, nx, ny)))) {
    px(g, t.k1, 0, 0, 16, 16);
    for (let k = 0; k < 10; k++) px(g, r(k + 30) < 0.5 ? t.k2 : t.k3, Math.floor(r(k) * 16), Math.floor(r(k + 12) * 16));
    return;
  }
  px(g, t.f1, 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) if (r(k + 40) < 0.4) px(g, t.f2, (k % 2) * 8, (k >> 1) * 8, 8, 8);
  for (let k = 0; k < 5; k++) { const hx = Math.floor(r(k) * 15), hy = 2 + Math.floor(r(k + 5) * 13); px(g, t.fd, hx, hy, 1, 2); px(g, t.fd, hx + 1, hy - 1); }
  if (r(60) < 0.16) { const fx = 2 + Math.floor(r(61) * 11), fy = 2 + Math.floor(r(62) * 11); px(g, t.fl, fx, fy); px(g, t.fl, fx + 2, fy + 1); px(g, GOLD, fx + 1, fy + 3); }
}

function water(g, t, st, x, y) {
  const r = k => hash(x, y, k), land = (dx, dy) => { const c = tileAt(st, x + dx, y + dy); return c !== 'W' && c !== 'V'; };
  px(g, t.q2, 0, 0, 16, 16);
  for (let k = 0; k < 3; k++) { const wx = Math.floor(r(k) * 12), wy = 2 + Math.floor(r(k + 3) * 12); px(g, t.q3, wx, wy, 3, 1); px(g, t.q1, wx + 1, wy + 1, 3, 1); }
  if (t.lily && r(20) < 0.1) { const lx = 3 + Math.floor(r(21) * 8), ly = 3 + Math.floor(r(22) * 8); px(g, INK, lx - 1, ly, 6, 3); px(g, t.lily, lx, ly, 4, 2); px(g, t.q2, lx + 2, ly, 1, 1); }
  if (land(0, -1)) { px(g, t.ql, 0, 0, 16, 1); px(g, t.q3, 0, 1, 16, 1); }
  if (land(0, 1)) px(g, t.q1, 0, 15, 16, 1);
  if (land(-1, 0)) px(g, t.ql, 0, 0, 1, 16);
  if (land(1, 0)) px(g, t.ql, 15, 0, 1, 16);
}

// Hecke (T-Reihen, dark = Kartenrand): Blattbüschel, Ink nur an offenen Seiten
function hedge(g, t, x, y, same, dark) {
  const r = k => hash(x, y, k + 70), c1 = dark ? t.h2 : t.h1, c2 = dark ? t.h3 : t.h2, cl = dark ? t.h1 : t.hl;
  px(g, c1, 0, 0, 16, 16);
  for (let k = 0; k < 7; k++) px(g, r(k) < 0.5 ? c2 : cl, Math.floor(r(k + 10) * 13), Math.floor(r(k + 20) * 13), 3, 2);
  if (!same(0, -1)) { px(g, cl, 0, 0, 16, 2); px(g, INK, 0, 0, 16, 1); }
  if (!same(0, 1)) { px(g, c2, 0, 13, 16, 2); px(g, INK, 0, 15, 16, 1); }
  if (!same(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!same(1, 0)) px(g, INK, 15, 0, 1, 16);
}

// Einzelner Baum (T ohne T-Nachbarn): runde Krone mit Ink-Rand, im Bruch ab und zu Herbstlaub
const CROWN = [[5, 6], [3, 10], [2, 12], [1, 14], [1, 14], [1, 14], [2, 12], [3, 10], [5, 6]];
// v12: Palme (Zypern): schlanker Stamm mit Ringen, fünf Wedel mit Ink-Rand, manchmal eine Kokosnuss
const PALM = [[[7, 4], [6, 4], [5, 5], [4, 5], [3, 6]], [[9, 4], [10, 4], [11, 5], [12, 5], [13, 6]], [[7, 3], [6, 2], [5, 2], [4, 1]], [[9, 3], [10, 2], [11, 2], [12, 1]], [[8, 3], [8, 2], [8, 1]]];
function palm(g, t, x, y) {
  g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(8, 24, 20, 6);
  px(g, INK, 6, 5, 4, 10); px(g, t.tr, 7, 5, 2, 10); for (const ry of [8, 11, 14]) px(g, t.t3, 7, ry, 2, 1);
  for (const f of PALM) for (const [fx, fy] of f) px(g, INK, fx - 1, fy - 1, 3, 3);
  for (const f of PALM) f.forEach(([fx, fy], i) => px(g, i < 2 ? t.t1 : t.t2, fx, fy));
  if (hash(x, y, 91) < 0.5) px(g, '#8a5a2b', 6, 5);
}
function tree(g, t, x, y) {
  if (t.palm) return palm(g, t, x, y);
  if (t.fir) return fir(g, t, x, y);
  const r = k => hash(x, y, k + 90), c = t.ta && r(1) < 0.3 ? t.ta : t.t1;
  g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(6, 24, 24, 6);
  px(g, INK, 6, 9, 4, 6); px(g, t.tr, 7, 9, 2, 6);
  CROWN.forEach(([x0, w], i) => px(g, INK, x0 - 1, i, w + 2, 1));
  CROWN.forEach(([x0, w], i) => { if (i) px(g, t.t2, x0, i, w, 1); });
  CROWN.slice(1, 5).forEach(([x0, w], i) => px(g, c, x0 + 1, i + 1, Math.ceil(w / 2), 1));
  CROWN.slice(5, 8).forEach(([x0, w], i) => px(g, t.t3, x0 + Math.floor(w / 2), i + 5, Math.floor(w / 2) - 1, 1));
  for (let k = 0; k < 3; k++) px(g, k % 2 ? c : t.t3, 3 + Math.floor(r(k + 2) * 9), 2 + Math.floor(r(k + 5) * 5));
  px(g, INK, 5, 8, 6, 1);
}

// Haus (Ziegel- bzw. Schindeldach, Fassade unten) oder Wohnwagen (van: weißes Dach, Farbstreifen, Fenster)
function house(g, t, st, x, y, van, comp) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#' && inner(st, x + dx, y + dy);
  const front = !isW(0, 1), r = k => hash(x, y, k);
  if (van) {
    px(g, t.c1, 0, 0, 16, 16); px(g, t.c2, 0, 7, 16, 1);
    if (r(1) < 0.3) { px(g, t.c3, 6, 2, 4, 3); px(g, t.c2, 7, 3, 2, 1); }
    if (front) {
      px(g, t.c2, 0, 9, 16, 7); px(g, t.c1, 0, 9, 16, 5); px(g, STRIPES[comp % STRIPES.length], 0, 12, 16, 2);
      if (r(2) < 0.6) { px(g, INK, 4, 9, 7, 3); px(g, '#9fd0ea', 5, 9, 5, 2); }
    }
  } else if (t.wall === 'camp') {
    px(g, t.w1, 0, 0, 16, 16);
    for (let row = 0; row < 4; row++) { px(g, t.w3, 0, row * 4 + 3, 16, 1); px(g, t.wl, (row % 2) * 4 + 1, row * 4, 2, 1); px(g, t.wl, (row % 2) * 4 + 9, row * 4, 2, 1); }
    if (front) {
      px(g, t.w2, 0, 9, 16, 7); px(g, t.wf, 0, 9, 16, 1); px(g, t.wf, 0, 15, 16, 1);
      if (r(2) < 0.5) { px(g, INK, 5, 11, 6, 3); px(g, '#9fd0ea', 6, 11, 4, 2); px(g, PAPER, 6, 11, 1, 1); }
    }
  } else if (t.wall === 'office') { // v12: weißes Bürogebäude mit Flachdach; vorn Fenster mit Meerblau oder ein Plakat „Rabino Empire“ (ohne lesbaren Text)
    px(g, t.w1, 0, 0, 16, 16); px(g, t.w3, 0, 7, 16, 1); px(g, t.wl, 2, 2, 3, 1);
    if (front) {
      px(g, t.w2, 0, 9, 16, 7); px(g, t.w3, 0, 9, 16, 1);
      if (r(2) < 0.5) { px(g, INK, 3, 10, 10, 5); px(g, t.wf, 4, 11, 8, 3); px(g, PAPER, 4, 11, 2, 1); }
      else if (r(3) < 0.5) { px(g, INK, 5, 10, 7, 5); px(g, '#22305A', 6, 11, 5, 3); px(g, GOLD, 6, 11, 5, 1); px(g, '#B03B2B', 7, 13, 3, 1); }
    }
  } else {
    px(g, t.w1, 0, 0, 16, 16);
    for (let row = 0; row < 5; row++) { px(g, t.w3, 0, row * 3 + 2, 16, 1); for (let k = (row % 2) * 2; k < 16; k += 4) px(g, t.w3, k, row * 3, 1, 2); }
    for (let k = 0; k < 3; k++) if (r(k + 4) < 0.5) px(g, t.h1, Math.floor(r(k + 7) * 13), Math.floor(r(k + 9) * 7), 3, 2); // Moos
    if (front) { px(g, t.w2, 0, 9, 16, 7); for (let k = 1; k < 16; k += 3) px(g, t.wf, k, 9, 1, 7); px(g, t.wl, 0, 9, 16, 1); }
  }
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}

// zusammenhängende innere #-Blöcke: Größe ≤ 8 Kacheln = Wohnwagen (nur Mosel)
function blocks(st) {
  const comp = new Int32Array(st.w * st.h).fill(-1), size = [];
  for (let i = 0; i < comp.length; i++) {
    if (comp[i] >= 0 || st.tiles[i] !== '#' || !inner(st, i % st.w, Math.floor(i / st.w))) continue;
    const id = size.length, todo = [i];
    comp[i] = id; size.push(0);
    while (todo.length) {
      const j = todo.pop(), x = j % st.w, y = Math.floor(j / st.w);
      size[id]++;
      for (const [nx, ny] of [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]]) {
        const k = ny * st.w + nx;
        if (inner(st, nx, ny) && comp[k] < 0 && st.tiles[k] === '#') { comp[k] = id; todo.push(k); }
      }
    }
  }
  return { comp, size };
}

function wall(g, t, st, x, y) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#';
  const front = y + 1 < st.h && !isW(0, 1); // darunter offen: Vorderseite zeigen
  const r = k => hash(x, y, k);
  px(g, t.w1, 0, 0, 16, 16);
  // Oberseite
  if (t.wall === 'ice') { for (let k = 0; k < 3; k++) px(g, t.wl, Math.floor(r(k) * 14), Math.floor(r(k + 3) * 9), 2, 1); }
  else if (t.wall === 'steel') { px(g, t.w2, 0, 7, 16, 1); px(g, t.wl, 2, 2); px(g, t.wl, 13, 2); px(g, t.wl, 2, 11); px(g, t.wl, 13, 11); }
  else if (t.wall === 'shelf') { px(g, t.w2, 0, 4, 16, 1); px(g, t.w2, 0, 10, 16, 1); px(g, t.wl, Math.floor(r(1) * 12), 1, 3, 1); }
  else { px(g, t.w3, 0, 5, 16, 1); px(g, t.w3, 0, 11, 16, 1); px(g, t.w3, (y % 2) * 6 + 3, 0, 1, 5); px(g, t.w3, (y % 2) * 6 + 9, 6, 1, 5); }
  if (front) {
    px(g, t.w2, 0, 10, 16, 6);
    if (t.wall === 'ice') { px(g, t.wl, 0, 10, 16, 1); px(g, t.w3, (x % 2) * 8, 11, 1, 5); px(g, t.w3, 0, 13, 16, 1); }
    else if (t.wall === 'steel') { for (let k = 1; k < 16; k += 4) px(g, t.w3, k, 11, 1, 5); px(g, '#E0A52B', 0, 15, 16, 1); for (let k = 0; k < 16; k += 4) px(g, INK, k, 15, 2, 1); }
    else if (t.wall === 'shelf') { // Regalbrett mit Waren
      px(g, t.w3, 0, 15, 16, 1);
      for (let k = 0; k < 3; k++) { const c = BOXES[Math.floor(r(k + 10) * BOXES.length)], w = 3 + Math.floor(r(k + 13) * 2); px(g, c, 1 + k * 5, 15 - 3, w, 3); px(g, INK, 1 + k * 5, 11, w, 1); }
    } else { for (let row = 0; row < 2; row++) { px(g, t.w3, 0, 12 + row * 2, 16, 1); for (let k = (row + x) % 2 * 2; k < 16; k += 4) px(g, t.w3, k, 10 + row * 2, 1, 2); } px(g, t.wl, 0, 10, 16, 1); }
    px(g, t.w3, 0, 15, 16, 1);
  }
  // harte Ink-Kanten zum Boden hin
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}

// Im Gebäude: in allen 4 Richtungen kommt innerhalb von 12 Kacheln eine Gebäudewand (inneres #, Tür) vor Baum, Wasser oder Kartenrand
function indoor(st, x, y) {
  return [[-1, 0], [1, 0], [0, -1], [0, 1]].every(([dx, dy]) => {
    for (let k = 1; k <= 12; k++) {
      const X = x + dx * k, Y = y + dy * k, c = tileAt(st, X, Y);
      if ('#DL'.includes(c)) return inner(st, X, Y);
      if ('TWB'.includes(c)) return false;
    }
    return false;
  });
}

// Duschkabine (~ im Sanitärgebäude): Fliesen, Brause mit Tropfen, Vorhang an der Stange
function shower(g, t, x, y) {
  const r = k => hash(x, y, k + 70), c = STRIPES[Math.floor(r(1) * STRIPES.length)];
  px(g, t.c1, 0, 0, 16, 16);
  for (let k = 0; k < 16; k += 4) { px(g, t.c2, 0, k, 16, 1); px(g, t.c2, k, 0, 1, 16); } // Fugen
  px(g, t.c3, 4, 13, 3, 1); // Abfluss
  px(g, INK, 2, 1, 1, 3); px(g, INK, 2, 3, 6, 2); px(g, t.c3, 3, 3, 4, 1); // Brause
  for (const [dx, dy] of [[3, 6], [6, 7], [4, 9], [6, 11]]) px(g, t.q3, dx, dy + Math.floor(r(2) * 2));
  px(g, INK, 0, 0, 16, 1); // Stange
  px(g, INK, 9, 1, 7, 15); px(g, c, 10, 1, 6, 14);
  g.fillStyle = 'rgba(30,42,34,.25)'; for (let k = 11; k < 16; k += 2) g.fillRect(k * P, P, P, 14 * P); // Falten
  px(g, INK, 0, 15, 16, 1);
}

// Sonnenliege mit Handtuch (reserviert), Farbe je Kachel fest
function liege(g, x, y) {
  const c = ['#3FC1B0', '#B03B2B', '#3F8EF5', '#E0A52B'][Math.floor(hash(x, y, 71) * 4) % 4];
  g.fillStyle = 'rgba(30,42,34,.22)'; g.fillRect(4, 27, 26, 4);
  px(g, INK, 1, 3, 14, 11); px(g, '#f7f5ef', 2, 4, 12, 9); px(g, '#d8d2c4', 2, 4, 3, 9);
  px(g, c, 6, 5, 7, 7); px(g, '#f7f5ef', 6, 7, 7, 1); px(g, '#f7f5ef', 6, 10, 7, 1);
  px(g, INK, 2, 14, 1, 2); px(g, INK, 13, 14, 1, 2);
}
function cover(g, t, st, x, y) {
  const r = k => hash(x, y, k + 50);
  if (t.cover === 'stehtisch') return stehtisch(g, t, x, y);
  // Resort: draußen Liegen, in den Gebäuden (layout.indoor [[x0,y0,x1,y1]…], Karte ist nie gespiegelt) gedeckte Tische
  if (t.cover === 'liege') return (st.layout?.indoor || []).some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1) ? buffet(g, t, x, y) : liege(g, x, y);
  if (t.cover === 'auto') return auto(g, t, st, x, y);
  if (t.cover === 'geraet') return bank(g, t, x, y);
  if (t.cover === 'moebel') return outside(st, t, x, y) ? snowman(g, t, x, y) : moebel(g, t, x, y);
  if (t.cover === 'buero' && r(9) < 0.4) return buffet(g, t, x, y);
  if (t.cover === 'tent' && indoor(st, x, y)) return shower(g, t, x, y);
  const cv = dx => tileAt(st, x + dx, y) === '~', ch = dy => tileAt(st, x, y + dy) === '~';
  if (t.cover === 'tent' && !cv(-1) && !cv(1) && (ch(-1) || ch(1))) { // senkrechte ~-Reihe: Rebzeile mit Pfahl und Trauben
    px(g, t.p2, 7, 0, 2, 16);
    for (let k = 0; k < 4; k++) { const lx = k % 2 ? 9 : 2; px(g, INK, lx - 1, k * 4, 7, 4); px(g, t.v1, lx, k * 4, 5, 3); px(g, t.t1, lx, k * 4, 2, 1); }
    if (r(3) < 0.7) { const gx = r(4) < 0.5 ? 4 : 10, gy = 2 + Math.floor(r(5) * 10); px(g, INK, gx - 1, gy - 1, 4, 4); px(g, t.v3, gx, gy, 2, 2); }
    return;
  }
  g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(6, 24, 22, 4); // harter Schatten
  if (t.cover === 'desk' || t.cover === 'buero') { // v12: Schreibtisch mit Monitor, Tastatur und manchmal Papier
    px(g, t.v3, 2, 12, 2, 3); px(g, t.v3, 12, 12, 2, 3);
    px(g, INK, 1, 4, 14, 9); px(g, t.v1, 2, 5, 12, 7); px(g, t.v2, 2, 11, 12, 1);
    px(g, INK, 5, 0, 6, 6); px(g, '#22305A', 6, 1, 4, 3); px(g, '#5fb2e0', 6, 1, 2, 1); px(g, t.v3, 7, 4, 2, 1);
    px(g, INK, 3, 8, 5, 2); px(g, '#9AA0A6', 3, 8, 5, 1);
    if (r(1) < 0.6) px(g, PAPER, 10, 7, 3, 3);
    return;
  }
  if (t.cover === 'tent') { // Zelt von vorn: Dreieck in Zeltfarbe, rechte Hälfte schattiert, dunkler Eingang
    const c = TENTS[Math.floor(r(1) * TENTS.length)];
    for (let i = 0; i <= 10; i++) {
      const h = Math.round(i * 0.7);
      px(g, INK, 7 - h, 3 + i, 2 * h + 2, 1);
      if (h) { px(g, c, 8 - h, 3 + i, 2 * h, 1); g.fillStyle = 'rgba(30,42,34,.22)'; g.fillRect(16, (3 + i) * P, h * P, P); }
      if (i >= 5) { const d = Math.round((i - 5) * 0.45); px(g, '#3a2c18', 7 - d, 3 + i, 2 + 2 * d, 1); }
    }
    px(g, INK, 0, 14, 16, 1); px(g, PAPER, 7, 2, 2, 1);
    return;
  }
  if (t.cover === 'reed') { // Schilf mit Rohrkolben auf Matsch
    px(g, t.s2, 0, 12, 16, 4); px(g, t.s1, 2, 13, 12, 1);
    for (let k = 0; k < 11; k++) {
      const bx = 1 + Math.floor(r(k) * 14), h = 6 + Math.floor(r(k + 8) * 8), c = [t.v2, t.v1, t.v3][k % 3], lean = r(k + 30) < 0.3 ? (bx < 8 ? -1 : 1) : 0;
      px(g, c, bx, 15 - Math.ceil(h / 2), 1, Math.ceil(h / 2));
      px(g, c, bx + lean, 15 - h, 1, Math.floor(h / 2));
      if (k % 3 === 1) px(g, t.v1, bx + lean, 15 - h, 1, 1);
      if (r(k + 20) < 0.3) { px(g, INK, bx + lean, 11 - h, 1, 1); px(g, t.tr, bx + lean, 12 - h, 1, 3); }
    }
    return;
  }
  if (t.cover === 'ice') { // Eiskristalle mit Spitze, auf einer Schneewehe
    const shard = (ox, h) => {
      for (let c = 0; c < 5; c++) {
        const ch = h - Math.abs(c - 2) * 2, top = 13 - ch;
        px(g, t.v3, ox + c, top - 1, 1, ch + 1);
        if (c > 0 && c < 4) px(g, c === 1 ? PAPER : c === 3 ? t.v2 : t.v1, ox + c, top, 1, ch);
      }
    };
    shard(1, 6 + Math.floor(r(1) * 3)); shard(5, 9 + Math.floor(r(2) * 3)); shard(9, 5 + Math.floor(r(3) * 3));
    px(g, t.f2, 1, 13, 14, 2); px(g, t.fd, 2, 15, 12, 1);
    return;
  }
  if (t.cover === 'box') { // Kartons, gestapelt
    const box = (ox, oy, w, h) => { px(g, t.v3, ox, oy, w, h); px(g, t.v1, ox + 1, oy + 1, w - 2, h - 2); px(g, t.v2, ox + 1, oy + h - 3, w - 2, 1); px(g, PAPER, ox + Math.floor(w / 2) - 1, oy + 1, 2, h - 2); };
    box(1, 6, 8, 8); box(8, 7, 7, 7); if (r(1) < 0.6) box(4, 1, 7, 6);
    return;
  }
  // Holzkiste mit Strebe
  px(g, t.v3, 2, 2, 12, 12); px(g, t.v1, 3, 3, 10, 10); px(g, t.v2, 3, 6, 10, 1); px(g, t.v2, 3, 9, 10, 1);
  for (let k = 0; k < 10; k++) px(g, t.v3, 3 + k, r(1) < 0.5 ? 3 + k : 12 - k);
  px(g, t.v3, 2, 2, 12, 1);
}

// ---------- v18: neue Schauplätze, Winter, Objekt-Platzhalter ----------
// Draußen? markt: überall; haus: in den Rechtecken layout.outdoor [[x0,y0,x1,y1]…] (bei gespiegelter Karte mitgespiegelt);
// alte Themen mit Rand (Mosel, Bruch): alles außer den Gebäuden
function outside(st, t, x, y) {
  if (t.out === 'all') return true;
  if (t.out === 'rects') return (st.layout?.outdoor || []).some(([x0, y0, x1, y1]) => { const a = st.mirror ? st.w - 1 - x1 : x0, b = st.mirror ? st.w - 1 - x0 : x1; return x >= a && x <= b && y >= y0 && y <= y1; });
  return !!t.edge && !indoor(st, x, y);
}
function snowGround(g, t, x, y) {
  const r = k => hash(x, y, k + 110);
  px(g, t.n1, 0, 0, 16, 16);
  for (let k = 0; k < 5; k++) px(g, r(k) < 0.5 ? t.n2 : t.n3, Math.floor(r(k + 5) * 15), Math.floor(r(k + 10) * 15), r(k + 15) < 0.4 ? 3 : 1, 1);
  if (r(30) < 0.14) { const fx = 3 + Math.floor(r(31) * 8), fy = 3 + Math.floor(r(32) * 8); px(g, t.n3, fx, fy, 2, 3); px(g, t.n3, fx + 4, fy + 2, 2, 3); } // Fußspuren
}
// Kopfsteinpflaster mit Schneeresten in den Fugen und einzelnen Schneeflecken
function cobble(g, t, x, y) {
  const r = k => hash(x, y, k + 120);
  px(g, t.fd, 0, 0, 16, 16);
  for (let row = 0; row < 4; row++) for (let c = -1; c < 4; c++) {
    const ox = c * 4 + (row % 2) * 2, col = hash(x * 4 + c, y * 4 + row, 5) < 0.5 ? t.f1 : t.f2;
    px(g, col, Math.max(0, ox), row * 4, Math.min(3, 16 - Math.max(0, ox), ox + 3), 3);
  }
  for (let k = 0; k < 4; k++) if (r(k) < 0.55) px(g, t.n2, Math.floor(r(k + 4) * 15), Math.floor(r(k + 8) * 4) * 4 + 3, 2, 1);
  if (r(20) < 0.3) { const sx = 1 + Math.floor(r(21) * 9), sy = 1 + Math.floor(r(22) * 10); px(g, t.n2, sx, sy + 1, 6, 3); px(g, t.n1, sx + 1, sy, 4, 3); }
}
// Dielen; mitten im Zimmer (rundum kein Wandkontakt) liegt Teppich mit Rand und Muster
const wallish = c => c === '#' || c === 'D' || c === 'L';
function rug(st, t, x, y) {
  if (outside(st, t, x, y) || tileAt(st, x, y) === 'k') return false; // knarzende Dielen liegen frei
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (wallish(tileAt(st, x + dx, y + dy))) return false;
  return true;
}
function plank(g, t, st, x, y) {
  const r = k => hash(x, y, k + 130);
  if (rug(st, t, x, y)) {
    const R = (dx, dy) => rug(st, t, x + dx, y + dy);
    px(g, t.r1, 0, 0, 16, 16);
    for (let k = 0; k < 16; k += 4) px(g, t.r2, (k + (y % 2) * 2) % 16, 7, 2, 2);
    px(g, t.v3, 3, 3, 1, 1); px(g, t.v3, 12, 12, 1, 1);
    if (!R(0, -1)) { px(g, t.r2, 0, 0, 16, 2); px(g, INK, 0, 0, 16, 1); }
    if (!R(0, 1)) { px(g, t.r2, 0, 14, 16, 2); px(g, INK, 0, 15, 16, 1); }
    if (!R(-1, 0)) { px(g, t.r2, 0, 0, 2, 16); px(g, INK, 0, 0, 1, 16); }
    if (!R(1, 0)) { px(g, t.r2, 14, 0, 2, 16); px(g, INK, 15, 0, 1, 16); }
    return;
  }
  px(g, t.f1, 0, 0, 16, 16);
  for (let row = 0; row < 4; row++) {
    if (r(row) < 0.4) px(g, t.f2, 0, row * 4, 16, 3);
    px(g, t.fd, 0, row * 4 + 3, 16, 1);
    px(g, t.fd, (Math.floor(r(row + 4) * 12) + (y % 2) * 5) % 16, row * 4, 1, 3);
  }
  if (r(9) < 0.25) px(g, t.fd, 3 + Math.floor(r(10) * 9), 1 + Math.floor(r(11) * 3) * 4, 2, 1); // Astloch
}
function carpet(g, t, x, y) {
  const r = k => hash(x, y, k + 140);
  px(g, (x + y) % 2 ? t.f1 : t.f2, 0, 0, 16, 16);
  for (let k = 0; k < 7; k++) px(g, t.fd, Math.floor(r(k) * 16), Math.floor(r(k + 7) * 16));
  px(g, t.fd, 0, 0, 16, 1); px(g, t.fd, 0, 0, 1, 16);
}
// Knarzende Diele: helleres, gesprungenes Brett mit Nagelköpfen (erkennbar, aber unaufdringlich)
function creak(g, t) {
  px(g, t.wl || PAPER, 1, 4, 14, 3); px(g, t.fd, 1, 7, 14, 1); px(g, t.fd, 1, 3, 14, 1);
  px(g, t.fd, 5, 5, 3, 1); px(g, t.fd, 8, 4, 2, 1); px(g, INK, 2, 5); px(g, INK, 13, 5);
  px(g, t.wl || PAPER, 1, 12, 14, 3); px(g, t.fd, 1, 11, 14, 1); px(g, t.fd, 9, 13, 3, 1); px(g, INK, 2, 13); px(g, INK, 13, 13);
}
// Eisplatte auf dem Wasser: helle Scholle mit Sprung
function iceplate(g, t, x, y) {
  const r = k => hash(x, y, k + 150);
  px(g, INK, 1, 1, 14, 14); px(g, '#dff1fb', 2, 2, 12, 12); px(g, '#bfe3f5', 2, 11, 12, 3); px(g, '#ffffff', 3, 3, 5, 1); px(g, '#ffffff', 3, 4, 2, 1);
  const cx = 5 + Math.floor(r(1) * 5);
  px(g, '#86cbe4', cx, 5, 1, 3); px(g, '#86cbe4', cx + 1, 7, 2, 1); px(g, '#86cbe4', cx + 2, 8, 1, 3);
}
// Zielbereich: Ecken und gestrichelter Rand in Gold, nur an den Außenkanten des Bereichs
function zoneMark(g, st, x, y) {
  const Z = (dx, dy) => tileAt(st, x + dx, y + dy) === 'Z';
  g.fillStyle = 'rgba(242,201,76,.26)'; g.fillRect(0, 0, TILE, TILE);
  for (let k = 0; k < 16; k += 4) {
    if (!Z(0, -1)) { px(g, INK, k, 0, 3, 2); px(g, GOLD, k, 0, 2, 1); }
    if (!Z(0, 1)) { px(g, INK, k + 1, 14, 3, 2); px(g, GOLD, k + 2, 15, 2, 1); }
    if (!Z(-1, 0)) { px(g, INK, 0, k, 2, 3); px(g, GOLD, 0, k, 1, 2); }
    if (!Z(1, 0)) { px(g, INK, 14, k + 1, 2, 3); px(g, GOLD, 15, k + 2, 1, 2); }
  }
}
// Schneehaube auf allem, was oben eine Kante hat (Dächer, Hecken, Tannen)
function snowCap(g, t, x, y, h = 3) {
  const r = k => hash(x, y, k + 160);
  px(g, t.n1, 0, 0, 16, h);
  for (let k = 0; k < 16; k += 2) px(g, r(k) < 0.5 ? t.n1 : t.n2, k, h, 2, r(k + 1) < 0.5 ? 1 : 2);
  px(g, t.n3, 0, 0, 16, 1);
}
// Tanne von schräg oben: drei Etagen, Schnee auf den Spitzen
function fir(g, t, x, y) {
  const r = k => hash(x, y, k + 170);
  g.fillStyle = 'rgba(30,42,34,.3)'; g.fillRect(6, 26, 22, 5);
  px(g, INK, 6, 12, 4, 4); px(g, t.tr, 7, 12, 2, 3);
  for (const [top, hw] of [[8, 7], [4, 5], [0, 3]]) for (let i = 0; i < 5; i++) {
    const w2 = Math.max(1, Math.round(hw * (i + 1) / 5));
    px(g, INK, 8 - w2 - 1, top + i, 2 * w2 + 2, 1);
    px(g, i < 2 ? t.t1 : t.t2, 8 - w2, top + i, 2 * w2, 1);
    if (i === 4) px(g, t.t3, 8 - w2, top + i, 2 * w2, 1);
  }
  for (const [sx, sy, w2] of [[6, 1, 4], [4, 5, 3], [9, 6, 3], [2, 9, 3], [10, 10, 4]]) if (r(sx) < 0.8) px(g, t.n1, sx, sy, w2, 1);
}
// Bude von oben: gestreiftes Dach (Farbe je Bude), Schnee am First, vorn die Theke mit Ware
const ROOFS = ['#B03B2B', '#2F6B4F', '#3F6FB5', '#C77D1E'];
function stall(g, t, st, x, y, comp) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#' && inner(st, x + dx, y + dy), front = !isW(0, 1), r = k => hash(x, y, k + 180);
  const c = ROOFS[comp % ROOFS.length], roofH = front ? 9 : 16;
  for (let k = 0; k < 16; k += 4) { px(g, (Math.floor((x * 16 + k) / 4)) % 2 ? c : PAPER, k, 0, 4, roofH); }
  g.fillStyle = 'rgba(30,42,34,.18)'; g.fillRect(0, (roofH - 2) * P, TILE, 2 * P);
  if (!isW(0, -1)) snowCap(g, t, x, y, 2);
  else if (r(1) < 0.5) px(g, t.n1, 2 + Math.floor(r(2) * 9), 2 + Math.floor(r(3) * 4), 4, 2);
  if (front) {
    px(g, INK, 0, 9, 16, 1); px(g, t.w3, 0, 10, 16, 2); // Schatten unterm Dach
    px(g, t.w1, 0, 12, 16, 4); px(g, t.wl, 0, 12, 16, 1); for (let k = 3; k < 16; k += 5) px(g, t.w2, k, 13, 1, 3);
    for (let k = 0; k < 3; k++) if (r(k + 5) < 0.7) px(g, [GOLD, '#B03B2B', PAPER][k], 2 + k * 5, 10, 2, 2); // Ware auf der Theke
  }
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (front) px(g, INK, 0, 15, 16, 1);
}
// Tapetenwand: oben der Mauerkopf, vorn Streifentapete mit Holzsockel, ab und zu ein Bild
function tapete(g, t, st, x, y) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#', front = y + 1 < st.h && !isW(0, 1), r = k => hash(x, y, k + 190);
  px(g, t.w1, 0, 0, 16, 16); px(g, t.w3, 0, 0, 16, 1); px(g, t.w3, 0, 7, 16, 1);
  if (front) {
    px(g, t.w2, 0, 6, 16, 10);
    for (let k = 1; k < 16; k += 3) px(g, t.wf, k, 6, 1, 7);
    px(g, t.wl, 0, 6, 16, 1); px(g, t.w3, 0, 13, 16, 3); px(g, t.w1, 0, 13, 16, 1);
    if (r(1) < 0.22) { px(g, INK, 5, 7, 6, 5); px(g, t.r2, 6, 8, 4, 3); px(g, t.r1, 7, 9, 2, 1); } // Bilderrahmen
  }
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}
// Glaswand: schmaler dunkler Rahmen, helles Glas mit Lichtreflex, vorn Milchglas-Streifen
function glass(g, t, st, x, y) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#', front = y + 1 < st.h && !isW(0, 1), r = k => hash(x, y, k + 200);
  px(g, t.w1, 0, 0, 16, 16); px(g, t.w2, 2, 2, 12, front ? 3 : 12); px(g, t.wl, 3, 3, 4, 1); px(g, t.wl, 4, 4, 2, 1); if (!front) px(g, t.w1, 2, 7, 12, 2);
  if (front) {
    px(g, t.w3, 0, 6, 16, 1); px(g, t.w2, 0, 7, 16, 8); px(g, t.wf, 0, 10, 16, 2);
    for (let k = 0; k < 3; k++) px(g, t.wl, 2 + k * 5 + Math.floor(r(k) * 2), 8, 1, 1 + Math.floor(r(k + 3) * 5));
    px(g, t.w3, (x % 2) * 15, 7, 1, 8);
  }
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}
// Stehtisch mit zwei Glühweinbechern (der Dampf steigt in der Ansicht auf)
function stehtisch(g, t, x, y) {
  g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(8, 26, 18, 4);
  px(g, INK, 7, 9, 2, 6); px(g, t.v3, 5, 14, 6, 1);
  for (const [x0, w2, yy] of [[4, 8, 3], [3, 10, 4], [2, 12, 5], [2, 12, 6], [3, 10, 7], [4, 8, 8]]) { px(g, INK, x0 - 1, yy, w2 + 2, 1); px(g, yy < 6 ? t.v1 : t.v2, x0, yy, w2, 1); }
  px(g, INK, 4, 3, 3, 4); px(g, '#B03B2B', 5, 4, 1, 2); px(g, INK, 9, 4, 3, 4); px(g, '#B03B2B', 10, 5, 1, 2);
  if (hash(x, y, 211) < 0.5) px(g, t.n1, 6, 2, 4, 1);
}
// Möbel: Sessel, Kommode oder Esstisch
function moebel(g, t, x, y) {
  const k = Math.floor(hash(x, y, 220) * 3);
  g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(4, 26, 24, 4);
  if (k === 0) { // Sessel
    px(g, INK, 2, 3, 12, 12); px(g, t.v1, 3, 4, 10, 4); px(g, t.v2, 3, 8, 10, 6); px(g, t.v3, 3, 8, 2, 6); px(g, t.v3, 11, 8, 2, 6); px(g, t.r2, 6, 9, 4, 3);
  } else if (k === 1) { // Kommode mit Deckchen
    px(g, INK, 1, 4, 14, 11); px(g, t.f2, 2, 5, 12, 9); px(g, t.fd, 2, 9, 12, 1); px(g, GOLD, 7, 7, 2, 1); px(g, GOLD, 7, 11, 2, 1); px(g, PAPER, 4, 4, 8, 2);
  } else { // Tisch mit Kerze
    px(g, INK, 1, 5, 14, 8); px(g, t.f1, 2, 6, 12, 6); px(g, t.fd, 2, 11, 12, 1); px(g, t.fd, 3, 13, 1, 2); px(g, t.fd, 12, 13, 1, 2); px(g, PAPER, 7, 4, 2, 3); px(g, GOLD, 7, 3, 2, 1);
  }
}
function snowman(g, t, x, y) {
  g.fillStyle = 'rgba(30,42,34,.25)'; g.fillRect(6, 27, 20, 4);
  px(g, INK, 3, 7, 10, 8); px(g, t.n1, 4, 8, 8, 6); px(g, t.n2, 4, 12, 8, 2);
  px(g, INK, 5, 2, 6, 6); px(g, t.n1, 6, 3, 4, 4);
  px(g, INK, 5, 1, 6, 2); px(g, '#3a3a3a', 6, 0, 4, 2); // Hut
  px(g, INK, 7, 4); px(g, INK, 9, 4); px(g, '#E0A52B', 8, 5, 2, 1); px(g, '#B03B2B', 5, 7, 6, 1);
  if (hash(x, y, 230) < 0.5) { px(g, t.tr || '#5a3a1e', 13, 8, 2, 1); px(g, t.tr || '#5a3a1e', 1, 9, 2, 1); }
}
// Buffet: weißes Tischtuch, Platten und Schüsseln
function buffet(g, t, x, y) {
  const r = k => hash(x, y, k + 240);
  g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(4, 26, 24, 4);
  px(g, INK, 1, 3, 14, 11); px(g, PAPER, 2, 4, 12, 9); px(g, '#d8cfb6', 2, 11, 12, 2);
  for (let k = 0; k < 3; k++) { const c = [GOLD, '#B03B2B', '#5BB55A', '#E0A52B'][Math.floor(r(k) * 4)]; px(g, INK, 3 + k * 4, 5 + (k % 2) * 2, 3, 3); px(g, c, 4 + k * 4, 6 + (k % 2) * 2, 1, 1); }
}
// Förderband (T im Lager): Gurt mit Rollen, Seitenholme; läuft in Richtung der Nachbarn
function belt(g, t, st, x, y) {
  const horiz = tileAt(st, x - 1, y) === 'T' || tileAt(st, x + 1, y) === 'T' || !(tileAt(st, x, y - 1) === 'T' || tileAt(st, x, y + 1) === 'T');
  g.save();
  if (!horiz) { g.translate(TILE, 0); g.rotate(Math.PI / 2); }
  px(g, INK, 0, 2, 16, 12); px(g, '#3a3f46', 0, 4, 16, 8); px(g, '#E0A52B', 0, 3, 16, 1); px(g, '#E0A52B', 0, 12, 16, 1);
  for (let k = 1; k < 16; k += 4) px(g, '#565e67', k, 4, 1, 8);
  g.restore();
}
// Topfpflanze (T im Büro)
function plant(g, t) {
  g.fillStyle = 'rgba(30,42,34,.28)'; g.fillRect(8, 26, 18, 4);
  px(g, INK, 5, 9, 6, 6); px(g, t.tr, 6, 10, 4, 4);
  for (const [lx, ly, w2] of [[3, 2, 4], [8, 1, 4], [2, 5, 5], [9, 4, 5], [5, 6, 6]]) { px(g, INK, lx - 1, ly - 1, w2 + 2, 4); px(g, t.t1, lx, ly, w2, 2); px(g, t.t2, lx, ly + 1, w2, 1); }
}
// Winter-Schalter für die alten Themen: Eis auf dem Wasser, Schnee auf Boden und Dächern
function frost(g, t, x, y) {
  const r = k => hash(x, y, k + 250);
  g.fillStyle = 'rgba(223,241,251,.6)'; g.fillRect(0, 0, TILE, TILE);
  px(g, '#ffffff', 2 + Math.floor(r(1) * 8), 3 + Math.floor(r(2) * 9), 4, 1);
  const cx = 3 + Math.floor(r(3) * 8), cy = 3 + Math.floor(r(4) * 7);
  px(g, '#86cbe4', cx, cy, 1, 3); px(g, '#86cbe4', cx + 1, cy + 2, 2, 1); px(g, '#86cbe4', cx - 2, cy + 3, 2, 1);
}
function snowDust(g, t, x, y, k0 = 0.34) {
  const r = k => hash(x, y, k + 260);
  for (let k = 0; k < 5; k++) if (r(k) < k0) { const sx = Math.floor(r(k + 5) * 12), sy = Math.floor(r(k + 10) * 13); px(g, t.n2, sx, sy + 1, 5, 2); px(g, t.n1, sx + 1, sy, 3, 2); }
}

// ---------- v19: Parkplatz und Kieser ----------
// Asphalt: Körnung, Parkbuchten (3 breit, weiße Linien), Schneereste, ab und zu ein Ölfleck
function asphalt(g, t, x, y) {
  const r = k => hash(x, y, k + 510);
  px(g, t.f1, 0, 0, 16, 16);
  for (let k = 0; k < 9; k++) px(g, r(k) < 0.5 ? t.f2 : t.fd, Math.floor(r(k + 9) * 16), Math.floor(r(k + 18) * 16));
  if (y % 6 >= 1 && y % 6 <= 3) { if (x % 3 === 0) px(g, '#c9d3dd', 0, 0, 1, 16); if (y % 6 === 1) px(g, '#c9d3dd', 0, 0, 16, 1); }
  if (r(30) < 0.1) { px(g, t.fd, 5, 6, 6, 3); px(g, '#22262b', 6, 7, 3, 1); }
  if (r(31) < 0.28) { const sx = 1 + Math.floor(r(32) * 9), sy = 1 + Math.floor(r(33) * 10); px(g, t.n3, sx, sy + 2, 6, 2); px(g, t.n2, sx, sy + 1, 6, 2); px(g, t.n1, sx + 1, sy, 4, 2); }
}
// Bauzaun am Kartenrand: Gitterfelder auf Betonfüßen, etwas Schnee
function fence(g, t, x, y) {
  px(g, '#14171c', 0, 0, 16, 16);
  for (let k = 0; k < 16; k += 3) { px(g, t.h1, k, 2, 1, 12); px(g, t.h2, 0, 2 + k % 12, 16, 1); }
  px(g, t.hl, 0, 1, 16, 1); px(g, t.hl, 0, 13, 16, 1); px(g, INK, 0, 0, 16, 1);
  px(g, t.h3, 1, 14, 4, 2); px(g, t.h3, 11, 14, 4, 2);
  if (hash(x, y, 520) < 0.5) px(g, t.n1, 2 + Math.floor(hash(x, y, 521) * 9), 0, 5, 2);
}
// Container von oben: Wellblech in einer Farbe je Block, vorn die Türseite mit Riegeln
const CONT = ['#2F6B8F', '#B03B2B', '#2F6B4F', '#C77D1E', '#6b5a8a'];
function container(g, t, st, x, y, comp) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#' && inner(st, x + dx, y + dy), front = !isW(0, 1), c = CONT[comp % CONT.length];
  px(g, c, 0, 0, 16, 16);
  g.fillStyle = 'rgba(30,42,34,.28)'; for (let k = 1; k < 16; k += 3) g.fillRect(k * P, 0, P, TILE);
  g.fillStyle = 'rgba(255,255,255,.18)'; for (let k = 0; k < 16; k += 3) g.fillRect(k * P, 0, P, TILE);
  if (hash(x, y, 530) < 0.35) px(g, t.n1, 2 + Math.floor(hash(x, y, 531) * 8), 2 + Math.floor(hash(x, y, 532) * 4), 5, 2);
  if (front) {
    g.fillStyle = 'rgba(30,42,34,.45)'; g.fillRect(0, 9 * P, TILE, 7 * P);
    px(g, INK, 0, 9, 16, 1); px(g, '#c9d3dd', 4, 10, 1, 5); px(g, '#c9d3dd', 11, 10, 1, 5); px(g, INK, 7, 10, 2, 6); px(g, GOLD, 7, 12, 2, 1);
  }
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}
// Parkendes Auto über zwei ~ nebeneinander (linke Hälfte Motorhaube, rechte Heck), einzelnes ~ = Einkaufswagen
const CARS = ['#B03B2B', '#3F6FB5', '#c9ced3', '#2F6B4F', '#22262b', '#C77D1E'];
function auto(g, t, st, x, y) {
  const C = dx => tileAt(st, x + dx, y) === '~';
  let run = 0; while (tileAt(st, x - run - 1, y) === '~') run++;
  const pair = C(-1) || C(1), right = run % 2 === 1, alone = !pair || (!right && !C(1));
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(2, 26, 28, 5);
  if (alone) { // Einkaufswagen: Drahtkorb, Griff, vier Rollen
    px(g, INK, 3, 4, 10, 8); px(g, '#c9d3dd', 4, 5, 8, 6);
    for (let k = 5; k < 12; k += 2) px(g, '#8b939c', k, 5, 1, 6);
    px(g, '#8b939c', 4, 8, 8, 1); px(g, '#B03B2B', 12, 3, 2, 2); px(g, INK, 13, 5, 1, 6);
    px(g, INK, 4, 13, 2, 2); px(g, INK, 10, 13, 2, 2);
    return;
  }
  const c = CARS[Math.floor(hash(x - run + (right ? run - 1 : run) * 0, y, 540 + Math.floor(run / 2)) * CARS.length)];
  px(g, INK, right ? 0 : 1, 3, 15, 11); px(g, c, right ? 0 : 2, 4, 14, 9);
  g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect((right ? 0 : 2) * P, 4 * P, 14 * P, 2 * P);
  if (right) { px(g, INK, 0, 5, 6, 7); px(g, '#9fd0ea', 0, 6, 5, 5); px(g, '#E0634C', 13, 5, 1, 2); px(g, '#E0634C', 13, 10, 1, 2); px(g, INK, 8, 2, 4, 2); px(g, INK, 8, 13, 4, 2); } // Heck: Rückscheibe, Rücklichter
  else { px(g, INK, 10, 5, 6, 7); px(g, '#9fd0ea', 11, 6, 5, 5); px(g, GOLD, 2, 5, 1, 2); px(g, GOLD, 2, 10, 1, 2); px(g, INK, 4, 2, 4, 2); px(g, INK, 4, 13, 4, 2); } // Front: Windschutzscheibe, Scheinwerfer
  if (hash(x, y, 541) < 0.6) px(g, t.n1, right ? 6 : 3, 4, 6, 2); // Schnee auf dem Blech
}
// Laterne: Mast mit Kopf (der Lichtkegel kommt in der Ansicht)
function lamp(g, t) {
  g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(10, 27, 12, 4);
  px(g, INK, 7, 3, 2, 12); px(g, '#8b939c', 7, 4, 1, 10); px(g, INK, 5, 14, 6, 2);
  px(g, INK, 4, 0, 8, 4); px(g, GOLD, 5, 1, 6, 2); px(g, '#ffffff', 6, 1, 2, 1);
}
// Absperrgitter für die Schlange: rot-weißer Balken auf Füßen, läuft mit der Reihe
function gitter(g, t, st, x, y) {
  const horiz = tileAt(st, x - 1, y) === 'T' || tileAt(st, x + 1, y) === 'T';
  g.save();
  if (!horiz) { g.translate(TILE, 0); g.rotate(Math.PI / 2); }
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 24, TILE, 4);
  px(g, INK, 0, 4, 16, 5); for (let k = 0; k < 16; k += 4) { px(g, '#B03B2B', k, 5, 2, 3); px(g, PAPER, k + 2, 5, 2, 3); }
  px(g, INK, 0, 9, 16, 1); for (let k = 1; k < 16; k += 3) px(g, '#8b939c', k, 9, 1, 4);
  px(g, INK, 0, 13, 16, 1); px(g, INK, 1, 13, 3, 2); px(g, INK, 12, 13, 3, 2);
  g.restore();
}
// Hallenboden: helle Bretter, Fugen, ab und zu eine blaue Feldlinie
function halle(g, t, x, y) {
  const r = k => hash(x, y, k + 550);
  px(g, t.f1, 0, 0, 16, 16);
  for (let k = 0; k < 4; k++) { if (r(k) < 0.45) px(g, t.f2, k * 4, 0, 4, 16); px(g, t.fd, k * 4, (Math.floor(r(k + 4) * 14) + x * 5) % 16, 4, 1); }
  for (let k = 0; k < 16; k += 4) { g.fillStyle = 'rgba(30,42,34,.08)'; g.fillRect(k * P, 0, P, TILE); }
  if (x % 7 === 3) { g.fillStyle = 'rgba(47,111,181,.5)'; g.fillRect(14, 0, 4, TILE); }
  if (y % 6 === 2) { g.fillStyle = 'rgba(47,111,181,.5)'; g.fillRect(0, 14, TILE, 4); }
}
// Studiowand: weiß mit blauem Streifen, vorn Sockel und ab und zu ein Trainingsplan (Zettel ohne Text). Kein Spiegel.
function gym(g, t, st, x, y) {
  const isW = (dx, dy) => tileAt(st, x + dx, y + dy) === '#', front = y + 1 < st.h && !isW(0, 1), r = k => hash(x, y, k + 560);
  px(g, t.w2, 0, 0, 16, 16); px(g, t.w1, 1, 1, 14, 5); px(g, t.w3, 0, 7, 16, 1);
  if (front) {
    px(g, t.w1, 0, 7, 16, 9); px(g, t.wf, 0, 9, 16, 2); px(g, t.w3, 0, 14, 16, 2);
    if (r(1) < 0.2) { px(g, INK, 5, 8, 6, 6); px(g, PAPER, 6, 9, 4, 4); px(g, '#C77D1E', 6, 9, 4, 1); px(g, t.w3, 7, 11, 2, 1); }
  }
  if (!isW(0, -1)) px(g, INK, 0, 0, 16, 1);
  if (!isW(-1, 0)) px(g, INK, 0, 0, 1, 16);
  if (!isW(1, 0)) px(g, INK, 15, 0, 1, 16);
  if (front) px(g, INK, 0, 15, 16, 1);
}
// Hantelbank (mit Scheiben) oder Umkleidebank mit Handtuch
function bank(g, t, x, y) {
  const r = k => hash(x, y, k + 570);
  g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(4, 26, 24, 4);
  if (r(1) < 0.5) {
    px(g, INK, 2, 5, 12, 7); px(g, t.v1, 3, 6, 10, 5); px(g, '#565e67', 3, 10, 10, 1);
    px(g, INK, 0, 2, 16, 2); px(g, t.v2, 1, 2, 14, 1); px(g, INK, 0, 0, 3, 6); px(g, '#B03B2B', 1, 1, 1, 4); px(g, INK, 13, 0, 3, 6); px(g, '#B03B2B', 14, 1, 1, 4);
    px(g, t.v2, 4, 12, 1, 3); px(g, t.v2, 11, 12, 1, 3);
  } else {
    px(g, INK, 1, 6, 14, 5); px(g, '#b98a56', 2, 7, 12, 3); px(g, '#7d5530', 2, 9, 12, 1); px(g, INK, 3, 11, 2, 4); px(g, INK, 11, 11, 2, 4);
    const c = ['#3FC1B0', '#E0A52B', '#F4E8C8'][Math.floor(r(2) * 3)]; px(g, INK, 5, 5, 6, 4); px(g, c, 6, 6, 4, 2);
  }
}
// Spind-Reihe: Türen mit Lüftungsschlitzen und Griff, eine steht manchmal offen
function spind(g, t, st, x, y) {
  const r = k => hash(x, y, k + 580), c = ['#5f7f9f', '#6b8fb0', '#587590'][Math.floor(r(1) * 3)];
  px(g, INK, 0, 0, 16, 16); px(g, '#3d4856', 1, 1, 14, 4);
  for (const ox of [1, 8]) { px(g, c, ox, 5, 7, 10); px(g, '#22262b', ox + 2, 6, 3, 1); px(g, '#22262b', ox + 2, 8, 3, 1); px(g, GOLD, ox + 5, 11, 1, 2); }
  px(g, INK, 7, 5, 1, 11); px(g, INK, 0, 15, 16, 1);
  if (r(2) < 0.15) { px(g, '#22262b', 9, 6, 5, 8); px(g, '#E0A52B', 10, 10, 3, 3); }
}
function spender(g, t) {
  g.fillStyle = 'rgba(30,42,34,.26)'; g.fillRect(8, 27, 16, 4);
  px(g, INK, 4, 6, 8, 10); px(g, '#f1efe9', 5, 7, 6, 8); px(g, '#2f6fb5', 6, 10, 1, 1); px(g, '#B03B2B', 9, 10, 1, 1);
  px(g, INK, 5, 0, 6, 7); px(g, '#9fd0ea', 6, 1, 4, 5); px(g, '#dff1fb', 6, 1, 1, 3);
}
// Lichtkegel einer Laterne (Kachel x, y) auf dem Boden: drei gelbe Scheiben, k = Helligkeit 0…1 (Flackern)
export function lampGlow(g, x, y, k = 1) {
  const cx = (x + 0.5) * TILE, cy = (y + 0.9) * TILE;
  for (const [r, a] of [[2.6, 0.07], [1.8, 0.08], [1.0, 0.1]]) { g.fillStyle = `rgba(242,201,76,${a * k})`; g.beginPath(); g.ellipse(cx, cy, r * TILE, r * TILE * 0.8, 0, 0, 2 * Math.PI); g.fill(); }
}
// Böller am Boden mit brennender Lunte: k = 0 frisch … 1 gleich knallt es
export function fuseSpark(g, x, y, t, k) {
  x = Math.round(x); y = Math.round(y);
  const len = Math.round(9 * (1 - k)), f = Math.floor(t / 60);
  g.fillStyle = INK; g.fillRect(x - 5, y - 4, 11, 9); g.fillStyle = '#B03B2B'; g.fillRect(x - 4, y - 3, 9, 7); g.fillStyle = GOLD; g.fillRect(x - 4, y - 1, 9, 2);
  g.fillStyle = INK; g.fillRect(x + 4, y - 6, 2 + len, 3); g.fillStyle = '#c9a24a'; g.fillRect(x + 5, y - 5, len, 1);
  const sx = x + 5 + len, sy = y - 5;
  for (let j = 0; j < 5; j++) { g.fillStyle = [GOLD, '#ffffff', '#E0A52B'][(f + j) % 3]; g.fillRect(Math.round(sx + (hash(f, j, 1) - 0.5) * 9), Math.round(sy + (hash(f, j, 2) - 0.5) * 9), 2, 2); }
}

// Eine Kachel malen (Ursprung = linke obere Ecke der Kachel). b = blocks(st) bei Themen mit Rand.
// Jahr 2027: Ein Thema darf eigene Kachelmaler mitbringen: t.paint = { wall, cover, deco, floor, water }(g, t, st, x, y, K) malt die
// Kachel ganz selbst (Ursprung = linke obere Ecke, 16×16 Kunst-Pixel über K.px). Liefert der Maler false, malt das Thema wie sonst.
const KIT = { px, hash, P, TILE };
function paintOwn(g, t, st, x, y, ch) {
  const f = ch === '#' ? t.paint.wall : ch === '~' ? t.paint.cover : ch === 'T' ? t.paint.deco : ch === 'W' ? t.paint.water : t.paint.floor;
  if (!f) return false;
  if (ch === '~' || ch === 'T') floor(g, t, st, x, y); // Boden unter Deckung und Deko
  return f(g, t, st, x, y, KIT) !== false;
}
function paintTile(g, t, st, b, x, y) {
  if (t.paint && paintOwn(g, t, st, x, y, st.tiles[y * st.w + x])) return;
  const i = y * st.w + x, ch = st.tiles[i], same = k => (dx, dy) => tileAt(st, x + dx, y + dy) === k, out = outside(st, t, x, y);
  const rowT = ch === 'T' && [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => same('T')(dx, dy)), hedgeT = rowT && !t.belt && !t.lamp && !t.locker;
  if (ch === '#') {
    const rim = !inner(st, x, y);
    if (t.wall === 'park') { if (rim) fence(g, t, x, y); else if (b.size[b.comp[i]] <= 8) container(g, t, st, x, y, b.comp[i]); else stall(g, t, st, x, y, b.comp[i]); }
    else if (t.wall === 'gym') gym(g, t, st, x, y);
    else if (t.wall === 'stall') { if (rim) { hedge(g, t, x, y, same('#'), true); snowCap(g, t, x, y); } else stall(g, t, st, x, y, b.comp[i]); }
    else if (t.wall === 'tapete') { if (rim && out) { hedge(g, t, x, y, same('#'), true); snowCap(g, t, x, y); } else tapete(g, t, st, x, y); }
    else if (t.wall === 'glass') glass(g, t, st, x, y);
    else if (!b) wall(g, t, st, x, y);
    else if (rim) hedge(g, t, x, y, same('#'), true);
    else house(g, t, st, x, y, t.wall === 'camp' && b.size[b.comp[i]] <= 8, b.comp[i]);
    if (st.winter && t.edge) snowCap(g, t, x, y, rim ? 2 : 4);
  } else if (ch === 'W' || ch === 'i' || (ch === 'V' && [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(([dx, dy]) => tileAt(st, x + dx, y + dy) === 'W').length >= 2)) {
    water(g, t, st, x, y);
    if (st.winter) frost(g, t, x, y);
    if (ch === 'i') iceplate(g, t, x, y);
  } else if (hedgeT) { hedge(g, t, x, y, same('T'), false); if (st.winter || t.fir) snowCap(g, t, x, y, 2); }
  else {
    floor(g, t, st, x, y);
    if (st.winter && out && ch !== 'P' && t.floor !== 'cobble' && t.floor !== 'asphalt') snowDust(g, t, x, y);
    if (ch === '~') { cover(g, t, st, x, y); if (st.winter && out) px(g, t.n1, 4, 1, 8, 2); }
    else if (ch === 'T') { if (t.lamp) { if (rowT) gitter(g, t, st, x, y); else lamp(g, t); } else if (t.locker) { if (rowT) spind(g, t, st, x, y); else spender(g, t); } else if (t.belt) belt(g, t, st, x, y); else if (t.wall === 'glass') plant(g, t); else { tree(g, t, x, y); if (st.winter && !t.fir) { px(g, t.n1, 4, 0, 7, 2); px(g, t.n1, 2, 3, 4, 1); px(g, t.n1, 10, 4, 4, 1); } } }
    else if (ch === 'Z') zoneMark(g, st, x, y);
    else if (ch === 'k') creak(g, t);
  }
}

// Statische Karte: Boden, Wände, Deckung, Plattform (q-pad über dem P-Block). Türen und Objekte zeichnet view.js.
// Große Karten (64×48) passen als ein Offscreen-Canvas (2048×1536); view.js kopiert pro Bild nur den sichtbaren Ausschnitt.
// v18: Das Canvas trägt Listen für die bewegte Deko der Ansicht: lights (Wandfronten mit Lichterkette), steam (Glühwein-Tische),
// outdoor (Uint8Array je Kachel: hier fällt Schnee), belts (Förderband). Plattform: mission.padArt statt q-pad, bei nofight eine Fußmatte.
// v21: Sehr große gemalte Karten (über 96×96 Kacheln) passen in kein einzelnes Canvas: Stücke zu CHUNK×CHUNK Kacheln,
// gemalt erst beim ersten Sichtbarwerden (paintChunk), view.js kopiert sie über blitMap.
const CHUNK = 32, CHUNK_ABOVE = 96 * 96;
export function paintMap(st, t) {
  t = { ...T0, ...t };
  if (st.mission?.bake) return bakedMap(st, t, st.mission.bake);
  const big = st.w * st.h > CHUNK_ABOVE;
  const c = big ? { chunked: true, width: st.w * TILE, height: st.h * TILE, chunks: new Map() } : document.createElement('canvas');
  if (!big) { c.width = st.w * TILE; c.height = st.h * TILE; }
  const g = big ? null : c.getContext('2d');
  if (g) g.imageSmoothingEnabled = false;
  const b = t.edge ? blocks(st) : null;
  Object.assign(c, { theme: t, blocks: b, lights: [], steam: [], belts: [], lamps: [], outdoor: new Uint8Array(st.w * st.h), st });
  const snow = t.out || (st.winter && t.edge), strings = t.lights || st.winter;
  for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
    const ch = st.tiles[y * st.w + x];
    if (g) { g.save(); g.translate(x * TILE, y * TILE); paintTile(g, t, st, b, x, y); g.restore(); }
    if (snow && ch !== '#' && outside(st, t, x, y)) c.outdoor[y * st.w + x] = 1;
    // Lichterkette: an jeder Wandfront (darunter offen), nicht am Kartenrand unten; Buden immer, sonst jede zweite Kachel dichter Reihen
    if (strings && ch === '#' && y + 1 < st.h && tileAt(st, x, y + 1) !== '#' && (t.wall === 'stall' ? inner(st, x, y) : hash(x, y, 300) < (t.wall === 'glass' ? 0.35 : 0.7))) c.lights.push({ x, y });
    if (t.cover === 'stehtisch' && ch === '~') c.steam.push({ x, y });
    if (t.belt && ch === 'T') c.belts.push({ x, y });
    if (t.lamp && ch === 'T' && ![[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => tileAt(st, x + dx, y + dy) === 'T')) c.lamps.push({ x, y, flicker: hash(x, y, 500) < 0.3 });
  }
  if (g) drawPads(g, st);
  return c;
}
function paintChunk(c, cx, cy) {
  const st = c.st, t = c.theme, cv = document.createElement('canvas'), x0 = cx * CHUNK, y0 = cy * CHUNK;
  cv.width = Math.min(CHUNK, st.w - x0) * TILE; cv.height = Math.min(CHUNK, st.h - y0) * TILE;
  const g = cv.getContext('2d');
  g.imageSmoothingEnabled = false;
  for (let y = y0; y < Math.min(st.h, y0 + CHUNK); y++) for (let x = x0; x < Math.min(st.w, x0 + CHUNK); x++) {
    g.save(); g.translate((x - x0) * TILE, (y - y0) * TILE); paintTile(g, t, st, c.blocks, x, y); g.restore();
  }
  g.translate(-x0 * TILE, -y0 * TILE); drawPads(g, st);
  return cv;
}
// ---------- v22: gebackene Karte (Ibiza-Welt) ----------
// mission.bake = { dir, chunk, levels, top: { Stufe: [y*100+x, …] }, v }. Je Ebene (base unter, top über den Figuren) und Stufe (0 = volle
// Auflösung, jede weitere halbiert) Bildstücke von chunk Pixeln. c.scale (Gerätepixel je Weltpixel) setzt die Ansicht vor jedem Bild.
// Laden (v23, „Teile laden beim Zoomen nicht“): Warteschlange mit höchstens BAKED_PAR Anfragen gleichzeitig, das zuletzt Gebrauchte zuerst;
// ein Fehler ist nie endgültig (Neuversuch mit wachsender Pause), laufende Anfragen werden nicht abgebrochen (viele Abbrüche lassen den
// Server die Verbindung schließen und reißen die übrigen mit). Die gröbste Stufe lädt vor dem Start ganz (c.ready) und bleibt, daraus füllt
// jede Lücke; beim Herauszoomen füllen zusätzlich die schon geladenen feineren Stücke.
const BAKED_KEEP = 64, BAKED_PAR = 6;
export const BAKED_REV = 6; // Stand des Laders, steht mit dem Kartenstand klein unten links (view.js): Bildschirmfotos zeigen, welcher Code läuft
function bakedMap(st, t, bake) {
  const c = { baked: true, chunked: true, width: st.w * TILE, height: st.h * TILE, bake, tiles: new Map(), queue: [], busy: 0, blank: 0, scale: 1,
    theme: t, blocks: null, lights: [], steam: [], belts: [], lamps: [], outdoor: null, st };
  const L = bake.levels - 1, S = bake.chunk << L, first = [];
  for (let cy = 0; cy * S < c.height; cy++) for (let cx = 0; cx * S < c.width; cx++) for (const layer of ['base', 'ppl', 'top']) {
    const e = bakedTile(c, layer, L, cx, cy);
    e.keep = true; if (e.p) first.push(e.p);
  }
  c.ready = Promise.all(first);
  return c;
}
// Bild holen, dekodieren, prüfen. Jede Antwort außer 200 ist ein Fehler mit Neuversuch, auch 404: angefragt wird nur, was es laut bake
// gibt, und beim Veröffentlichen fehlt eine Datei schon mal kurz.
// v23 (Sebis Handy, Firefox Android, privater Tab): manche deckenden Stücke waren „geladen“, zeichneten aber nichts, mit <img> wie mit
// ImageBitmap, jedes Mal andere. Darum gilt ein Stück erst als da, wenn bakedProbe es über denselben Weg wie die Karte (drawImage in
// ein beschleunigtes Canvas) wirklich gezeichnet gesehen hat; sonst wird neu dekodiert. Gezeichnet wird das Bild selbst: Kopien in
// Software-Canvas (Stand 5) gaben auf demselben Handy Streifen an den Stückgrenzen.
async function bakedLoad(c, e) {
  const r = await fetch(e.url);
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const blob = await r.blob();
  for (let i = 0; i < 4; i++) {
    const im = await bakedDecode(blob, i % 2 === 1);
    if (bakedProbe(im, e.opaque)) return im;
    bakedFree(im);
    c.blank++; // steht in der Statuszeile: so oft kam ein Bild leer an
    await new Promise(res => setTimeout(res, 120 * (i + 1)));
  }
  throw new Error('Bild leer');
}
async function bakedDecode(blob, viaImg) {
  if (!viaImg && typeof createImageBitmap === 'function') { try { return await createImageBitmap(blob); } catch { /* unten als <img> */ } }
  const im = new Image(), u = URL.createObjectURL(blob);
  try { im.src = u; await im.decode(); } finally { URL.revokeObjectURL(u); }
  return im;
}
// Zeichnet das Bild verkleinert in ein frisches Canvas (320 px: groß genug, dass Firefox und Chrome es auf der Grafikkarte führen) und
// liest zurück: deckende Stücke (base) müssen überall deckend ankommen, die Deck-Ebene irgendwo sichtbar. false = es kam nichts oder
// nur ein Teil an.
const PROBE = 320;
function bakedProbe(im, opaque) {
  if (typeof document === 'undefined') return true; // Tests ohne Browser
  const cv = document.createElement('canvas');
  cv.width = cv.height = PROBE;
  let ok = true;
  try {
    const g = cv.getContext('2d');
    g.drawImage(im, 0, 0, im.width, im.height, 0, 0, PROBE, PROBE);
    const d = g.getImageData(0, 0, PROBE, PROBE).data;
    if (opaque) { for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { ok = false; break; } } // 7 teilt 320 nicht: wandert durch alle Spalten
    else { ok = false; for (let i = 3; i < d.length; i += 4) if (d[i]) { ok = true; break; } }
  } catch { ok = true; } // Auslesen gesperrt: ungeprüft nehmen
  cv.width = cv.height = 0;
  return ok;
}
const bakedFree = im => { if (im?.close) im.close(); };
// Karte wird nicht mehr gebraucht (Wechsel ins Gebäude und zurück): Bilder sofort freigeben, nicht auf die Speicherbereinigung warten
export function bakedDrop(c) {
  if (!c?.baked) return;
  for (const e of c.tiles.values()) { e.gone = true; bakedFree(e.im); e.im = null; e.ok = false; }
  c.tiles.clear(); c.queue = [];
}
function bakedPump(c) {
  while (c.busy < BAKED_PAR && c.queue.length) {
    let k = 0;
    for (let i = 1; i < c.queue.length; i++) { const a = c.queue[i], b = c.queue[k]; if ((a.keep ? Infinity : a.used) > (b.keep ? Infinity : b.used)) k = i; }
    const e = c.queue.splice(k, 1)[0];
    if (e.gone) continue;
    c.busy++;
    bakedLoad(c, e).then(im => {
      if (e.gone) { bakedFree(im); return; }
      e.im = im; e.ok = true; e.err = null;
      e.done();
    }, err => { // Netz weg, Verbindung geschlossen, 4xx/5xx, Bild nicht lesbar: später wieder, nie aufgeben
      e.tries++; e.err = String(err?.message || err);
      c.lastErr = `${e.url.split('/').pop().split('?')[0]}: ${e.err}`;
      setTimeout(() => { if (!e.gone) { c.queue.push(e); bakedPump(c); } }, Math.min(e.keep ? 2000 : 8000, 300 * 2 ** e.tries));
    }).finally(() => { c.busy--; bakedPump(c); });
  }
}
const bakedKey = (layer, L, cx, cy) => `${layer}/${L}/${cx}/${cy}`;
// Stück holen und als gebraucht merken; peek = nur wenn schon angefragt (löst kein Laden aus)
function bakedTile(c, layer, L, cx, cy, peek = false) {
  const key = bakedKey(layer, L, cx, cy);
  let e = c.tiles.get(key);
  if (!e) {
    if (peek) return null;
    if (layer !== 'base' && !(c.bake[layer]?.[L] || []).includes(cy * 100 + cx)) e = { none: true }; // top und obj gibt es nur, wo etwas steht
    else {
      e = { im: null, ok: false, tries: 0, t0: performance.now(), opaque: layer === 'base', url: `${c.bake.dir}/${layer}-${L}-${cx}-${cy}.webp?v=${c.bake.v}` };
      e.p = new Promise(res => { e.done = res; });
      e.used = performance.now();
      c.queue.push(e); bakedPump(c);
    }
    c.tiles.set(key, e);
  }
  e.used = performance.now();
  return e;
}
function blitBaked(g, c, layer, sx, sy, sw, sh) {
  const B = c.bake, L0 = Math.max(0, Math.min(B.levels - 1, Math.floor(Math.log2(1 / Math.max(0.01, c.scale)) + 0.25))), S = B.chunk << L0;
  const smooth = g.imageSmoothingEnabled;
  g.imageSmoothingEnabled = c.scale < 1 || Math.abs(c.scale - Math.round(c.scale)) > 0.02; // nur bei krummen Maßstäben weich (Zwei-Finger-Zoom)
  let n = 0;
  const now = performance.now();
  if (layer === 'base' && L0 < B.levels - 1) { // Unterlage: die gröbste Stufe unter allem, dann zeigt keine Naht und kein fehlendes Stück den Hintergrund
    const LT = B.levels - 1, ST = B.chunk << LT, f = 1 << LT;
    for (let py = Math.floor(sy / ST); py * ST < sy + sh; py++) for (let px = Math.floor(sx / ST); px * ST < sx + sw; px++) {
      const p = bakedTile(c, 'base', LT, px, py);
      if (!p.ok) continue;
      const x0 = Math.max(sx, px * ST), y0 = Math.max(sy, py * ST), x1 = Math.min(sx + sw, px * ST + p.im.width * f), y1 = Math.min(sy + sh, py * ST + p.im.height * f);
      if (x1 > x0 && y1 > y0) g.drawImage(p.im, (x0 - px * ST) / f, (y0 - py * ST) / f, (x1 - x0) / f, (y1 - y0) / f, x0, y0, x1 - x0, y1 - y0);
    }
  }
  for (let cy = Math.floor(sy / S); cy * S < sy + sh; cy++) for (let cx = Math.floor(sx / S); cx * S < sx + sw; cx++) {
    n++;
    const e = bakedTile(c, layer, L0, cx, cy);
    if (e.ok) {
      g.drawImage(e.im, cx * S, cy * S, e.im.width << L0, e.im.height << L0);
      // Nachprüfung im Betrieb: jedes sichtbare Stück alle 8 s, höchstens eins je 700 ms. Zeichnet es nicht mehr, lädt es neu.
      if (now - (e.chk || e.t0) > 8000 && now - (c.chkAt || 0) > 700) {
        c.chkAt = e.chk = now;
        if (!bakedProbe(e.im, e.opaque)) { c.blank++; bakedFree(e.im); e.im = null; e.ok = false; c.queue.push(e); bakedPump(c); }
      }
      continue;
    }
    if (e.none) continue;
    // noch nicht da: nächstgröbere geladene Stufe, nur der Ausschnitt dieses Stücks …
    let hit = false;
    for (let L = L0 + 1; L < B.levels; L++) {
      const k = L - L0, px = cx >> k, py = cy >> k, p = bakedTile(c, layer, L, px, py, L < B.levels - 1);
      if (!p?.ok) continue;
      const cs = B.chunk >> k, ox = (cx - (px << k)) * cs, oy = (cy - (py << k)) * cs, w = Math.min(cs, p.im.width - ox), h = Math.min(cs, p.im.height - oy);
      if (w > 0 && h > 0) g.drawImage(p.im, ox, oy, w, h, cx * S, cy * S, w << L, h << L);
      hit = true;
      break;
    }
    // … ist gar nichts geladen (Netz weg), die Fläche aus den Kartendaten füllen: Sand, Wasser, Gebäude als Farbfelder, nie ein Loch
    if (!hit && layer === 'base') {
      c.rough ||= typeof document === 'undefined' ? null : paintMini(c.st, c.theme, 2);
      const k = 2 / TILE, w = Math.min(S, c.width - cx * S), h = Math.min(S, c.height - cy * S);
      if (c.rough && w > 0 && h > 0) g.drawImage(c.rough, cx * S * k, cy * S * k, w * k, h * k, cx * S, cy * S, w, h);
    }
    // … und darüber die feineren Stücke, die vom Hineinzoomen noch da sind
    if (L0 > 0) for (let j = 0; j < 4; j++) {
      const qx = cx * 2 + (j & 1), qy = cy * 2 + (j >> 1), q = bakedTile(c, layer, L0 - 1, qx, qy, true);
      if (q?.ok) g.drawImage(q.im, qx * (S >> 1), qy * (S >> 1), q.im.width << (L0 - 1), q.im.height << (L0 - 1));
    }
  }
  g.imageSmoothingEnabled = smooth;
  const keep = Math.max(BAKED_KEEP, 3 * n + 16); // große Bildschirme brauchen mehr, als die feste Grenze hergibt
  if (c.tiles.size > keep + 24) { // die am längsten ungenutzten Stücke freigeben; was gerade lädt, lädt zu Ende und wird dann verworfen
    const old = [...c.tiles].filter(([, e]) => !e.keep).sort((a, b) => a[1].used - b[1].used).slice(0, c.tiles.size - keep);
    for (const [k, e] of old) { e.gone = true; bakedFree(e.im); e.im = null; e.ok = false; e.done?.(); c.tiles.delete(k); }
    c.queue = c.queue.filter(e => !e.gone);
  }
}
// Ladestand für die Anzeige: wie viele gerade gebrauchte Stücke fehlen, seit wann, letzter Fehler
export function bakedStats(c) {
  const now = performance.now();
  let wait = 0, age = 0;
  for (const e of c.tiles.values()) if (e.url && !e.ok && now - e.used < 400) { wait++; age = Math.max(age, now - e.t0); }
  return { wait, age, err: wait ? c.lastErr || '' : '', blank: c.blank, v: c.bake.v, rev: BAKED_REV };
}
// Vor dem ersten Bild: die Stücke des Ausschnitts (Weltpixel) in der Stufe des Maßstabs anfragen; Promise, wenn sie da sind
export function bakedWarm(c, sx, sy, sw, sh, scale) {
  if (!c?.baked) return Promise.resolve();
  const B = c.bake, L0 = Math.max(0, Math.min(B.levels - 1, Math.floor(Math.log2(1 / Math.max(0.01, scale)) + 0.25))), S = B.chunk << L0, ps = [];
  for (let cy = Math.max(0, Math.floor(sy / S)); cy * S < Math.min(c.height, sy + sh); cy++) for (let cx = Math.max(0, Math.floor(sx / S)); cx * S < Math.min(c.width, sx + sw); cx++)
    for (const layer of ['base', 'ppl', 'top']) { const e = bakedTile(c, layer, L0, cx, cy); if (e.p) ps.push(e.p); }
  return Promise.all([c.ready, ...ps]);
}
// Deck-Ebene (Baumkronen, Schirme) über den Figuren
export function blitTop(g, c, sx, sy, sw, sh) { if (c?.baked) blitBaked(g, c, 'top', sx, sy, sw, sh); }
// v27: Ebene obj = alles Hohe (Autos, Laternen, Hecken, Tische, Leute) noch einmal einzeln; kommt über das Flutwasser, damit es herausragt
export function blitObj(g, c, sx, sy, sw, sh) { if (c?.baked && c.bake.obj) blitBaked(g, c, 'obj', sx, sy, sw, sh); }
// v30: Ebene ppl = die Menschen der Kulisse (Badende, Liegende, Stehende, Theaterpublikum). Das Grundbild ist menschenleer; die Ansicht
// zeichnet sie nur bei gutem Wetter darüber (bei Regen gehen alle).
export function blitPpl(g, c, sx, sy, sw, sh) { if (c?.baked && c.bake.ppl) blitBaked(g, c, 'ppl', sx, sy, sw, sh); }
// Übersichtskarte aus der gröbsten Stufe; null, solange die noch lädt
export function bakedMini(c, s) {
  const B = c.bake, L = B.levels - 1, S = B.chunk << L, st = c.st, cv = document.createElement('canvas');
  cv.width = st.w * s; cv.height = st.h * s;
  const g = cv.getContext('2d'), k = s / TILE;
  for (const layer of ['base', 'top']) for (let cy = 0; cy * S < c.height; cy++) for (let cx = 0; cx * S < c.width; cx++) {
    const e = bakedTile(c, layer, L, cx, cy);
    if (e.none) continue;
    if (!e.ok) return null;
    g.drawImage(e.im, cx * S * k, cy * S * k, (e.im.width << L) * k, (e.im.height << L) * k);
  }
  return cv;
}

// Sichtbaren Ausschnitt (Pixel der Gesamtkarte) der statischen Karte zeichnen, auch gestückelt
export function blitMap(g, c, sx, sy, sw, sh) {
  if (c.baked) { blitBaked(g, c, 'base', sx, sy, sw, sh); g.save(); drawPads(g, c.st); g.restore(); return; }
  if (!c.chunked) { g.drawImage(c, sx, sy, sw, sh, sx, sy, sw, sh); return; }
  const S = CHUNK * TILE;
  for (let cy = Math.floor(sy / S); cy * S < sy + sh; cy++) for (let cx = Math.floor(sx / S); cx * S < sx + sw; cx++) {
    const k = cy * 1000 + cx;
    if (!c.chunks.has(k)) c.chunks.set(k, paintChunk(c, cx, cy));
    g.drawImage(c.chunks.get(k), cx * S, cy * S);
  }
}
function drawPads(g, st) {
  if (st.pads.length) {
    const xs = st.pads.map(p => p.x), ys = st.pads.map(p => p.y);
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    const art = st.mission?.padArt, pad = art ? img(`art/${art}.png`) : st.mission?.nofight ? null : img('art/q-pad.png');
    if (pad && art) { const s = Math.min(w, h) * TILE + 8; g.drawImage(pad, x0 * TILE + (w * TILE - s) / 2, y0 * TILE + (h * TILE - s) / 2, s, s); }
    else if (pad) g.drawImage(pad, x0 * TILE - 4, y0 * TILE - 4, w * TILE + 8, h * TILE + 8);
    else if (st.mission?.nofight) { // Fußmatte: Start und Ziel ohne Untertasse
      g.fillStyle = INK; g.fillRect(x0 * TILE + 2, y0 * TILE + 2, w * TILE - 4, h * TILE - 4);
      g.fillStyle = '#8a5d36'; g.fillRect(x0 * TILE + 4, y0 * TILE + 4, w * TILE - 8, h * TILE - 8);
      g.fillStyle = '#b0824e'; for (let k = 8; k < w * TILE - 8; k += 6) g.fillRect(x0 * TILE + k, y0 * TILE + 8, 2, h * TILE - 16);
      g.fillStyle = GOLD; g.fillRect(x0 * TILE + 6, y0 * TILE + 6, w * TILE - 12, 2); g.fillRect(x0 * TILE + 6, (y0 + h) * TILE - 8, w * TILE - 12, 2);
    } else { g.fillStyle = '#9aa0a6'; g.fillRect(x0 * TILE, y0 * TILE, w * TILE, h * TILE); }
  }
}
// Kachel (und ihre Nachbarn, wegen der Ränder) neu malen: gebrochenes Eis
export function repaintTiles(c, st, x, y) {
  if (c.baked) return;
  if (c.chunked) { for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [0, -1], [0, 1]]) c.chunks.delete(Math.floor((y + dy) / CHUNK) * 1000 + Math.floor((x + dx) / CHUNK)); return; }
  const g = c.getContext('2d');
  for (let ty = y - 1; ty <= y + 1; ty++) for (let tx = x - 1; tx <= x + 1; tx++) {
    if (tx < 0 || ty < 0 || tx >= st.w || ty >= st.h || st.tiles[ty * st.w + tx] === 'P') continue;
    g.save(); g.translate(tx * TILE, ty * TILE); g.clearRect(0, 0, TILE, TILE);
    paintTile(g, c.theme, st, c.blocks, tx, ty);
    g.restore();
  }
}

// Objekt-Platzhalter, solange art/<name>.png fehlt: Karton mit Band in einer Farbe aus dem Namen
export function placeholder(g, x, y, s, name = '') {
  let h = 0;
  for (let k = 0; k < name.length; k++) h = (h * 31 + name.charCodeAt(k)) >>> 0;
  const c = BOXES[h % BOXES.length], x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2), u = Math.max(2, Math.round(s / 12));
  g.fillStyle = INK; g.fillRect(x0, y0 + u, s, s - u);
  g.fillStyle = '#c99f68'; g.fillRect(x0 + u, y0 + 2 * u, s - 2 * u, s - 3 * u);
  g.fillStyle = '#a47b48'; g.fillRect(x0 + u, y0 + s - 3 * u, s - 2 * u, 2 * u);
  g.fillStyle = c; g.fillRect(Math.round(x - u), y0 + 2 * u, 2 * u, s - 3 * u); g.fillRect(x0 + u, Math.round(y - u / 2), s - 2 * u, 2 * u);
  g.fillStyle = PAPER; g.fillRect(x0 + 2 * u, y0 + 3 * u, 2 * u, u);
}
// Lichterkette an einer Wandfront (Kachel x, y): Draht mit Durchhang, vier Birnen, Lauflicht
const BULBS = ['#E0634C', '#F2C94C', '#5BB55A', '#5c9fcf'];
export function lightString(g, x, y, t) {
  const x0 = x * TILE, y0 = y * TILE + 21, step = Math.floor(t / 240);
  g.fillStyle = INK;
  for (let k = 0; k < 8; k++) g.fillRect(x0 + k * 4, y0 + (k % 4 === 1 || k % 4 === 2 ? 2 : 0), 4, 1);
  for (let k = 0; k < 4; k++) {
    const on = (k + x * 4 + step) % 4 === 0, bx = x0 + 2 + k * 8, by = y0 + (k % 2 ? 3 : 2);
    g.fillStyle = INK; g.fillRect(bx - 1, by - 1, 5, 5);
    g.globalAlpha = on ? 1 : 0.55; g.fillStyle = BULBS[(k + x) % 4]; g.fillRect(bx, by, 3, 3);
    if (on) { g.globalAlpha = 0.28; g.fillRect(bx - 3, by - 3, 9, 9); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(bx, by, 1, 1); }
    g.globalAlpha = 1;
  }
}
// Dampf über einem Glühwein-Tisch
export function steam(g, x, y, t) {
  g.fillStyle = PAPER;
  for (let j = 0; j < 4; j++) {
    const ph = (t / 1500 + j / 4 + hash(x, y, 7)) % 1;
    g.globalAlpha = 0.7 * (1 - ph);
    g.fillRect(Math.round(x + (j % 2 ? 4 : -5) + Math.sin(ph * 6 + j) * 3), Math.round(y - ph * 20), 2 + (ph > 0.5 ? 1 : 0), 2 + (ph > 0.5 ? 1 : 0));
  }
  g.globalAlpha = 1;
}
// Schneeflocken über einer Außenkachel: zwei bis drei je Kachel, jede fällt in ihrer Spalte und pendelt
export function snowfall(g, x, y, t) {
  g.fillStyle = '#ffffff';
  for (let j = 0; j < 3; j++) {
    const h = hash(x, y, j + 400);
    if (h < 0.3) continue;
    const ph = (t / (2600 + h * 2200) + hash(x, y, j + 410)) % 1, big = h > 0.8;
    g.globalAlpha = 0.55 + 0.4 * h;
    g.fillRect(Math.round(x * TILE + hash(x, y, j + 420) * 28 + Math.sin(t / 700 + h * 9) * 3), Math.round(y * TILE + ph * TILE), big ? 3 : 2, big ? 3 : 2);
  }
  g.globalAlpha = 1;
}
// Paket, das über ein Förderband-Feld wandert
export function parcel(g, x, y, t) {
  const ph = (t / 2400 + hash(x, y, 9)) % 1;
  if (hash(x, y, 10) < 0.5) return;
  const px0 = Math.round(x * TILE + ph * TILE - 5), py0 = y * TILE + 11;
  g.fillStyle = INK; g.fillRect(px0, py0, 10, 10); g.fillStyle = '#c99f68'; g.fillRect(px0 + 1, py0 + 1, 8, 8); g.fillStyle = PAPER; g.fillRect(px0 + 4, py0 + 1, 2, 8);
}
// ---------- v18: festliche Deko über den alten Figuren (festive), nie über echten Gesichtern ----------
// Weihnachtsmütze auf den Kopf eines Sprites: (x, y) = Kopfmitte oben
export function santaHat(g, x, y, flip = false) {
  x = Math.round(x); y = Math.round(y);
  const d = flip ? -1 : 1;
  g.fillStyle = INK; g.fillRect(x - 7, y - 2, 14, 5); g.fillRect(x - 5, y - 7, 10, 6); g.fillRect(x - 2 + d * 3, y - 10, 7, 5);
  g.fillStyle = '#B03B2B'; g.fillRect(x - 4, y - 6, 8, 5); g.fillRect(x - 1 + d * 3, y - 9, 5, 4);
  g.fillStyle = PAPER; g.fillRect(x - 6, y - 1, 12, 3); g.fillRect(x + d * 6 - 1, y - 10, 3, 3);
}
// Lichterkette um eine Drohne: blinkende Punkte auf einer Ellipse
export function lightRing(g, x, y, t, r = 15) {
  const step = Math.floor(t / 200);
  for (let k = 0; k < 8; k++) {
    const a = k / 8 * 2 * Math.PI, bx = Math.round(x + Math.cos(a) * r), by = Math.round(y + Math.sin(a) * r * 0.45);
    g.fillStyle = INK; g.fillRect(bx - 2, by - 2, 4, 4);
    g.globalAlpha = (k + step) % 3 === 0 ? 1 : 0.5; g.fillStyle = BULBS[k % 4]; g.fillRect(bx - 1, by - 1, 2, 2); g.globalAlpha = 1;
  }
}
// Weihnachtspulli: rot-grünes Zickzack-Band über dem Bauch
export function sweater(g, x, y) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = INK; g.fillRect(x - 8, y + 2, 16, 8);
  g.fillStyle = '#B03B2B'; g.fillRect(x - 7, y + 3, 14, 6);
  g.fillStyle = PAPER; for (let k = -6; k < 6; k += 4) { g.fillRect(x + k, y + 5, 2, 1); g.fillRect(x + k + 2, y + 6, 2, 1); }
  g.fillStyle = '#2F6B4F'; g.fillRect(x - 7, y + 8, 14, 1);
}
// Rüther als Hindernis: echtes Gesicht im roten Rahmen mit Ecken (kein Seltenheitsrahmen, nichts über dem Gesicht)
export const FOE_FRAME = '#B03B2B';
export function foeFace(g, face, x, y, size) {
  const s = Math.round(size), x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2);
  g.fillStyle = INK;
  for (const [cx, cy] of [[x0 - 3, y0 - 3], [x0 + s - 3, y0 - 3], [x0 - 3, y0 + s - 3], [x0 + s - 3, y0 + s - 3]]) g.fillRect(cx, cy, 6, 6);
  faceFrame(g, face, x, y, size, null, { color: FOE_FRAME });
  g.fillStyle = GOLD;
  for (const [cx, cy] of [[x0 - 2, y0 - 2], [x0 + s - 2, y0 - 2], [x0 - 2, y0 + s - 2], [x0 + s - 2, y0 + s - 2]]) g.fillRect(cx, cy, 4, 4);
}
// Ofen-Anzeige: Dinonugget von blass über goldbraun bis verbrannt (k = 0 frisch … 1 verbrannt)
export function nuggetColor(k) {
  const stops = [[0, [239, 226, 189]], [0.45, [224, 165, 43]], [0.8, [154, 92, 30]], [1, [42, 26, 16]]];
  let a = stops[0], b = stops[stops.length - 1];
  for (let i = 0; i + 1 < stops.length; i++) if (k >= stops[i][0] && k <= stops[i + 1][0]) { a = stops[i]; b = stops[i + 1]; }
  const f = b[0] === a[0] ? 0 : (Math.max(0, Math.min(1, k)) - a[0]) / (b[0] - a[0]);
  return `rgb(${a[1].map((v, i) => Math.round(v + (b[1][i] - v) * f)).join(',')})`;
}

// Tür in waagrechter Wand (Wand links/rechts)?
export const doorHoriz = (st, d) => tileAt(st, d.x - 1, d.y) === '#' || tileAt(st, d.x + 1, d.y) === '#';

// Tür: k = 0 zu … 1 offen; locked zeigt die rote Lampe, öffnend blinkt sie gelb, offen grün
export function drawDoor(g, t, d, horiz, k, locked, now, shut = false) {
  g.save();
  g.translate(d.x * TILE, d.y * TILE);
  if (!horiz) { g.translate(TILE, 0); g.rotate(Math.PI / 2); }
  const half = Math.round(8 * (1 - k)); // Flügelbreite in Kunst-Pixeln
  px(g, INK, 0, 5, 1, 6); px(g, INK, 15, 5, 1, 6); // Zarge
  if (half > 0) {
    for (const [x0, w] of [[0, half], [16 - half, half]]) {
      px(g, INK, x0, 5, w, 6); px(g, t.d1, x0, 6, w, 3); px(g, t.d2, x0, 9, w, 1);
      if (w > 2) px(g, t.d2, x0 + (x0 ? 1 : w - 2), 7, 1, 2);
    }
  }
  const lamp = locked && k === 0 ? '#E0634C' : shut ? '#9AA0A6' : k < 1 ? (Math.floor(now / 120) % 2 ? GOLD : '#7a6a2a') : '#5BB55A';
  if (locked || k < 1) { px(g, INK, 7, 3, 2, 2); px(g, lamp, 7, 3, 2, 2); }
  g.restore();
}

// Echtes Gesicht im Seltenheitsrahmen (eckig): Mitte x/y, size = Außenmaß in Weltpixeln
export function faceFrame(g, face, x, y, size, rarity, { grey = false, src = '', color = null } = {}) {
  const s = Math.round(size), x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2);
  g.fillStyle = INK; g.fillRect(x0 - 1, y0 - 1, s + 2, s + 2);
  g.fillStyle = color || RARITY_COLOR[rarity] || RARITY_COLOR.normal; g.fillRect(x0, y0, s, s);
  const im = grey ? variant(src, 'grey') : face;
  g.fillStyle = '#E8D7A8'; g.fillRect(x0 + 2, y0 + 2, s - 4, s - 4);
  if (im) { g.imageSmoothingEnabled = true; g.drawImage(im, x0 + 2, y0 + 2, s - 4, s - 4); g.imageSmoothingEnabled = false; }
}

// Echte Gesichter auffächern (§0): Punkte ps (Kacheln), die sich in x UND y näher als S sind, rücken entlang ihrer
// Verbindungslinie auseinander, bis max(|dx|, |dy|) = S (Gesicht 28 px); jeder bleibt auf seiner Seite, nichts springt durch.
// Genau übereinander: kleinerer Index links. Mehrere Runden, damit auch drei dicht an dicht frei stehen. Ändert und liefert ps
export function fan(ps, S) {
  for (let n = 0; n < 8; n++) for (let a = 0; a < ps.length; a++) for (let b = a + 1; b < ps.length; b++) {
    const dx = ps[b].x - ps[a].x, dy = ps[b].y - ps[a].y, m = Math.max(Math.abs(dx), Math.abs(dy));
    if (m >= S) continue;
    if (m < 1e-6) { ps[a].x -= S / 2; ps[b].x += S / 2; continue; }
    const k = (S / m - 1) / 2;
    ps[a].x -= dx * k; ps[a].y -= dy * k; ps[b].x += dx * k; ps[b].y += dy * k;
  }
  return ps;
}

// Pixel-Bitmaps für Herzen und Sterne (1 = Pixel)
const BITMAPS = { heart: ['01010', '11111', '11111', '01110', '00100'], star: ['00100', '01110', '11011', '01110', '00100'], spark: ['10001', '01010', '00100', '01010', '10001'], plus: ['00100', '00100', '11111', '00100', '00100'], vein: ['01010', '11011', '00000', '11011', '01010'] };
export function bitmap(g, kind, x, y, s, color) {
  const b = BITMAPS[kind];
  g.fillStyle = color;
  for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) if (b[r][c] === '1') g.fillRect(Math.round(x + (c - 2.5) * s), Math.round(y + (r - 2.5) * s), Math.ceil(s), Math.ceil(s));
}

// Sprechblase im Bildschirmraum: Papier, Ink-Rand, Zipfel unten mittig auf (x,y); head = Kopf-Oberkante des Sprechers (y)
// avoid: Gesichter und schon gezeichnete Blasen; überlappt die neue, rutscht sie darüber (nie über den oberen Rand)
// und zeigt statt des Zipfels einen Pixel-Stiel bis zum Sprecher, damit sie nicht wie der Spruch eines anderen aussieht.
// phase 'stem' | 'box': nur Stiel bzw. nur Kasten zeichnen (Anordnung und avoid wie sonst), view.js malt erst alle Stiele
export function bubble(g, x, y, text, { maxW = 170, font = '800 12px Nunito, system-ui, sans-serif', bg = PAPER, fg = INK, vw = 9999, avoid = [], head = y, phase = '' } = {}) {
  g.font = font;
  const words = String(text).split(' '), lines = [];
  let cur = '';
  for (const w of words) { const t2 = cur ? `${cur} ${w}` : w; if (g.measureText(t2).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t2; }
  if (cur) lines.push(cur);
  const lh = 15, w = Math.ceil(Math.max(...lines.map(l => g.measureText(l).width))) + 14, h = lines.length * lh + 8;
  const bx = Math.round(Math.max(4, Math.min(vw - w - 4, x - w / 2))), by0 = Math.round(y - h - 8);
  let by = by0;
  for (let k = 0; k < 6; k++) {
    const hit = avoid.find(r => bx < r.x + r.w + 4 && bx + w + 4 > r.x && by < r.y + r.h + 4 && by + h + 4 > r.y);
    if (!hit) break;
    by = hit.y - h - 6;
  }
  by = Math.max(4, by);
  avoid.push({ x: bx, y: by, w, h });
  const tx = Math.round(Math.max(bx + 6, Math.min(bx + w - 10, x - 2)));
  const sh = Math.round(head - by - h);
  if (phase !== 'box' && by !== by0 && sh > 4) { // Stiel bis auf den Kopf (Ink außen, Papier innen), seitlich an fremden Gesichtern vorbei
    const f = avoid.find(r => r.y + r.h > by + h && r.y < head - 4 && tx + 3 > r.x && tx - 1 < r.x + r.w);
    const sx = !f ? tx : Math.round(Math.max(bx + 2, Math.min(bx + w - 6, x < f.x + f.w / 2 ? f.x - 5 : f.x + f.w + 2)));
    const fy = by + h + sh - 4, x0 = Math.min(sx, tx), x1 = Math.max(sx, tx);
    g.fillStyle = INK; g.fillRect(sx - 1, by + h, 4, sh); g.fillRect(x0 - 3, fy, x1 - x0 + 8, 4);
    g.fillStyle = bg; g.fillRect(sx, by + h, 2, sh - 3); g.fillRect(x0 - 1, fy + 1, x1 - x0 + 4, 2);
  }
  if (phase === 'stem') return;
  g.fillStyle = INK; g.fillRect(bx - 2, by - 2, w + 4, h + 4); g.fillRect(bx + 2, by + 2, w + 4, h + 4);
  g.fillStyle = bg; g.fillRect(bx, by, w, h);
  if (by === by0) {
    g.fillStyle = INK; g.fillRect(tx - 2, by + h, 8, 4); g.fillRect(tx, by + h + 4, 4, 4);
    g.fillStyle = bg; g.fillRect(tx, by + h, 4, 4);
  }
  g.fillStyle = fg; g.textBaseline = 'top'; g.textAlign = 'left';
  lines.forEach((l, i) => g.fillText(l, bx + 7, by + 5 + i * lh));
}

// Gedithertes Muster (2 Farben im 2-px-Schachbrett) für Gas und Kegel-Kanten
export function dither(g, a, b) {
  const c = document.createElement('canvas');
  c.width = c.height = 4;
  const x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 4, 4);
  x.fillStyle = b; x.fillRect(0, 0, 2, 2); x.fillRect(2, 2, 2, 2);
  return g.createPattern(c, 'repeat');
}

// ---------- v9: Minikarte und animierte Requisiten (t = Zeit in ms) ----------
// Minikarte: eine Farbe je Kachel, s px pro Kachel; Ziele, Figuren und Kamera malt view.js darüber
export function paintMini(st, t, s) {
  t = { ...T0, ...t };
  const c = document.createElement('canvas');
  c.width = st.w * s; c.height = st.h * s;
  const g = c.getContext('2d');
  const col = { '#': t.w3, W: st.winter ? '#bfe3f5' : t.q2, T: t.h2, '~': t.v2, P: '#c9ced3', D: t.d1, L: '#E0634C', Z: GOLD, i: '#dff1fb', O: t.v1, Q: t.v3,
    ...(t.resort && { '#': t.w2, w: t.o1, ',': t.g2, ':': t.y1, '.': t.f1, _: t.a1, '+': t.k1, '=': t.d1, '~': t.v1, T: t.t2, H: t.h2 }) }; // v21 Resort
  for (let y = 0; y < st.h; y++) for (let x = 0; x < st.w; x++) {
    const ch = st.tiles[y * st.w + x];
    g.fillStyle = ch === '#' && t.edge && !inner(st, x, y) ? t.h3 : col[ch] || ((x + y) % 2 ? t.f1 : t.f2);
    g.fillRect(x * s, y * s, s, s);
  }
  return c;
}

// Pixel-Flammen über (x, y): k = Stärke 0…1, flackern in 90-ms-Schritten; pal = [außen, Mitte, Kern] (Firewall: BLUE_FIRE)
const FIRE = ['#B03B2B', '#E0A52B', GOLD];
export const BLUE_FIRE = ['#1F5E8A', '#3FC1B0', '#BFF5EC'];
export function flames(g, x, y, t, k = 1, n = 8, spread = 26, pal = FIRE) {
  const f = Math.floor(t / 90);
  for (let j = 0; j < n; j++) {
    const fx = Math.round(x + (hash(j, 3) - 0.5) * spread), fy = Math.round(y + (hash(j, 4) - 0.5) * spread * 0.5);
    const h = Math.round((8 + hash(j, f) * 11) * k), sw = hash(j, f, 1) < 0.5 ? -1 : 1, lo = Math.ceil(h * 0.55); // sw: Spitze flackert seitlich
    if (h < 3) continue;
    g.fillStyle = INK; g.fillRect(fx - 4, fy - lo - 1, 8, lo + 2); g.fillRect(fx - 3 + sw, fy - h - 1, 6, h - lo + 1);
    g.fillStyle = pal[0]; g.fillRect(fx - 3, fy - lo, 6, lo); g.fillRect(fx - 2 + sw, fy - h, 4, h - lo);
    g.fillStyle = pal[1]; g.fillRect(fx - 2, fy - Math.round(h * 0.45), 4, Math.round(h * 0.45)); g.fillRect(fx - 1 + sw, fy - Math.round(h * 0.72), 2, Math.round(h * 0.27));
    g.fillStyle = pal[2]; g.fillRect(fx - 1, fy - Math.round(h * 0.3), 2, Math.round(h * 0.3));
  }
}
// Rauchsäule und Funken über einem brennenden Baum
export function smoke(g, x, y, t, k = 1) {
  for (let j = 0; j < 10; j++) {
    const ph = (t / 2600 + j / 10) % 1, s = Math.round(5 + ph * 14);
    g.globalAlpha = 0.6 * (1 - ph) * k;
    g.fillStyle = ['#8a8a8a', '#a8a8a8', '#5a5a5a'][j % 3];
    g.fillRect(Math.round(x + Math.sin(ph * 5 + j) * 5 + ph * 14 - s / 2), Math.round(y - ph * 96 - s / 2), s, s);
  }
  g.globalAlpha = k;
  g.fillStyle = GOLD;
  for (let j = 0; j < 5; j++) {
    const ph = (t / 760 + j / 5) % 1;
    g.fillRect(Math.round(x + (hash(j, 6) - 0.5) * 22 + Math.sin(ph * 9 + j) * 3), Math.round(y + 6 - ph * 44), 2, 2);
  }
  g.globalAlpha = 1;
}
// Kaffeebecher mit Dampf (Stefan beim Bulletproof Coffee)
export function mug(g, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = INK; g.fillRect(x - 5, y - 6, 10, 11); g.fillRect(x + 4, y - 3, 4, 6);
  g.fillStyle = PAPER; g.fillRect(x - 4, y - 5, 8, 9); g.fillRect(x + 5, y - 2, 2, 4);
  g.fillStyle = '#E0A52B'; g.fillRect(x - 4, y - 5, 8, 2); // Butter oben drauf
  g.fillStyle = PAPER;
  for (let j = 0; j < 3; j++) {
    const ph = (t / 900 + j / 3) % 1;
    g.globalAlpha = 1 - ph;
    g.fillRect(Math.round(x - 3 + j * 3 + Math.sin(ph * 7 + j) * 2), Math.round(y - 8 - ph * 14), 2, 2);
  }
  g.globalAlpha = 1;
}
// Wasserfontäne aus dem Hahn: k = 1 sprudelt … 0 versiegt
export function fountain(g, x, y, t, k = 1) {
  if (k <= 0) return;
  const n = Math.ceil(9 * k);
  for (let j = 0; j < n; j++) {
    const ph = (t / 650 + hash(j, 8)) % 1, side = j % 2 ? 1 : -0.4, h = 18 * k;
    const dx = x + side * ph * 14, dy = y - Math.sin(ph * Math.PI) * h + ph * 6;
    g.fillStyle = INK; g.fillRect(Math.round(dx) - 1, Math.round(dy) - 1, 4, 4);
    g.fillStyle = j % 3 ? '#9fd0ea' : PAPER; g.fillRect(Math.round(dx), Math.round(dy), 2, 2);
  }
}
// Feuerpatsche: Stiel mit Gummilappen, a = Winkel (Radiant)
export function swatter(g, x, y, a) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
  g.fillStyle = INK; g.fillRect(-1, -2, 18, 4); g.fillRect(14, -6, 10, 12);
  g.fillStyle = '#8a5a2b'; g.fillRect(0, -1, 16, 2);
  g.fillStyle = '#3a3a3a'; g.fillRect(15, -5, 8, 10);
  g.fillStyle = '#5a5a5a'; g.fillRect(15, -5, 8, 2);
  g.restore();
}

// ---------- v10: Requisiten der Quest-Fähigkeiten (t = Zeit in ms) ----------
// Zickzack-Blitz von (x0,y0) nach (x1,y1), alle 50 ms neu gewürfelt (Hack-Blitz, Streit-Blitze)
export function zigzag(g, x0, y0, x1, y1, t, color, n = 8, amp = 12) {
  const seed = Math.floor(t / 50);
  g.beginPath(); g.moveTo(x0, y0);
  for (let k = 1; k < n; k++) g.lineTo(x0 + (x1 - x0) * k / n + (hash(seed, k) - 0.5) * amp, y0 + (y1 - y0) * k / n + (hash(seed, k, 1) - 0.5) * amp);
  g.lineTo(x1, y1);
  g.strokeStyle = INK; g.lineWidth = 4; g.stroke();
  g.strokeStyle = color; g.lineWidth = 2; g.stroke();
}
// Handy in der Hand: Chart steigt (up, grün) oder stürzt ab (rot)
export function phone(g, x, y, up, t) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = INK; g.fillRect(x - 4, y - 6, 9, 13);
  g.fillStyle = up ? '#E3F4D8' : '#F6DCD5'; g.fillRect(x - 3, y - 5, 7, 10);
  g.fillStyle = up ? '#2F9E44' : '#B03B2B';
  const k = Math.floor(t / 180) % 2, pts = up ? [[-3, 3], [-1, 1], [1, 2], [2, -2 - k]] : [[-3, -3], [-1, -1], [1, -2], [2, 2 + k]];
  for (const [dx, dy] of pts) g.fillRect(x + dx, y + dy, 2, 2);
}
// Spitzel-Auge (Unlimited Credits Stufe 3), blinzelt ab und zu; s = Kunst-Pixel
export function eye(g, x, y, t, s = 2) {
  x = Math.round(x); y = Math.round(y);
  const shut = (t / 2600) % 1 < 0.06;
  g.fillStyle = INK; g.fillRect(x - 4 * s, y - 2 * s, 8 * s, 4 * s); g.fillRect(x - 3 * s, y - 3 * s, 6 * s, 6 * s);
  if (shut) { g.fillStyle = '#C77DFF'; g.fillRect(x - 3 * s, y, 6 * s, s); return; }
  g.fillStyle = PAPER; g.fillRect(x - 3 * s, y - s, 6 * s, 2 * s); g.fillRect(x - 2 * s, y - 2 * s, 4 * s, 4 * s);
  g.fillStyle = '#C77DFF'; g.fillRect(x - s, y - s, 2 * s, 2 * s);
  g.fillStyle = INK; g.fillRect(x - Math.ceil(s / 2), y - Math.ceil(s / 2), s, s);
}
// Anzug unterm echten Gesicht (Vice-President-Auftritt): Schultern und Brust mit Hemd, roter Krawatte und Goldknöpfen
export function suit(g, x, y) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = INK; g.fillRect(x - 19, y + 3, 38, 23);
  g.fillStyle = '#22305A'; g.fillRect(x - 18, y + 4, 36, 21);
  g.fillStyle = '#34477F'; g.fillRect(x - 18, y + 4, 3, 21); g.fillRect(x + 15, y + 4, 3, 21);
  g.fillStyle = PAPER; g.fillRect(x - 5, y + 14, 10, 4); g.fillRect(x - 3, y + 18, 6, 3); g.fillRect(x - 1, y + 21, 2, 2);
  g.fillStyle = '#B03B2B'; g.fillRect(x - 1, y + 14, 3, 9);
  g.fillStyle = GOLD; g.fillRect(x - 9, y + 20, 2, 2); g.fillRect(x + 7, y + 20, 2, 2);
}
// Raubkopie: echtes Gesicht im Rahmen, halbtransparent, mit Glitch-Streifen und Farbversatz; k = Sichtbarkeit 0…1
export function glitchFace(g, face, x, y, size, rarity, t, k = 1, src = '') {
  const s = Math.round(size), x0 = Math.round(x - s / 2), y0 = Math.round(y - s / 2), f = Math.floor(t / 70);
  g.save();
  g.globalAlpha = 0.8 * k;
  faceFrame(g, face, x + (hash(f, 1) < 0.2 ? 2 : 0), y, size, rarity, { src });
  if (face) { // versetzte Zeilen aus dem Foto
    const iw = face.naturalWidth || face.width, ih = face.naturalHeight || face.height;
    g.imageSmoothingEnabled = true;
    for (let j = 0; j < 3; j++) {
      if (hash(f, j, 2) < 0.35) continue;
      const h = 2 + Math.floor(hash(f, j, 4) * 5), sy = Math.floor(hash(f, j, 3) * (s - 4 - h)), dx = Math.round((hash(f, j, 5) - 0.5) * 10);
      g.drawImage(face, 0, sy / (s - 4) * ih, iw, h / (s - 4) * ih, x0 + 2 + dx, y0 + 2 + sy, s - 4, h);
    }
    g.imageSmoothingEnabled = false;
  }
  g.globalAlpha = 0.45 * k; // Farbversatz und Streifen
  g.fillStyle = '#3FC1B0'; g.fillRect(x0 - 3, y0 + Math.floor(hash(f, 6) * s), s, 2);
  g.fillStyle = '#E0559B'; g.fillRect(x0 + 3, y0 + Math.floor(hash(f, 7) * s), s, 2);
  g.globalAlpha = 0.16 * k; g.fillStyle = INK;
  for (let r = 1; r < s; r += 3) g.fillRect(x0, y0 + r, s, 1); // Zeilenraster
  g.restore();
}
// WLAN-Symbol mit Störung: Bögen gehen nacheinander aus, roter Schrägstrich
export function wifi(g, x, y, t) {
  const on = Math.floor(t / 260) % 4;
  for (let k = 0; k < on; k++) {
    g.beginPath(); g.arc(x, y, 5 + k * 5, -Math.PI * 0.78, -Math.PI * 0.22);
    g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#3FC1B0'; g.lineWidth = 3; g.stroke();
  }
  g.fillStyle = INK; g.fillRect(Math.round(x) - 3, Math.round(y) - 2, 6, 5); g.fillStyle = '#3FC1B0'; g.fillRect(Math.round(x) - 2, Math.round(y) - 1, 4, 3);
  g.beginPath(); g.moveTo(x - 13, y - 16); g.lineTo(x + 13, y + 4);
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#B03B2B'; g.lineWidth = 3; g.stroke();
}
// Schimpf-Blase: zackige rote Wolke mit Kritzel (Hildegard schimpft)
export function scold(g, x, y, t) {
  const n = 9, f = Math.floor(t / 160);
  g.beginPath();
  for (let k = 0; k <= 2 * n; k++) { const a = k / (2 * n) * 2 * Math.PI, r = k % 2 ? 9 : 14 + (hash(f, k) < 0.3 ? 2 : 0); g.lineTo(x + Math.cos(a) * r * 1.3, y + Math.sin(a) * r * 0.8); }
  g.closePath();
  g.fillStyle = '#B03B2B'; g.fill(); g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
  g.beginPath(); g.moveTo(x - 9, y);
  for (let k = 1; k < 7; k++) g.lineTo(x - 9 + k * 3, y + (hash(f, k, 9) - 0.5) * 9);
  g.strokeStyle = INK; g.lineWidth = 2; g.stroke();
}
// Bierpfütze: Pixel-Lache mit Schaum; k = Größe 0…1
export function puddle(g, x, y, t, k = 1) {
  x = Math.round(x); y = Math.round(y);
  const w = Math.round(17 * k), h = Math.round(6 * k);
  if (w < 6) return;
  g.fillStyle = INK; g.fillRect(x - w - 1, y - h + 1, 2 * w + 2, 2 * h); g.fillRect(x - w + 4, y - h - 2, 2 * w - 8, 2 * h + 6);
  g.fillStyle = '#C98A1E'; g.fillRect(x - w, y - h + 2, 2 * w, 2 * h - 2); g.fillRect(x - w + 5, y - h - 1, 2 * w - 10, 2 * h + 4);
  g.fillStyle = GOLD; g.fillRect(x - w + 6, y - h, Math.round(w * 0.6), 2);
  g.fillStyle = PAPER;
  for (let j = 0; j < 4; j++) if ((t / 700 + hash(j, 11)) % 1 < 0.6) g.fillRect(x - w + 4 + Math.floor(hash(j, 12) * (2 * w - 8)), y - 1 + Math.floor(hash(j, 13) * h), 2, 2);
}
// ---------- v13: Requisiten für Moshes Fähigkeiten (t = Zeit in ms) ----------
// Der Investment-Code: dunkelblaues Buch mit Goldrahmen in der Hand der lesenden Wache, Seite blättert
export function book(g, x, y, t) {
  x = Math.round(x); y = Math.round(y);
  g.fillStyle = INK; g.fillRect(x - 6, y - 7, 12, 14);
  g.fillStyle = '#22305A'; g.fillRect(x - 5, y - 6, 10, 12);
  g.fillStyle = GOLD; g.fillRect(x - 4, y - 5, 8, 1); g.fillRect(x - 4, y + 4, 8, 1); g.fillRect(x - 4, y - 5, 1, 10); g.fillRect(x + 3, y - 5, 1, 10);
  g.fillStyle = PAPER; g.fillRect(x + 2 + (Math.floor(t / 600) % 2), y - 4, 2, 8); // blätternde Seite
}
// „12 Personen bestellen gerade“: drei Käufer-Silhouetten hintereinander, die vorderste wippt (n = wie viele stehen schon da, 0…1)
export function queue(g, x, y, t, k = 1) {
  const n = Math.min(3, Math.ceil(3 * k));
  for (let j = n - 1; j >= 0; j--) {
    const bob = j === 0 ? Math.round(Math.abs(Math.sin(t / 420)) * 2) : (Math.floor(t / 700 + j) % 2);
    const sx = Math.round(x - 9 + j * 9), sy = Math.round(y - bob);
    g.fillStyle = INK; g.fillRect(sx - 4, sy - 12, 8, 7); g.fillRect(sx - 5, sy - 5, 10, 11); // Kopf und Körper
    g.fillStyle = ['#3a3f55', '#4f3a3a', '#35503a'][j]; g.fillRect(sx - 4, sy - 4, 8, 9);
    g.fillStyle = '#d8b38f'; g.fillRect(sx - 3, sy - 11, 6, 5);
    g.fillStyle = PAPER; g.fillRect(sx - 2, sy - 1, 4, 3); // Bestellzettel in der Hand
  }
}
