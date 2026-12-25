// v22: bewegtes Treiben der Ibiza-Welt über der gebackenen Karte (Daten: mission.life aus tools/ibiza/ambient.py, Weltpixel).
// Nur Kulisse: keine Kollision, keine Spielwirkung. g ist auf Weltpixel transformiert, v = sichtbarer Ausschnitt in Feldern, t = Zeit in ms.
// movers: Linienzüge, auf denen Figuren hin und her laufen (walk, swim), fahren (car, taxi) oder segeln (sail, jet).
const TILE = 32, INK = '#1E2A22';
const SKIN = ['#F6C9A8', '#EDB48E', '#D99A6C', '#B9774E', '#F2A28C', '#E5786A'], HAIR = ['#3A2A1E', '#6B4A2A', '#C9A24A', '#E8E0D0', '#B5532E', '#1E1E22'];
const CLOTH = ['#E0634C', '#3F8EF5', '#F2C94C', '#3FC1B0', '#F2994A', '#F28FB0', '#9B6BDF', '#28282F', '#FFFFFF', '#3CA050'];
const rnd = (a, b = 0) => { let n = (a * 374761393 + b * 668265263) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

// Linienzug vorbereiten: Teillängen (einmal je Mover)
function prep(m) {
  const cum = [0];
  for (let i = 1; i < m.p.length; i++) cum.push(cum[i - 1] + Math.hypot(m.p[i][0] - m.p[i - 1][0], m.p[i][1] - m.p[i - 1][1]));
  m.cum = cum; m.len = cum[cum.length - 1] || 1;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y] of m.p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  m.box = [x0 - 60, y0 - 60, x1 + 60, y1 + 60];
}
// Punkt und Richtung bei Wegstrecke s
function at(m, s) {
  let i = 1;
  while (i < m.cum.length - 1 && m.cum[i] < s) i++;
  const a = m.p[i - 1], b = m.p[i], L = m.cum[i] - m.cum[i - 1] || 1, k = (s - m.cum[i - 1]) / L;
  return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]) / L, dy: (b[1] - a[1]) / L };
}
export const fern = (g, k = 0.3) => (g.getTransform?.()?.a ?? 1) < k; // so weit herausgezoomt, dass Einzelheiten kleiner als ein Bildpunkt sind
const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

function walker(g, x, y, seed, step, dx, weit) {
  const skin = SKIN[Math.floor(rnd(seed, 1) * 6)], cloth = CLOTH[Math.floor(rnd(seed, 2) * 10)], hair = HAIR[Math.floor(rnd(seed, 3) * 6)];
  if (weit) { R(g, INK, x - 4, y - 17, 8, 17); R(g, cloth, x - 3, y - 11, 6, 6); R(g, skin, x - 2, y - 16, 4, 4); return; }
  g.fillStyle = 'rgba(24,38,46,.28)'; g.fillRect(Math.round(x - 3), Math.round(y - 1), 9, 3);
  const a = step ? 1 : 0;
  R(g, skin, x - 2, y - 5 + a, 2, 5 - a); R(g, skin, x + 1, y - 5 + (1 - a), 2, 5 - (1 - a));
  R(g, INK, x - 4, y - 12, 8, 8); R(g, cloth, x - 3, y - 11, 6, 6);
  R(g, skin, x - 4, y - 10 + a, 1, 4); R(g, skin, x + 3, y - 10 + (1 - a), 1, 4);
  R(g, INK, x - 3, y - 17, 6, 6); R(g, skin, x - 2, y - 16, 4, 4);
  R(g, hair, x - 2, y - 17, 4, 2);
  if (rnd(seed, 4) < 0.22) { R(g, '#F0D48A', x - 4, y - 16, 8, 1); R(g, '#F0D48A', x - 2, y - 18, 4, 2); }              // Strohhut
  if (rnd(seed, 5) < 0.18) R(g, '#F2C94C', x + (dx < 0 ? -6 : 4), y - 9, 2, 3);                                         // Dose in der Hand
}
function swimmer(g, x, y, seed, t) {
  const skin = SKIN[Math.floor(rnd(seed, 1) * 6)], hair = HAIR[Math.floor(rnd(seed, 3) * 6)], ph = (t / 900 + rnd(seed, 6)) % 1;
  g.fillStyle = `rgba(233,251,255,${(0.7 * (1 - ph)).toFixed(2)})`;
  const r = 5 + ph * 8;
  g.fillRect(Math.round(x - r), Math.round(y + 2), Math.round(2 * r), 1); g.fillRect(Math.round(x - r + 2), Math.round(y - 3), Math.round(2 * r - 4), 1);
  R(g, skin, x - 4, y - 1, 8, 2);
  R(g, INK, x - 3, y - 6, 6, 6); R(g, skin, x - 2, y - 5, 4, 4); R(g, hair, x - 2, y - 6, 4, 2);
  if (Math.floor(t / 350 + seed) % 2) R(g, skin, x + 4, y - 3, 3, 1); else R(g, skin, x - 7, y - 3, 3, 1);
}
// Fahrzeug von oben, Bug nach (dx, dy). art: car, taxi, liefer, roller; licht = Scheinwerfer an, bremst = Bremslicht (js/ibiza/bild/strasse.js)
const LACK = ['#C6CACE', '#3C4048', '#B22C28', '#345CA0', '#ECECE8', '#E2B93B', '#4E8C6A'];
export function wagen(g, x, y, dx, dy, art, seed, licht = false, bremst = false) {
  const F = (c, ...r) => { g.fillStyle = c; g.fillRect(...r); }, taxi = art === 'taxi', col = taxi ? '#F0F0EC' : LACK[Math.floor(rnd(seed, 7) * 5)], vorn = licht ? '#FFF6D0' : '#F2C94C', hinten = bremst ? '#FF3B2F' : '#8E1F1B';
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.atan2(dy, dx));
  if (art === 'roller') {
    F('rgba(24,38,46,.3)', -13, -3, 28, 11); F(INK, -14, -3, 28, 6); F(LACK[Math.floor(rnd(seed, 7) * 7)], -12, -4, 11, 8); F(LACK[Math.floor(rnd(seed, 7) * 7)], 5, -3, 6, 6); // Räder, Verkleidung
    F(INK, 6, -8, 2, 16); F(INK, -8, -7, 12, 14); F(CLOTH[Math.floor(rnd(seed, 4) * CLOTH.length)], -7, -6, 10, 12); F(INK, -4, -4, 9, 8); F(LACK[Math.floor(rnd(seed, 5) * 7)], -3, -3, 7, 6); // Lenker, Fahrer, Helm
    F(vorn, 12, -2, 2, 4); F(hinten, -15, -2, 2, 4);
  } else if (art === 'liefer') {
    F('rgba(24,38,46,.3)', -36, -12, 78, 32); F(INK, -40, -15, 80, 30); F('#F4F1E8', -39, -14, 56, 28); F('#D9D4C6', -39, 10, 56, 4); F('#C9C3B2', -20, -14, 1, 28); F('#C9C3B2', -1, -14, 1, 28); F('#3E8E7E', -39, -3, 56, 6); // Koffer mit Streifen
    F(INK, 17, -13, 2, 26); F('#3E8E7E', 19, -13, 20, 26); F('#2A3F55', 28, -11, 6, 22); F('rgba(255,255,255,.3)', 20, -11, 6, 22); F(INK, 26, -17, 3, 4); F(INK, 26, 13, 3, 4); // Kabine, Scheibe, Spiegel
    F(vorn, 38, -12, 2, 5); F(vorn, 38, 7, 2, 5); F(hinten, -40, -13, 2, 6); F(hinten, -40, 7, 2, 6);
  } else {
    F('rgba(24,38,46,.3)', -26, -9, 56, 24); F(INK, -29, -12, 58, 24); F(col, -28, -11, 56, 22);
    F('#2A3F55', 8, -9, 8, 18); F('#2A3F55', -22, -9, 5, 18); F('rgba(255,255,255,.35)', -16, -9, 22, 18);
    if (taxi) { F(INK, -5, -4, 8, 8); F('#F2C94C', -4, -3, 6, 6); }
    F(vorn, 26, -9, 2, 4); F(vorn, 26, 5, 2, 4); if (licht || bremst) { F(hinten, -29, -10, 2, 5); F(hinten, -29, 5, 2, 5); }
  }
  g.restore();
}
function sail(g, x, y, t) {
  const b = Math.round(Math.sin(t / 900) * 1.5);
  g.fillStyle = 'rgba(217,246,238,.6)'; g.fillRect(Math.round(x - 30), Math.round(y + 7), 22, 1); g.fillRect(Math.round(x - 44), Math.round(y + 10), 16, 1);
  R(g, INK, x - 15, y + b - 1, 34, 9); R(g, '#FFFFFF', x - 14, y + b, 32, 7); R(g, '#E2CC9C', x - 10, y + b + 2, 20, 3);
  g.fillStyle = INK; g.beginPath(); g.moveTo(x + 1, y + b - 42); g.lineTo(x + 21, y + b - 4); g.lineTo(x + 1, y + b - 4); g.fill();
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.moveTo(x + 2, y + b - 39); g.lineTo(x + 19, y + b - 5); g.lineTo(x + 2, y + b - 5); g.fill();
  g.fillStyle = '#E0634C'; g.beginPath(); g.moveTo(x - 1, y + b - 34); g.lineTo(x - 13, y + b - 5); g.lineTo(x - 1, y + b - 5); g.fill();
  R(g, INK, x, y + b - 44, 1, 44);
}
function jet(g, x, y, dx, dy, t) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(Math.atan2(dy, dx));
  g.fillStyle = 'rgba(217,246,238,.75)';
  for (let k = 1; k < 5; k++) { g.fillRect(-10 - k * 9, -3 - k * 2 + ((t / 120 + k) % 2 | 0), 6, 2); g.fillRect(-10 - k * 9, 2 + k * 2 - ((t / 120 + k) % 2 | 0), 6, 2); }
  g.fillStyle = INK; g.fillRect(-10, -5, 22, 10); g.fillStyle = '#E0634C'; g.fillRect(-9, -4, 20, 8);
  g.fillStyle = '#28282F'; g.fillRect(-5, -2, 6, 4); g.fillStyle = '#F6C9A8'; g.fillRect(-2, -2, 3, 4);
  g.restore();
}
function gull(g, x, y, t, seed) {
  const up = Math.floor(t / 260 + seed) % 2;
  g.fillStyle = 'rgba(24,38,46,.22)'; g.fillRect(Math.round(x + 22), Math.round(y + 30), 9, 2);
  g.fillStyle = INK; g.fillRect(Math.round(x - 6), Math.round(y - (up ? 3 : 0) - 1), 13, 3);
  g.fillStyle = '#FFFFFF';
  g.fillRect(Math.round(x - 5), Math.round(y - (up ? 3 : 0)), 4, 1); g.fillRect(Math.round(x + 2), Math.round(y - (up ? 3 : 0)), 4, 1);
  g.fillRect(Math.round(x - 2), Math.round(y - 1), 5, 2); g.fillStyle = '#F2994A'; g.fillRect(Math.round(x + 3), Math.round(y - 1), 1, 1);
}

// v26: wx = { rain, depth(x, y) } bei Unwetter: Spaziergänger mit Schirm, im Flutwasser waten sie, Möwen bleiben weg
function wet(g, x, y, seed, t, wx) {
  const dep = wx.depth(x, y);
  if (dep > 0.03) { // watet: Wasser über den Beinen, kleiner Ring
    const hgt = Math.min(7, 2 + Math.round(dep * 24)), ph = (t / 900 + rnd(seed, 12)) % 1, r = Math.round(5 + ph * 6);
    g.fillStyle = 'rgba(188,152,98,.92)'; g.fillRect(Math.round(x - 4), Math.round(y - hgt + 1), 9, hgt + 1);
    g.fillStyle = `rgba(255,244,220,${(0.7 * (1 - ph)).toFixed(2)})`; g.fillRect(Math.round(x - r), Math.round(y + 2), 2 * r, 1); g.fillRect(Math.round(x - r + 2), Math.round(y - 2), 2 * r - 4, 1);
  }
  if (wx.rain > 0.25 && rnd(seed, 13) < 0.62) { // Schirm (der Rest wird nass)
    const c = CLOTH[Math.floor(rnd(seed, 14) * 10)];
    R(g, INK, x - 9, y - 25, 18, 5); R(g, c, x - 8, y - 24, 16, 3); R(g, INK, x - 6, y - 27, 12, 3); R(g, c, x - 5, y - 26, 10, 2);
    R(g, '#FFFFFF', x - 2, y - 26, 2, 5); R(g, INK, x, y - 21, 1, 6);
  }
}
// v32: los = { swim, walk } = Anteil der Schwimmer und Spaziergänger, die zu dieser Tageszeit unterwegs sind (die Welt gibt ihn vor, sonst alle)
export function lifeDraw(g, life, v, t, wx = null, los = null) {
  if (!life?.movers) return;
  const weit = (life.shore || life.movers.some(m => m.k === 'walk')) && fern(g), x0 = v.x0 * TILE - 40, y0 = v.y0 * TILE - 40, x1 = v.x1 * TILE + 40, y1 = v.y1 * TILE + 40;
  // Uferwellen: Schaumlinien laufen an und zurück
  if (life.shore) {
    const S = life.ufer ||= life.shore.slice(1).map((b, i) => { // je Abschnitt alle acht Punkte: Ort, Versatz der Welle, Unruhe der drei Linien (null = Lücke)
      const a = life.shore[i], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8));
      return { a, b, p: Array.from({ length: n }, (_, k) => { const x = a[0] + (b[0] - a[0]) * k / n; return [Math.round(x), a[1] + (b[1] - a[1]) * k / n, Math.sin(x * 0.004) * 0.25, [0, 1, 2].map(w => (rnd(Math.round(x), w) < 0.2 ? null : Math.sin(x * 0.05 + w) * 2))]; }) };
    });
    const a0 = g.globalAlpha, je = weit ? 2 : 1;
    g.fillStyle = '#FFFFFF';
    for (const { a, b, p } of S) {
      if (Math.max(a[0], b[0]) < x0 || Math.min(a[0], b[0]) > x1 || Math.max(a[1], b[1]) < y0 - 60 || Math.min(a[1], b[1]) > y1) continue;
      for (let k = 0; k < p.length; k += je) {
        const [x, y, vor, unruhe] = p[k];
        for (let w = 0; w < 3; w++) {
          if (unruhe[w] == null) continue;
          const ph = (t / (3600 + w * 700) + w * 0.37 + vor) % 1, far = 4 + w * 13, al = (w ? 0.55 : 0.9) * Math.sin(ph * Math.PI);
          if (al < 0.08) continue;
          g.globalAlpha = al; g.fillRect(x, Math.round(y + far - ph * (far + 5) + unruhe[w]), 8 * je, w ? 1 : 2);
        }
      }
    }
    g.globalAlpha = a0;
  }
  let id = 0;
  for (const m of life.movers) {
    if (!m.cum) prep(m);
    const base = id; id += m.n;
    if (los && (m.k === 'car' || m.k === 'taxi')) continue; // in der Ibiza-Welt fährt der Verkehr nach der Uhr (js/ibiza/bild/strasse.js)
    if (m.box[2] < x0 || m.box[0] > x1 || m.box[3] < y0 || m.box[1] > y1) continue;
    for (let i = 0; i < m.n; i++) {
      if (los && los[m.k] != null && rnd(base + i, 15) >= los[m.k]) continue;
      const seed = base + i, speed = m.v * (0.8 + rnd(seed, 8) * 0.4), span = m.loop ? m.len : 2 * m.len;
      let s = (t / 1000 * speed + rnd(seed, 9) * span) % span, back = false;
      if (!m.loop && s > m.len) { s = span - s; back = true; }
      const p = at(m, s), dx = back ? -p.dx : p.dx, dy = back ? -p.dy : p.dy;
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
      if (m.k === 'walk') {
        const wxX = p.x + (rnd(seed, 10) - 0.5) * 14, wxY = p.y + (rnd(seed, 11) - 0.5) * 10;
        walker(g, wxX, wxY, seed, Math.floor(t / 190 + seed) % 2, dx, weit);
        if (wx) wet(g, wxX, wxY, seed, t, wx);
      }
      else if (m.k === 'swim') { if (!(wx?.rain > 0.15 || wx?.depth(p.x, p.y) > 0.02)) swimmer(g, p.x, p.y, seed, t); } // v30: bei Regen und im Flutwasser schwimmt niemand
      else if (m.k === 'car' || m.k === 'taxi') wagen(g, p.x, p.y, dx, dy, m.k, seed);
      else if (m.k === 'sail') sail(g, p.x, p.y, t);
      else if (m.k === 'jet') jet(g, p.x, p.y, dx, dy, t);
    }
  }
  // Möwen ziehen quer über die Karte
  for (let i = 0; i < (wx?.rain > 0.3 ? 0 : life.gulls || 0); i++) {
    const a = rnd(i, 21) * Math.PI * 2, sp = 38 + rnd(i, 22) * 20, W = life.w + 400, H = life.h + 400;
    const x = ((rnd(i, 23) * W + Math.cos(a) * sp * t / 1000) % W + W) % W - 200, y = ((rnd(i, 24) * H + Math.sin(a) * sp * t / 1000) % H + H) % H - 200;
    if (x > x0 && x < x1 && y > y0 && y < y1) gull(g, x, y + Math.sin(t / 700 + i) * 4, t, i);
  }
}
