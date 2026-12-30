// Paket sicherheit: die festen Stege an den Schienenbahnen. An jedem Haltepunkt der Blocksicherung liegt neben dem Gleis ein Stück Gitterrost mit Treppe und grünem Schild; dort stehen die Züge, wenn etwas ist,
// und von dort führt das Team die Leute hinunter (der lange Weg über den Steg: js/park/bild/bahnen.js, die Schritte: szene.js). Hier wird nur gemalt.
import { ALLE, sekBeiMeter, wagenBei } from '../bahnen/plan.js';
import { haltepunkte } from '../bahnen/lauf.js';

const T = 32, NEBEN = 1.35, JE = new Map(); // NEBEN: Felder neben der Gleismitte, wie der Steg bei der Räumung
/** Alle Stege einer Karte: { bahn, meter, karte, hoch, bretter: [[x, y]], treppe: [x, y] } */
export function stege(karte) {
  if (!JE.size) for (const b of ALLE) if (b.art === 'schiene') for (const meter of haltepunkte(b)) {
    const l = [], bei = m => wagenBei(b, sekBeiMeter(b, Math.max(0.5, m)))[0], seite = bei(meter - 5).rx < 0 ? -NEBEN : NEBEN; // auf der unteren Seite des Gleises: Die Treppe führt davon weg
    for (let m = meter - 5; m <= meter + 2; m += 0.7) { const w = bei(m); l.push({ karte: w.karte, h: w.h, x: w.x - w.ry * seite, y: w.y + w.rx * seite }); }
    const k = l.at(-3).karte, da = l.filter(p => p.karte === k); (JE.get(k) || JE.set(k, []).get(k)).push({ bahn: b.x, meter, karte: k, hoch: k === 'park' && da.at(-1).h >= 3 /* in den Hallen liegt auch das Gleis unter den Leuten */, bretter: da.map(p => [p.x, p.y]), treppe: [da[0].x, da[0].y] });
  }
  return JE.get(karte) || [];
}
function male(g, c, hoch) {
  const V = c.view; for (const S of stege(c.karte)) {
    const [tx, ty] = S.treppe; if (S.hoch !== hoch || tx < V.x0 - 7 || tx > V.x1 + 7 || ty < V.y0 - 7 || ty > V.y1 + 7) continue;
    const s = hoch && c.hell?.sonne, a = s ? Math.max(0, 1 - (s[0] + s[1] + s[2]) / 3) * 0.8 : 0, R = (f, x, y, w, h) => { g.fillStyle = f; g.fillRect(x, y, w, h); }; // über den Kronen liegt kein Nachtlicht mehr
    S.bretter.forEach(([bx, by], i) => { const x = Math.round(bx * T), y = Math.round(by * T); R('#1E2A22', x - 11, y - 9, 22, 20); R(i % 2 ? '#7D868C' : '#8E979D', x - 10, y - 8, 20, 18); R('#5C646A', x - 10, y - 2, 20, 2); R('#5C646A', x - 10, y + 5, 20, 2); if (a) R(`rgba(10,14,34,${a.toFixed(2)})`, x - 11, y - 9, 22, 20); });
    const x = Math.round(tx * T), y = Math.round(ty * T); // fünf Stufen nach unten, Geländer, Schild (es leuchtet auch nachts)
    for (let i = 0; i < 5; i++) { R('#1E2A22', x - 12, y + 8 + i * 7, 24, 8); R(i % 2 ? '#C9A24A' : '#DDB85C', x - 11, y + 8 + i * 7, 22, 5); } if (a) R(`rgba(10,14,34,${a.toFixed(2)})`, x - 12, y + 8, 24, 36); R('#E8C23A', x - 13, y - 6, 2, 50); R('#E8C23A', x + 11, y - 6, 2, 50);
    R('#1E2A22', x - 9, y - 27, 18, 14); R('#1F8A4C', x - 8, y - 26, 16, 12); R('#F4FFF6', x - 1, y - 25, 2, 6); R('#F4FFF6', x - 4, y - 20, 8, 2); R('#F4FFF6', x - 2, y - 18, 4, 2); R('#1E2A22', x - 1, y - 13, 2, 6);
  }
}
export default { id: 'sicherheit-stege', karten: [...new Set(ALLE.filter(b => b.art === 'schiene').map(b => b.halle)), 'park'], boden(g, c) { male(g, c, false); }, kronen(g, c) { male(g, c, true); } };
