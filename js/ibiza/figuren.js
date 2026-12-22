// Ibiza-Welt: Figuren mit Tagesablauf. Ohne DOM (gezeichnet wird in ein übergebenes Canvas-Kontextobjekt).
// Wo eine Figur ist, ergibt sich allein aus ihrem Plan, der Lage (uhr.js) und der Karte: kein Zustand, der sich aufschaukelt, beide
// Spieler sehen dasselbe. Sehr viele Figuren kosten fast nichts: Je Figur liegt ein Abschnitt im Zwischenspeicher („steht bis 10:30
// an der Theke“), Wege (A*) werden nur für Figuren gesucht, die auf der gezeigten Karte im Bild laufen, höchstens ein paar je Bild.
//
// Figur (Paketdaten): { id, name, gesicht: 'hildegard' (sprites/hildegard.png, echtes Gesicht) | bild: 'ibiza-welt/gaeste/kellner' (art/…png)
//   | look: { haut, haar, hemd, hose, hut: 'stroh' | 'kappe', brille, hand: 'dose' | 'tablett' | 'handtuch' | 'besen' | 'klemmbrett' | 'handy', rot: 0..1 },
//   n: 12 (Gruppe gleicher Figuren, jede etwas anders), versatz: 10 (Minuten Streuung der Zeiten in der Gruppe), tags: ['personal'],
//   tag: [{ von: '05:30', ort, platz: 'sitz' | 'theke' | 'liege' | 'bett' | …, wenn: Bedingung der Welt, als: { …look }, tut: 'Text',
//           tags, weg: true (nicht in der Welt), runde: [ort, …] + takt: Minuten }], rede: […] }
import { REG, MIN_MS, TAG0, rnd, hashStr, minuten, gilt } from './kern.js';
import { tagBeginn, TAG_MS } from './uhr.js';
import { findPath } from '../quest/path.js';

const GEH = 2.4, INK = '#1E2A22';         // Kacheln je echte Sekunde
const FREI = new Set([...',._:=+P']);
const HALTUNG = { liege: 'liegt', bett: 'liegt', sitz: 'sitzt', bank: 'sitzt' };
const HAUT = ['#F6C9A8', '#EDB48E', '#D99A6C', '#B9774E', '#F2A28C'], HAAR = ['#3A2A1E', '#6B4A2A', '#C9A24A', '#E8E0D0', '#B5532E', '#1E1E22'];
const STOFF = ['#E0634C', '#3F8EF5', '#F2C94C', '#3FC1B0', '#F2994A', '#F28FB0', '#9B6BDF', '#FFFFFF', '#3CA050', '#28282F'];
const oct = (dx, dy) => { dx = Math.abs(dx); dy = Math.abs(dy); return dx + dy - 0.59 * Math.min(dx, dy); };

// ---------- Karten: Raster und Türnetz ----------
export function gitter(mission) {
  const rows = mission.layouts[0].map, h = rows.length, w = rows[0].length, tuer = new Set(Object.keys(mission.legend || {}));
  return { w, h, rows, frei: (x, y) => x >= 0 && y >= 0 && x < w && y < h && (FREI.has(rows[y][x]) || tuer.has(rows[y][x])) };
}
function naheFrei(G, x, y, max = 6) { // nächstes begehbares Feld (Plätze liegen oft auf Möbeln)
  x = Math.floor(x); y = Math.floor(y);
  for (let r = 0; r <= max; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && G.frei(x + dx, y + dy)) return [x + dx, y + dy];
  return [x, y];
}
// karten = { out: Mission der Außenkarte, '<raum>': Mission des Innenraums } (js/quest/ibiza.js: default und INTERIORS)
export function baueNetz(karten) {
  const G = {}, kanten = {};
  const pos = (m, ch) => { const rows = m.layouts[0].map; for (let y = 0; y < rows.length; y++) { const x = rows[y].indexOf(ch); if (x >= 0) return [x, y]; } return null; };
  const add = (a, p, b, q) => { (kanten[a] ||= []).push({ zu: b, x: p[0], y: p[1], zx: q[0], zy: q[1] }); };
  for (const [id, m] of Object.entries(karten)) G[id] = gitter(m);
  for (const [id, m] of Object.entries(karten)) {
    if (id === 'out') continue;
    for (const [ch, D] of Object.entries(m.legend || {})) {
      const p = D.enter && pos(m, ch), o = /^out:(\d+),(\d+)$/.exec(D.enter || '');
      if (!p) continue;
      if (D.enter === 'back' || o) {
        const d = o ? [+o[1], +o[2]] : karten.out?.doors?.[id];
        if (!d) continue;
        const q = naheFrei(G.out, d[0], d[1]);
        add(id, p, 'out', q); add('out', q, id, p);
      } else if (karten[D.enter]) {
        const B = karten[D.enter], gegen = Object.keys(B.legend || {}).find(c => B.legend[c].enter === id), q = gegen && pos(B, gegen);
        if (q) add(id, p, D.enter, q);
      }
    }
  }
  return { G, kanten, wege: new Map(), hops: new Map() };
}
function hops(N, a, b) { // kürzeste Folge von Türen von Karte a nach Karte b
  if (a === b) return [];
  const key = `${a}>${b}`;
  if (N.hops.has(key)) return N.hops.get(key);
  const vor = new Map([[a, null]]), q = [a];
  let out = null;
  while (q.length && !out) {
    const m = q.shift();
    for (const e of N.kanten[m] || []) {
      if (vor.has(e.zu)) continue;
      vor.set(e.zu, { von: m, e }); q.push(e.zu);
      if (e.zu === b) { out = []; for (let c = vor.get(b); c; c = vor.get(c.von)) out.unshift(c.e); break; }
    }
  }
  N.hops.set(key, out);
  return out;
}
const dauer = (x0, y0, x1, y1) => Math.max(500, oct(x1 - x0, y1 - y0) * 1.25 / GEH * 1000);
function route(N, A, B) { // Abschnitte je Karte: [{ karte, x0, y0, x1, y1, ms }]
  const hs = hops(N, A.karte, B.karte);
  if (!hs) return [];
  const legs = [];
  let c = { karte: A.karte, x: A.zx, y: A.zy };
  for (const h of hs) { legs.push({ karte: c.karte, x0: c.x, y0: c.y, x1: h.x, y1: h.y, ms: dauer(c.x, c.y, h.x, h.y) }); c = { karte: h.zu, x: h.zx, y: h.zy }; }
  legs.push({ karte: c.karte, x0: c.x, y0: c.y, x1: B.zx, y1: B.zy, ms: dauer(c.x, c.y, B.zx, B.zy) });
  return legs;
}
function weg(N, leg, budget) { // Linienzug über die Feldmitten; null = diesmal kein Rechenbudget mehr
  const key = `${leg.karte}:${leg.x0},${leg.y0}>${leg.x1},${leg.y1}`;
  let w = N.wege.get(key);
  if (w) return w;
  if (budget && budget.n-- <= 0) return null;
  const G = N.G[leg.karte], p = G && findPath(G.w, G.h, G.frei, leg.x0, leg.y0, leg.x1, leg.y1, 0);
  const pts = [[leg.x0 + 0.5, leg.y0 + 0.5], ...(p?.length ? p : [{ x: leg.x1, y: leg.y1 }]).map(q => [q.x + 0.5, q.y + 0.5])], cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  if (N.wege.size > 800) N.wege.clear();
  N.wege.set(key, w = { pts, cum, len: cum[cum.length - 1] || 1 });
  return w;
}

// ---------- Aufbau: aus den Paketdaten werden Figuren mit festem Tagesplan und festen Plätzen ----------
const weltGilt = (b, L) => { try { return gilt(b, { l: L }); } catch { return false; } };
function punktIn(G, rect, seed, salz) { // fester, begehbarer Punkt im Ort (für „steht herum“)
  const [x0, y0, x1, y1] = rect;
  for (let i = 0; i < 16; i++) { const x = Math.floor(x0 + rnd(seed, salz, i * 2) * (x1 - x0 + 1)), y = Math.floor(y0 + rnd(seed, salz, i * 2 + 1) * (y1 - y0 + 1)); if (G.frei(x, y)) return [x, y]; }
  return naheFrei(G, (x0 + x1) / 2, (y0 + y1) / 2, 12);
}
// W = { N: Türnetz, figs: […], ORTE, stand }. ORTE = js/ibiza/orte.gen.js
export function baue(karten, ORTE, N = baueNetz(karten)) {
  const W = { N, ORTE, figs: [], stand: REG.stand }, rang = new Map();
  for (const def of REG.figuren.values()) {
    const n = Math.max(1, def.n | 0);
    for (let i = 0; i < n; i++) {
      const fig = { id: n > 1 ? `${def.id}#${i}` : def.id, def, i, seed: (hashStr(def.id) + i * 7919) | 0, plan: [], c: null, look: null };
      const schub = n > 1 ? Math.floor(rnd(fig.seed, 3) * (def.versatz ?? 10)) : 0, mein = new Map();
      const zeiten = [...new Set(def.tag.map(e => minuten(e.von)))].sort((a, b) => a - b);
      def.tag.forEach((e, ei) => {
        const v0 = minuten(e.von), bis = zeiten.find(z => z > v0) ?? TAG0 + TAG_MS / MIN_MS;
        const teile = e.runde?.length ? Array.from({ length: Math.ceil((bis - v0) / (e.takt || 20)) }, (_, k) => ({ ...e, ort: e.runde[k % e.runde.length], von: v0 + k * (e.takt || 20) })) : [{ ...e, von: v0 }];
        teile.forEach((t, ti) => {
          const von = t.von > TAG0 ? t.von + schub : t.von, O = ORTE[t.ort], G = O && N.G[O.map];
          if (t.weg || !O || !G) return fig.plan.push({ von, weg: true, wenn: t.wenn, ei });
          const spots = t.platz ? O.spots?.[t.platz] : null, key = `${t.ort}|${t.platz}`;
          let pi = -1, xy;
          if (spots?.length) {
            if (!mein.has(key)) { mein.set(key, rang.get(key) || 0); rang.set(key, (rang.get(key) || 0) + 1); } // jede Figur hat an jedem Ort ihren festen Platz
            if (mein.get(key) < spots.length) { pi = mein.get(key); xy = spots[pi]; }
          }
          xy ||= punktIn(G, O.rect, fig.seed, ei * 31 + ti);
          const z = naheFrei(G, xy[0], xy[1]);
          const E = { von, ort: t.ort, karte: O.map, x: xy[0] + 0.5, y: xy[1] + 0.5, zx: z[0], zy: z[1], platz: pi >= 0 ? t.platz : null, pi, haltung: pi >= 0 ? HALTUNG[t.platz] || 'steht' : 'steht', als: t.als, tut: t.tut, tags: t.tags, wenn: t.wenn, ei };
          E.e = E; fig.plan.push(E); // e = der Planeintrag selbst (Aussehen, Tätigkeit), auch unterwegs
        });
      });
      fig.plan.sort((a, b) => a.von - b.von);
      W.figs.push(fig);
    }
  }
  return W;
}

// ---------- Wo ist die Figur jetzt? ----------
function planIndex(fig, L, min) { // letzter Eintrag, dessen Zeit erreicht ist und dessen Bedingung gilt; bei gleicher Zeit der zuerst genannte
  let best = -1;
  for (let i = 0; i < fig.plan.length; i++) {
    const e = fig.plan[i];
    if (e.von > min) break;
    if ((best < 0 || e.von > fig.plan[best].von) && (!e.wenn || weltGilt(e.wenn, L))) best = i;
  }
  return best;
}
const legBei = (c, ms) => { let t = c.start; for (const leg of c.legs) { if (ms < t + leg.ms) return { leg, k: (ms - t) / leg.ms }; t += leg.ms; } return null; };
function grob(c, ms) { // Lage ohne Wegsuche (für den Start eines neuen Abschnitts)
  if (c.weg) return null;
  if (ms >= c.ende || !c.von) return c.ziel;
  if (ms < c.start) return c.von;
  const b = legBei(c, ms);
  return b ? { karte: b.leg.karte, zx: Math.round(b.leg.x0 + (b.leg.x1 - b.leg.x0) * b.k), zy: Math.round(b.leg.y0 + (b.leg.y1 - b.leg.y0) * b.k) } : c.ziel;
}
// Abschnitt = was für diese Figur gilt, bis sich ihr Plan oder die Lage ändert
function abschnitt(W, fig, L, alt) {
  const i = planIndex(fig, L, L.min), e = i >= 0 ? fig.plan[i] : null, t0 = tagBeginn(L.tag), nach = fig.plan.find(x => x.von > L.min);
  const c = { sig: L.sig, tag: L.tag, ab: L.ms, bis: nach ? t0 + (nach.von - TAG0) * MIN_MS : t0 + TAG_MS, weg: !e || !!e.weg, e, ziel: e && !e.weg ? e : null, von: null, start: 0, ende: 0, legs: [] };
  if (c.weg) return c;
  let start = t0 + (e.von - TAG0) * MIN_MS;
  const lageNeu = alt && !alt.weg && alt.tag === L.tag && alt.sig !== L.sig;
  if (lageNeu && alt.e === e) return { ...alt, sig: L.sig, ab: L.ms, bis: c.bis }; // die Lage hat sich geändert, ihr Plan nicht
  // Der Eintrag war schon fällig, als der alte Abschnitt begann: Dann hat die Lage sie umgeworfen (Regen!), sie geht von da los, wo sie gerade ist
  if (lageNeu && start <= alt.ab) { c.von = grob(alt, L.ms); start = L.ms; }
  else { const j = planIndex(fig, L, e.von - 0.01); c.von = j >= 0 && !fig.plan[j].weg ? fig.plan[j] : null; }
  if (!c.von || (c.von.karte === e.karte && c.von.zx === e.zx && c.von.zy === e.zy)) { c.von = null; return c; }
  c.legs = route(W.N, c.von, e);
  c.start = start + rnd(fig.seed, i) * 60_000; // nicht alle im Gleichschritt
  c.ende = c.start + c.legs.reduce((s, l) => s + l.ms, 0);
  return c;
}
const abschnittVon = (W, fig, L) => { const c = fig.c; return c && c.sig === L.sig && L.ms < c.bis && L.ms >= c.ab ? c : (fig.c = abschnitt(W, fig, L, c)); };
// → { karte, x, y, haltung, e (Planeintrag), geht, dx } | null (nicht in der Welt)
export function stand(W, fig, L, budget = null) {
  const c = abschnittVon(W, fig, L);
  if (c.weg) return null;
  if (L.ms >= c.ende || !c.von) return c.ziel;
  if (L.ms < c.start) return c.von.x != null ? c.von : { karte: c.von.karte, x: c.von.zx + 0.5, y: c.von.zy + 0.5, haltung: 'steht', e: c.e };
  const b = legBei(c, L.ms);
  if (!b) return c.ziel;
  const w = weg(W.N, b.leg, budget);
  if (!w) return { karte: b.leg.karte, x: b.leg.x0 + 0.5, y: b.leg.y0 + 0.5, haltung: 'geht', geht: true, dx: 1, e: c.e };
  const s = b.k * w.len;
  let j = 1;
  while (j < w.cum.length - 1 && w.cum[j] < s) j++;
  const p = w.pts[j - 1], q = w.pts[j], f = (s - w.cum[j - 1]) / ((w.cum[j] - w.cum[j - 1]) || 1);
  return { karte: b.leg.karte, x: p[0] + (q[0] - p[0]) * f, y: p[1] + (q[1] - p[1]) * f, haltung: 'geht', geht: true, dx: q[0] - p[0], e: c.e };
}
// Karte einer Figur ohne Wegsuche (zum Aussortieren)
function karteVon(c, ms) { if (c.weg) return null; if (ms >= c.ende || !c.von) return c.ziel.karte; if (ms < c.start) return c.von.karte; return legBei(c, ms)?.leg.karte ?? c.ziel.karte; }
// Alle Figuren, die auf dieser Karte im Ausschnitt v (Felder) sind: [{ fig, p }]. budget = { n: Wegsuchen in diesem Bild }
export function sichtbar(W, L, karte, v, budget = { n: 3 }) {
  const out = [];
  for (const fig of W.figs) {
    const c = abschnittVon(W, fig, L);
    if (karteVon(c, L.ms) !== karte) continue;
    const steht = L.ms >= c.ende || !c.von, z = steht ? c.ziel : null;
    if (z && v && (z.x < v.x0 || z.x > v.x1 || z.y < v.y0 || z.y > v.y1)) continue;
    const p = z || stand(W, fig, L, budget);
    if (!p || p.karte !== karte || (v && (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1))) continue;
    out.push({ fig, p });
  }
  return out;
}
// Wie viele Figuren sind gerade an diesem Ort angekommen (Andrang, Schlangen)?
export function zaehle(W, L, ort) { let n = 0; for (const fig of W.figs) { const c = abschnittVon(W, fig, L); if (!c.weg && c.e.ort === ort && (L.ms >= c.ende || !c.von)) n++; } return n; }
// Sitzt, liegt oder reserviert eine Figur den Platz i (Liege)? → Figur | null
export function besetzt(W, L, ort, platz, i) { for (const fig of W.figs) { const c = abschnittVon(W, fig, L); if (!c.weg && c.e.ort === ort && c.e.platz === platz && c.e.pi === i) return fig; } return null; }
// Figur mit einem der tags näher als r Felder an (x, y) auf dieser Karte → Figur | null (Wächter beim Schmuggeln)
export function nahe(W, L, karte, x, y, tags, r) {
  for (const fig of W.figs) {
    if (!tags.some(t => fig.def.tags?.includes(t))) continue;
    const c = abschnittVon(W, fig, L);
    if (karteVon(c, L.ms) !== karte) continue;
    const p = stand(W, fig, L, { n: 1 });
    if (p && p.karte === karte && Math.hypot(p.x - x, p.y - y) <= r) return fig;
  }
  return null;
}
export const figur = (W, id) => W.figs.find(f => f.id === id || f.def.id === id) || null;

// ---------- Zeichnen ----------
const mix = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * k)).join(',')})`; };
export function lookVon(fig, e) {
  const s = fig.seed, d = fig.def.look || {};
  fig.look ||= { haut: d.haut || HAUT[Math.floor(rnd(s, 1) * HAUT.length)], haar: d.haar || HAAR[Math.floor(rnd(s, 2) * HAAR.length)], hemd: d.hemd || STOFF[Math.floor(rnd(s, 4) * STOFF.length)],
    hose: d.hose || STOFF[Math.floor(rnd(s, 5) * STOFF.length)], hut: d.hut ?? (rnd(s, 6) < 0.2 ? 'stroh' : null), brille: d.brille ?? rnd(s, 7) < 0.15, hand: d.hand ?? null, rot: d.rot || 0, kurz: d.kurz ?? true };
  return e?.als ? { ...fig.look, ...e.als } : fig.look;
}
// g ist auf Weltpixel gestellt; (x, y) = Füße in Weltpixeln, k = Größe. api = { img(src), faceFrame(g, bild, x, y, größe, seltenheit, opt) }
export function male(g, fig, p, x, y, t, api, k = 1) {
  const L = lookVon(fig, p.e), u = 2 * k, R = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(Math.round(x + a * u), Math.round(y + b * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u))); };
  if (L.form === 'handtuch') { R(INK, -4, -7, 8, 14); R(L.hemd, -3.5, -6.5, 7, 13); R('#FFFFFF', -3.5, -3, 7, 1); R('#FFFFFF', -3.5, 2, 7, 1); return; }
  const haut = L.rot ? mix(L.haut, '#E5543C', Math.min(1, L.rot)) : L.haut, liegt = p.haltung === 'liegt', sitzt = p.haltung === 'sitzt';
  const step = p.geht ? Math.floor(t / 170 + fig.seed) % 2 : -1, bild = fig.def.bild && api.img(`art/${fig.def.bild}.png`);
  g.fillStyle = 'rgba(24,38,46,.28)'; g.fillRect(Math.round(x - 5 * u), Math.round(y - u), 10 * u, 2 * u);
  if (bild) { const s = 30 * k; g.drawImage(bild, Math.round(x - s / 2), Math.round(y - s + 2), s, s); return; }
  if (liegt) { g.save(); g.translate(Math.round(x), Math.round(y - 3 * u)); g.rotate(-Math.PI / 2); g.translate(-Math.round(x), -Math.round(y) - 8 * u); }
  const dy = sitzt ? 3 : 0;
  if (!sitzt) { R(L.kurz ? haut : L.hose, -3, -5 + (step === 0 ? 1 : 0), 2, 5 - (step === 0 ? 1 : 0)); R(L.kurz ? haut : L.hose, 1, -5 + (step === 1 ? 1 : 0), 2, 5 - (step === 1 ? 1 : 0)); if (L.kurz) { R(L.hose, -3, -6, 2, 2); R(L.hose, 1, -6, 2, 2); } }
  R(INK, -4, -11 + dy, 8, 7); R(L.hemd, -3, -10 + dy, 6, 5);
  R(haut, -5, -10 + dy + (step === 0 ? 1 : 0), 1, 4); R(haut, 4, -10 + dy + (step === 1 ? 1 : 0), 1, 4);
  const hx = p.dx < 0 ? -7 : 5;
  if (L.hand === 'dose') R('#F2C94C', hx, -8 + dy, 2, 3);
  else if (L.hand === 'tablett') { R('#FFFFFF', hx - 1, -11 + dy, 5, 1); R('#F2994A', hx, -13 + dy, 1, 2); R('#3FC1B0', hx + 2, -13 + dy, 1, 2); }
  else if (L.hand === 'handtuch') R('#3F8EF5', hx, -10 + dy, 2, 6);
  else if (L.hand === 'besen') { R('#8A5D36', hx + 0.5, -15 + dy, 1, 14); R('#F0D48A', hx - 0.5, -2 + dy, 3, 2); }
  else if (L.hand === 'klemmbrett') { R(INK, hx, -10 + dy, 3, 4); R('#FFFFFF', hx + 0.5, -9.5 + dy, 2, 3); }
  else if (L.hand === 'handy') { R(INK, hx, -11 + dy, 2, 3); R('#9fd0ea', hx + 0.5, -10.5 + dy, 1, 2); }
  const gesicht = fig.def.gesicht && api.img(`sprites/${fig.def.gesicht}.png`);
  if (fig.def.gesicht) { // echtes Pixel-Gesicht als Kopf, nie ein gemalter Ersatz; solange das Bild lädt, ein leerer Rahmen
    g.save(); g.translate(Math.round(x), Math.round(y + (-19 + dy) * u)); g.scale(k, k);
    api.faceFrame(g, gesicht, 0, 0, 22, null, { color: fig.def.rahmen || '#3FC1B0', src: `sprites/${fig.def.gesicht}.png` });
    g.restore();
  } else {
    R(INK, -3, -16 + dy, 6, 6); R(haut, -2, -15 + dy, 4, 4); R(L.haar, -2, -16 + dy, 4, 1.5);
    R(INK, -1.5, -13.5 + dy, 1, 1); R(INK, 0.5, -13.5 + dy, 1, 1);
    if (L.brille) R(INK, -2, -13.5 + dy, 4, 1);
    if (L.hut === 'stroh') { R('#F0D48A', -4, -16.5 + dy, 8, 1); R('#F0D48A', -2, -18 + dy, 4, 2); } else if (L.hut === 'kappe') { R(L.hemd, -2, -17 + dy, 4, 1.5); R(L.hemd, p.dx < 0 ? -4 : 2, -16 + dy, 2, 1); }
  }
  if (liegt) g.restore();
}
