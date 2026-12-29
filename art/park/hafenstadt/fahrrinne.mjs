// Fahrrinne der Boote: sucht auf der Karte park den Weg mit dem meisten Wasser neben sich, an den gemalten Booten vorbei, und schreibt js/park/hafenstadt/fahrrinne.gen.js.
// Aufruf aus dem Wurzelordner nach jeder Änderung an der Karte: node art/park/hafenstadt/fahrrinne.mjs
import { writeFileSync } from 'node:fs';
import { KARTEN } from '../../../test/park/hilfe.mjs';
const rows = KARTEN.park.layouts[0].map, X0 = 150, Y0 = 86, X1 = 218, Y1 = 224, Q = 4, B = (X1 - X0) * Q, H = (Y1 - Y0) * Q;
const BOOTE = [ // was auf der Karte im Wasser liegt oder steht: Strecke und halbe Breite
  [174, 171.2, 175.2, 166.6, 0.85], [177.2, 160, 178.4, 158.6, 0.5], [182.4, 150.4, 182.9, 154.4, 0.8], [180.6, 134.8, 179.7, 137.2, 0.55], [181.7, 127.8, 183.6, 126.8, 0.6], [188.8, 125.2, 191.2, 124.4, 0.6],
  [207.4, 123.4, 210.8, 121, 0.85], [208.2, 105.7, 209.5, 107.4, 0.5], [214, 111.2, 214, 113.6, 0.5], [200.4, 96.1, 203.4, 98.6, 0.85], [193.4, 94.4, 195.7, 96, 0.6],
  [163.5, 189, 178.6, 190.8, 1.6], [166.5, 178, 166.5, 187, 1.3], [188.5, 178, 188.5, 184.2, 1], [190.7, 178, 190.7, 185.2, 1.6], [193, 178, 193, 184.4, 1], [201, 189.6, 193.2, 199, 1.5], [194, 193, 198.3, 187.6, 1.6], [192, 200.6, 193.2, 199, 0.3],
  [182, 187.5, 182, 206, 2.6], [182, 204.8, 182, 204.8, 7.3], [182, 210, 182, 222, 1.2], [159.2, 193.5, 159.7, 199, 1], [158.9, 200.5, 158.9, 203, 0.6], [201.7, 201, 201.6, 206, 1.1], [200.2, 208.6, 198.3, 210.6, 0.6], [194.9, 213.9, 193, 215, 0.6], [191.9, 216.3, 189.4, 217, 0.6],
];
const zu = new Uint8Array(B * H), frei = new Float32Array(B * H);
for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) {
  const x = X0 + (i + 0.5) / Q, y = Y0 + (j + 0.5) / Q, c = rows[Math.floor(y)][Math.floor(x)];
  zu[j * B + i] = !(c === 'W' || c === '=' || c === 'T' && rows[Math.floor(y)][Math.floor(x) - 1] === 'W' && rows[Math.floor(y)][Math.floor(x) + 1] === 'W') || BOOTE.some(([a, b, c2, d, r]) => { const l = (c2 - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c2 - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c2 - a), y - b - t * (d - b)) < r; });
}
const R = 4 * Q;
for (let j = 0; j < H; j++) for (let i = 0; i < B; i++) { let m = zu[j * B + i] ? 0 : R; for (let v = -R; m && v <= R; v++) for (let u = -R; u <= R; u++) { const a = i + u, b = j + v; if (a < 0 || b < 0 || a >= B || b >= H || zu[b * B + a]) m = Math.min(m, Math.hypot(u, v)); } frei[j * B + i] = m / Q; }
export const luft = (x, y) => frei[Math.floor((y - Y0) * Q) * B + Math.floor((x - X0) * Q)] ?? 0;
function weg(von, bis) { // Dijkstra: enges Wasser kostet mehr
  const D = new Float64Array(B * H).fill(1e9), P = new Int32Array(B * H).fill(-1), z = ([x, y]) => Math.floor((y - Y0) * Q) * B + Math.floor((x - X0) * Q), s = z(von), e = z(bis), T = [[0, s]]; D[s] = 0;
  while (T.length) {
    let k = 0; for (let i = 1; i < T.length; i++) if (T[i][0] < T[k][0]) k = i;
    const [d, n] = T.splice(k, 1)[0]; if (n === e) break; if (d > D[n]) continue;
    const i = n % B, j = (n - i) / B;
    for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const a = i + u, b = j + v, m = b * B + a; if ((!u && !v) || a < 0 || b < 0 || a >= B || b >= H || frei[m] < 0.6) continue; const q = d + Math.hypot(u, v) * (1 + 6 / frei[m] ** 2); if (q < D[m]) { D[m] = q; P[m] = n; T.push([q, m]); } }
  }
  if (D[e] >= 1e9) throw new Error(`kein Weg ${von} ${bis}`);
  const o = []; for (let n = e; n >= 0; n = P[n]) o.push([X0 + (n % B + 0.5) / Q, Y0 + (Math.floor(n / B) + 0.5) / Q]); return o.reverse();
}
const glatt = (l, n = 24) => { for (let k = 0; k < n; k++) l = l.map((p, i) => (i && i < l.length - 1 ? [(l[i - 1][0] + p[0] * 2 + l[i + 1][0]) / 4, (l[i - 1][1] + p[1] * 2 + l[i + 1][1]) / 4] : p)); return l; };
const teile = (l, d = 1) => { const o = [l[0]]; let r = d; for (let i = 1; i < l.length; i++) { let [a, b] = l[i - 1]; const [c, e] = l[i]; let q = Math.hypot(c - a, e - b); while (q >= r) { a += (c - a) * r / q; b += (e - b) * r / q; o.push([a, b]); q -= r; r = d; } r -= q; } return o; };
const mitte = p => p.slice(1).reduce((o, q) => o.concat(weg(o.at(-1), q).slice(1)), [p[0]]);
// Kanal Ost: von der Beckenbrücke hinauf ins Rund am Nordende, dort herum und zurück; auf breitem Wasser jeder rechts
const k = teile(glatt(mitte([[175.4, 175], [172.4, 168.5], [179.8, 150.5], [197, 125], [207, 101], [198.2, 93.8]])));
const spur = (l, s) => l.map((p, i) => { const a = l[Math.max(0, i - 2)], b = l[Math.min(l.length - 1, i + 2)], n = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.max(0, Math.min(0.95, luft(...p) - 0.85)) * s; return [p[0] - (b[1] - a[1]) / n * w, p[1] + (b[0] - a[0]) / n * w]; });
const hin = glatt(spur(k, 1), 6), her = glatt(spur(k, -1), 6).reverse(), rund = Array.from({ length: 7 }, (_, i) => { const a = -0.4 + i / 6 * -(Math.PI * 2 - 0.8) + 0.6; return [196.6 + Math.cos(a) * 1.7, 92.9 + Math.sin(a) * 1.4]; });
const kanal = teile(glatt([...hin, ...rund, ...her], 4));
// Hafenbecken: von Hand gesteckt, denn dort ist überall Platz. Unter der Brücke heraus, zwischen Leuchtturm und Bark in die Südostecke, Kehre, zurück; beide Richtungen mit Abstand, außer in der Enge am Bugspriet
const ring = teile(glatt(teile([[175.9, 175], [176, 178.8], [177.4, 182], [180.4, 184.6], [183.6, 185.5], [185.9, 187.6], [186.9, 191], [187.3, 195], [188.5, 198.2], [190.3, 201], [190.8, 204.5], [191.2, 208.5], [192.8, 211.4], [195.4, 212.2], [197.4, 210], [198.3, 206.4], [197, 203.4], [194.2, 203.2], [191.6, 201.2], [190, 197.4], [189.3, 193], [189, 189.6], [187.4, 186.6], [184.8, 183.6], [181, 181], [178.4, 179.4], [176.8, 177], [175.9, 175]], 0.5), 12));
const eng = l => l.map(p => [luft(...p), p]).sort((a, b) => a[0] - b[0]).slice(0, 4).map(([d, p]) => `${d.toFixed(2)}@${p.map(v => v.toFixed(1))}`).join(' ');
console.log('Kanal', kanal.length, 'eng', eng(kanal), '| Ring', ring.length, 'eng', eng(ring));
const z = l => `[${l.map(p => p.map(v => Math.round(v * 100) / 100).join()).join()}]`;
writeFileSync('js/park/hafenstadt/fahrrinne.gen.js', `// Erzeugt von art/park/hafenstadt/fahrrinne.mjs: geschlossene Fahrten in Feldern der Karte park, je Meter Fahrt ein Paar x,y. Beide beginnen und enden unter der Beckenbrücke\nexport const KANAL = ${z(kanal)};\nexport const RING = ${z(ring)};\n`);
