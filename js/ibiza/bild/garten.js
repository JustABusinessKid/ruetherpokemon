// Ibiza-Welt, Bildschicht. Garten: Sprinkler am frühen Morgen, nasse Wege, gelbe Flecken. Schnittstelle: ./index.js
// Von halb sechs bis sieben laufen bei klarem Himmel an jedem Kopf zwei Strahlen im Kreis (Winkel aus der Uhr: für beide Spieler derselbe). Wer hineinläuft, wird nass,
// wer den Takt abpasst, nicht. Was man an den Köpfen dreht und was der Gärtner davon hält, steht in ../entdecken/sprinkler.js
import { rnd, hashStr, wirke } from '../kern.js';

const H = hashStr('garten'), AB = 330, BIS = 420, TROCKEN = 480, UMLAUF = 9000; // 05:30, 07:00, 08:00; ein Umlauf in ms
// [Feld x, y (Rasen, nicht unter einer Krone), Wurfweite, was in der Nähe liegt]. Die ohne Eintrag am Ende laufen nur
export const KOEPFE = [[52, 51, 2.4, 'schlange'], [44, 110, 2.4, 'liegen'], [55, 91, 2.2, 'liegen'], [55, 116, 2.8, 'liegen'], [57, 81, 2.8, 'weg'], [90, 87, 2.6, 'weg'], [91, 65, 2.8, 'weg'], [105, 62, 3, 'weg'], [115, 66, 3, 'weg'], [178, 146, 2.8, 'weg'],
  [44, 127, 2.8], [42, 122, 2.6], [43, 61, 3], [135, 147, 3], [130, 122, 3], [168, 159, 3]];
export const WEIT = 6.5, AUS = 1, WEG = 2, LIEGEN = 3; // so weit reicht ein gedrehter Kopf; Stellungen (Merker entdecken-spr-<nr> = Tag × 10 + Stellung, gilt bis zum nächsten Morgen)
export const stellung = (s, tag, i) => { const z = +s?.flags?.[`entdecken-spr-${i}`] || 0; return Math.floor(z / 10) === tag ? z % 10 : 0; };
export const gelb = (s, tag, i) => { const a = tag - (s?.flags?.[`entdecken-gelb-${i}`] ?? -9); return a >= 1 && a <= 3 ? a : 0; }; // Tage seit dem Abdrehen, solange man es dem Rasen ansieht
export const laeuft = L => L.min >= AB && L.min < BIS && !!L.wetter?.klar;
// Reservierte Liegen, die ein gedrehter Kopf trifft: Mitte des Bogens und alle Plätze darin [[Ort, Nummer]]
let ziele = null;
export function liegenVor(ORTE, i) {
  ziele ||= KOEPFE.map(([x, y, , art]) => (art !== 'liegen' ? [] : Object.entries(ORTE).flatMap(([ort, O]) => (O.map === 'out' ? (O.spots?.liege || []).map((q, n) => [ort, n, q[0], q[1], q[2]]) : [])).filter(q => q[4] === 1 && Math.hypot(q[2] - x - 0.5, q[3] - y - 0.5) < WEIT)));
  return ziele[i];
}
const mitte = (l, x, y) => Math.atan2(l.reduce((s, q) => s + q[1] - y, 0), l.reduce((s, q) => s + q[0] - x, 0));

// Boden rings um jeden Kopf, einmal gelesen: was nass wird, als Zeilen in Pixeln (Raster 8, Rand ausgefranst), und die Richtung zum Weg
let boeden = null;
function boden(c) {
  if (boeden) return boeden;
  const st = c.v?.st, T = 32;
  if (!st?.tiles || !st.w) return null;
  const feld = (x, y) => st.tiles[y * st.w + x] ?? '#', weg = (x, y) => '._=:P'.includes(feld(x, y));
  return (boeden = KOEPFE.map(([kx, ky, r], i) => {
    const zeilen = [], nah = [], l = 7, x0 = kx + 0.5, y0 = ky + 0.5;
    for (let y = ky - l; y <= ky + l; y++) for (let x = kx - l; x <= kx + l; x++) if (weg(x, y) && Math.hypot(x + 0.5 - x0, y + 0.5 - y0) < 5) nah.push([x + 0.5, y + 0.5]);
    for (let py = (ky - l) * 4; py < (ky + l + 1) * 4; py++) for (let px = (kx - l) * 4, an = null; px <= (kx + l + 1) * 4; px++) {
      const x = px / 4 + 0.125, y = py / 4 + 0.125, w = Math.atan2(y - y0, x - x0), d = Math.hypot(x - x0, y - y0) + 0.28 * Math.sin(3 * w + i) + 0.16 * Math.sin(7 * w + 2 * i) + rnd(px, py, H) * 0.14, f = feld(Math.floor(x), Math.floor(y)), da = d < WEIT + 0.3 && !'#WT'.includes(f), innen = d < r + 0.3, stein = da && f !== ',', k = 0.1 + Math.floor(2 + (Math.sin(x * 1.6 + i) + Math.sin(y * 2 + x * 0.7))) / 5; // trocknet fleckig
      if (an && (!da || an.innen !== innen || an.stein !== stein || an.k !== k)) { zeilen.push([an.px * 8, py * 8, (px - an.px) * 8, an.innen, an.x, an.y, an.k, an.stein]); an = null; }
      if (da && !an) an = { px, innen, x, y, stein, k };
    }
    // Ganz nass (nach zwölf Minuten) ist jede Zeile rund um den Kopf ein Stück; der Glanz liegt einzeln darauf
    const voll = [];
    for (const [px, py, w, innen] of zeilen) { const z = voll[voll.length - 1]; if (!innen) continue; if (z && z[1] === py && z[0] + z[2] === px) z[2] += w; else voll.push([px, py, w]); }
    return { zeilen, voll, zumWeg: nah.length ? mitte(nah, x0, y0) : 0 };
  }));
}
// Der Strahl des Kopfs i: { w Winkel, r Reichweite, bogen: halbe Breite des Bereichs | null = rundum }
export function strahl(c, i, modus) {
  const [x, y, r] = KOEPFE[i], ph = ((c.L.ms || 0) / UMLAUF + rnd(i, H)) % 1;
  if (!modus) return { w: ph * 2 * Math.PI - Math.PI, r, bogen: null };
  const m = modus === LIEGEN ? mitte(liegenVor(c.ORTE, i).map(q => [q[2], q[3]]), x + 0.5, y + 0.5) : i === 0 ? 0.35 /* auf die Schlange vor dem La Sal */ : boden(c)?.[i].zumWeg ?? 0, bogen = 0.75;
  return { w: m + bogen * Math.sin(ph * 2 * Math.PI), m, r: modus === LIEGEN ? WEIT : 4.6, bogen };
}
const quer = (a, b) => Math.abs(((a - b + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); // Winkelabstand
export const imStrahl = (S, i, p) => { const dx = p.x - KOEPFE[i][0] - 0.5, dy = p.y - KOEPFE[i][1] - 0.5, d = Math.hypot(dx, dy); return d > 0.35 && d < S.r && Math.min(quer(Math.atan2(dy, dx), S.w), S.bogen ? 9 : quer(Math.atan2(dy, dx), S.w + Math.PI)) < 0.13 + 0.12 / d; };
const nah = (c, i, m = 5) => { const [x, y] = KOEPFE[i], v = c.view; return x > v.x0 - m && x < v.x1 + m && y > v.y0 - m && y < v.y1 + m; };

let trockenBis = {}, viktorAb = 0;
export default { id: 'garten', karten: ['out'],
  takt(c) {
    if (!laeuft(c.L) || !c.v?.st) return;
    for (let i = 0; i < KOEPFE.length; i++) {
      const modus = stellung(c.s, c.L.tag, i), [x, y] = KOEPFE[i];
      if (modus === AUS || !nah(c, i)) continue;
      const S = strahl(c, i, modus);
      for (const q of c.v.st.units) {
        const p = c.v.upos(q);
        if (!imStrahl(S, i, p)) continue;
        if (q.id === 'viktor') { // Viktor wird nicht nass. Er hat das im Gefühl
          if (c.echt < viktorAb) continue;
          viktorAb = c.echt + 9000;
          c.blase?.(p, ['Wasser von links. Ich bin schon weg.', 'Nicht mit mir. Ich zähle mit.', 'Vier Sekunden. Dann kommt er wieder.'][Math.floor(rnd(c.L.tag, Math.floor(c.L.min), H) * 3)]);
          if (!q.path?.length) { const l = Math.hypot(p.x - x - 0.5, p.y - y - 0.5) || 1; c.v.geh?.(x + 0.5 + (p.x - x - 0.5) / l * (S.r + 1), y + 0.5 + (p.y - y - 0.5) / l * (S.r + 1), [q.i]); }
        } else if (c.echt >= (trockenBis[q.id] || 0)) {
          trockenBis[q.id] = c.echt + 2600;
          const k = { ...c.kx(), fuer: [q.id] }, key = `entdecken-dusche-${q.id}`, // nass wird, wer im Strahl steht, und das erste Mal am Tag hat jeder für sich
            erst = k.s.einmal[key] !== k.l.tag;
          wirke({ nass: 28, sonne: -3, laune: erst ? 4 : -1, einmal: key, zaehle: 'entdecken-dusche', effekt: { art: 'spritzt', at: [p.x - 0.5, p.y - 0.5], karte: 'out', n: 16, r: 1.4 } }, k);
          c.fertig?.(k);
          c.blase?.(p, (erst ? ['KALT! Wach. Aber KALT!', 'Kalt! Wer stellt so was an?', 'Uah! Das ist Wasser!'] : ['Schon wieder!', 'Das Ding hat was gegen mich.', 'Brrr. Einmal reicht.'])[(q.i + Math.floor(c.L.min)) % 3]);
        }
      }
    }
  },
  boden(g, c) {
    let farbe = '';
    const { L, TILE: T, s } = c, R = (f, x, y, w, h) => { if (f !== farbe) g.fillStyle = farbe = f; g.fillRect(Math.round(x), Math.round(y), w, h); }, an = laeuft(L);
    const nass = !L.wetter?.klar ? 0 : L.min < BIS ? Math.min(1, (L.min - AB) / 12) : Math.max(0, 1 - (L.min - BIS) / (TROCKEN - BIS)), B = nass > 0 ? boden(c) : null;
    for (let i = 0; i < KOEPFE.length; i++) {
      if (!nah(c, i, 7)) continue;
      const [kx, ky, r, art] = KOEPFE[i], x = (kx + 0.5) * T, y = (ky + 0.5) * T, modus = stellung(s, L.tag, i), tage = gelb(s, L.tag, i);
      if (tage) for (let z = -9; z <= 9; z++) { const b = Math.sqrt(81 - z * z) / 9 * (1.45 - tage * 0.2) * T * (0.85 + rnd(i, z, H) * 0.3); R(`rgba(${tage < 3 ? '214,190,92' : '176,184,84'},${0.72 - tage * 0.14})`, x - b, y + z * 4 - 2, Math.round(2 * b), 4); if (z % 2) R('rgba(150,120,60,.55)', x + (rnd(i, z, H + 3) - 0.5) * 1.6 * b, y + z * 4, 3, 2); }
      if (B && modus !== AUS) {
        const S = modus ? strahl(c, i, modus) : null, ganz = !S && nass * 1.05 > 0.9;
        if (ganz) for (const [px, py, w] of B[i].voll) R('rgba(22,40,46,.27)', px, py, w, 8);
        for (const [px, py, w, innen, fx, fy, k, stein] of B[i].zeilen) {
          if (k > nass * 1.05 || (S ? Math.hypot(fx - kx - 0.5, fy - ky - 0.5) > S.r || quer(Math.atan2(fy - ky - 0.5, fx - kx - 0.5), S.m) > S.bogen + 0.12 : !innen)) continue;
          if (!ganz) R('rgba(22,40,46,.27)', px, py, w, 8); const q = rnd(px, py, i); if (q < 0.22) R(`rgba(232,246,255,${stein ? 0.65 : 0.5 + 0.4 * Math.sin(c.t / 300 + q * 90)})`, px + q * 4.4 * w, py + 3, stein ? 5 : 2, stein ? 1 : 2); // Glanz auf dem Stein, Tropfen im Gras
        }
      }
      if (!an || !art) { if (art && L.min < 720) { R('#1E2A22', x - 3, y - 3, 6, 6); R('#59636B', x - 2, y - 2, 4, 4); } continue; } // eingefahren
      R('rgba(24,38,46,.3)', x - 3, y + 1, 10, 5); R('#1E2A22', x - 5, y - 6, 10, 11); R(modus === AUS ? '#8E1F1B' : '#59636B', x - 4, y - 5, 8, 9); R('#C9D2D8', x - 2, y - 3, 4, 3);
    }
  },
  kronen(g, c) { // der Strahl fliegt über alles hinweg und fängt das erste Licht: Tropfen auf einer Bahn, dahinter der Schleier, vorn die Spritzer
    if (!laeuft(c.L)) return;
    let farbe = '';
    const T = c.TILE, R = (f, x, y, w, h) => { if (f !== farbe) g.fillStyle = farbe = f; g.fillRect(Math.round(x), Math.round(y), w, h); };
    for (let i = 0; i < KOEPFE.length; i++) {
      const modus = stellung(c.s, c.L.tag, i);
      if (modus === AUS || !nah(c, i)) continue;
      const S = strahl(c, i, modus), x = (KOEPFE[i][0] + 0.5) * T, y = (KOEPFE[i][1] + 0.5) * T, l = S.r * T, zurueck = modus ? Math.sign(Math.cos(((c.L.ms / UMLAUF + rnd(i, H)) % 1) * 2 * Math.PI)) : 1, takt = c.t / 90;
      for (const arm of modus ? [0] : [0, Math.PI]) for (let b = 6; b >= 0; b--) { // der hinterste Bogen ist der blasseste
        const w = S.w + arm - b * 0.06 * zurueck, cx = Math.cos(w), cy = Math.sin(w), f = `rgba(${b ? '206,236,252' : '250,254,255'},${(b ? 0.8 - b * 0.11 : 1).toFixed(2)})`;
        for (let n = 0; n < 12; n++) { const k = (n + (takt + b * 0.37) % 1) / 12, d = k * l, h = 4 * k * (1 - k) * 18, dick = b ? 3 : k > 0.5 ? 5 : 4; R(f, x + cx * d - 1, y + cy * d - 5 - h, dick, dick); }
        if (b < 4) for (let n = 0; n < 3; n++) { const q = rnd(Math.floor(c.t / 110), n + b * 7, i), a = w + (q - 0.5) * 0.2; R('rgba(240,250,255,.85)', x + Math.cos(a) * l * (0.86 + q * 0.16), y + Math.sin(a) * l * (0.86 + q * 0.16) - n * 4, 3, 3); }
      }
      if (S.r > 2 && c.L.min > 372) { const w = S.w - 0.5 * zurueck; for (let n = 0; n < 5; n++) R(['rgba(240,120,110,.3)', 'rgba(244,200,90,.3)', 'rgba(130,210,120,.3)', 'rgba(90,170,240,.3)', 'rgba(170,120,220,.3)'][n], x + Math.cos(w + n * 0.05) * l * (0.62 + n * 0.035), y + Math.sin(w + n * 0.05) * l * (0.62 + n * 0.035) - 12, 9, 3); } // mit der Sonne im Rücken: ein Stück Regenbogen
    }
  },
};
