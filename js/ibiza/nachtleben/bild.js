// Ibiza-Welt, Paket „nachtleben“, Bildschicht: Rollladen und Zettel am Tag, offene Fronten am Abend, nach Einbruch der Dunkelheit Leuchtschrift, Lichterketten
// und der Schimmer der Gäste an den elf Abendorten der Stadt; im Keller die Lichtorgel. Schnittstelle: ../bild/index.js. Nur kleine Rechtecke im Ausschnitt.
import { rnd, hashStr } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { BAR_LISTE } from './bars.js';
import { N, CLUB, TUER, CLUB_AUF, hhmm0 } from './gemein.js';

// 3 × 5 Punkte je Buchstabe, zeilenweise
const SCHRIFT = Object.fromEntries('A010101111101101 B110101110101110 C011100100100011 D110101101101110 E111100110100111 F111100110100100 G011100101101011 H101101111101101 I111010010010111 J001001001101010 K101101110101101 L100100100100111 M101111111101101 N110101101101101 O010101101101010 P110101110100100 Q010101101110011 R110101110101101 S011100010001110 T111010010010010 U101101101101111 V101101101101010 W101101111111101 X101101010101101 Y101101010010010 Z111001010100111'
  .split(' ').map(z => [z[0], z.slice(1)]));
const schild = name => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/^(EL|LA|THE|ES|SA) /, '').replace(/[^A-Z ]/g, '');
const KETTE = [[1, 0.35, 0.6], [0.4, 0.7, 1], [1, 0.85, 0.3], [0.5, 1, 0.6], [0.95, 0.4, 0.95]];
const rgb = ([r, g, b], a = 1) => `rgba(${Math.round(r * 255)},${Math.round(g * 255)},${Math.round(b * 255)},${a})`;

// Je Abendort einmal ausrechnen: Feld vor der Tür, Fassadenfeld (dort, wo der Wirt im Eingang steht), Plätze der Gäste
function bau() {
  const liste = [...BAR_LISTE, { nr: '04', ort: TUER, name: 'Es Soterrani', auf: CLUB_AUF, farbe: [0.25, 1, 0.55] }];
  return liste.map(b => {
    const O = ORTE[b.ort]; if (!O) return null;
    const t = O.spots.tuer?.[0], p = O.spots.personal?.[0]; if (!t || !p) return null;
    const dx = Math.sign(Math.round((p[0] - t[0]) * 10)), dy = Math.sign(Math.round((p[1] - t[1]) * 10));
    return { ...b, t, dx, dy, py: p[1], fx: t[0] + dx, fy: t[1] + dy, von: hhmm0(b.auf[0]), bis: hhmm0(b.auf[1]), wort: schild(b.name), salz: hashStr(b.ort) % 997, gaeste: [...(O.spots.theke || []), ...(O.spots.sitz || []), ...(O.spots.schlange || [])] };
  }).filter(Boolean);
}
let ORTE_BILD = null;
const alle = () => (ORTE_BILD ||= bau());
const offen = (b, L) => L.min >= b.von && L.min < b.bis, nacht = L => L.min >= 1200 || L.min < 380, imBild = (b, V, r = 6) => b.fx > V.x0 - r && b.fx < V.x1 + r && b.fy > V.y0 - r && b.fy < V.y1 + r;
const fuelle = L => Math.max(0.25, Math.min(1, (L.min - 1110) / 240));   // wie voll es ist: um sieben ein Viertel, ab elf alle Plätze

function stadtBoden(g, c) {
  const { L, TILE: T, view: V, t } = c, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  for (const b of alle()) {
    if (!imBild(b, V)) continue;
    const x = (b.fx - 0.5) * T, y = (b.fy - 0.5) * T, quer = b.dy !== 0;                       // Fassadenfeld: linke obere Ecke
    if (!offen(b, L)) { // Rollladen unten, ein Zettel klebt daran
      R('#16241E', x + 3, y + 3, T - 6, T - 6); R('#8C9198', x + 4, y + 4, T - 8, T - 8);
      for (let i = 0; i < 5; i++) quer ? R('#6E737A', x + 4, y + 7 + i * 5, T - 8, 1) : R('#6E737A', x + 7 + i * 5, y + 4, 1, T - 8);
      R('#16241E', x + T / 2 - 5, y + T / 2 - 6, 10, 12); R('#F4EFE0', x + T / 2 - 4, y + T / 2 - 5, 8, 10); R('#9AA0A6', x + T / 2 - 2, y + T / 2 - 3, 4, 1); R('#9AA0A6', x + T / 2 - 2, y + T / 2, 5, 1); R('#9AA0A6', x + T / 2 - 2, y + T / 2 + 3, 3, 1);
      continue;
    }
    // offene Front: warmes Licht aus dem Eingang, Flaschen im Regal, Lichtfleck auf dem Pflaster
    R('#16241E', x + 2, y + 2, T - 4, T - 4); R('#3A2418', x + 3, y + 3, T - 6, T - 6); R('rgba(255,206,120,.85)', x + 5, y + 5, T - 10, T - 10);
    for (let i = 0; i < 5; i++) R(rgb(KETTE[(i + b.salz) % 5]), x + 7 + i * 4, y + 7, 2, 5);
    R(rgb(b.farbe, 0.35), x + 6, y + T - 12, T - 12, 3);
    if (nacht(L)) R('rgba(255,206,120,.16)', (b.t[0] - 1) * T, (b.t[1] - 1) * T, 2 * T, 2 * T);
    // Schimmer der Gäste: je Platz ein Schatten mit Glas, das Licht fängt; füllt sich über den Abend
    const voll = fuelle(L);
    b.gaeste.forEach(([px, py], i) => {
      if (rnd(i, b.salz, L.tag) > voll) return;
      const wx = px * T + Math.round(Math.sin(t / 900 + i * 2.3) * 1.5) - 6 + (rnd(i, b.salz, 3) - 0.5) * 18, wy = py * T - 12 + (rnd(i, b.salz, 4) - 0.5) * 10, blink = Math.sin(t / 420 + i * 1.7) > 0.4;
      R('rgba(22,36,30,.5)', wx + 1, wy + 13, 10, 3); R(nacht(L) ? 'rgba(40,44,60,.78)' : 'rgba(70,74,84,.7)', wx + 2, wy + 4, 8, 10); R(nacht(L) ? 'rgba(232,190,150,.8)' : 'rgba(240,204,170,.85)', wx + 3, wy, 6, 5);
      R(rgb(b.farbe, blink ? 0.95 : 0.55), wx + 10, wy + 6, 2, 3);
    });
  }
}
// Wo die Leuchtschrift hängt (Bildpunkte der Karte): immer auf dem Haus. Front oberhalb der Tür: über dem Namen des Wirts; Haus unterhalb der Gasse: an seiner
// Dachkante; Front seitlich der Tür: neben dem Wirt ins Haus hinein gerückt (darüber läge die Gasse)
const schrift = (b, T = 32) => { const w = b.wort.length * 8 - 2; return { w, x0: (b.fx + b.dx * 1.4) * T - w / 2, y0: b.dx ? (b.py - 0.5) * T - 8 : b.dy > 0 ? (b.fy + 0.5) * T + 7 : (b.py - 0.95) * T - 46 }; };
function stadtKronen(g, c) {
  const { L, TILE: T, view: V, t } = c, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  if (!nacht(L)) return;
  for (const b of alle()) {
    if (!offen(b, L) || !imBild(b, V, 8)) continue;
    // Leuchtschrift: über dem Eingang, zwei Bildpunkte je Punkt. Ein Buchstabe flackert (der Trafo)
    const n = b.wort.length, { x0, y0, w } = schrift(b, T),
       kaputt = Math.floor(rnd(b.salz, L.tag) * n), aus = Math.sin(t / 130 + b.salz) > 0.72 && Math.sin(t / 1700 + b.salz) > 0;
    R('rgba(10,12,24,.72)', x0 - 4, y0 - 3, w + 8, 16); R(rgb(b.farbe, 0.22), x0 - 6, y0 - 5, w + 12, 20);
    for (let i = 0; i < n; i++) {
      const z = SCHRIFT[b.wort[i]]; if (!z || (i === kaputt && aus)) continue;
      g.fillStyle = rgb(b.farbe); for (let q = 0; q < 15; q++) if (z[q] === '1') g.fillRect(Math.round(x0 + i * 8 + (q % 3) * 2), Math.round(y0 + Math.floor(q / 3) * 2), 2, 2);
    }
    // Lichterkette: bunte Lampen quer vor der Front, hängen leicht durch, laufen der Reihe nach heller
    const quer = b.dy !== 0, kx = b.t[0] * T, ky = b.t[1] * T, lauf = Math.floor(t / 260);
    for (let i = 0; i < 11; i++) {
      const u = (i - 5) / 5, hang = (1 - u * u) * 7, f = KETTE[(i + b.salz) % 5], hell = (i + lauf) % 4 === 0 ? 1 : 0.6;
      const x = quer ? kx + u * 1.9 * T : kx - b.dx * (T * 0.5 - hang), y = quer ? ky - b.dy * (T * 0.5 - hang) : ky + u * 1.9 * T;
      R('rgba(16,20,28,.7)', x - 3, y - 3, 2, 1); R('rgba(16,20,28,.7)', x + 3, y - 3, 2, 1); R('rgba(16,20,28,.85)', x - 1, y - 3, 4, 2);          // Schnur und Fassung
      R(rgb(f, hell), x - 1, y - 1, 4, 4); if (hell === 1) R(rgb(f, 0.32), x - 4, y - 4, 10, 10);
    }
  }
}
// Lichtorgel im Keller: die Felder der Tanzfläche wechseln im Takt die Farbe, drei Kegel wandern, über dem Pult laufen Pegel
const TANZ = [7, 6, 16, 11], TAKT = 60000 / 128;
function clubBoden(g, c) {
  const { L, TILE: T, t } = c, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
  if (!(L.min >= hhmm0(CLUB_AUF[0]) && L.min < hhmm0(CLUB_AUF[1]))) return;
  const schlag = Math.floor(t / TAKT), puls = 1 - (t % TAKT) / TAKT;
  for (let y = TANZ[1]; y <= TANZ[3]; y++) for (let x = TANZ[0]; x <= TANZ[2]; x++) {
    const f = KETTE[Math.floor(rnd(x, y, schlag >> 1) * 5)], an = rnd(x, y, schlag) < 0.45;
    if (an) R(rgb(f, 0.2 + puls * 0.3), x * T + 1, y * T + 1, T - 2, T - 2);
  }
  for (let i = 0; i < 3; i++) { // Kegel aus Streifen
    const f = KETTE[(i + schlag) % 5], cx = (9 + i * 3 + Math.cos(t / 1300 + i * 2) * 2.2) * T, cy = (8.5 + Math.sin(t / 900 + i * 1.4) * 2.2) * T, ra = T * 1.3;
    for (let y = -ra; y < ra; y += 4) { const b = Math.round(Math.sqrt(ra * ra - y * y) / 4) * 4; R(rgb(f, 0.26), cx - b, cy + y, b * 2, 4); }
  }
  for (let i = 0; i < 12; i++) R(rgb(KETTE[i % 5], 0.9), 10.2 * T + i * 7, 4.9 * T - Math.round(rnd(i, schlag) * 12 * (0.4 + puls)), 4, 3 + Math.round(rnd(i, schlag) * 12 * (0.4 + puls)));
  for (let i = 0; i < 16; i++) { const a = t / 1600 + i * 0.8, d = 1 + (i % 4) * 0.9; R('rgba(255,255,255,.7)', (12 + Math.cos(a) * d * 1.6) * T, (8.5 + Math.sin(a) * d * 0.9) * T, 2, 2); } // Kugel wirft Punkte
}

export default {
  id: 'nachtleben', karten: ['stadt', CLUB],
  boden(g, c) { if (c.karte === CLUB) clubBoden(g, c); else if (c.view) stadtBoden(g, c); },
  kronen(g, c) { if (c.karte === 'stadt' && c.view) stadtKronen(g, c); },
  licht(c) {
    const { L, t } = c, out = [];
    if (c.karte === CLUB) {
      if (!(L.min >= hhmm0(CLUB_AUF[0]) && L.min < hhmm0(CLUB_AUF[1]))) return out;
      const s = Math.floor(t / TAKT), p = 0.6 + 0.4 * (1 - (t % TAKT) / TAKT);
      for (let i = 0; i < 3; i++) out.push([9 + i * 3 + Math.cos(t / 1300 + i * 2) * 2.2, 8.5 + Math.sin(t / 900 + i * 1.4) * 2.2, 3.2, KETTE[(i + s) % 5], 0.85 * p]);
      out.push([3, 6.5, 3.4, [1, 0.45, 0.7], 0.6], [11.5, 4, 2.4, [0.5, 0.6, 1], 0.7], [20, 4.5, 2.8, [1, 0.8, 0.45], 0.55], [15.5, 3.4, 1.4, [0.3, 1, 0.5], 0.6], [4, 13.5, 2.2, [1, 0.9, 0.7], 0.5]);
      return out;
    }
    if (!nacht(L)) return out;
    const V = c.view;
    for (const b of alle()) if (offen(b, L) && (!V || imBild(b, V, 12))) out.push([b.fx, b.fy, 2.4, [1, 0.82, 0.55], 0.8], [b.t[0], b.t[1] - b.dy * 0.2, 3.6, b.farbe, 0.5 + 0.08 * Math.sin(t / 600 + b.salz)]);
    return out;
  },
};
export { alle as abendorte, schild, offen, schrift };
