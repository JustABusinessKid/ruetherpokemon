// Ibiza-Welt, Missionsgruppe „essen“: Handwerkszeug der drei Regien (mission.regie, js/quest/engine.js „REGIE“). Rein, ohne DOM.
export const A = n => `ibiza-welt/missionen/essen/${n}`;                       // Bild im Ordner der Gruppe
export const F = { ink: '#1E2A22', papier: '#F4E8C8', gold: '#F2C94C', rot: '#E0634C', gruen: '#5BB55A', tuerkis: '#3FC1B0', blau: '#50BEEB', grau: '#9AA0A6' };
export const abstand = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const mitte = ([x, y]) => ({ x: x + 0.5, y: y + 0.5 });
export const benutzt = (ev, ch) => ev.filter(e => e.type === 'use' && e.ch === ch && e.content == null);   // fertig benutzte Objekte dieses Zeichens in diesem Schritt
export const wuerfel = (st, liste) => liste[Math.floor(st.rng() * liste.length) % liste.length];
export const sage = (ev, ref, sagt, ms) => ev.push({ type: 'regie', ref, sagt, ms });
export const rufe = (ev, x, y, text, farbe = F.gold, mehr = {}) => ev.push({ type: 'regie', x, y, text, farbe, ...mehr });

// Figur e läuft auf ziel {x, y} zu, bis sie näher als nah ist. weg(x, y) = eigener Wegfinder (Viktor geht nur im Trockenen). true = angekommen
export function gehZu(st, R, e, ziel, tempo, dt, nah = 1.1, weg = null) {
  if (abstand(e, ziel) <= nah) { e.path = []; return true; }
  if (st.time >= e.repathAt || !e.path.length) {
    if (st.time >= e.repathAt) { e.repathAt = st.time + 450; e.path = (weg ? weg(e, ziel) : R.pathTo(st, e, Math.floor(ziel.x), Math.floor(ziel.y), nah < 1 ? 0 : 1)) || []; }
    if (!e.path.length && nah < 1 && Math.floor(e.x) === Math.floor(ziel.x) && Math.floor(e.y) === Math.floor(ziel.y)) e.path = [{ x: Math.floor(ziel.x), y: Math.floor(ziel.y) }]; // schon auf dem Feld, aber mitten im Schritt: noch in die Mitte
    if (!e.path.length) return false;
  }
  R.walk(e, tempo, dt);
  return false;
}

// Wer steht, rückt von den anderen ab, damit kein Gesicht ein anderes verdeckt
export function rueck(st, e, andere, dt) {
  if (e.path.length) return;
  for (const o of andere) {
    const d = abstand(e, o); if (o === e || d >= 0.98) continue;
    const a = d > 0.05 ? Math.atan2(e.y - o.y, e.x - o.x) : e.i * 2.1, x = e.x + Math.cos(a) * dt * 0.0016, y = e.y + Math.sin(a) * dt * 0.0016;
    if (st.walk.has(st.tiles[Math.floor(y) * st.w + Math.floor(x)])) { e.x = x; e.y = y; }
  }
}

// ---------- Ansicht ----------
// Zeiger am Bildrand auf alles, was gerade außerhalb liegt: ziele = [{ x, y (Kacheln), gesicht | bild, obj, genau, farbe, blinkt }]. Antippen läuft hin (tippZeiger).
export function zeiger(V, st, ziele, oben = 44) {
  const { g } = V, boxen = (st.regie.zeiger = []), rand = 24, x0 = rand, x1 = V.vw - rand - 44, y0 = oben + rand, y1 = V.vh - rand - 8;
  for (const z of ziele) {
    const s = V.toScreen(z.x * V.TILE, z.y * V.TILE);
    if (s.x > 0 && s.x < V.vw && s.y > oben && s.y < V.vh) continue;
    const cx = V.vw / 2, cy = V.vh / 2, dx = s.x - cx, dy = s.y - cy, k = Math.min(dx > 0 ? (x1 - cx) / dx : dx < 0 ? (x0 - cx) / dx : 9, dy > 0 ? (y1 - cy) / dy : dy < 0 ? (y0 - cy) / dy : 9);
    let x = cx + dx * k, y = cy + dy * k;
    for (let n = 0; n < 6; n++) { const b = boxen.find(q => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 34); if (!b) break; if (Math.abs(dx * k) > Math.abs(dy * k) || x <= x0 + 1 || x >= x1 - 1) y = b.y + (y >= b.y ? 35 : -35); else x = b.x + (x >= b.x ? 35 : -35); }
    x = Math.max(x0, Math.min(x1, x)); y = Math.max(y0, Math.min(y1, y));
    const a = Math.atan2(dy, dx), an = !z.blinkt || Math.floor(V.rt / 260) % 2;
    g.fillStyle = F.ink; g.beginPath(); g.moveTo(x + Math.cos(a) * 24, y + Math.sin(a) * 24); g.lineTo(x + Math.cos(a + 0.9) * 18, y + Math.sin(a + 0.9) * 18); g.lineTo(x + Math.cos(a - 0.9) * 18, y + Math.sin(a - 0.9) * 18); g.fill();
    if (z.gesicht) V.faceFrame(g, V.img(V.face(z.gesicht)), x, y, 28, null, { color: an ? z.farbe || F.tuerkis : F.papier });
    else { g.fillRect(x - 15, y - 15, 30, 30); g.fillStyle = an ? z.farbe || F.gold : F.papier; g.fillRect(x - 14, y - 14, 28, 28); g.fillStyle = '#E8D7A8'; g.fillRect(x - 12, y - 12, 24, 24); const im = V.img(`art/${z.bild}.png`); if (im) g.drawImage(im, x - 11, y - 11, 22, 22); }
    boxen.push({ x, y, zu: z.obj != null ? { obj: z.obj } : { x: z.x, y: z.y, genau: !!z.genau } });
  }
}
export function tippZeiger(sx, sy, st) {
  const zu = st.regie.zeiger?.find(b => Math.abs(b.x - sx) < 22 && Math.abs(b.y - sy) < 22)?.zu;
  if (!zu || zu.obj != null || zu.genau) return zu || null;
  const u = st.units[0], k = 1.4 / Math.max(1.4, abstand(u, zu)); // neben die Figur, nicht auf sie drauf
  return { x: zu.x + (u.x - zu.x) * k, y: zu.y + (u.y - zu.y) * k };
}
// Zeile oben im Bild: dunkler Streifen, darin Bilder. n Plätze, die ersten voll sind da, die letzten merk davon golden gerahmt
export function streifen(V, h) { V.g.fillStyle = 'rgba(30,42,34,.82)'; V.g.fillRect(0, 0, V.vw, h); }
export function schrift(V, t, x, y, farbe = F.papier, size = 13, links = false) {
  const { g } = V; g.font = `700 ${size}px "Pixelify Sans", ui-monospace, monospace`; g.textBaseline = 'middle'; g.textAlign = links ? 'left' : 'center'; g.fillStyle = farbe; g.fillText(t, Math.round(x), Math.round(y));
}
