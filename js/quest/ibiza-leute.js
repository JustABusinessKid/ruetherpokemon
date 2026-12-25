// v32: die Menschen der Ibiza-Kulisse als leichte Statisten. Gebacken wird menschenleer; wer wo sitzt, liegt, steht oder schwimmt, steht in
// ibiza-leute.gen.js (tools/ibiza/leute.py). Hier: Aussehen (Pixel für Pixel wie vorher im Bild), kleine Bewegungen, Kommen und Gehen, Zeichnen.
// Ob jemand gerade da ist, sagt die Regel der Ansicht: { da(q) → bool, eilig(q) (rennt mit Handtuch überm Kopf), wartet(q) (bleibt unter dem Bardach
// stehen, bis es aufhört), jubelt(q), sprung (Zahl; ändert sie sich, sprang die Uhr: niemand läuft, alle sind gleich da oder weg) }. Ohne Regel sind alle da.
// Kosten: Stehendes Bild liegt in Stücken zu 256 Bildpunkten vor (höchstens eins je Bild neu), nur Laufende werden einzeln gezeichnet.
// Ohne DOM (Tests) wird je Person ein Rechteck gemalt.
const TILE = 32, INK = 0x1E2A22;
const HAUT = [0xF6C9A8, 0xEDB48E, 0xD99A6C, 0xB9774E, 0xF2A28C, 0xE5786A], HAAR = [0x3A2A1E, 0x6B4A2A, 0xC9A24A, 0xE8E0D0, 0xB5532E, 0x1E1E22];
const HOSE = [0x465A82, 0xE6DCC8, 0x3C3C42, 0xBE5046, 0xF0F0EC], WEISS = 0xFCFCFC;
const ROLLE = [null, [0xFAFAF6, 0x282C38], [0xFAFAF6, 0x3C404C], [0xAA282E, 0x282C38], [0xFAFAFA, 0xF0F0F0], [0xFAC83C, 0x3C5AA0], [0x1E1E24, 0x1E1E24], [0x78AAC8, 0x3C465A], [0xFCFCFA, 0xFCFCFA]];
export const ARTEN = ['mensch', 'liegt', 'steht', 'schwimmt', 'publikum', 'ruht', 'massage', 'drueckt', 'baby'];
export const ROLLEN = ['guest', 'staff', 'chef', 'bell', 'spa', 'anim', 'dj', 'clean', 'robe'];
export const PLATZ = ['sitz', 'theke', 'liege', 'tagesbett', 'becken', 'handtuch', 'personal', 'geraet'];
const FREI = new Set([...',._:=+P~Z']);
const rnd = (a, b = 0, c = 0) => { let n = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2147483647)) >>> 0; n = Math.imul(n ^ (n >>> 13), 1274126177) >>> 0; return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const hell = (c, k) => { const f = v => Math.min(255, Math.round(v * k)); return (f(c >> 16 & 255) << 16) | (f(c >> 8 & 255) << 8) | f(c & 255); };

// ---------- Daten ----------
// q = { i, art, x, y (Bildpunkte), haut, haar, stoff, hose, sitzt, hinten, kind, rolle, winkel, gross, ring, h, b, maske, licht, ort, platz, px, py, seed }
export function lies(karte, LEUTE, MASKEN, STOFFE) {
  const D = LEUTE[karte];
  if (!D) return [];
  return D.p.map(([a, x, y, haut, haar, stoff, hose, m, maske, licht, ort, platz, px, py], i) => {
    const art = ARTEN[a], q = { i, art, x, y, haut, haar, stoff: stoff < 0 ? null : STOFFE[stoff], hose: Math.max(0, hose), maske: maske < 0 ? null : MASKEN[maske], mi: maske, licht, ort: ort < 0 ? null : D.orte[ort], platz: platz < 0 ? null : PLATZ[platz], px, py,
      sitzt: false, hinten: false, kind: false, rolle: 0, winkel: 0, gross: false, h: 0, b: 0, seed: (Math.imul(x, 7919) + Math.imul(y, 104729) + a) | 0 };
    if (art === 'mensch') { q.sitzt = !!(m & 1); q.hinten = !!(m & 2); q.kind = !!(m & 4); q.rolle = m >> 3; } else if (art === 'liegt') { q.winkel = (m % 1000) * Math.PI / 180; q.gross = m >= 1000; }
    else if (art === 'schwimmt') q.ring = !!m; else if (art === 'steht') q.hut = m ? STOFFE[m - 1] : null; else { q.h = m % 1000; q.b = Math.floor(m / 1000); }
    q.personal = q.rolle > 0 && q.rolle !== 8;
    return q;
  });
}

// ---------- Aussehen ----------
// Malfläche aus ganzen Bildpunkten um den Fußpunkt; Rechtecke schließen beide Ecken ein wie in Pillow
function flaeche(x0, y0, x1, y1) {
  const w = x1 - x0 + 1, h = y1 - y0 + 1, d = new Uint8ClampedArray(w * h * 4);
  const px = (x, y, c, a = 255) => { x -= x0; y -= y0; if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; d[i] = c >> 16 & 255; d[i + 1] = c >> 8 & 255; d[i + 2] = c & 255; d[i + 3] = a; };
  const F = { x0, y0, w, h, d, px,
    r(a, b, c, e, f, rand = null) { for (let y = Math.round(b); y <= Math.round(e); y++) for (let x = Math.round(a); x <= Math.round(c); x++) { const k = rand != null && (x === Math.round(a) || x === Math.round(c) || y === Math.round(b) || y === Math.round(e)); if (k) px(x, y, rand); else if (f != null) px(x, y, f); } },
    form(fn) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const c = fn(x, y); if (c != null) px(x, y, c); } } };
  return F;
}
const oval = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2;
const RAND = 0x78503C;
// pose: '' | trinkt | links | rechts | redet | jubelt | a, b (Schritte) · bauch, liest, auf (Liegende) · tuch (Handtuch über dem Kopf, mit a/b)
function maleMensch(q, L, pose, geht) { // innen, 29 Punkte hoch
  const F = flaeche(-12, -40, 12, 3), sitzt = q.sitzt && !geht, k = q.kind ? 0.8 : 1, w = q.kind ? 5 : 6, n9 = Math.trunc(9 * k), n10 = Math.trunc(10 * k), rolle = ROLLEN[q.rolle], hinten = q.hinten && !geht;
  if (!sitzt) {
    F.form((x, y) => (oval(x, y, 4, 3.5, 6, 1.6) <= 1 ? 0x121A24 : null)); for (let i = 3; i < F.d.length; i += 4) if (F.d[i]) F.d[i] = 58; // Schatten
    const a = pose === 'a' ? 2 : 0, b = pose === 'b' ? 2 : 0;
    F.r(-4, -n9, -1, -a, L.hose); F.r(1, -n9, 4, -b, L.hose); F.r(-5, -1 - a, -1, -a, 0x322824); F.r(1, -1 - b, 5, -b, 0x322824);
  }
  const t = sitzt ? -3 : -n9, hb = t - n10, hoch = pose === 'jubelt' || geht === 'tuch';
  F.r(-w, t - n10, w, t, L.stoff, INK);
  if (hoch) { F.r(-w - 2, hb - 7, -w - 1, t - 6, L.haut); F.r(w + 1, hb - 7, w + 2, t - 6, L.haut); }
  else {
    F.r(-w - 2, t - n9, -w - 1, t - 2, L.haut);
    if (pose === 'trinkt') F.r(w + 1, hb - 4, w + 2, t - 5, L.haut); else if (pose === 'redet') { F.r(w + 1, t - n9, w + 2, t - 6, L.haut); F.r(w + 3, t - 9, w + 4, t - 7, L.haut); } else F.r(w + 1, t - n9, w + 2, t - 2, L.haut);
  }
  if (rolle === 'staff') F.r(-1, t - 9, 1, t - 3, 0x282C38);
  if (rolle === 'bell') F.r(0, t - 9, 0, t - 1, 0xECC85A);
  F.r(-4, hb - 9, 4, hb, hinten ? L.haar : L.haut, INK); F.r(-4, hb - 10, 4, hb - 6, L.haar);
  const s = pose === 'links' ? -1 : pose === 'rechts' ? 1 : 0;
  if (!hinten) { F.px(-2 + s, hb - 4, INK); F.px(2 + s, hb - 4, INK); if (s) F.r(s < 0 ? 3 : -3, hb - 5, s < 0 ? 3 : -3, hb - 2, L.haar); } else if (s) F.r(s < 0 ? -3 : 2, hb - 5, s < 0 ? -2 : 3, hb - 2, L.haut); // dreht den Kopf: ein Stück Wange
  if (rolle === 'chef') F.r(-5, hb - 17, 5, hb - 10, 0xFFFFFF, 0xAAAAAA);
  if (rolle === 'bell') F.r(-4, hb - 12, 4, hb - 9, 0xAA282E, INK);
  if (rolle === 'dj') F.form((x, y) => { const o = Math.hypot(x, y - hb + 6); return y <= hb - 6 && o > 4.4 && o <= 6.4 ? 0x1E1E24 : null; });
  if (pose === 'trinkt') { F.r(w - 1, hb - 7, w + 2, hb - 2, L.glas, INK); F.r(w, hb - 6, w + 1, hb - 6, 0xFFFFFF); }
  if (geht === 'tuch') F.r(-w - 2, hb - 13, w + 2, hb - 9, L.tuch, INK);
  if (q.maske && !geht) { const z = q.maskeZ ||= q.maske.split(' ').map(v => parseInt(v, 16)); z.forEach((m, j) => { for (let c = 0; c < 19; c++) if (m >> (18 - c) & 1) { const x = c - 9 - F.x0, y = j - 38 - F.y0; F.d[(y * F.w + x) * 4 + 3] = 0; } }); } // was der Tisch davor verdeckt
  return F;
}
function maleSteht(q, L, pose, geht) { // außen, 16 Punkte hoch
  const F = flaeche(-7, -23, 8, 2), a = pose === 'a' ? 2 : 0, b = pose === 'b' ? 2 : 0;
  F.r(-2, -5, -1, -a, L.haut); F.r(1, -5, 2, -b, L.haut); F.r(-3, -11, 3, -5, L.stoff, INK);
  if (geht === 'tuch' || pose === 'jubelt') { F.r(-4, -16, -4, -9, L.haut); F.r(4, -16, 4, -9, L.haut); } else { F.r(-4, -10, -4, -6, L.haut); if (pose === 'trinkt') F.r(4, -13, 4, -9, L.haut); else F.r(4, pose === 'redet' ? -12 : -10, 4, pose === 'redet' ? -8 : -6, L.haut); }
  F.r(-2, -15, 2, -11, L.haut, INK); F.r(-2, -16, 2, -14, L.hut ?? L.haar); if (L.hut != null) F.r(-4, -14, 4, -14, L.hut);
  if (pose === 'links' || pose === 'rechts') F.r(pose === 'links' ? 1 : -1, -13, pose === 'links' ? 1 : -1, -12, L.haar);
  if (pose === 'trinkt') F.r(3, -15, 5, -12, L.glas);
  if (geht === 'tuch') F.r(-6, -19, 6, -16, L.tuch, INK);
  return F;
}
function maleLiegt(q, L, pose) {
  const F = flaeche(-15, -16, 15, 15), c = Math.cos(q.winkel), s = Math.sin(q.winkel), w = q.gross ? 2.6 : 2, dunkel = hell(L.haut, 0.82);
  F.form((x, y) => {
    const u = x * c + y * s, v = Math.abs(-x * s + y * c), kopf = Math.hypot(u - 7.5, -x * s + y * c);
    if (pose === 'auf') return v <= w - 0.1 && u >= -10.4 && u < -2 ? L.haut : null; // die Beine bleiben liegen, der Rest sitzt
    if (Math.hypot(u - 9, -x * s + y * c) <= 1.7 || (pose === 'bauch' && kopf <= 1.7)) return L.haar;
    if (kopf <= 2.6) return kopf > 1.7 ? RAND : L.haut;
    if (pose === 'liest' && u > 2 && u < 5.5 && v < 3) return v > 2.2 ? INK : 0xF4F4EE;
    if (u >= -3.6 && u <= (pose === 'bauch' ? -0.4 : 0.6) && v <= w + 0.3) return L.stoff;
    if (u >= -10.4 && u <= 5.4 && v <= w + (u > -2 ? 0.4 : 0) - (u < -6 ? 0.2 : 0)) return u < -4 && v < 0.5 ? dunkel : L.haut;
    return null;
  });
  if (pose === 'auf') { F.r(-3, -8, 3, -1, L.stoff, INK); F.r(-4, -7, -4, -3, L.haut); F.r(4, -7, 4, -3, L.haut); F.r(-2, -12, 2, -8, L.haut, INK); F.r(-2, -13, 2, -11, L.haar); }
  if (q.maske && pose !== 'auf') q.maske.split(' ').forEach((v, j) => { const m = parseInt(v, 16); for (let k = 0; k < 29; k++) if (m >> (28 - k) & 1) F.d[((j - 14 - F.y0) * F.w + k - 14 - F.x0) * 4 + 3] = 0; });
  return F;
}
const MALE = {
  mensch: maleMensch, steht: maleSteht, liegt: maleLiegt,
  schwimmt(q, L, pose) {
    const F = flaeche(-11, -8, 11, 7), arm = pose === 'a' ? 1 : pose === 'b' ? -1 : 0;
    if (q.ring) { F.form((x, y) => { const o = oval(x, y, 0, 0, 7.4, 5.4), i = oval(x, y, 0, 0, 3.3, 2.3); return i <= 1 ? 0x6FD9EE : o <= 1 ? (oval(x, y, 0, 0, 6.3, 4.3) > 1 ? hell(L.stoff, 0.7) : L.stoff) : null; }); }
    else { F.form((x, y) => { const o = oval(x, y, 0, 1, 7.4, 3.4); return o <= 1 && oval(x, y, 0, 1, 6.3, 2.3) > 1 ? 0xE9FBFF : null; }); F.r(-4, -1, 4, 1, L.haut); if (arm) F.r(arm > 0 ? 5 : -7, -2, arm > 0 ? 7 : -5, -1, L.haut); }
    F.r(-2, -5, 2, -1, L.haut, RAND); F.r(-2, -6, 2, -5, L.haar);
    return F;
  },
  publikum(q, L, pose) { const F = flaeche(-4, -12, 4, 1); F.r(-2, -5, 2, -1, L.stoff); F.r(-1, -8, 1, -6, L.haut); if (pose === 'jubelt') { F.r(-3, -9, -3, -5, L.haut); F.r(3, -9, 3, -5, L.haut); } else if (pose === 'redet') F.px(0, -4, L.haut); else if (pose === 'links') F.r(-2, -8, -2, -8, L.haar); return F; },
  ruht(q, L) { const h = q.h / 2, F = flaeche(-12, -40, 12, 40); F.r(-6, 16 - h, 6, h - 6, L.stoff, 0xBEBEBE); F.r(-4, 6 - h, 4, 15 - h, L.haut, INK); F.r(-4, 5 - h, 4, 8 - h, L.haar); if (q.b) F.r(-3, 10 - h, 3, 11 - h, 0x78C878); return F; },
  massage(q, L) { const w = q.b, x0 = -(w / 2 - 4), h = q.h / 2, F = flaeche(-60, -40, 60, 40); F.r(x0 + 6, 12 - h, x0 + w - 14, h - 14, L.haut, INK); F.r(x0 + 6, h - 26, x0 + w - 14, h - 14, WEISS, 0xBEBEBE); return F; },
  drueckt(q, L, pose) { const h = q.h / 2, F = flaeche(-14, -40, 14, 40); F.r(-4, 20 - h, 4, h - 10, L.stoff); F.r(-3, 13 - h, 3, 19 - h, L.haut, INK); if (pose === 'a') { F.r(-7, 14 - h, -5, 22 - h, L.haut); F.r(5, 14 - h, 7, 22 - h, L.haut); } return F; },
  baby(q, L) { const F = flaeche(-5, -5, 5, 5); F.form((x, y) => { const o = Math.hypot(x, y); return o <= 4.4 ? (o > 3.4 ? INK : L.haut) : null; }); return F; },
};
const GLAS = [0xECC85A, 0xC83C3C, 0xE6ECF4, 0xFAA046], TUCH = [0xE0634C, 0x3F8EF5, 0xF2C94C, 0x3FC1B0, 0xF2994A, 0xF28FB0, 0xFFFFFF, 0x9B6BDF];
export const ROT = new Set(); // Plätze außen ('x,y' in Feldern), deren Gast heute rot ist, weil ihm jemand den Schirm weggedreht hat (js/ibiza/bild/schirme.js)
const rot = q => ROT.size > 0 && !q.innen && ROT.has(`${q.px},${q.py}`);
// Wer nach einer Pause wiederkommt, ist jemand anders (salz > 0): Haut, Haar und Stoff neu gewürfelt, Personal bleibt
export function lookVon(q, salz = 0) {
  const s = q.seed, neu = salz > 0 && !q.personal, W = (n, k) => Math.floor(rnd(s, salz, k) * n), R = ROLLE[q.rolle];
  return { haut: rot(q) ? 0xDC4A38 : HAUT[neu ? W(6, 1) : Math.max(0, q.haut)], haar: HAAR[neu ? W(6, 2) : q.haar < 0 ? 0 : q.haar], stoff: R ? R[0] : neu && q.stoff !== WEISS ? TUCH[W(8, 3)] : q.stoff ?? 0xE0634C, hose: R ? R[1] : HOSE[neu ? W(5, 4) : q.hose], hut: neu ? null : q.hut ?? null, glas: GLAS[Math.floor(rnd(s, 8) * 4)], tuch: TUCH[Math.floor(rnd(s, 9) * 8)] };
}
export function maleBild(q, pose = '', salz = 0, geht = null) { // → { x0, y0, w, h, d }
  const L = lookVon(q, salz), k = q.licht / 20, art = geht ? (q.innen ? 'mensch' : 'steht') : q.art, F = MALE[art](q, L, pose, geht);
  if (k !== 1) { const p = [12, 8, -6]; for (let i = 0; i < F.d.length; i += 4) if (F.d[i + 3] === 255) for (let j = 0; j < 3; j++) F.d[i + j] = F.d[i + j] * k + (k - 1) * p[j]; }
  return F;
}

// ---------- Kleine Bewegungen: je Person ein eigener Takt, meistens still ----------
const POSEN = { mensch: ['trinkt', 'links', 'rechts', 'redet'], personal: ['links', 'rechts', 'redet'], steht: ['links', 'rechts', 'trinkt', 'redet'], liegt: ['bauch', 'liest', 'auf', 'bauch'], publikum: ['redet', 'links', 'jubelt'], drueckt: ['a', 'a', 'a'] };
export function poseVon(q, t, jubelt = false) {
  if (q.art === 'schwimmt') return ['', 'a', '', 'b'][Math.floor(t / 900 + rnd(q.seed, 5) * 4) % 4];
  if (jubelt && (q.art === 'mensch' || q.art === 'steht' || q.art === 'publikum') && !q.personal && rnd(q.seed, 3) < 0.8) return Math.floor(t / 450 + rnd(q.seed, 6) * 2) % 2 ? 'jubelt' : '';
  const P = POSEN[q.personal ? 'personal' : q.art];
  if (!P) return '';
  const len = q.art === 'liegt' ? 14_000 : 2600, s = Math.floor(t / len + rnd(q.seed, 7)), r = rnd(q.seed, s, 11);
  return r < (q.art === 'drueckt' ? 0.5 : q.art === 'liegt' ? 0.35 : 0.24) ? P[Math.floor(rnd(q.seed, s, 12) * P.length)] : '';
}

// ---------- Wege: ein Feld „wohin zum nächsten Dach“ für die ganze Karte, einmal gerechnet ----------
export function fluchtfeld(rows, ziele) {
  const h = rows.length, w = rows[0].length, weit = new Uint16Array(w * h).fill(65535), Q = new Int32Array(w * h);
  const geht = i => FREI.has(rows[Math.floor(i / w)][i % w]);
  let n = 0;
  for (const [x, y] of ziele) { const i = Math.floor(y) * w + Math.floor(x); if (x >= 0 && y >= 0 && x < w && y < h && weit[i]) { weit[i] = 0; Q[n++] = i; } }
  for (let k = 0; k < n; k++) { const i = Q[k], x = i % w; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && weit[j] === 65535 && geht(j)) { weit[j] = weit[i] + 1; Q[n++] = j; } }
  return { w, h, weit };
}
function wegAb(F, q) { // Linienzug vom Platz zum Dach (Felder), höchstens 34 Schritte
  const x0 = Math.floor(q.x / TILE), y0 = Math.floor(q.y / TILE), pts = [[q.x / TILE, q.y / TILE]];
  let best = -1, bd = 65535;
  for (let r = 0; r <= 4 && best < 0; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const x = x0 + dx, y = y0 + dy, i = y * F.w + x; if (x >= 0 && y >= 0 && x < F.w && y < F.h && F.weit[i] < bd) { bd = F.weit[i]; best = i; } }
  for (let i = best, n = 0; i >= 0 && n < 34; n++) {
    const x = i % F.w, y = Math.floor(i / F.w);
    pts.push([x + 0.5 + (rnd(q.seed, 21) - 0.5) * 0.6, y + 0.5 + (rnd(q.seed, 22) - 0.5) * 0.6]);
    if (!F.weit[i]) break;
    const nb = [x > 0 ? i - 1 : -1, x < F.w - 1 ? i + 1 : -1, i - F.w, i + F.w].filter(j => j >= 0 && j < F.w * F.h && F.weit[j] < F.weit[i]);
    i = nb.length ? nb[Math.floor(rnd(q.seed, n, 23) * nb.length)] : -1;
  }
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { pts, cum, len: cum[cum.length - 1], ende: pts.at(-1).map(Math.floor).join() };
}
const aufWeg = (w, s) => { let j = 1; while (j < w.cum.length - 1 && w.cum[j] < s) j++; const a = w.pts[j - 1], b = w.pts[j], f = Math.min(1, (s - w.cum[j - 1]) / ((w.cum[j] - w.cum[j - 1]) || 1)); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; };

// ---------- Zur Laufzeit ----------
const S0 = 256, TAKT = 420, LAEUFER = 90, SEHEN = 3000; // Stück, so oft wird ein Stück geprüft (ms), höchstens so viele Laufende, wer länger nicht im Bild war, springt in seinen Stand
export const kartenId = bake => (/\/in-([\w-]+)$/.exec(bake?.dir || '')?.[1] || (bake?.dir === 'art/ibiza' ? 'out' : null));
let laedt = null;
export const ladeLeute = () => (laedt ||= import('./ibiza-leute.gen.js').catch(e => { laedt = null; throw e; }));
// D = Modul ibiza-leute.gen.js, rows = Feldraster der Karte, tueren = [[x, y], …] (dorthin geht, wer geht)
export function createLeute(karte, D, rows, tueren = []) {
  const L = lies(karte, D.LEUTE, D.MASKEN, D.STOFFE), hoch = { mensch: [12, 40, 12, 3], steht: [7, 23, 8, 2], liegt: [15, 16, 15, 15], schwimmt: [11, 8, 11, 7], publikum: [4, 12, 4, 1], ruht: [12, 40, 12, 40], massage: [60, 40, 60, 40], drueckt: [14, 40, 14, 40], baby: [5, 5, 5, 5] };
  for (const q of L) { q.innen = karte !== 'out'; q.st = null; q.um = -1e9; q.salz = 0; q.pose = ''; }
  const stufen = new Map(), bilder = new Map(), laeufer = new Map(), laufend = new Set();
  let erstes = true, feld = null, tuerfeld = null, stehen = 0 /* so viele der Laufenden warten unter dem Bardach */, jetzt = 0;
  const dach = new Set((D.LEUTE[karte]?.dach || []).map(p => `${Math.floor(p[0])},${Math.floor(p[1])}`));
  const ziele = [...tueren, ...(D.LEUTE[karte]?.dach || [])];
  const stufe = k => { // Personen je Stück dieser Stufe (Stück = 256 Bildpunkte, je Stufe doppelt so viele Weltpunkte)
    let T = stufen.get(k);
    if (T) return T;
    const S = S0 << k; stufen.set(k, T = { S, k, l: new Map() });
    for (const q of L) { const [a, b, c, e] = hoch[q.art]; for (let y = Math.floor((q.y - b) / S); y <= Math.floor((q.y + e) / S); y++) for (let x = Math.floor((q.x - a) / S); x <= Math.floor((q.x + c) / S); x++) { const n = y * 1000 + x; (T.l.get(n) || T.l.set(n, { x, y, q: [], cv: null, sig: null, um: -1e9, ab: rnd(x, y) * TAKT }).get(n)).q.push(q); } }
    return T;
  };
  // Ein Stück wird im Speicher zusammengesetzt und auf einmal ins Canvas gelegt. (Ein Sammelbogen als Canvas kostete bei jedem neuen Bild eine Kopie
  // des ganzen Bogens.) Je Stufe k liegen die Bilder schon verkleinert vor, ausgerichtet am Raster der Karte
  function punkte(q, k) {
    const key = `${q.i}|${q.pose}|${q.salz}|${k}${rot(q) ? '|r' : ''}`;
    let b = bilder.get(key);
    if (b) return b;
    const F = maleBild(q, q.pose, q.salz), X = q.x + F.x0, Y = q.y + F.y0;
    if (bilder.size > 5000) bilder.clear();
    if (!k) bilder.set(key, b = { x: X, y: Y, w: F.w, h: F.h, d: F.d });
    else {
      const n = 1 << k, x = X >> k, y = Y >> k, w = ((X + F.w - 1) >> k) - x + 1, h = ((Y + F.h - 1) >> k) - y + 1, sum = new Float32Array(w * h * 4), d = new Uint8ClampedArray(w * h * 4);
      for (let v = 0; v < F.h; v++) for (let u = 0; u < F.w; u++) { const a = (v * F.w + u) * 4, A = F.d[a + 3]; if (!A) continue; const o = ((((Y + v) >> k) - y) * w + ((X + u) >> k) - x) * 4; for (let c = 0; c < 3; c++) sum[o + c] += F.d[a + c] * A; sum[o + 3] += A; }
      for (let o = 0; o < sum.length; o += 4) if (sum[o + 3]) { for (let c = 0; c < 3; c++) d[o + c] = sum[o + c] / sum[o + 3]; d[o + 3] = sum[o + 3] / (n * n); }
      bilder.set(key, b = { x, y, w, h, d });
    }
    return b;
  }
  let puffer = null;
  function setze(T, c) {
    puffer ||= new ImageData(S0, S0);
    const D = puffer.data, X = c.x * S0, Y = c.y * S0;
    let l = S0, o1 = S0, r = 0, u1 = 0; // belegter Teil mit einem leeren Punkt Rand: Nur der kommt ins Bild, meist ist das Stück fast leer
    D.fill(0);
    for (const q of c.q) {
      if (!sitzt(q)) continue;
      const b = punkte(q, T.k);
      l = Math.min(l, b.x - X); o1 = Math.min(o1, b.y - Y); r = Math.max(r, b.x - X + b.w); u1 = Math.max(u1, b.y - Y + b.h);
      for (let v = Math.max(0, Y - b.y); v < b.h && b.y + v < Y + S0; v++) for (let u = Math.max(0, X - b.x); u < b.w && b.x + u < X + S0; u++) {
        const a = (v * b.w + u) * 4, A = b.d[a + 3];
        if (!A) continue;
        const o = ((b.y + v - Y) * S0 + b.x + u - X) * 4, U = D[o + 3];
        if (A === 255 || !U) { D[o] = b.d[a]; D[o + 1] = b.d[a + 1]; D[o + 2] = b.d[a + 2]; D[o + 3] = A; }
        else { const N = A + U * (1 - A / 255); for (let k = 0; k < 3; k++) D[o + k] = (b.d[a + k] * A + D[o + k] * U * (1 - A / 255)) / N; D[o + 3] = N; }
      }
    }
    if (!c.cv) { c.cv = document.createElement('canvas'); c.cv.width = c.cv.height = S0; }
    c.cv.getContext('2d').putImageData(puffer, 0, 0);
    c.x0 = Math.max(0, l - 1); c.y0 = Math.max(0, o1 - 1); c.b = Math.min(S0, r + 1) - c.x0; c.h = Math.min(S0, u1 + 1) - c.y0;
  }
  function male1(g, q, x, y, pose, geht = null) { // einzelne Figur (Laufende): ein kleines Canvas je Bild
    const key = `${q.i}|${pose}|${q.salz}|${geht || ''}`;
    let b = laeufer.get(key);
    if (!b) {
      const F = maleBild(q, pose, q.salz, geht), cv = document.createElement('canvas');
      if (laeufer.size > 500) laeufer.clear();
      cv.width = F.w; cv.height = F.h; cv.getContext('2d').putImageData(new ImageData(F.d, F.w, F.h), 0, 0); laeufer.set(key, b = { cv, x0: F.x0, y0: F.y0 });
    }
    g.drawImage(b.cv, x + b.x0, y + b.y0);
  }
  // Stand einer Person nachziehen: Wer im Bild geht oder kommt, läuft; wer außerhalb war, ist einfach da oder weg
  function schritt(q, t, R) {
    if (t - q.um < 200 && q.um - t < 5000) return; // eben erst (oder kurz geweckt: um liegt dann ein Stück voraus)
    const soll = R?.da ? R.da(q) : true, neu = q.st == null || t - q.um > SEHEN || t < q.um || q.sprung !== R?.sprung;
    q.um = t; q.sprung = R?.sprung; // je Person, nicht je Stück: Beim Zoomen entstehen neue Stücke, wer darin gerade läuft, läuft weiter
    if (neu) { q.st = soll ? 'da' : 'weg'; q.lauf = null; laufend.delete(q); }
    else if (soll !== (q.st === 'da' || q.st === 'kommt')) {
      if (q.personal || q.art === 'baby' || q.art === 'massage') { q.st = soll ? 'da' : 'weg'; laufend.delete(q); }
      else if (laufend.size - stehen >= LAEUFER && !laufend.has(q)) { q.eng ??= t; if (t - q.eng > 4000) { q.st = soll ? 'da' : 'weg'; q.eng = null; } } // zu viele auf einmal: Der Rest wartet kurz und ist dann einfach fort
      else {
        q.eng = null;
        feld ||= fluchtfeld(rows, ziele);
        const W = q.weg ||= wegAb(feld, q), alt = q.lauf ? Math.max(0, Math.min(W.len, q.lauf.s)) : soll ? W.len : 0, eilig = !soll && !!R.eilig?.(q);
        q.lauf = { t0: t + (q.lauf ? 0 : rnd(q.seed, Math.floor(t / 1000)) * (eilig ? 5000 : 2500)), s0: alt, s: alt, hin: !soll, v: (eilig ? 4.6 : 1.7) * (0.85 + rnd(q.seed, 24) * 0.35), eilig };
        q.st = soll ? 'kommt' : 'geht'; laufend.add(q);
      }
    }
    if (q.st === 'weg' && soll === false && R?.salz) q.salz = R.salz(q); // während sie fort ist, wechselt die Person
    q.pose = q.st === 'da' ? poseVon(q, t, !!R?.jubelt?.(q)) : q.st === 'geht' && t < q.lauf.t0 ? (q.art === 'liegt' ? 'auf' : '') : '';
  }
  const sitzt = q => q.st === 'da' || (q.st === 'geht' && jetzt < q.lauf.t0);
  function stueck(T, c, t, R) {
    let sig = 0;
    for (const q of c.q) { schritt(q, t, R); if (T.k > 1 && q.st === 'da') q.pose = ''; /* von weitem sieht man keine Gesten */ if (sitzt(q)) { let h = Math.imul(q.i + 1, 2654435761) ^ q.salz; for (let i = 0; i < q.pose.length; i++) h = Math.imul(h ^ q.pose.charCodeAt(i), 16777619); sig = (sig + h) | 0; } }
    c.um = t;
    return sig;
  }
  // g steht auf Weltpunkten, view in Feldern, scale = Gerätepunkte je Weltpunkt. ab = Zeitpunkt, an dem gerade gelaufen wird
  function male(g, view, scale, t, R = null) {
    jetzt = t;
    const x0 = view.x0 * TILE, y0 = view.y0 * TILE, x1 = view.x1 * TILE, y1 = view.y1 * TILE, dom = typeof document !== 'undefined';
    const T = stufe(Math.max(0, Math.min(3, Math.floor(Math.log2(1 / Math.max(0.01, scale)) + 0.25)))), glatt = g.imageSmoothingEnabled;
    g.imageSmoothingEnabled = scale < 1 || Math.abs(scale - Math.round(scale)) > 0.02; // wie die Karte darunter (boden.js weich)
    // Je Bild wird höchstens ein Stück erneuert; neue Stücke (Schwenk, Zoom) sofort, aber nur, solange dafür wenige Millisekunden draufgehen.
    // Beim allerersten Bild (der Ladeschirm steht noch) kommt alles auf einmal
    let frei = 1, n = 0;
    const los = dom ? performance.now() : 0, eng = () => dom && !erstes && performance.now() - los > 4;
    for (let cy = Math.floor(y0 / T.S); cy * T.S < y1; cy++) for (let cx = Math.floor(x0 / T.S); cx * T.S < x1; cx++) {
      const c = T.l.get(cy * 1000 + cx);
      if (!c) continue;
      c.gesehen = t;
      const takt = TAKT * (1 + T.k), alt = t - c.um;
      if (c.sig == null && eng()) continue;
      if (c.sig == null || alt < 0 || (alt > takt + c.ab && frei > 0)) {
        const sig = stueck(T, c, t, R);
        if (dom && (sig !== c.sig || t - (c.neu || 0) > 9000)) { // alle neun Sekunden ohnehin neu: Verliert das Gerät ein Canvas, fehlt niemand lange
          frei--; c.neu = t;
          if (sig || c.cv) setze(T, c);
        }
        c.sig = sig;
      }
      if (!dom) { for (const p of c.q) if (sitzt(p)) { g.fillStyle = '#E0634C'; g.fillRect(p.x - 3, p.y - 12, 6, 12); n++; } continue; }
      if (c.cv && c.sig) { if (c.b > 0 && c.h > 0) g.drawImage(c.cv, c.x0, c.y0, c.b, c.h, cx * T.S + (c.x0 << T.k), cy * T.S + (c.y0 << T.k), c.b << T.k, c.h << T.k); n++; }
    }
    stehen = 0;
    erstes = false;
    for (const q of [...laufend].sort((a, b) => a.y - b.y)) { // wer läuft, wird jedes Bild gezeichnet
      const l = q.lauf;
      if (t < l.t0) continue;
      const alt = l.s; l.s = Math.max(0, Math.min(q.weg.len, l.s0 + (l.hin ? 1 : -1) * l.v * (t - l.t0) / 1000));
      if (l.hin && l.s >= q.weg.len && l.eilig && dach.has(q.weg.ende)) { // unter dem Bardach: dort drängt man sich, bis es aufhört
        const x = Math.round(q.weg.pts.at(-1)[0] * TILE + (rnd(q.seed, 25) - 0.5) * 34), y = Math.round(q.weg.pts.at(-1)[1] * TILE + (rnd(q.seed, 26) - 0.5) * 26);
        if (!R?.wartet?.(q)) { tuerfeld ||= fluchtfeld(rows, tueren); q.weg = wegAb(tuerfeld, { x, y, seed: q.seed }); q.lauf = { ...l, t0: t + rnd(q.seed, 27) * 4000, s0: 0, s: 0 }; continue; } // das Wasser steigt: weiter ins Haus
        stehen++; q.um = t; if (dom) male1(g, q, x, y, poseVon({ ...q, art: 'steht' }, t), 'geht'); n++;
        continue;
      }
      if (l.hin ? l.s >= q.weg.len : l.s <= 0) { q.st = l.hin ? 'weg' : 'da'; q.lauf = q.weg = null; laufend.delete(q); for (const S of stufen.values()) for (const c of S.l.values()) if (c.q.includes(q)) c.um = -1e9; continue; }
      const [fx, fy] = aufWeg(q.weg, l.s), x = Math.round(fx * TILE), y = Math.round(fy * TILE) + 6;
      if (x < x0 - 20 || x > x1 + 20 || y < y0 || y > y1 + 40) { if (t - q.um > SEHEN) { q.st = l.hin ? 'weg' : 'da'; q.lauf = null; laufend.delete(q); } continue; }
      const pose = Math.floor(l.s * 2.2 + q.i) % 2 ? 'a' : 'b', nass = q.art === 'schwimmt' && l.s < q.weg.cum[1]; // bis zum Beckenrand wird geschwommen
      if (dom) male1(g, q, x, nass ? y - 6 : y, pose, nass ? null : l.eilig ? 'tuch' : 'geht'); else { g.fillStyle = '#3F8EF5'; g.fillRect(x - 3, y - 12, 6, 12); }
      l.dx = l.s - alt; n++;
    }
    g.imageSmoothingEnabled = glatt;
    if (T.l.size > 60 || stufen.size > 1) for (const S of stufen.values()) for (const c of S.l.values()) if (c.cv && t - c.gesehen > 6000) { c.cv.width = 0; c.cv = null; c.sig = null; } // Speicher: was sechs Sekunden nicht im Bild war
    return n;
  }
  return { karte, leute: L, male, get laufend() { return laufend.size; }, vergiss() { for (const S of stufen.values()) for (const c of S.l.values()) if (c.cv) { c.cv.width = 0; c.cv = null; } bilder.clear(); laeufer.clear(); laufend.clear(); },
    // Wer sitzt, liegt oder steht unter dem Finger (Felder)? → { q, d } | null
    treffer(x, y, r = 0.7) { let best = null; for (const q of L) { if (!sitzt(q) || jetzt - q.um > SEHEN) continue; const d = Math.hypot(q.x / TILE - x, (q.y - (q.art === 'mensch' ? 12 : 4)) / TILE - y); if (d < r) { r = d; best = { q, d }; } } return best; },
    // Personen im Umkreis, die gerade zu sehen sind
    nahe(x, y, r) { return L.filter(q => sitzt(q) && jetzt - q.um <= SEHEN && Math.hypot(q.x / TILE - x, q.y / TILE - y) < r); },
    wach(q, pose, t) { q.pose = pose; q.um = t + 1200; for (const S of stufen.values()) for (const c of S.l.values()) if (c.q.includes(q)) c.sig = null; } };
}
