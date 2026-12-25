// Ibiza-Welt, Paket „fahndung“: was gezeichnet und aufgestellt wird (Bildschicht, ../bild/index.js). Auf der Flucht leuchten Verstecke (grün, Auge) und
// Umwerfbares (orange, Pfeil nach unten), und ein Pfeil an der Gruppe zeigt zum nächsten. An der Wand hängen die Phantombilder klein. Señora Falcó
// kommt ins Vernehmungszimmer, und zur Gegenüberstellung stehen Viktor, Micha, Christian und der Zeuge vor der Rezeption, von wo sie auch kommen.
import { REG, gilt } from '../kern.js';
import { ORTE } from '../orte.gen.js';
import * as Fig from '../figuren.js';
import { FALCO, ZELLE } from './stand.js';
import { male, BREIT, LANG } from './phantom.js';
import { lohn } from './bild.js';
import { DREI, EREIGNIS, PLATZ, ZEUGE } from './reihe.js';

// ---------- Zeichen auf der Flucht ----------
let stellen = null, ab = 0, jetzt = null, von = '';
const alle = () => (stellen ||= [...REG.punkte.values()].filter(p => p.jagd).map(p => { const s = p.at ? { karte: p.karte || 'out', x: p.at[0] + 0.5, y: p.at[1] + 0.5 } : Fig.stelleVon(p, ORTE); return s && { p, ...s }; }).filter(Boolean));
function suche(c) { // viermal je Sekunde reicht: läuft eine Jagd, und was davon steht gerade?
  if (von === c.karte && c.echt - ab < 250 && c.echt >= ab) return jetzt;
  ab = c.echt; von = c.karte; const k = c.kx?.();
  return (jetzt = k?.jagd ? alle().filter(q => q.karte === c.karte && gilt(q.p.wenn, k)) : null);
}
const R = (g, farbe, x, y, b, h) => { g.fillStyle = farbe; g.fillRect(Math.round(x), Math.round(y), b, h); };
function zeichen(g, q, x, y, t, art) {
  const gruen = art === 'versteck', farbe = gruen ? '#3E9B4F' : '#E8862E', puls = Math.round((Math.sin(t / 160) + 1) * 3), by = y - 44 - puls;
  g.globalAlpha = 0.35; R(g, farbe, x - 15 - puls, y - 3, 30 + 2 * puls, 6); R(g, farbe, x - 9 - puls, y - 6, 18 + 2 * puls, 12); g.globalAlpha = 1;
  R(g, '#1E2A22', x - 15, by - 3, 30, 30); R(g, farbe, x - 12, by, 24, 24); R(g, '#1E2A22', x - 3, by + 27, 6, 5);
  if (gruen) { R(g, '#F4E8C8', x - 7, by + 7, 14, 3); R(g, '#F4E8C8', x - 10, by + 10, 4, 4); R(g, '#F4E8C8', x + 6, by + 10, 4, 4); R(g, '#F4E8C8', x - 7, by + 14, 14, 3); for (let i = 0; i < 8; i++) R(g, '#1E2A22', x - 9 + i * 2, by + 19 - i * 2, 3, 3); } // Auge, durchgestrichen
  else { R(g, '#1E2A22', x - 2, by + 4, 4, 9); for (let i = 0; i < 4; i++) R(g, '#1E2A22', x - 7 + i * 2, by + 12 + i * 2, 14 - i * 4, 2); }
}
export const artVon = p => (p.versteck ? 'versteck' : 'hindernis');

// ---------- Phantombilder an der Wand ----------
let plakate = null, klein = null;
function plakat(g, c) {
  if (typeof document === 'undefined') return;
  plakate ||= [...REG.punkte.values()].filter(p => p.plakat);
  for (const p of plakate) {
    if (p.karte !== c.karte) continue;
    const x = (p.at[0] + 0.5) * c.TILE, y = (p.at[1] + 0.5) * c.TILE, b = c.s.pakete.fahndung?.bild, k = c.US || 1;
    if (b?.ab?.[p.kopie] === c.L.tag) { for (const [a, d] of [[-10, -30], [7, -30], [-10, -2], [7, -2]]) R(g, '#E9DFA8', x + a * k, y + d * k, 5, 3); continue; }
    if (!klein) { klein = document.createElement('canvas'); klein.width = BREIT; klein.height = LANG; }
    male(klein, b ? { wer: b.wer, nase: b.nase, gemalt: b.gemalt || null, lohn: lohn({ s: c.s }, b.wer) } : null);
    R(g, '#1E2A22', x - 13 * k, y - 34 * k, 26 * k, 36 * k); g.drawImage(klein, x - 12 * k, y - 33 * k, 24 * k, 34 * k);
  }
}

// ---------- Figuren aufstellen ----------
const geholt = new Set();
function stelle(c, id, [x, y], tut, dx = 1) {
  const f = c.W && Fig.figur(c.W, id); if (!f || (f.lokal && !f.lokal.fahndung)) return; // im Gespräch oder auf der Jagd gehört sie dorthin
  if (!f.lokal) { f.lokal = { fahndung: true, leg: null, start: 0, p: { karte: c.karte, x, y, haltung: 'steht', geht: false, dx, dy: 0, e: { tut }, pi: -1, lokal: true } }; geholt.add(f); }
}
const zurueck = (c, wer = () => true) => { for (const f of [...geholt]) if (wer(f)) { if (f.lokal?.fahndung) { if (c?.W) Fig.lasse(c.W, f, c.L); else f.lokal = null; } geholt.delete(f); } };
let gestellt = -1;
function takt(c) {
  if (!c.W) return;
  const h = c.s.pakete.fahndung?.haft, verhoert = !!h && h.schritt !== 'flucht' && c.karte === 'personal', reihe = c.karte === 'lobby-palace' && c.L.ereignisse.includes(EREIGNIS) && c.s.pakete.fahndung?.reihe?.tag !== c.L.tag;
  if (verhoert) { const s = ORTE[h.schritt === 'arrest' ? 'personal.security' : ZELLE].spots.personal[0]; stelle(c, FALCO, [s[0], s[1]], 'stellt Fragen', -1); }
  if (reihe) {
    const wir = c.v?.st?.units || [];
    for (const w of DREI) if (!wir.some(u => u.id === w)) stelle(c, `familie-${w}`, PLATZ[w], 'steht in der Reihe');
    stelle(c, ZEUGE, PLATZ[ZEUGE], 'schaut sehr genau hin'); stelle(c, FALCO, PLATZ[FALCO], 'leitet die Gegenüberstellung', -1);
    // Wer von den dreien zur Gruppe gehört, stellt sich dazu, sobald man in der Nähe steht (einmal, danach darf er wieder weg)
    if (gestellt !== c.L.tag && c.u && Math.hypot(c.u.x - 29, c.u.y - 25) < 5) { gestellt = c.L.tag; wir.forEach((u, i) => { if (DREI.includes(u.id) && u !== c.u) c.v.geh?.(PLATZ[u.id][0], PLATZ[u.id][1], [i]); }); }
  }
  if (geholt.size) zurueck(c, f => !(f.def.id === FALCO ? verhoert || reihe : reihe));
}

export default {
  id: 'fahndung', takt, geht: () => { for (const f of geholt) if (f.lokal?.fahndung) f.lokal = null; geholt.clear(); },
  boden: plakat,
  kronen(g, c) {
    const l = suche(c); if (!l?.length || !c.view) return;
    const V = c.view, T = c.TILE;
    for (const q of l) if (q.x > V.x0 - 1 && q.x < V.x1 + 1 && q.y > V.y0 - 1 && q.y < V.y1 + 2) zeichen(g, q, q.x * T, q.y * T, c.t, artVon(q.p));
    const u = c.u; if (!u) return;
    const z = l.reduce((a, b) => (Math.hypot(b.x - u.x, b.y - u.y) < Math.hypot(a.x - u.x, a.y - u.y) ? b : a)), d = Math.hypot(z.x - u.x, z.y - u.y); if (d < 3) return;
    const dx = (z.x - u.x) / d, dy = (z.y - u.y) / d; // drei Striche in die Richtung, der letzte am dicksten
    for (let i = 0; i < 3; i++) { const r = (1.3 + i * 0.35) * T, n = 5 + i * 3; R(g, '#1E2A22', u.x * T + dx * r - n / 2 - 1, u.y * T + dy * r - n / 2 - 1, n + 2, n + 2); R(g, artVon(z.p) === 'versteck' ? '#3E9B4F' : '#E8862E', u.x * T + dx * r - n / 2, u.y * T + dy * r - n / 2, n, n); }
  },
};
