// Ibiza-Welt, Bildschicht. Sportplätze: Tennis, Fußball, Korbball, Volleyball und Minigolf, auf denen gespielt wird. Schnittstelle: ./index.js
// Gerechnet wird in ../gaeste/sport.js (Spielplan, Ballwechsel, Stand). Hier: Die Figuren, die laut Tagesplan am Platz sind, laufen als Spieler
// mit (fig.lokal, wie im Gespräch: antippbar, kein Ausweichen), der Rest stellt sich an den Rand. Dazu Ball, Schläger, Tafel und Rufe.
import * as F from '../figuren.js';
import { TAG0, MIN_MS, rnd, hashStr } from '../kern.js';
import { tagBeginn } from '../uhr.js';
import { PLATZ, BAHN, punkt, lokal, partieAn, simVon, zeitIn, ballBei, spielerBei, standBei, wechselBei, humpelt, verloren, golfBei, eigen, eigenAus } from '../gaeste/sport.js';

const INK = '#1E2A22', FUSS = 0.375, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)); // Füße einer Figur liegen 12 px unter p.y
const SAND = '#DBCA9E', BALL = { tennis: [5, '#D7E04A'], fussball: [8, '#FFFFFF'], korbball: [9, '#E8862E'], volleyball: [9, '#FFF3C4'] };
const RUF = {
  tennis: { aus: ['Aus!', 'Der war doch drin!', 'Aus? Nie im Leben.', 'Knapp. Also: aus.', 'Ich habe Kreide gesehen!'], netz: ['Netz!', 'Das Netz ist zu hoch. Seit Montag.', 'Fast. Fast zählt nicht.'], punkt: ['Schöner Ball!', 'Den hatte ich. Fast.', 'Wie im Fernsehen!', 'Und wieder die Linie.'], zaun: ['Achtung, Ball!', 'Der ist weg. Wer holt ihn?', 'Das war der letzte gelbe!'], spiel: ['Spiel!', 'Kurz trinken. Dann weiter.', 'Neue Bälle! … Gut, dieselben.'] },
  fussball: { tor: ['TOR!', 'Drin! Der war drin!', 'Abseits! … Gibt es hier nicht.', 'Torwart! Aufwachen!', 'Den hätte meine Oma gehalten.'], aus: ['Knapp vorbei ist auch vorbei.', 'Abstoß!', 'Das Tor steht links!'], zaun: ['Wer schießt, der holt!', 'Ball! Vorsicht am Pool!'] },
  korbball: { korb: ['Zwei!', 'Drin! Ohne Brett!', 'Verteidigen! Alle beide Arme!'], dreier: ['DREI!', 'Von da? VON DA?', 'Das war Absicht. Bestimmt.'] },
  volleyball: { punkt: ['Mein! … Deiner.', 'Punkt!', 'Sand im Auge! Beiden Augen!'], netz: ['Netz!', 'Er hat das Netz angefasst!'], aus: ['Aus!', 'Der war im Meer.'] },
};
const Z = Object.fromEntries(Object.keys(PLATZ).map(ort => [ort, { ort, von: null, pos: new Map(), rand: [], randAb: 0, spots: null, i: -2, ruf: 0, bild: null }]));
const ES = new Map(); // Planeintrag → derselbe ohne Winken und Ding in der Hand, im Leibchen
const imSpiel = (e, hemd) => { let m = ES.get(e); if (!m) ES.set(e, m = {}); return (m[hemd || ''] ||= { ...e, als: { ...e.als, bewegt: undefined, hand: undefined, ...(hemd && { hemd }) } }); };
// Ihr Abschnitt im Tagesplan, auch während die Schicht sie führt
function plan(c, fig) {
  const q = fig.c, L = c.L;
  if (q && q.sig === L.sig && L.ms < q.bis && L.ms >= q.ab) return q;
  const l = fig.lokal; fig.lokal = null; F.stand(c.W, fig, L, { n: 0 }); fig.lokal = l;
  return fig.c;
}
const da = (c, fig, ort) => { const q = plan(c, fig); return !!q && !q.weg && q.e.ort === ort && (!q.von || q.von.ort === ort || c.L.ms >= q.ende); }; // auch, wer nur innerhalb des Platzes umzieht
// Führen: höchstens so schnell, wie einer rennt. So gibt es weder beim Ankommen noch nach dem Abpfiff einen Sprung
function fuehre(c, M, fig, x, y, x1, geht, e, hops = false) {
  if (fig.lokal && !fig.lokal.sport) { M.pos.delete(fig.id); return false; } // im Gespräch gehört sie dem Gespräch
  let q = M.pos.get(fig.id);
  if (!q) { const p = fig.lokal?.p || F.stand(c.W, fig, c.L, { n: 0 }) || { x, y }; M.pos.set(fig.id, q = { x: p.x, y: p.y, ms: c.L.ms, fig }); }
  const dx = x - q.x, dy = y - FUSS - q.y, d = Math.hypot(dx, dy), kann = 9 * Math.max(0, Math.min(400, c.L.ms - q.ms)) / 1000, f = d <= kann ? 1 : kann / d;
  q.x += dx * f; q.y += dy * f; q.ms = c.L.ms; q.t = c.echt;
  const l = fig.lokal || (fig.lokal = { sport: true, leg: null, start: 0, p: { karte: 'out', pi: 0, sport: true } }), laeuft = f < 1 || geht;
  Object.assign(l.p, { x: q.x, y: q.y, geht: laeuft, haltung: laeuft ? 'geht' : 'steht', dx: f < 1 ? dx : x1, e, hops });
  return true;
}
function lasse(c, M, wer = null) { for (const [id, q] of M.pos) if (!wer || wer(q)) { if (q.fig.lokal?.sport) F.lasse(c.W, q.fig, c.L); if (q.fig.lokal?.sport) q.fig.lokal = null; M.pos.delete(id); } }
// Zuschauer: an den Längsseiten, jeder an seinem festen Fleck
function spots(c, M) {
  const R = PLATZ[M.ort], G = c.W.N.G.out, out = [];
  for (const s of [1, -1]) for (let a = -R.hu + 0.7; a <= R.hu - 0.6; a += 0.85) { if (s > 0 ? Math.abs(a) < 0.8 : Math.abs(a) < 2.3) continue; const [x, y] = punkt(R, a, s * (R.hv + (M.ort === 'volleyball' ? 0.5 : 0.35))); if (G.frei(x, y - FUSS)) out.push([x, y]); }
  return out;
}
function rand(c, M, spieler) {
  M.spots ||= spots(c, M);
  const wir = c.v?.st.units || [], n = M.spots.length, besetzt = new Set([...M.spots.keys()].filter(i => wir.some(u => Math.hypot(u.x - M.spots[i][0], u.y - M.spots[i][1]) < 1))); M.rand = []; // wo einer von uns steht, stellt sich keiner dazu
  if (n) for (const fig of c.W.figs) {
    if (spieler.has(fig.id) || fig.def.tags?.includes('personal') || fig.def.tags?.includes('tier') || !da(c, fig, M.ort) || fig.c.e.pi >= 0 || fig.c.e.schlange) continue;
    let i = hashStr(fig.id) % n, k = 0; while (besetzt.has(i) && ++k < n) i = (i + 1) % n;
    if (k >= n) break;
    besetzt.add(i); M.rand.push({ fig, x: M.spots[i][0], y: M.spots[i][1], s: hashStr(fig.id) % 2 });
  }
}
function raeume(c, M, E) { // Einer spielt: Wer von uns noch im Feld herumsteht, geht an den Rand
  const R = PLATZ[M.ort], us = c.v?.st.units || [], weit = (p, q) => Math.hypot(p[0] - q.x, p[1] - 0.62 - q.y);
  for (const q of us) if (q.id !== E.wer && q !== c.u && !q.path?.length) {
    const [a, b] = lokal(R, q.x, q.y + 0.62), l = Math.abs(a) < R.hu && Math.abs(b) < R.hv ? (M.spots ||= spots(c, M)).filter(p => us.every(o => o === q || weit(p, o) > 0.8)).sort((p, o) => weit(p, q) - weit(o, q)) : [];
    if (l.length) { q.x = l[0][0]; q.y = l[0][1] - 0.62; }
  }
}
function platz(c, M) {
  const { L, W, echt } = c, R = PLATZ[M.ort];
  if (eigen && (L.ms > eigen.bis || L.ms < eigen.ab)) eigenAus();
  const E = eigen?.ort === M.ort ? eigen : null, P0 = partieAn(M.ort, L), P = E?.S ? E.S.D : P0;
  if (!P) { if (M.pos.size) lasse(c, M); M.bild = null; M.i = -2; return; }
  const S = E?.S || simVon(P), t = E?.S ? (L.ms - E.ab) * E.f : zeitIn(P, L), ich = E ? c.v?.st.units.find(q => q.id === E.wer) : null, figs = E?.S ? [null, E.id] : P.figs;
  if (M.von !== S) { M.von = S; M.figs = figs.map(id => id && F.figur(W, id)); M.i = -2; M.randAb = 0; M.namen = new Set(figs); }
  const dabei = i => i === (E ? (E.S ? 0 : E.i) : -1);
  M.voll = M.figs.every((f, i) => dabei(i) || (f && da(c, f, M.ort) && (!f.lokal || f.lokal.sport)));
  const laeuft = M.voll && t >= 0, B = laeuft ? ballBei(S, t) : null, w = laeuft ? wechselBei(S, t) : null, jubel = w && t - w.t1 < 1500 && w.sieger, BX = B && punkt(R, B.a, B.b);
  M.bild = { S, P, t, B, laeuft, sp: [] };
  for (let i = 0; i < M.figs.length; i++) {
    const s = spielerBei(S, i, laeuft ? t : 0), [x, y] = punkt(R, s.a, s.b), f = M.figs[i], blick = s.geht ? s.va * R.c - s.vb * R.s : B ? BX[0] - x : R.x - x;
    if (dabei(i)) { // das echte Gesicht zeichnet die Ansicht, Körper und Schläger kommen von hier
      if (ich) { ich.path = []; ich.x = x; ich.y = y - 0.92; /* das Gesicht über dem Körper, nicht davor: am Hemd sieht man, zu wem man gehört */ M.bild.sp.push({ x, y, ich: true, s, dx: blick }); }
      if (f) fuehre(c, M, f, ...punkt(R, 0.9, R.hv + 0.5), -1, false, imSpiel(f.c.e, P.farben[1 - +(i < P.n)])); // der mit dem Seitenstechen
      continue;
    }
    if (!f || !da(c, f, M.ort)) { if (f && M.pos.has(f.id)) lasse(c, M, q => q.fig === f); continue; }
    if (fuehre(c, M, f, x, y, blick, laeuft && s.geht, imSpiel(f.c.e, P.farben[i < P.n ? 0 : 1]), jubel === (i < P.n ? 0 : 1) && w.wie !== 'netz' && w.wie !== 'aus')) M.bild.sp.push({ x: f.lokal.p.x, y: f.lokal.p.y + FUSS, f, s, dx: f.lokal.p.dx });
  }
  if (echt >= M.randAb) { M.randAb = echt + 1000; if (E) raeume(c, M, E); rand(c, M, M.namen); const hier = new Set([...M.figs, ...M.rand.map(q => q.fig)]); lasse(c, M, q => !hier.has(q.fig)); }
  for (const q of M.rand) if (da(c, q.fig, M.ort)) fuehre(c, M, q.fig, q.x, q.y, (BX ? BX[0] : R.x) - q.x, false, q.fig.c.e, jubel === q.s);
  if (laeuft && !(P.uebt && !E)) rufe(c, M, w);
}
function rufe(c, M, w) { // was nach dem Ballwechsel jemand ruft, und was der hört, der im Weg steht
  const { S, P, t } = M.bild, i = w ? S.R.indexOf(w) : -1, neu = M.i !== -2 && i !== M.i && i >= 0; M.i = i;
  if (!neu || t - w.t1 > 900 || !c.u) return;
  const [a, b] = lokal(PLATZ[M.ort], c.u.x, c.u.y), k = Math.floor(rnd(P.seed, i, 3) * 1e6), z = M.rand.length && k % 3 ? M.rand[k % M.rand.length].fig : M.figs[k % M.figs.length];
  if (Math.hypot(a, b) > 15 || !z?.lokal?.sport) return;
  const im = !eigen && Math.abs(a) < PLATZ[M.ort].hu - 1 && Math.abs(b) < PLATZ[M.ort].hv - 0.4, key = `gaeste-imweg:${P.id}`;
  if (im && c.s.einmal[key] == null) { c.s.einmal[key] = c.L.tag; M.ruf = c.echt; c.blase(z.lokal.p, 'Runter vom Platz! Wir spielen hier!'); c.sag?.(c.kx?.().team.length === 1 ? 'Du stehst mitten im Spiel. Der Ball prallt an dir ab. Der Punkt zählt trotzdem.' : 'Ihr steht mitten im Spiel. Der Ball prallt an euch ab. Der Punkt zählt trotzdem.', 3200); return; }
  const l = RUF[P.art]?.[w.wie], gross = w.wie === 'tor' || w.wie === 'dreier' || w.wie === 'spiel';
  if (!l || c.echt - M.ruf < (gross ? 2500 : 6500)) return;
  M.ruf = c.echt; c.blase(z.lokal.p, l[k % l.length]);
}
// Minigolf: Wer laut Plan an einer Bahn steht, spielt sie, egal wer es ist
const GOLF = { pos: new Map(), sp: [] };
function golf(c) {
  GOLF.sp.length = 0; const hier = new Set();
  if (c.L.wetter?.schoen) for (const fig of c.W.figs) {
    const q = fig.c; if (!q || q.weg || q.e.ort !== 'minigolf' || q.e.platz !== 'bahn' || fig.def.tags?.includes('tier') || !da(c, fig, 'minigolf')) continue;
    const e = fig.c.e, nr = BAHN.findIndex(b => b.x === e.x && b.y === e.y), H = BAHN[nr]; if (!H) continue;
    const s = golfBei(c.L.tag, fig.id, nr, c.L.ms - Math.max(fig.c.von ? fig.c.ende : 0, tagBeginn(c.L.tag) + (e.von - TAG0) * MIN_MS)), [x, y] = punkt(H, s.sa - 0.12, 0.62);
    hier.add(fig);
    if (fuehre(c, GOLF, fig, x, y, H.c, s.geht, imSpiel(e), s.drin && s.n < 3)) GOLF.sp.push({ x: fig.lokal.p.x, y: fig.lokal.p.y + FUSS, H, s });
  }
  if (GOLF.pos.size) lasse(c, GOLF, q => !hier.has(q.fig));
}

// ---------- Malen: alles in kleinen Rechtecken ----------
const R = (g, f, x, y, w, h) => { g.fillStyle = f; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const rund = (g, f, x, y, d) => { const e = d > 6 ? 2 : 1; R(g, f, x - d / 2, y - d / 2 + e, d, d - 2 * e); R(g, f, x - d / 2 + e, y - d / 2, d - 2 * e, d); };
const kugel = (g, art, x, y, U) => { const [n, f] = BALL[art], d = Math.round(n * U); rund(g, INK, x, y, d + 2); rund(g, f, x, y, d); if (art === 'fussball') R(g, INK, x - 1, y - 1, 2, 2); else if (art === 'tennis') R(g, '#FFFFFF', x - d / 4 - 1, y - d / 4 - 1, 2, 2); else R(g, art === 'korbball' ? INK : '#E0A83C', x - d / 2 + 1, y - 0.5, d - 2, 1); };
const sieht = (c, x, y, r) => x > c.view.x0 - r && x < c.view.x1 + r && y > c.view.y0 - r && y < c.view.y1 + r;
function schlaeger(g, q, T, u) { // Schwung von hinten nach vorn um den Treffpunkt; sonst hängt er neben dem Bein
  const s = q.s.schlag, r = q.dx < 0 ? -1 : 1, w = s == null ? 1.1 : -1.9 + (s + 1) * 1.25, hx = q.x * T + r * 5 * u, hy = q.y * T - 8 * u, c = Math.cos(w) * r, n = Math.sin(w);
  R(g, '#8A5D36', hx + c * 2 * u - u, hy + n * 2 * u - u, 2 * u, 2 * u); R(g, '#8A5D36', hx + c * 4 * u - u, hy + n * 4 * u - u, 2 * u, 2 * u);
  R(g, INK, hx + c * 8 * u - 3 * u, hy + n * 8 * u - 3 * u, 6 * u, 6 * u); R(g, '#F4F1E6', hx + c * 8 * u - 2 * u, hy + n * 8 * u - 2 * u, 4 * u, 4 * u);
}
function koerper(g, q, T, u, t, hemd) { // unter dem echten Gesicht: Hemd, Hose, Beine
  const x = q.x * T, y = q.y * T, st = q.s.geht ? Math.floor(t / 130) % 2 : -1, r = (f, a, b, w, h) => R(g, f, x + a * u, y + b * u, w * u, h * u);
  r('rgba(24,38,46,.28)', -5, -1, 10, 2); r('#F6C9A8', -3, -5 + (st === 0), 2, 5 - (st === 0)); r('#F6C9A8', 1, -5 + (st === 1), 2, 5 - (st === 1)); r(INK, -4, -11, 8, 7); r(hemd, -3, -10, 6, 4); r('#FFFFFF', -3, -6, 6, 2);
}
function tafel(g, c, M, unten) { // unten: Steht einer von uns davor, kommt sie unter die Gesichter
  const { S, P, t, laeuft } = M.bild, T = c.TILE, q = PLATZ[M.ort], [X, Y] = punkt(q, 0, -q.hv - 0.75), w = 122, h = 45, z = c.v?.zoom || 1, x0 = X * T - w / 2, x = Math.round(clamp(clamp(x0, (c.view.x0 + 1) * T + 6, (c.view.x1 - 1) * T - 56 / z - w), x0 - 150, x0 + 150)), y0 = Y * T - h - 6, y = Math.round(clamp((c.view.y0 + 1) * T + 118 / z, y0, y0 + 150)); // rutscht unter der Kopfzeile und neben der Knopfspalte hervor, solange man am Platz steht
  if (P.uebt || (eigen && Z[eigen.ort].bild && eigen.ort !== M.ort) /* neben der eigenen Partie zählt kein anderer Stand: Die Tafel des Nachbarplatzes stand mitten im Feld */ || X < c.view.x0 || X > c.view.x1 || !sieht(c, X, Y, 2)) return;
  if (!!unten !== !!c.v?.st.units.some(u => u.x * T > x - 18 && u.x * T < x + w + 18 && u.y * T > y - 18 && u.y * T < y + h + 18)) return;
  if (y < y0 + 1) { R(g, INK, x + 14, y + h, 4, 12); R(g, INK, x + w - 18, y + h, 4, 12); }
  R(g, INK, x - 2, y - 2, w + 4, h + 4); R(g, '#1F4D3A', x, y, w, h); R(g, '#28282F', x, y, w, 13);
  const st = standBei(S, laeuft ? t : -1), kopf = S.kopf, n = kopf.length, eigenes = !P.von, wart = !laeuft && !eigenes ? (t < 0 ? `ab ${Math.floor(P.von / 60)}:${String(P.von % 60).padStart(2, '0')}` : 'Auszeit') : '';
  g.font = '700 9px sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#F2C94C'; g.fillText?.(P.titel, x + 4, y + 7);
  g.textAlign = 'right'; g.fillStyle = '#C9D8CF'; if (wart) g.fillText?.(wart, x + w - 4, y + 7); else for (let i = 0; i < n; i++) if (kopf[i]) g.fillText?.(kopf[i], x + w - 5 - (n - 1 - i) * 19, y + 7);
  for (const s of [0, 1]) {
    const yy = y + 22 + s * 15;
    if (P.farben[s]) R(g, P.farben[s], x + 4, yy - 4, 6, 8);
    g.font = '700 10px sans-serif'; g.textAlign = 'left'; g.fillStyle = '#FFFFFF'; g.fillText?.(P.namen[s], x + (P.farben[s] ? 14 : 4), yy);
    g.textAlign = 'right'; g.font = '800 12px sans-serif'; g.fillStyle = '#F2C94C'; for (let i = 0; i < n; i++) g.fillText?.(st[s][i], x + w - 5 - (n - 1 - i) * 19, yy);
  }
}
const alle = f => { for (const o in Z) if (Z[o].bild) f(Z[o]); };
function leer(M) { for (const q of M.pos.values()) if (q.fig.lokal?.sport) q.fig.lokal = null; M.pos.clear(); M.bild = M.von = null; M.i = -2; if (M.sp) M.sp.length = 0; }
export default {
  id: 'sport', karten: ['out'],
  takt(c) {
    if (!c.W) return;
    for (const o in Z) { const M = Z[o], P = PLATZ[o]; if (sieht(c, P.x, P.y, P.hu + 4)) platz(c, M); else if (M.pos.size || M.bild) leer(M); }
    if (sieht(c, 201, 137, 8)) golf(c); else if (GOLF.pos.size) leer(GOLF);
  },
  // Eine Mission, eine andere Karte: Die eigene Partie ist vorbei, und alle gehören wieder ihrem Tagesplan. Sonst stehen sie auf dem Platz fest, solange man drinnen ist, und fehlen beim Essen
  geht() { eigenAus(); for (const o in Z) leer(Z[o]); leer(GOLF); },
  boden(g, c) {
    const T = c.TILE;
    if (sieht(c, PLATZ.volleyball.x, PLATZ.volleyball.y, 4)) for (const [a, b] of [[-1.6, -0.48], [-0.96, 0.8], [1.92, -0.64], [1.12, 0.88], [1.28, 0.32]]) { const [x, y] = punkt(PLATZ.volleyball, a, b); R(g, SAND, x * T - 6, y * T - 18, 12, 21); R(g, '#C9B88C', x * T - 3, y * T - 6, 2, 2); } // die vier gemalten Männchen bleiben vom Feld: Sie standen dort auch nachts, bei Regen und ohne Ball
    alle(M => { const B = M.bild.B; if (!B?.da) return; const [x, y] = punkt(PLATZ[M.ort], B.a, B.b), d = BALL[M.bild.P.art][0] + 1; R(g, 'rgba(24,38,46,.35)', x * T - d / 2, y * T - 1, d, 3); });
    for (const o in Z) if (sieht(c, ...PLATZ[o].fund, 1)) { const v = verloren(o, c.L); if (v && c.s.einmal[v.key] == null) { const [x, y] = PLATZ[o].fund; R(g, 'rgba(24,38,46,.35)', x * T - 5, y * T + 3, 10, 3); kugel(g, v.P.art, x * T, y * T, 1.3); } }
  },
  figuren(g, c) {
    const T = c.TILE, u = 2 * c.US;
    alle(M => tafel(g, c, M, true));
    alle(M => {
      const { S, P, B, t, sp } = M.bild;
      for (const q of sp) {
        if (q.ich) koerper(g, q, T, u, c.t, P.farben[+(eigen?.i >= P.n)] || '#3FC1B0');
        if (P.art === 'tennis' && !q.f?.def.bild) schlaeger(g, q, T, u);
      }
      const H = humpelt(M.ort, c.L), f = H && M.figs[H.i]?.lokal; // Schweißperlen: Der hält nicht mehr lange durch
      if (f?.sport && c.t % 700 < 450) { const x = f.p.x * T, y = f.p.y * T + 12; R(g, '#9fd0ea', x - 6 * u, y - 17 * u, u, 2 * u); R(g, '#9fd0ea', x + 5 * u, y - 19 * u, u, 2 * u); }
      if (!B?.da) return;
      const Q = PLATZ[M.ort];
      if (B.i >= 0 && !S.K[B.i].ende) for (const k of [2, 1]) { const b = ballBei(S, t - k * 34); if (!b.da || b.i !== B.i) continue; const [x, y] = punkt(Q, b.a, b.b); g.globalAlpha = 0.55 - k * 0.18; R(g, BALL[P.art][1], x * T - 2, (y - b.h) * T - 2, 4, 4); g.globalAlpha = 1; } // Schweif: Man sieht, wohin er fliegt
      const [x, y] = punkt(Q, B.a, B.b); kugel(g, P.art, x * T, (y - B.h) * T - 2, 1);
    });
    for (const { x, y, H, s } of GOLF.sp) {
      const [bx, by] = punkt(H, s.a, s.b), w = s.k == null ? 0 : s.k < 0 ? (s.k + 1) * -0.5 : 0.35 - s.k * 0.35, hx = x * T + 3 * u, hy = y * T - 7 * u, tx = hx + (H.c * w * 14 + 2) * u, ty = hy + 4 * u - Math.abs(w) * 3 * u;
      for (let k = 0; k <= 4; k++) R(g, k < 4 ? '#8A5D36' : INK, hx + (tx - hx) * k / 4 - u / 2, hy + (ty - hy) * k / 4 - u / 2, k < 4 ? u : 2.5 * u, k < 4 ? 1.5 * u : 1.5 * u);
      if (!s.drin) { R(g, INK, bx * T - 3, by * T - 3, 6, 6); R(g, '#FFFFFF', bx * T - 2, by * T - 2, 4, 4); }
      else { R(g, INK, bx * T - 10, by * T - 30, 20, 16); R(g, s.n < 3 ? '#F2C94C' : '#FFFFFF', bx * T - 8, by * T - 28, 16, 12); g.font = '800 11px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText?.(s.n, bx * T, by * T - 21.5); }
    }
  },
  // Wohin das Bild schauen soll, solange man selbst spielt: zur Platzmitte, damit auch der Gegner zu sehen ist (Haken in welt.js blick). Wer gerade einen anderen steuert, behält seine eigene Kamera
  blick(karte, wer = eigen?.wer) { const M = karte === 'out' && eigen && eigen.wer === wer && Z[eigen.ort].bild ? PLATZ[eigen.ort] : null; return M ? { x: M.x, y: M.y + 2 } : null; },
  kronen(g, c) { alle(M => tafel(g, c, M)); },
  licht(c) { const out = []; if (c.L.ereignisse?.includes('weltlauf-stromausfall')) return out; alle(M => { const Q = PLATZ[M.ort]; for (const a of [-3.5, 3.5]) out.push([...punkt(Q, a, 0), 7, [0.95, 0.98, 1], 0.75]); }); return out; }, // Flutlicht: Wo gespielt wird, sieht man den Ball
};
