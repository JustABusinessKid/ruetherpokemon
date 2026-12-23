// Die goldene Spur: Fußabdrücke vom Rüther zum Ziel. Eine Quelle für Missionen mit Schritten (schritte.js) und für „Weg zeigen“ in der Ibiza-Welt.
// malSpur(g, pts, { TILE, t }) pts = [[x, y], …] in Feldern (Mitte), erster Punkt beim Rüther, letzter am Ziel. Gezeichnet wird in Kartenkoordinaten.
// malZiel(g, x, y, t) weicher Ring am Boden, malPfeil(g, x, y, t) kleiner wippender Zeiger darüber (x, y in Kartenpixeln).
// An und aus: Knopf „Spur“ an der Seite (js/quest/view.js), gemerkt in localStorage.
const KEY = 'ruether-go-spur';
let an = null;
export function spurAn() { if (an == null) { try { an = globalThis.localStorage?.getItem(KEY) !== '0'; } catch { an = true; } } return an; }
export function spurSchalten() { an = !spurAn(); try { globalThis.localStorage?.setItem(KEY, an ? '1' : '0'); } catch { /* dann nur für jetzt */ } return an; }

const SCHRITT = 0.68, SEITE = 0.2, WEIT = 12, AUS = 4; // Felder: Abstand der Tritte, Versatz links/rechts, so weit sieht man die Spur, davon ausblendend
// Ecken rund: jede Kante auf ein und drei Viertel (Chaikin). Anfang und Ende bleiben
export function rund(pts, n = 3) {
  let p = pts;
  for (let k = 0; k < n && p.length > 2; k++) {
    const q = [p[0]];
    for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1]; q.push([a * 0.75 + c * 0.25, b * 0.75 + d * 0.25], [a * 0.25 + c * 0.75, b * 0.25 + d * 0.75]); }
    q.push(p[p.length - 1]); p = q;
  }
  return p;
}
// Tritte vom Ziel her abgezählt: So bleiben sie am Boden liegen, während der Rüther läuft, und nur die hinter ihm verschwinden. [{ x, y, w, links, weg }]
export function tritte(pts) {
  const p = rund(pts), out = [];
  let gesamt = 0; for (let i = 1; i < p.length; i++) gesamt += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  let bis = 0.75, da = 0, nr = 0; // der letzte Tritt steht kurz vor dem Ziel
  for (let i = p.length - 1; i > 0; i--) {
    const [x1, y1] = p[i], [x0, y0] = p[i - 1], l = Math.hypot(x1 - x0, y1 - y0);
    if (!l) continue;
    while (bis <= da + l) {
      const f = (bis - da) / l, w = Math.atan2(y1 - y0, x1 - x0), links = nr % 2 === 0, s = links ? -SEITE : SEITE;
      out.push({ x: x1 + (x0 - x1) * f - Math.sin(w) * s, y: y1 + (y0 - y1) * f + Math.cos(w) * s, w, links, weg: gesamt - bis, nr });
      bis += SCHRITT; nr++;
    }
    da += l;
  }
  return out;
}

// Ein Schuhabdruck als Pixelbild, 16 Richtungen vorgezeichnet: Sohle und Absatz, warmes Gold mit dunklerer Kante unten rechts, weicher Schatten
const FORM = ['...####...', '..######..', '.########.', '.########.', '.########.', '.########.', '..#######.', '..######..', '...#####..', '...####...', '..........', '..........', '...#####..', '..######..', '..######..', '...####...'];
const bilder = new Map();
function abdruck(links, w) {
  const r = ((Math.round(w / (Math.PI / 8)) % 16) + 16) % 16, k = `${links}${r}`;
  if (bilder.has(k)) return bilder.get(k);
  if (typeof document === 'undefined') return null;
  const S = 30, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const c = cv.getContext('2d'), cs = Math.cos(r * Math.PI / 8 + Math.PI / 2), sn = Math.sin(r * Math.PI / 8 + Math.PI / 2), drin = new Set();
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { // jeden Bildpunkt zurückdrehen: harte Pixel ohne Lücken
    const dx = x + 0.5 - S / 2, dy = y + 0.5 - S / 2, u = dx * cs + dy * sn, v = -dx * sn + dy * cs, col = Math.floor(u + 5), row = Math.floor(v + 8);
    if (FORM[row]?.[links ? col : 9 - col] === '#') drin.add(y * S + x);
  }
  for (const i of drin) { c.fillStyle = 'rgba(60,38,8,.22)'; c.fillRect(i % S + 1, Math.floor(i / S) + 2, 1, 1); }
  for (const i of drin) { c.fillStyle = [i + S, i - S, i + 1, i - 1].every(j => drin.has(j)) ? '#F2B92E' : '#A8701A'; c.fillRect(i % S, Math.floor(i / S), 1, 1); }
  for (const i of drin) if (drin.has(i - S) && !drin.has(i - 2 * S) && drin.has(i - 1) && drin.has(i + 1)) { c.fillStyle = '#FFE08A'; c.fillRect(i % S, Math.floor(i / S), 1, 1); } // Licht an der oberen Kante
  bilder.set(k, cv);
  return cv;
}
export function malSpur(g, pts, { TILE, t, dunkel = false }) {
  if (pts.length < 2) return;
  const a0 = g.globalAlpha, welle = (t / 95) % 22;
  for (const s of tritte(pts)) {
    if (s.weg < 0.5 || s.weg > WEIT) continue;
    const im = abdruck(s.links, s.w); if (!im) return;
    const n = s.weg / SCHRITT, d = Math.abs(n - welle), hell = Math.max(0, 1 - d / 2.5); // eine Welle läuft vom Rüther zum Ziel
    g.globalAlpha = a0 * (0.78 + 0.22 * hell) * Math.min(1, (WEIT - s.weg) / AUS) * Math.min(1, (s.weg - 0.5) / 0.6 + 0.2);
    // >>> jahr:m11-blackout-a  Warum: Auf Schwarz wirkten die Abdrücke wie aufgeklebt. dunkel: Jeder Tritt glimmt und legt etwas Licht auf den Boden
    if (dunkel) { const b = g.globalAlpha, x = Math.round(s.x * TILE), y = Math.round(s.y * TILE); g.fillStyle = '#F2B92E'; for (const [r, k] of [[17, 0.07], [11, 0.12]]) { g.globalAlpha = b * k * (1 + hell); g.beginPath(); g.ellipse(x, y, r, r * 0.8, 0, 0, Math.PI * 2); g.fill(); } g.globalAlpha = b; }
    // <<<
    g.drawImage(im, Math.round(s.x * TILE - 15), Math.round(s.y * TILE - 15 - hell * 2));
  }
  g.globalAlpha = a0;
}
export function malZiel(g, x, y, t) {
  const a0 = g.globalAlpha;
  for (const v of [0, 0.5]) { const k = (t / 1500 + v) % 1, r = 13 + k * 11; g.globalAlpha = a0 * (1 - k) * 0.8; g.strokeStyle = '#F6C945'; g.lineWidth = 2.5; g.beginPath(); g.ellipse(x, y, r, r * 0.62, 0, 0, Math.PI * 2); g.stroke(); }
  g.globalAlpha = a0;
}
export function malPfeil(g, x, y, t) {
  const by = Math.round(y + Math.sin(t / 260) * 3), bx = Math.round(x), Z = [9, 9, 7, 5, 3, 1]; // Halbe Breiten je Zeile (à 2 px)
  Z.forEach((b, i) => { g.fillStyle = 'rgba(60,38,8,.35)'; g.fillRect(bx - b + 1, by + i * 2 + 2, 2 * b, 2); });
  Z.forEach((b, i) => { g.fillStyle = '#A86F1C'; g.fillRect(bx - b, by + i * 2, 2 * b, 2); if (b > 1) { g.fillStyle = i ? '#F6C945' : '#FFE59A'; g.fillRect(bx - b + 2, by + i * 2, 2 * b - 4, 2); } });
}
