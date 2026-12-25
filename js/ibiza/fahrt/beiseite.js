// Ibiza-Welt, Paket „fahrt“, Bildschicht ohne eigenes Bild: Wer Golfwagen oder Roller fährt, dem machen alle Platz (Figuren gehen wirklich zur Seite, gemalte Gäste
// stehen auf, beide sagen etwas dazu), und der Roller hat etwas gegen Stufen, nassen Boden und Sand. Hängt sich in js/ibiza/bild/index.js ein.
import * as F from '../figuren.js';
import { wirke, traegt, rnd, hashStr, REG } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import { SCHICHTEN } from '../bild/index.js';
import { mein } from './hilfe.js';

export const hupe = { an: false };
const ROLLER = 'fahrt-roller', LAUT = ['fahrt-golfwagen', 'fahrt-golfwagen-hof', 'fahrt-golfwagen-bruecke', 'fahrt-golfwagen-insel', ROLLER];
const RUFE = ['Hui!', 'Mein Eis!', 'Rechts vor links!', 'Das ist ein Gehweg!', 'Nicht im Urlaub!', 'Ich stand hier!', 'Herbert, spring!', 'Schon wieder die!'];
// Eine Stufen-Kachel hat die Karte nicht: Hier ist es stufig (Brücke an beiden Enden, die Ränge vor der Bühne)
export const STUFEN = [[[105, 110, 109, 114], 'Stufen an der Brücke'], [[119, 127, 124, 132], 'Stufen an der Brücke'], [[90, 74, 103, 84], 'die Ränge vor der Bühne']];
const drin = ([x0, y0, x1, y1], x, y) => x >= x0 && x < x1 + 1 && y >= y0 && y < y1 + 1;
// Was dem Roller hier gefährlich wird: [Chance je Feld, warum]
export function gefahr(G, x, y, L) {
  const s = STUFEN.find(z => drin(z[0], x, y)); if (s) return [0.3, s[1]];
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (y < 180 && G.wasser(Math.floor(x) + dx, Math.floor(y) + dy)) return [0.12, 'nasse Fliesen am Becken'];
  if (L.wetter.regen || L.wetter.nachflut) return [0.07, 'nasser Boden'];
  return G.rows[Math.floor(y)]?.[Math.floor(x)] === ':' ? [0.05, 'Sand'] : null;
}
export function sturz(k, warum) {
  const helm = traegt(k.s, 'fahrt-helm');
  wirke({ steig: false, laune: -2, erholung: -4, ton: 'hit', effekt: [{ art: 'bebt', gruppe: true, ms: 300 }, { art: 'steigt', was: 'stern', gruppe: true, n: 5 }], zaehle: 'fahrt-sturz', ...(!helm && { zustand: { 'fahrt-pflaster': 240 } }),
    sagt: `Hingelegt. Grund: ${warum}. ${helm ? 'Der Helm sagt Tock. Sonst nichts.' : 'Ein Knie hat jetzt eine Meinung.'}`, tagebuch: `Mit dem Roller gestürzt: ${warum}.` }, k);
}
// Liegt ein Wagen im Becken, steigen auch die Figuren aus, die dort schwimmen, und warten am Rand, bis er gehoben ist; Personal und Zuschauer stellen sich um die Stelle, an der er hineinrollte
const STEHT = { 'fahrt-ratlos': 0, 'fahrt-gaffer': 3 };
const umher = (G, [x, y]) => { const l = []; for (let b = -6; b <= 6; b++) for (let a = -6; a <= 6; a++) { const d = Math.hypot(a, b); if (d >= 1.5 && (a + b) % 2 === 0 && G.frei(x + a, y + b)) l.push([x + a + 0.5, y + b + 0.5, d]); } return l.sort((p, q) => p[2] - q[2]); };
let beckenAb = 0;
function raeume(c) {
  const l = c.karte === 'out' && c.W ? c.L.ereignisse.map(id => REG.ereignisse.get(id)).filter(E => E?.leert && E.rand) : [], orte = l.map(E => E.leert);
  for (const z of weg) if (z.becken) z.bis = orte.includes(z.becken) ? c.echt + 3000 : 0;
  if (!orte.length || c.echt < beckenAb) return; beckenAb = c.echt + 700;
  const hin = (fig, x, y, o) => { F.hole(c.W, fig, c.L, x, y); weg.push({ fig, bis: c.echt + 3000, becken: o }); };
  for (const { leert: o, rand } of l) {
    const [x0, y0, x1, y1] = ORTE[o].rect;
    for (const { fig, p } of F.sichtbar(c.W, c.L, 'out', { x0, y0, x1: x1 + 1, y1: y1 + 1 }, { n: 0 })) if (p.haltung === 'schwimmt' && !fig.lokal) hin(fig, p.x < (x0 + x1) / 2 ? x0 + 2 : x1 - 2, p.y, o);
    let P = null; for (const fig of c.W.figs) if (fig.def.id in STEHT && !fig.lokal && F.stand(c.W, fig, c.L)?.karte === 'out') { const q = (P ||= umher(c.W.N.G.out, rand))[STEHT[fig.def.id] + fig.i]; if (q) hin(fig, q[0], q[1], o); }
  }
}
let weg = [], ab = 0, letzt = null, feld = '', rufAb = 0;
const schicht = {
  id: 'fahrt-beiseite',
  geht() { weg = []; letzt = null; feld = ''; }, // die Welt gibt beim Kartenwechsel alle Figuren selbst frei
  takt(c) {
    raeume(c);
    for (const z of weg) if (z.bis <= c.echt && z.fig.lokal && c.W) F.lasse(c.W, z.fig, c.L);
    weg = weg.filter(z => z.bis > c.echt);
    const u = c.u, id = c.s.in; if (!u || !c.W || !LAUT.includes(id)) { letzt = null; hupe.an = false; return; }
    const war = letzt, laut = hupe.an; if (c.echt < ab && !laut) return;
    ab = c.echt + 150; letzt = { x: u.x, y: u.y }; hupe.an = false;
    const dx = war ? u.x - war.x : 0, dy = war ? u.y - war.y : 0, l = Math.hypot(dx, dy); if (l < 0.03 && !laut) return;
    const r = laut ? 5 : id === ROLLER ? 1.7 : 2.3, kand = F.sichtbar(c.W, c.L, c.karte, { x0: u.x - r, y0: u.y - r, x1: u.x + r, y1: u.y + r }, { n: 0 });
    let n = 0, wer = null;
    for (const { fig, p } of kand) {
      if (fig.lokal || p.haltung !== 'steht' && !laut || Math.hypot(p.x - u.x, p.y - u.y) > r) continue;
      const s = l > 0.03 ? Math.sign(dx * (p.y - u.y) - dy * (p.x - u.x)) || 1 : 0, a = Math.hypot(p.x - u.x, p.y - u.y) || 1; // quer zur Fahrt, sonst vom Wagen weg
      F.hole(c.W, fig, c.L, p.x + (s ? -dy / l * s : (p.x - u.x) / a) * 2.2, p.y + (s ? dx / l * s : (p.y - u.y) / a) * 2.2);
      weg.push({ fig, bis: c.echt + 3500 }); wer ||= p; n++;
    }
    const leute = c.v?.leute?.(); for (const q of leute?.nahe?.(u.x, u.y, r) || []) { leute.wach(q, 'auf', c.v.rt()); n++; wer ||= { x: q.x / c.TILE, y: q.y / c.TILE }; }
    if (n) { mein({ s: c.s }).spruenge = Math.min(999, mein({ s: c.s }).spruenge + n); if (wer && c.echt > rufAb) { rufAb = c.echt + 1500; c.blase(wer, RUFE[Math.floor(rnd(c.L.tag, Math.floor(c.L.min), hashStr(id)) * RUFE.length)]); } }
    const f = `${Math.floor(u.x)},${Math.floor(u.y)}`; if (id !== ROLLER || f === feld) return; // je neues Feld einmal gewürfelt
    feld = f; const g = gefahr(c.W.N.G[c.karte], u.x, u.y, c.L), k = g && c.kx();
    if (g && k.rng() < g[0] * (traegt(c.s, 'fahrt-helm') ? 0.5 : 1)) { sturz(k, g[1]); c.fertig(k); }
  },
};
if (!SCHICHTEN.includes(schicht)) SCHICHTEN.push(schicht);
