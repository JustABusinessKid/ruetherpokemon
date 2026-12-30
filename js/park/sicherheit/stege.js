// Paket sicherheit: die festen Stege und Notausstiege an den Bahnen. An jedem Haltepunkt der Blocksicherung (bei Booten, Seil und Themenwagen: alle fünfzig Meter) liegt neben der Strecke ein Stück Gitterrost mit
// Treppe und grünem Schild. Wo die Treppe hinunter passt, hat tools/park/stege.mjs gerechnet (stege.gen.js): auf einen Weg oder das Gelände der Bahn, nie auf ein Dach. Der Leuchtturm hat keine Strecke, sein
// Notausstieg ist die Wendeltreppe im Schaft. Die Schritte einer Räumung stehen in szene.js, der Zug der Gäste in js/park/bild/bahnen.js. Hier wird nur gemalt.
import { STEGE } from './stege.gen.js';

const T = 32, R4 = [[0, 1], [1, 0], [-1, 0], [0, -1]], STUFE = 7; // Richtung der Treppe: Süden, Osten, Westen, Norden · Pixel je Stufe
const JE = Object.fromEntries(Object.entries(STEGE).map(([karte, l]) => [karte, l.map(([bahn, meter, hoch, stufen, r, x, y, b]) => {
  const bretter = b.flatMap((v, i) => (i % 2 ? [] : [[v, b[i + 1]]])), [dx, dy] = R4[r], lang = 0.25 + stufen * STUFE / T, X = bretter.map(p => p[0]), Y = bretter.map(p => p[1]);
  return { bahn, meter, karte, hoch: !!hoch, stufen, r: [dx, dy], bretter, treppe: [x, y], fuss: [x + dx * (lang + 0.3), y + dy * (lang + 0.3)], box: [Math.min(...X, x) - 3, Math.min(...Y, y) - 3, Math.max(...X, x) + 3, Math.max(...Y, y) + 3] };
})]));
/** Alle Stege einer Karte: { bahn, meter, karte, hoch (über den Kronen), stufen, r (Richtung der Treppe), bretter: [[x, y]], treppe: [x, y] (oben), fuss: [x, y] (wo man unten steht) } */
export const stege = karte => JE[karte] || [];
function male(g, c, hoch) {
  const V = c.view; for (const S of stege(c.karte)) {
    if (S.hoch !== hoch || S.box[0] > V.x1 || S.box[2] < V.x0 || S.box[1] > V.y1 || S.box[3] < V.y0) continue;
    const s = hoch && c.hell?.sonne, a = s ? Math.max(0, 1 - (s[0] + s[1] + s[2]) / 3) * 0.8 : 0, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); }, nacht = `rgba(10,14,34,${a.toFixed(2)})`; // über den Kronen liegt kein Nachtlicht mehr
    S.bretter.forEach(([bx, by], i) => { const x = Math.round(bx * T), y = Math.round(by * T); R('#1E2A22', x - 11, y - 9, 22, 20); R(i % 2 ? '#7D868C' : '#8E979D', x - 10, y - 8, 20, 18); R('#5C646A', x - 10, y - 2, 20, 2); R('#5C646A', x - 10, y + 5, 20, 2); if (a) R(nacht, x - 11, y - 9, 22, 20); });
    const x = Math.round(S.treppe[0] * T), y = Math.round(S.treppe[1] * T), [dx, dy] = S.r, n = S.stufen, l = n * STUFE + 1; // Stufen nach unten, Geländer, Schild (es leuchtet auch nachts)
    const Q = (f, ab, breit, lang, seit = 0) => (dy ? R(f, x - breit / 2 + seit, dy > 0 ? y + ab : y - ab - lang, breit, lang) : R(f, dx > 0 ? x + ab : x - ab - lang, y - breit / 2 + seit, lang, breit)); // Rechteck in Richtung der Treppe: ab da, so breit, so lang
    for (let i = 0; i < n; i++) { Q('#1E2A22', 8 + i * STUFE, 24, 8); Q(i % 2 ? '#C9A24A' : '#DDB85C', 8 + i * STUFE, 22, 5); } if (a) Q(nacht, 8, 24, l); for (const v of [-12, 12]) Q('#E8C23A', -6, 2, l + 14, v);
    R('#1E2A22', x - 9, y - 27, 18, 14); R('#1F8A4C', x - 8, y - 26, 16, 12); R('#F4FFF6', x - 1, y - 25, 2, 6); R('#F4FFF6', x - 4, y - 20, 8, 2); R('#F4FFF6', x - 2, y - 18, 4, 2); R('#1E2A22', x - 1, y - 13, 2, 6);
  }
}
export default { id: 'sicherheit-stege', karten: Object.keys(STEGE), boden(g, c) { male(g, c, false); }, kronen(g, c) { male(g, c, true); } };
